package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (s *ProcurementService) GenerateAdHocPO(ctx context.Context, req domain.GenerateAdHocPORequest, userID string) (*domain.Order, error) {
	if req.Quantity <= 0 {
		return nil, errors.New("quantity must be at least 1")
	}

	var item *domain.Item
	if req.ItemSKU != "" && s.itemRepo != nil {
		item, _ = s.itemRepo.GetBySKU(ctx, req.ItemSKU)
	}

	itemID := uuid.NewString()
	itemName := req.ItemName
	itemSKU := req.ItemSKU

	if item != nil {
		itemID = item.ID
		if itemName == "" {
			itemName = item.Name
		}
	} else if s.itemRepo != nil {
		if itemName == "" {
			itemName = "Hardware Device (" + itemSKU + ")"
		}
		if itemSKU == "" {
			itemSKU = fmt.Sprintf("SKU-%s", strings.ToUpper(uuid.NewString()[:8]))
		}
		newItem := &domain.Item{
			ID:            itemID,
			SKU:           itemSKU,
			Name:          itemName,
			Category:      "hardware",
			IsSerialized:  true,
			UnitOfMeasure: "ea",
			MinStockAlert: 0,
			MaxStockLevel: 100,
			CreatedAt:     time.Now().UTC(),
		}
		_ = s.itemRepo.Create(ctx, newItem)
	}

	orderID := uuid.NewString()
	orderNum := fmt.Sprintf("PO-ADHOC-%s-%s", time.Now().Format("20060102"), strings.ToUpper(uuid.NewString()[:6]))

	order := &domain.Order{
		ID:               orderID,
		OrderNumber:      orderNum,
		OrderType:        domain.OrderTypeInboundPO,
		Status:           domain.OrderStatusApproved,
		ApprovedByUserID: &userID,
		TargetLocationID: &req.LocationID,
		Notes:            req.Notes,
		Items: []domain.OrderItem{
			{
				ID:                uuid.NewString(),
				OrderID:           orderID,
				ItemID:            itemID,
				ItemName:          itemName,
				ItemSKU:           itemSKU,
				QuantityRequested: req.Quantity,
				QuantityFulfilled: 0,
				UnitPrice:         req.UnitPrice,
				Subtotal:          float64(req.Quantity) * req.UnitPrice,
				Status:            "approved",
				CreatedAt:         time.Now().UTC(),
			},
		},
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
	}

	if err := s.orderRepo.CreateOrder(ctx, order); err != nil {
		return nil, fmt.Errorf("failed to create ad-hoc PO: %w", err)
	}
	return s.orderRepo.GetOrderByID(ctx, orderID)
}

