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
