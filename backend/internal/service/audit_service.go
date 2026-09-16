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

type StartAuditInput struct {
	TargetLocationID *string  `json:"target_location_id,omitempty"`
	ScopeType        string   `json:"scope_type"`
	ScopeCategoryID  *string  `json:"scope_category_id,omitempty"`
	IsBlind          bool     `json:"is_blind"`
	Notes            string   `json:"notes"`
	AssignedUserIDs  []string `json:"assigned_user_ids,omitempty"`
}


func (s *AuditService) StartCycleCount(
	ctx context.Context,
	input StartAuditInput,
	userID string,
) (*domain.CycleCount, error) {
	scopeType := input.ScopeType
	if scopeType == "" {
		scopeType = "all"
	}

	cc := &domain.CycleCount{
		ID:               uuid.NewString(),
		CountNumber:      fmt.Sprintf("AUD-%d", time.Now().UnixNano()/1e6),
		TargetLocationID: input.TargetLocationID,
		ScopeType:        scopeType,
		ScopeCategoryID:  input.ScopeCategoryID,
		IsBlind:          input.IsBlind,
		Status:           domain.CycleCountStatusInProgress,
		AuditedByUserID:  userID,
		StartedAt:        time.Now().UTC(),
		Notes:            input.Notes,
	}

	// Snapshot expected assets according to scope (unless custom blind audit with no preset)
	if s.assetRepo != nil && scopeType != "custom" {
		filter := domain.AssetFilter{Limit: 2000}
		if input.TargetLocationID != nil && *input.TargetLocationID != "" {
			filter.LocationID = input.TargetLocationID
		}
		if input.ScopeCategoryID != nil && *input.ScopeCategoryID != "" {
			filter.CategoryID = input.ScopeCategoryID
		}

		assets, _, err := s.assetRepo.List(ctx, filter)
		if err == nil {
			for _, a := range assets {
				assetIDCopy := a.ID
				expLocCopy := a.LocationID
				cc.Items = append(cc.Items, domain.CycleCountItem{
					ID:                 uuid.NewString(),
					CycleCountID:       cc.ID,
					AssetID:            &assetIDCopy,
					AssetTag:           a.AssetTag,
					AssetModel:         a.ModelName,
					ExpectedLocationID: expLocCopy,
					ExpectedQty:        1,
					CountedQty:         0,
					Discrepancy:        -1,
					ResolutionStatus:   domain.CycleCountItemStatusPending,
				})
			}
		}
	}

	if err := s.auditRepo.CreateCycleCount(ctx, cc); err != nil {
		return nil, fmt.Errorf("failed to create cycle count: %w", err)
	}

	if len(input.AssignedUserIDs) > 0 {
		if err := s.auditRepo.AssignUsers(ctx, cc.ID, input.AssignedUserIDs, userID); err != nil {
			return nil, fmt.Errorf("failed to assign users: %w", err)
		}
	}

	return s.auditRepo.GetCycleCountByID(ctx, cc.ID)
}

func (s *AuditService) GetCycleCountByID(ctx context.Context, id string) (*domain.CycleCount, error) {
	return s.auditRepo.GetCycleCountByID(ctx, id)
}

func (s *AuditService) ListCycleCounts(ctx context.Context, status *domain.CycleCountStatus) ([]domain.CycleCount, error) {
	return s.auditRepo.ListCycleCounts(ctx, status)
}

func (s *AuditService) DeleteCycleCount(ctx context.Context, id string) error {
	return s.auditRepo.DeleteCycleCount(ctx, id)
}

func (s *AuditService) RecordScan(
	ctx context.Context,
	cycleCountID string,
	barcode string,
	scannedLocationID *string,
	notes string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status != domain.CycleCountStatusInProgress && cc.Status != domain.CycleCountStatusDraft {
		return nil, errors.New("cannot record scan on a locked/completed cycle count")
	}

	var assetID *string
	var itemID *string

	if s.assetRepo != nil {
		asset, err := s.assetRepo.GetByBarcode(ctx, barcode)
		if err == nil && asset != nil {
			assetID = &asset.ID
		}
	}

	if assetID == nil && s.itemRepo != nil {
		item, err := s.itemRepo.GetBySKU(ctx, barcode)
		if err == nil && item != nil {
			itemID = &item.ID
		}
	}

	if assetID == nil && itemID == nil {
		return nil, fmt.Errorf("barcode %q not recognized as asset or item SKU", barcode)
	}

	if err := s.auditRepo.RecordScan(ctx, cycleCountID, assetID, itemID, scannedLocationID, 1, notes); err != nil {
		return nil, fmt.Errorf("failed to record audit scan: %w", err)
	}

	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

func (s *AuditService) UpdateItemCountedQty(
	ctx context.Context,
	cycleCountID string,
	itemID string,
	countedQty int,
	notes string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status != domain.CycleCountStatusInProgress && cc.Status != domain.CycleCountStatusDraft {
		return nil, errors.New("cannot modify counts on a locked/completed cycle count")
	}
	if countedQty < 0 {
		return nil, errors.New("counted quantity cannot be negative")
	}

	if err := s.auditRepo.UpdateItemCountedQty(ctx, itemID, countedQty, notes); err != nil {
		return nil, err
	}
	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

func (s *AuditService) DeleteItem(
	ctx context.Context,
	cycleCountID string,
	itemID string,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status != domain.CycleCountStatusInProgress && cc.Status != domain.CycleCountStatusDraft {
		return nil, errors.New("cannot delete items from a locked/completed cycle count")
	}

	if err := s.auditRepo.DeleteItem(ctx, itemID); err != nil {
		return nil, err
	}
	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}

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
