package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestProcurementAndAuditServices(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	locRepo := sqlite.NewLocationRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	userRepo := sqlite.NewUserRepo(db)
	orderRepo := sqlite.NewOrderRepo(db)
	auditRepo := sqlite.NewAuditRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)

	procService := NewProcurementService(orderRepo, itemRepo, ledgerRepo)
	auditService := NewAuditService(auditRepo, assetRepo, itemRepo, ledgerRepo)

	userID := uuid.NewString()
	_ = userRepo.Create(ctx, &domain.User{
		ID:           userID,
		Username:     "tech1",
		Email:        "tech1@local.lan",
		PasswordHash: "pw",
		Role:         domain.RoleAdmin,
		IsActive:     true,
	})

	locID := uuid.NewString()
	_ = locRepo.Create(ctx, &domain.Location{
		ID:           locID,
		Name:         "Staging Floor",
		Code:         "STG-01",
		LocationType: "room",
		IsActive:     true,
	})

	itemID := uuid.NewString()
	_ = itemRepo.Create(ctx, &domain.Item{
		ID:            itemID,
		SKU:           "SFP-10G-SR",
		Name:          "10G SFP+ Transceiver",
		Category:      "optics",
		UnitOfMeasure: "pcs",
	})

	// 1. Test Order Workflow: Create -> Approve -> Receive
	order, err := procService.CreateOrder(ctx, &domain.Order{
		OrderNumber:      "PO-TEST-100",
		OrderType:        domain.OrderTypeInboundPO,
		TargetLocationID: &locID,
		Items: []domain.OrderItem{
			{
				ItemID:            itemID,
				QuantityRequested: 10,
				UnitPrice:         45.00,
			},
		},
	})
	if err != nil {
		t.Fatalf("failed to create order: %v", err)
	}

	if err := procService.ApproveOrder(ctx, order.ID, userID); err != nil {
		t.Fatalf("failed to approve order: %v", err)
	}

	if err := procService.ReceiveOrderItem(ctx, order.ID, order.Items[0].ID, 10, locID, userID); err != nil {
		t.Fatalf("failed to receive order item: %v", err)
	}

	completedOrder, err := procService.GetOrderByID(ctx, order.ID)
	if err != nil || completedOrder.Status != domain.OrderStatusCompleted {
		t.Fatalf("expected order completed, got status: %v", completedOrder.Status)
	}

	// Verify balance was credited
	bal, err := itemRepo.GetBalance(ctx, itemID, locID)
	if err != nil || bal.QuantityOnHand != 10 {
		t.Fatalf("expected balance on hand 10, got: %v", bal)
	}

	// 2. Test Audit Workflow: Start -> Record Scan -> Reconcile
	cc, err := auditService.StartCycleCount(ctx, locID, userID, "Q3 Audit")
	if err != nil {
		t.Fatalf("failed to start cycle count: %v", err)
	}

	scannedCC, err := auditService.RecordScan(ctx, cc.ID, "SFP-10G-SR", "Box of 1 scanned")
	if err != nil {
		t.Fatalf("failed to record scan: %v", err)
	}
	if len(scannedCC.Items) == 0 {
		t.Fatalf("expected items in cycle count")
	}

	reconciledCC, err := auditService.ReconcileAndComplete(ctx, cc.ID, userID, "Audit completed")
	if err != nil || reconciledCC.Status != domain.CycleCountStatusCompleted {
		t.Fatalf("expected cycle count completed, got: %v", reconciledCC.Status)
	}
}

func TestProcurementService_ForcedInitialStatus(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	orderRepo := sqlite.NewOrderRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	procService := NewProcurementService(orderRepo, itemRepo, ledgerRepo)

	order, err := procService.CreateOrder(ctx, &domain.Order{
		OrderNumber: "PO-FORCED-01",
		OrderType:   domain.OrderTypeInboundPO,
		Status:      domain.OrderStatusApproved,
	})
	if err != nil {
		t.Fatalf("failed to create order: %v", err)
	}

	if order.Status != domain.OrderStatusPendingApproval {
		t.Fatalf("security violation: expected forced status %v, got %v", domain.OrderStatusPendingApproval, order.Status)
	}
}
