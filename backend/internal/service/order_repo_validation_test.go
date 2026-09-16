package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestOrderRepo_ValidationAndRounding(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	itemRepo := sqlite.NewItemRepo(db)
	orderRepo := sqlite.NewOrderRepo(db)

	itemID := uuid.NewString()
	if err := itemRepo.Create(ctx, &domain.Item{
		ID:            itemID,
		SKU:           "TEST-ITEM-ROUND",
		Name:          "Test Item Rounding",
		UnitOfMeasure: "pcs",
	}); err != nil {
		t.Fatalf("failed to create item: %v", err)
	}

	// 1. Negative quantity rejected
	err := orderRepo.CreateOrder(ctx, &domain.Order{
		OrderNumber: "PO-INVALID-QTY",
		OrderType:   domain.OrderTypeInboundPO,
		Items: []domain.OrderItem{
			{
				ItemID:            itemID,
				QuantityRequested: -5,
				UnitPrice:         10.0,
			},
		},
	})
	if err == nil {
		t.Fatalf("expected error for negative quantity, got nil")
	}

	// 2. Monetary precision subtotal calculation
	order := &domain.Order{
		OrderNumber: "PO-ROUNDING",
		OrderType:   domain.OrderTypeInboundPO,
		Items: []domain.OrderItem{
			{
				ItemID:            itemID,
				QuantityRequested: 3,
				UnitPrice:         19.999, // 3 * 19.999 = 59.997 -> rounds to 60.00
			},
		},
	}
	if err := orderRepo.CreateOrder(ctx, order); err != nil {
		t.Fatalf("failed to create order: %v", err)
	}

	savedOrder, err := orderRepo.GetOrderByID(ctx, order.ID)
	if err != nil {
		t.Fatalf("failed to retrieve order: %v", err)
	}
	if savedOrder.Items[0].Subtotal != 60.00 {
		t.Fatalf("expected rounded subtotal 60.00, got: %v", savedOrder.Items[0].Subtotal)
	}
}
