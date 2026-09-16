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

type CreateItemInput struct {
	CategoryID           *string `json:"category_id,omitempty"`
	SKU                  string  `json:"sku"`
	Name                 string  `json:"name"`
	Description          *string `json:"description,omitempty"`
	Category             string  `json:"category"`
	IsSerialized         bool    `json:"is_serialized"`
	UnitOfMeasure        string  `json:"unit_of_measure"`
	PackageUnit          *string `json:"package_unit,omitempty"`
	PackageSize          float64 `json:"package_size"`
	MinStockAlert        float64 `json:"min_stock_alert"`
	MaxStockLevel        float64 `json:"max_stock_level"`
	Manufacturer         *string `json:"manufacturer,omitempty"`
	ModelName            *string `json:"model_name,omitempty"`
	DeviceType           *string `json:"device_type,omitempty"`
	FormFactorU          int     `json:"form_factor_u"`
	PowerWatts           int     `json:"power_watts"`
	IsFullDepth          *bool   `json:"is_full_depth,omitempty"`
	SpecsTemplate        *string `json:"specs_template,omitempty"`
	CustomAttributesJSON *string `json:"custom_attributes_json,omitempty"`
}

type UpdateItemInput struct {
	CategoryID           *string `json:"category_id,omitempty"`
	Name                 string  `json:"name"`
	Description          *string `json:"description,omitempty"`
	Category             string  `json:"category"`
	UnitOfMeasure        string  `json:"unit_of_measure"`
	PackageUnit          *string `json:"package_unit,omitempty"`
	PackageSize          float64 `json:"package_size"`
	MinStockAlert        float64 `json:"min_stock_alert"`
	MaxStockLevel        float64 `json:"max_stock_level"`
	Manufacturer         *string `json:"manufacturer,omitempty"`
	ModelName            *string `json:"model_name,omitempty"`
	DeviceType           *string `json:"device_type,omitempty"`
	FormFactorU          int     `json:"form_factor_u"`
	PowerWatts           int     `json:"power_watts"`
	IsFullDepth          *bool   `json:"is_full_depth,omitempty"`
	SpecsTemplate        *string `json:"specs_template,omitempty"`
	CustomAttributesJSON *string `json:"custom_attributes_json,omitempty"`
}

func (s *ConsumableService) CreateItem(ctx context.Context, input CreateItemInput) (*domain.Item, error) {
	if input.SKU == "" || input.Name == "" {
		return nil, domain.ErrInvalidInput
	}
	uom := input.UnitOfMeasure
	if uom == "" {
		uom = "pcs"
	}
	ffU := input.FormFactorU
	if ffU <= 0 {
		ffU = 1
	}

	item := &domain.Item{
		ID:                   uuid.New().String(),
		CategoryID:           input.CategoryID,
		SKU:                  input.SKU,
		Name:                 input.Name,
		Description:          input.Description,
		Category:             input.Category,
		IsSerialized:         input.IsSerialized,
		UnitOfMeasure:        uom,
		PackageUnit:          input.PackageUnit,
		PackageSize:          input.PackageSize,
		Manufacturer:         input.Manufacturer,
		ModelName:            input.ModelName,
		DeviceType:           input.DeviceType,
		FormFactorU:          ffU,
		PowerWatts:           input.PowerWatts,
		IsFullDepth:          input.IsFullDepth == nil || *input.IsFullDepth,
		SpecsTemplate:        input.SpecsTemplate,
		CustomAttributesJSON: input.CustomAttributesJSON,
		MinStockAlert:        input.MinStockAlert,
		MaxStockLevel:        input.MaxStockLevel,
	}
	if err := s.itemRepo.Create(ctx, item); err != nil {
		return nil, err
	}
	return item, nil
}

func (s *ConsumableService) UpdateItem(ctx context.Context, id string, input UpdateItemInput) (*domain.Item, error) {
	existing, err := s.itemRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	uom := input.UnitOfMeasure
	if uom == "" {
		uom = existing.UnitOfMeasure
	}
	if uom == "" {
		uom = "pcs"
	}
	ffU := input.FormFactorU
	if ffU <= 0 && existing.IsSerialized {
		ffU = 1
	}

	if input.CategoryID != nil {
		existing.CategoryID = input.CategoryID
	}
	if input.Description != nil {
		existing.Description = input.Description
	}
	if input.CustomAttributesJSON != nil {
		existing.CustomAttributesJSON = input.CustomAttributesJSON
	}
	if input.IsFullDepth != nil {
		existing.IsFullDepth = *input.IsFullDepth
	}

	existing.Name = input.Name
	existing.Category = input.Category
	existing.UnitOfMeasure = uom
	existing.PackageUnit = input.PackageUnit
	existing.PackageSize = input.PackageSize
	existing.Manufacturer = input.Manufacturer
	existing.ModelName = input.ModelName
	existing.DeviceType = input.DeviceType
	existing.FormFactorU = ffU
	existing.PowerWatts = input.PowerWatts
	existing.SpecsTemplate = input.SpecsTemplate
	existing.MinStockAlert = input.MinStockAlert
	existing.MaxStockLevel = input.MaxStockLevel

	if err := s.itemRepo.Update(ctx, existing); err != nil {
		return nil, err
	}
	return existing, nil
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

func (s *ConsumableService) ListItems(ctx context.Context, filter domain.ItemListFilter) ([]domain.Item, error) {
	return s.itemRepo.List(ctx, filter)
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
