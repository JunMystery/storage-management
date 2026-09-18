package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type ProcurementService struct {
	orderRepo    domain.OrderRepository
	itemRepo     domain.ItemRepository
	ledgerRepo   domain.LedgerRepository
	assetRepo    domain.AssetRepository
	activityRepo domain.OrderActivityRepository
}

func NewProcurementService(
	orderRepo domain.OrderRepository,
	itemRepo domain.ItemRepository,
	ledgerRepo domain.LedgerRepository,
	assetRepo domain.AssetRepository,
	activityRepo domain.OrderActivityRepository,
) *ProcurementService {
	return &ProcurementService{
		orderRepo:    orderRepo,
		itemRepo:     itemRepo,
		ledgerRepo:   ledgerRepo,
		assetRepo:    assetRepo,
		activityRepo: activityRepo,
	}
}

func (s *ProcurementService) CreateOrder(ctx context.Context, order *domain.Order) (*domain.Order, error) {
	return s.CreateDraftOrder(ctx, order, "system", "System")
}

func (s *ProcurementService) AddOrderItem(ctx context.Context, orderID string, item *domain.OrderItem) (*domain.Order, error) {
	return s.AddOrderItemWithAudit(ctx, orderID, item, "system", "System", domain.RoleAdmin)
}

func (s *ProcurementService) GetOrderByID(ctx context.Context, id string) (*domain.Order, error) {
	return s.orderRepo.GetOrderByID(ctx, id)
}

func (s *ProcurementService) ListOrders(ctx context.Context, orderType *domain.OrderType, status *domain.OrderStatus, departmentID *string) ([]domain.Order, error) {
	return s.orderRepo.ListOrders(ctx, orderType, status, departmentID)
}

func (s *ProcurementService) ApproveOrder(ctx context.Context, orderID string, approverUserID string) error {
	_, err := s.ApproveOrderWithNumber(ctx, orderID, approverUserID, "System", domain.RoleAdmin)
	return err
}

type ReceiveAssetItemInput struct {
	AssetTag     string `json:"asset_tag"`
	SerialNumber string `json:"serial_number"`
	Barcode      string `json:"barcode,omitempty"`
}