func (s *ProcurementService) BatchReceiveAssets(
	ctx context.Context,
	req domain.BatchReceiveAssetsRequest,
	userID string,
) (*domain.BatchReceiveAssetsResponse, error) {
	count := len(req.SerialNumbers)
	if count == 0 {
		return nil, errors.New("at least one serial number must be provided")
	}

	order, err := s.orderRepo.GetOrderByID(ctx, req.OrderID)
	if err != nil {
		return nil, fmt.Errorf("order not found: %w", err)
	}

	var targetItem *domain.OrderItem
	for i := range order.Items {
		if order.Items[i].ID == req.OrderItemID || (req.OrderItemID == "" && len(order.Items) == 1) {
			targetItem = &order.Items[i]
			break
		}
	}
	if targetItem == nil {
		return nil, errors.New("valid PO line item required")
	}

	remaining := targetItem.QuantityRequested - targetItem.QuantityFulfilled
	if count > remaining {
		return nil, fmt.Errorf("received count (%d) exceeds remaining unfulfilled count of %d", count, remaining)
	}

	locID := req.TargetLocationID
	if locID == "" && order.TargetLocationID != nil {
		locID = *order.TargetLocationID
	}
	if locID == "" {
		return nil, errors.New("target storage location is required")
	}

	seenSN := make(map[string]bool)
	cleanSNs := make([]string, 0, count)
	for _, sn := range req.SerialNumbers {
		trimmed := strings.TrimSpace(sn)
		if trimmed == "" {
			continue
		}
		if seenSN[trimmed] {
			return nil, fmt.Errorf("duplicate serial number within batch: %s", trimmed)
		}
		seenSN[trimmed] = true
		if s.assetRepo != nil {
			if existing, _ := s.assetRepo.GetBySerialNumber(ctx, trimmed); existing != nil {
				return nil, fmt.Errorf("serial number '%s' is already registered on asset %s", trimmed, existing.AssetTag)
			}
		}
		cleanSNs = append(cleanSNs, trimmed)
	}

	if len(cleanSNs) == 0 {
		return nil, errors.New("no valid serial numbers provided")
	}

	prefix := req.AssetTagPrefix
	if prefix == "" {
		prefix = "AST-"
	}
	if !strings.HasSuffix(prefix, "-") {
		prefix += "-"
	}

	now := time.Now().UTC()
	var warrantyTime *time.Time
	if req.WarrantyExpiry != nil && *req.WarrantyExpiry != "" {
		if parsed, err := time.Parse("2006-01-02", *req.WarrantyExpiry); err == nil {
			warrantyTime = &parsed
		}
	}

	createdIDs := make([]string, 0, len(cleanSNs))
	createdTags := make([]string, 0, len(cleanSNs))

	for i, sn := range cleanSNs {
		assetID := uuid.NewString()
		assetTag := fmt.Sprintf("%s%s-%s", prefix, time.Now().Format("06"), strings.ToUpper(uuid.NewString()[:6]))

		mfg := req.Manufacturer
		if mfg == "" {
			mfg = "Generic"
		}
		model := req.ModelName
		if model == "" {
			model = targetItem.ItemName
		}
		devType := req.DeviceType
		if devType == "" {
			devType = "server"
		}
		uHeight := req.FormFactorU
		if uHeight <= 0 {
			uHeight = 1
		}

		asset := &domain.Asset{
			ID:             assetID,
			ItemID:         &targetItem.ItemID,
			AssetTag:       assetTag,
			SerialNumber:   sn,
			Barcode:        fmt.Sprintf("BC-%s", assetTag),
			Manufacturer:   mfg,
			ModelName:      model,
			DeviceType:     devType,
			FormFactorU:    uHeight,
			RackUnitHeight: uHeight,
			RackFace:       "front",
			PowerWatts:     req.PowerWatts,
			LocationID:     &locID,
			Status:         domain.AssetStatusInStock,
			Condition:      "new",
			PurchaseDate:   &now,
			PurchaseCost:   &req.PurchaseCost,
			WarrantyExpiry: warrantyTime,
			Notes:          fmt.Sprintf("Inbound PO %s (#%d/%d) — %s", order.OrderNumber, i+1, len(cleanSNs), req.Notes),
			CreatedAt:      now,
			UpdatedAt:      now,
		}

		if s.assetRepo != nil {
			if err := s.assetRepo.Create(ctx, asset); err != nil {
				return nil, fmt.Errorf("failed to create asset for SN %s: %w", sn, err)
			}
		}

		if s.ledgerRepo != nil {
			ledgerEntry := &domain.MovementLedgerEntry{
				ID:             uuid.NewString(),
				MovementType:   domain.MovementInbound,
				AssetID:        &assetID,
				DestLocationID: &locID,
				Quantity:       1,
				OrderID:        &order.ID,
				PerformedBy:    userID,
				Notes:          fmt.Sprintf("PO Inbound: %s (SN: %s, Tag: %s)", order.OrderNumber, sn, assetTag),
				Timestamp:      now,
			}
			_ = s.ledgerRepo.Record(ctx, ledgerEntry)
		}

		createdIDs = append(createdIDs, assetID)
		createdTags = append(createdTags, assetTag)
	}

	_ = s.orderRepo.IncrementItemFulfillment(ctx, targetItem.ID, len(cleanSNs))

	refreshed, _ := s.orderRepo.GetOrderByID(ctx, order.ID)
	allDone := true
	if refreshed != nil {
		for _, it := range refreshed.Items {
			if it.QuantityFulfilled < it.QuantityRequested {
				allDone = false
				break
			}
		}
		if allDone {
			_ = s.orderRepo.UpdateOrderStatus(ctx, order.ID, domain.OrderStatusCompleted)
		} else {
			_ = s.orderRepo.UpdateOrderStatus(ctx, order.ID, domain.OrderStatusInProgress)
		}
	}

	statusStr := string(domain.OrderStatusInProgress)
	if allDone {
		statusStr = string(domain.OrderStatusCompleted)
	}

	return &domain.BatchReceiveAssetsResponse{
		CreatedAssetsCount: len(createdIDs),
		AssetIDs:           createdIDs,
		AssetTags:          createdTags,
		OrderID:            order.ID,
		OrderStatus:        statusStr,
	}, nil
}
