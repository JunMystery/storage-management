package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type AuditService struct {
	auditRepo  domain.AuditRepository
	assetRepo  domain.AssetRepository
	itemRepo   domain.ItemRepository
	ledgerRepo domain.LedgerRepository
}

func NewAuditService(
	auditRepo domain.AuditRepository,
	assetRepo domain.AssetRepository,
	itemRepo domain.ItemRepository,
	ledgerRepo domain.LedgerRepository,
) *AuditService {
	return &AuditService{
		auditRepo:  auditRepo,
		assetRepo:  assetRepo,
		itemRepo:   itemRepo,
		ledgerRepo: ledgerRepo,
	}
}

func (s *AuditService) StartCycleCount(
	ctx context.Context,
	locationID string,
	userID string,
	notes string,
) (*domain.CycleCount, error) {
	if locationID == "" {
		return nil, errors.New("location_id is required to start cycle count")
	}

	cc := &domain.CycleCount{
		ID:               uuid.NewString(),
		CountNumber:      fmt.Sprintf("AUD-%d", time.Now().UnixNano()/1e6),
		TargetLocationID: locationID,
		Status:           domain.CycleCountStatusInProgress,
		AuditedByUserID:  userID,
		StartedAt:        time.Now().UTC(),
		Notes:            notes,
	}

	// 1. Snapshot expected assets in the target location
	if s.assetRepo != nil {
		assets, _, err := s.assetRepo.List(ctx, domain.AssetFilter{
			LocationID: &locationID,
			Limit:      1000,
		})
		if err == nil {
			for _, a := range assets {
				assetIDCopy := a.ID
				cc.Items = append(cc.Items, domain.CycleCountItem{
					ID:               uuid.NewString(),
					CycleCountID:     cc.ID,
					AssetID:          &assetIDCopy,
					AssetTag:         a.AssetTag,
					AssetModel:       a.ModelName,
					ExpectedQty:      1,
					CountedQty:       0,
					Discrepancy:      -1,
					ResolutionStatus: domain.CycleCountItemStatusPending,
				})
			}
		}
	}

	if err := s.auditRepo.CreateCycleCount(ctx, cc); err != nil {
		return nil, fmt.Errorf("failed to create cycle count: %w", err)
	}

	return s.auditRepo.GetCycleCountByID(ctx, cc.ID)
}

func (s *AuditService) GetCycleCountByID(ctx context.Context, id string) (*domain.CycleCount, error) {
	return s.auditRepo.GetCycleCountByID(ctx, id)
}

func (s *AuditService) ListCycleCounts(ctx context.Context, status *domain.CycleCountStatus) ([]domain.CycleCount, error) {
	return s.auditRepo.ListCycleCounts(ctx, status)
}

func (s *AuditService) RecordScan(
	ctx context.Context,
	cycleCountID string,
	barcode string,
	notes string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status != domain.CycleCountStatusInProgress {
		return nil, errors.New("cannot record scan on a closed cycle count")
	}

	var assetID *string
	var itemID *string

	// 1. Check if scan matches an asset
	if s.assetRepo != nil {
		asset, err := s.assetRepo.GetByBarcode(ctx, barcode)
		if err == nil && asset != nil {
			assetID = &asset.ID
		}
	}

	// 2. Check if scan matches a consumable item SKU
	if assetID == nil && s.itemRepo != nil {
		item, err := s.itemRepo.GetBySKU(ctx, barcode)
		if err == nil && item != nil {
			itemID = &item.ID
		}
	}

	if assetID == nil && itemID == nil {
		return nil, fmt.Errorf("barcode %q not recognized as asset or item SKU", barcode)
	}

	// 3. Record scan in audit repository
	if err := s.auditRepo.RecordScan(ctx, cycleCountID, assetID, itemID, 1, notes); err != nil {
		return nil, fmt.Errorf("failed to record audit scan: %w", err)
	}

	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

func (s *AuditService) ReconcileAndComplete(
	ctx context.Context,
	cycleCountID string,
	approverUserID string,
	notes string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status != domain.CycleCountStatusInProgress {
		return nil, errors.New("cycle count is not in progress")
	}

	now := time.Now().UTC()
	// Record adjustments in ledger for any discrepancies
	if s.ledgerRepo != nil {
		for _, item := range cc.Items {
			if item.Discrepancy != 0 {
				entry := &domain.MovementLedgerEntry{
					ID:             uuid.NewString(),
					MovementType:   domain.MovementType("adjustment"),
					AssetID:        item.AssetID,
					ItemID:         item.ItemID,
					DestLocationID: &cc.TargetLocationID,
					Quantity:       float64(item.Discrepancy),
					PerformedBy:    approverUserID,
					Notes:          fmt.Sprintf("Cycle Count %s adjustment: discrepancy %d", cc.CountNumber, item.Discrepancy),
					Timestamp:      now,
				}
				_ = s.ledgerRepo.Record(ctx, entry)
			}
		}
	}

	if err := s.auditRepo.UpdateCycleCountStatus(ctx, cycleCountID, domain.CycleCountStatusCompleted, &approverUserID, &now); err != nil {
		return nil, fmt.Errorf("failed to complete cycle count: %w", err)
	}

	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}
