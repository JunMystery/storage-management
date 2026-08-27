package service

import (
	"context"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type ConsumableService struct {
	itemRepo   domain.ItemRepository
	ledgerRepo domain.LedgerRepository
}

func NewConsumableService(itemRepo domain.ItemRepository, ledgerRepo domain.LedgerRepository) *ConsumableService {
	return &ConsumableService{
		itemRepo:   itemRepo,
		ledgerRepo: ledgerRepo,
	}
}

func (s *ConsumableService) CreateItem(ctx context.Context, sku, name, category, uom string, packageUnit *string, packageSize, minAlert, maxLevel float64) (*domain.Item, error) {
	item := &domain.Item{
		ID:            uuid.New().String(),
		SKU:           sku,
		Name:          name,
		Category:      category,
		IsSerialized:  false,
		UnitOfMeasure: uom,
		PackageUnit:   packageUnit,
		PackageSize:   packageSize,
		MinStockAlert: minAlert,
		MaxStockLevel: maxLevel,
	}
	if err := s.itemRepo.Create(ctx, item); err != nil {
		return nil, err
	}
	return item, nil
}

func (s *ConsumableService) BulkCreateItems(ctx context.Context, items []domain.Item) ([]domain.Item, error) {
	created := make([]domain.Item, 0, len(items))
	for i := range items {
		it := items[i]
		if it.ID == "" {
			it.ID = uuid.New().String()
		}
		if it.UnitOfMeasure == "" {
			it.UnitOfMeasure = "pcs"
		}
		if err := s.itemRepo.Create(ctx, &it); err != nil {
			return nil, err
		}
		created = append(created, it)
	}
	return created, nil
}

func (s *ConsumableService) GetItem(ctx context.Context, id string) (*domain.Item, error) {
	return s.itemRepo.GetByID(ctx, id)
}

func (s *ConsumableService) GetBySKU(ctx context.Context, sku string) (*domain.Item, error) {
	return s.itemRepo.GetBySKU(ctx, sku)
}

func (s *ConsumableService) ListItems(ctx context.Context, category *string, lowStockOnly bool) ([]domain.Item, error) {
	return s.itemRepo.List(ctx, category, lowStockOnly)
}

func (s *ConsumableService) AdjustStock(ctx context.Context, itemID, locationID string, deltaQty float64, performedBy, reason string) error {
	bal, err := s.itemRepo.GetBalance(ctx, itemID, locationID)
	if err != nil {
		return err
	}

	newOnHand := bal.QuantityOnHand + deltaQty
	if newOnHand < -0.0001 {
		return domain.ErrInsufficientBalance
	}

	if err := s.itemRepo.AdjustBalance(ctx, itemID, locationID, deltaQty); err != nil {
		return err
	}

	mType := domain.MovementInbound
	if deltaQty < 0 {
		mType = domain.MovementOutbound
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   mType,
		ItemID:         &itemID,
		DestLocationID: &locationID,
		Quantity:       deltaQty,
		PerformedBy:    performedBy,
		Notes:          fmt.Sprintf("Stock adjustment: %s (%+.2f)", reason, deltaQty),
		Timestamp:      time.Now().UTC(),
	})

	return nil
}

func (s *ConsumableService) IssueStock(ctx context.Context, itemID, locationID string, qty float64, performedBy, reason, refTicket, assetTag string) error {
	if qty <= 0 {
		return domain.ErrInvalidInput
	}

	bal, err := s.itemRepo.GetBalance(ctx, itemID, locationID)
	if err != nil {
		return err
	}

	if bal.QuantityOnHand < qty {
		return domain.ErrInsufficientBalance
	}

	if err := s.itemRepo.AdjustBalance(ctx, itemID, locationID, -qty); err != nil {
		return err
	}

	note := fmt.Sprintf("Issued: %s", reason)
	if assetTag != "" {
		note = fmt.Sprintf("Issued to asset %s: %s", assetTag, reason)
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementOutbound,
		ItemID:           &itemID,
		SourceLocationID: &locationID,
		Quantity:         qty,
		ReferenceTicket:  refTicket,
		AssetTag:         assetTag,
		PerformedBy:      performedBy,
		Notes:            note,
		Timestamp:        time.Now().UTC(),
	})

	return nil
}

func (s *ConsumableService) IntakeStock(ctx context.Context, itemID, locationID string, qty float64, performedBy, reason, poNumber string) error {
	if qty <= 0 {
		return domain.ErrInvalidInput
	}

	if err := s.itemRepo.AdjustBalance(ctx, itemID, locationID, qty); err != nil {
		return err
	}

	note := fmt.Sprintf("Intake received: %s", reason)
	if poNumber != "" {
		note = fmt.Sprintf("PO #%s Intake: %s", poNumber, reason)
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   domain.MovementInbound,
		ItemID:         &itemID,
		DestLocationID: &locationID,
		Quantity:       qty,
		PerformedBy:    performedBy,
		Notes:          note,
		Timestamp:      time.Now().UTC(),
	})

	return nil
}
