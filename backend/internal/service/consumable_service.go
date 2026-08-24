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

func (s *ConsumableService) CreateItem(ctx context.Context, sku, name, category, uom string, minAlert, maxLevel int) (*domain.Item, error) {
	item := &domain.Item{
		ID:            uuid.New().String(),
		SKU:           sku,
		Name:          name,
		Category:      category,
		IsSerialized:  false,
		UnitOfMeasure: uom,
		MinStockAlert: minAlert,
		MaxStockLevel: maxLevel,
	}
	if err := s.itemRepo.Create(ctx, item); err != nil {
		return nil, err
	}
	return item, nil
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

func (s *ConsumableService) AdjustStock(ctx context.Context, itemID, locationID string, deltaQty int, performedBy, reason string) error {
	bal, err := s.itemRepo.GetBalance(ctx, itemID, locationID)
	if err != nil {
		return err
	}

	newOnHand := bal.QuantityOnHand + deltaQty
	if newOnHand < 0 {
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
		Notes:          fmt.Sprintf("Stock adjustment: %s (%+d)", reason, deltaQty),
		Timestamp:      time.Now().UTC(),
	})

	return nil
}
