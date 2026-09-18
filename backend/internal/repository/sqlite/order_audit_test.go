package sqlite

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func TestOrderAndAuditRepositories(t *testing.T) {
	ctx := context.Background()
	db := setupTestDB(t)
	defer db.Close()

	locRepo := NewLocationRepo(db)
	itemRepo := NewItemRepo(db)
	assetRepo := NewAssetRepo(db)
	userRepo := NewUserRepo(db)
	orderRepo := NewOrderRepo(db)
	auditRepo := NewAuditRepo(db)

	// Create prerequisite user & location & item
	userID := uuid.NewString()
	if err := userRepo.Create(ctx, &domain.User{
		ID:           userID,
		Username:     "auditor",
		Email:        "auditor@test.local",
		PasswordHash: "hash",
		FullName:     "Lead Auditor",
		Role:         domain.RoleAdmin,
		IsActive:     true,
	}); err != nil {
		t.Fatalf("failed to create test user: %v", err)
	}

	locID := uuid.NewString()
	if err := locRepo.Create(ctx, &domain.Location{
		ID:           locID,
		Name:         "Room 101",
		Code:         "RM101",
		LocationType: "room",
		IsActive:     true,
	}); err != nil {
		t.Fatalf("failed to create test location: %v", err)
	}

	itemID := uuid.NewString()
	if err := itemRepo.Create(ctx, &domain.Item{
		ID:            itemID,
		SKU:           "CAT6-BLUE-1M",
		Name:          "Cat6 Ethernet Cable 1m",
		Category:      "cables",
		UnitOfMeasure: "pcs",
	}); err != nil {
		t.Fatalf("failed to create test item: %v", err)
	}

	assetID := uuid.NewString()
	if err := assetRepo.Create(ctx, &domain.Asset{
		ID:           assetID,
		AssetTag:     "SRV-001",
		SerialNumber: "SN123456",
		Barcode:      "BAR-SRV-001",
		Manufacturer: "Dell",
		ModelName:    "PowerEdge R740",
		DeviceType:   "server",
		LocationID:   &locID,
		RackFace:     "front",
		Status:       domain.AssetStatusDeployed,
		Condition:    "good",
	}); err != nil {
		t.Fatalf("failed to create test asset: %v", err)
	}

	// 1. Test Invoice Creation & Listing
	inv := &domain.Invoice{
		InvoiceNumber: "INV-2026-001",
		InvoiceType:   domain.InvoiceTypeVendorPurchase,
		EntityName:    "Dell Technologies",
		TotalAmount:   15000.00,
		TaxAmount:     1500.00,
		Currency:      "USD",
		PaymentStatus: domain.PaymentStatusUnpaid,
	}
	if err := orderRepo.CreateInvoice(ctx, inv); err != nil {
		t.Fatalf("failed to create invoice: %v", err)
	}
	invoices, err := orderRepo.ListInvoices(ctx)
	if err != nil || len(invoices) == 0 {
		t.Fatalf("failed to list invoices: %v", err)
	}

	// 2. Test Order Creation & Fulfillment
	order := &domain.Order{
		OrderNumber:      "PO-2026-001",
		OrderType:        domain.OrderTypeInboundPO,
		Status:           domain.OrderStatusPendingApproval,
		InvoiceID:        &inv.ID,
		TargetLocationID: &locID,
		Items: []domain.OrderItem{
			{
				ItemID:            itemID,
				QuantityRequested: 50,
				UnitPrice:         3.50,
			},
		},
	}
	if err := orderRepo.CreateOrder(ctx, order); err != nil {
		t.Fatalf("failed to create order: %v", err)
	}

	fetchedOrder, err := orderRepo.GetOrderByID(ctx, order.ID)
	if err != nil || len(fetchedOrder.Items) != 1 {
		t.Fatalf("failed to get order: %v", err)
	}

	// Verify ListOrders populates line items
	orders, err := orderRepo.ListOrders(ctx, nil, nil, nil)
	if err != nil || len(orders) == 0 {
		t.Fatalf("failed to list orders: %v", err)
	}
	foundOrder := false
	for _, o := range orders {
		if o.ID == order.ID {
			foundOrder = true
			if len(o.Items) != 1 {
				t.Fatalf("expected 1 line item in listed order, got %d", len(o.Items))
			}
			if o.Items[0].QuantityRequested != 50 || o.Items[0].UnitPrice != 3.50 {
				t.Fatalf("item data mismatch in listed order: %+v", o.Items[0])
			}
		}
	}
	if !foundOrder {
		t.Fatalf("created order not found in ListOrders")
	}

	// Increment Fulfillment
	if err := orderRepo.IncrementItemFulfillment(ctx, fetchedOrder.Items[0].ID, 20); err != nil {
		t.Fatalf("failed to increment fulfillment: %v", err)
	}
	updatedOrder, _ := orderRepo.GetOrderByID(ctx, order.ID)
	if updatedOrder.Items[0].QuantityFulfilled != 20 {
		t.Fatalf("expected fulfillment 20, got %d", updatedOrder.Items[0].QuantityFulfilled)
	}

	// 3. Test Cycle Count Creation & Scan Recording
	cc := &domain.CycleCount{
		CountNumber:      "AUD-2026-001",
		TargetLocationID: &locID,
		Status:           domain.CycleCountStatusInProgress,
		AuditedByUserID:  userID,
		Items: []domain.CycleCountItem{
			{
				AssetID:          &assetID,
				ExpectedQty:      1,
				CountedQty:       0,
				Discrepancy:      -1,
				ResolutionStatus: domain.CycleCountItemStatusPending,
			},
		},
	}
	if err := auditRepo.CreateCycleCount(ctx, cc); err != nil {
		t.Fatalf("failed to create cycle count: %v", err)
	}

	if err := auditRepo.RecordScan(ctx, cc.ID, &assetID, nil, nil, 1, "Verified on rack"); err != nil {
		t.Fatalf("failed to record scan: %v", err)
	}

	refreshedCC, err := auditRepo.GetCycleCountByID(ctx, cc.ID)
	if err != nil || len(refreshedCC.Items) != 1 {
		t.Fatalf("failed to get cycle count: %v", err)
	}
	if refreshedCC.Items[0].CountedQty != 1 || refreshedCC.Items[0].Discrepancy != 0 {
		t.Fatalf("expected matched count, got counted=%d discrepancy=%d",
			refreshedCC.Items[0].CountedQty, refreshedCC.Items[0].Discrepancy)
	}
}
