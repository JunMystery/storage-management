package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (s *AuditService) StartReconciliation(ctx context.Context, cycleCountID string) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status == domain.CycleCountStatusCompleted {
		return nil, errors.New("cycle count is already completed")
	}

	if err := s.auditRepo.UpdateCycleCountStatus(ctx, cycleCountID, domain.CycleCountStatusReconciling, nil, nil); err != nil {
		return nil, err
	}
	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

func (s *AuditService) ReopenAudit(ctx context.Context, cycleCountID string) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status == domain.CycleCountStatusCompleted {
		return nil, errors.New("completed cycle count cannot be reopened")
	}

	if err := s.auditRepo.UpdateCycleCountStatus(ctx, cycleCountID, domain.CycleCountStatusInProgress, nil, nil); err != nil {
		return nil, err
	}
	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

func (s *AuditService) FinalizeAndComplete(
	ctx context.Context,
	cycleCountID string,
	approverUserID string,
	notes string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status == domain.CycleCountStatusCompleted {
		return nil, errors.New("cycle count is already completed")
	}

	now := time.Now().UTC()
	if s.ledgerRepo != nil {
		for _, item := range cc.Items {
			if item.Discrepancy != 0 {
				entry := &domain.MovementLedgerEntry{
					ID:             uuid.NewString(),
					MovementType:   domain.MovementType("adjustment"),
					AssetID:        item.AssetID,
					ItemID:         item.ItemID,
					DestLocationID: cc.TargetLocationID,
					Quantity:       float64(item.Discrepancy),
					PerformedBy:    approverUserID,
					Notes:          fmt.Sprintf("Audit %s discrepancy: %d (%s)", cc.CountNumber, item.Discrepancy, notes),
					Timestamp:      now,
				}
				_ = s.ledgerRepo.Record(ctx, entry)
			}
		}
	}

	// Update location for misplaced assets
	if s.assetRepo != nil {
		for _, item := range cc.Items {
			if item.IsMisplaced && item.AssetID != nil && item.ScannedLocationID != nil {
				asset, err := s.assetRepo.GetByID(ctx, *item.AssetID)
				if err == nil && asset != nil {
					asset.LocationID = item.ScannedLocationID
					_ = s.assetRepo.Update(ctx, asset)
				}
			}
		}
	}

	if err := s.auditRepo.UpdateCycleCountStatus(ctx, cycleCountID, domain.CycleCountStatusCompleted, &approverUserID, &now); err != nil {
		return nil, fmt.Errorf("failed to complete cycle count: %w", err)
	}

	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}