func (s *ProcurementService) ReceiveOrderItem(
	ctx context.Context,
	orderID string,
	orderItemID string,
	quantity int,
	targetLocationID string,
	userID string,
	assetsData []ReceiveAssetItemInput,
) error {
	if quantity <= 0 && len(assetsData) == 0 {
		return errors.New("received quantity must be greater than zero")
	}
	effectiveQty := quantity
	if len(assetsData) > 0 {
		effectiveQty = len(assetsData)
	}

	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return err
	}
	var targetItem *domain.OrderItem
	for i := range order.Items {
		if order.Items[i].ID == orderItemID {
			targetItem = &order.Items[i]
			break
		}
	}
	if targetItem == nil {
		return domain.ErrNotFound
	}
	remaining := targetItem.QuantityRequested - targetItem.QuantityFulfilled
	if effectiveQty > remaining {
		return fmt.Errorf("quantity exceeds remaining unfulfilled count of %d", remaining)
	}
	locID := targetLocationID
	if locID == "" && order.TargetLocationID != nil {
		locID = *order.TargetLocationID
	}
	if locID == "" {
		return errors.New("target receiving location must be specified")
	}

	// Serialized Assets Receipt
	if (targetItem.IsSerialized || len(assetsData) > 0) && s.assetRepo != nil {
		itemDef, _ := s.itemRepo.GetByID(ctx, targetItem.ItemID)
		mfg := "Generic"
		model := targetItem.ItemName
		devType := "server"
		ffU := 1
		pWatts := 0
		specs := ""
		if itemDef != nil {
			if itemDef.Manufacturer != nil && *itemDef.Manufacturer != "" {
				mfg = *itemDef.Manufacturer
			}
			if itemDef.ModelName != nil && *itemDef.ModelName != "" {
				model = *itemDef.ModelName
			}
			if itemDef.DeviceType != nil && *itemDef.DeviceType != "" {
				devType = *itemDef.DeviceType
			}
			if itemDef.FormFactorU > 0 {
				ffU = itemDef.FormFactorU
			}
			pWatts = itemDef.PowerWatts
			if itemDef.SpecsTemplate != nil {
				specs = *itemDef.SpecsTemplate
			}
		}

		for _, a := range assetsData {
			bcode := a.Barcode
			if bcode == "" {
				bcode = a.AssetTag
			}
			newAsset := &domain.Asset{
				ID:             uuid.NewString(),
				ItemID:         &targetItem.ItemID,
				DepartmentID:   order.DepartmentID,
				AssetTag:       a.AssetTag,
				SerialNumber:   a.SerialNumber,
				Barcode:        bcode,
				Manufacturer:   mfg,
				ModelName:      model,
				DeviceType:     devType,
				FormFactorU:    ffU,
				RackUnitHeight: ffU,
				RackFace:       "front",
				LocationID:     &locID,
				SpecsJSON:      specs,
				PowerWatts:     pWatts,
				Status:         domain.AssetStatusInStock,
				Condition:      "new",
				Notes:          fmt.Sprintf("PO Receipt for %s (Order: %s)", targetItem.ItemName, order.OrderNumber),
			}
			if err := s.assetRepo.Create(ctx, newAsset); err != nil {
				return fmt.Errorf("failed to register asset %s: %w", a.AssetTag, err)
			}
			if s.ledgerRepo != nil {
				_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
					ID:               uuid.NewString(),
					MovementType:     domain.MovementInbound,
					AssetID:          &newAsset.ID,
					DestLocationID:   &locID,
					DestDepartmentID: order.DepartmentID,
					Quantity:         1,
					OrderID:          &order.ID,
					PerformedBy:      userID,
					Notes:            fmt.Sprintf("PO Receipt for %s (Tag: %s, SN: %s)", targetItem.ItemName, a.AssetTag, a.SerialNumber),
					Timestamp:        time.Now().UTC(),
				})
			}
		}
		_ = s.orderRepo.IncrementItemFulfillment(ctx, orderItemID, len(assetsData))
	} else {
		// Bulk Consumable Receipt
		entry := &domain.MovementLedgerEntry{
			ID:               uuid.NewString(),
			MovementType:     domain.MovementInbound,
			ItemID:           &targetItem.ItemID,
			DestLocationID:   &locID,
			DestDepartmentID: order.DepartmentID,
			Quantity:         float64(effectiveQty),
			OrderID:          &order.ID,
			PerformedBy:      userID,
			Notes:            fmt.Sprintf("PO Receipt for %s (SKU: %s)", targetItem.ItemName, targetItem.ItemSKU),
			Timestamp:        time.Now().UTC(),
		}
		_ = s.orderRepo.IncrementItemFulfillment(ctx, orderItemID, effectiveQty)
		if s.itemRepo != nil {
			_ = s.itemRepo.AdjustBalanceDept(ctx, targetItem.ItemID, locID, order.DepartmentID, float64(effectiveQty))
		}
		if s.ledgerRepo != nil {
			_ = s.ledgerRepo.Record(ctx, entry)
		}
	}

	refreshed, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err == nil {
		allFulfilled := true
		for _, it := range refreshed.Items {
			if it.QuantityFulfilled < it.QuantityRequested {
				allFulfilled = false
				break
			}
		}
		if allFulfilled {
			_ = s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusCompleted)
		} else if refreshed.Status == domain.OrderStatusApproved {
			_ = s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusInProgress)
		}
	}
	return nil
}

func (s *ProcurementService) CreateInvoice(ctx context.Context, inv *domain.Invoice) (*domain.Invoice, error) {
	if err := s.orderRepo.CreateInvoice(ctx, inv); err != nil {
		return nil, err
	}
	return s.orderRepo.GetInvoiceByID(ctx, inv.ID)
}

func (s *ProcurementService) GetInvoiceByID(ctx context.Context, id string) (*domain.Invoice, error) {
	return s.orderRepo.GetInvoiceByID(ctx, id)
}

func (s *ProcurementService) ListInvoices(ctx context.Context) ([]domain.Invoice, error) {
	return s.orderRepo.ListInvoices(ctx)
}
