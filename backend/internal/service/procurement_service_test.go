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
	activityRepo := sqlite.NewOrderActivityRepo(db)

	procService := NewProcurementService(orderRepo, itemRepo, ledgerRepo, assetRepo, activityRepo)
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

	if err := procService.ReceiveOrderItem(ctx, order.ID, order.Items[0].ID, 10, locID, userID, nil); err != nil {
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

	// 2. Test Batch Serialized Asset Inbound against Ad-Hoc PO
	adhocPO, err := procService.GenerateAdHocPO(ctx, domain.GenerateAdHocPORequest{
		ItemSKU:    "SRV-R750",
		ItemName:   "Dell PowerEdge R750",
		Quantity:   3,
		UnitPrice:  4500.00,
		LocationID: locID,
		Notes:      "Urgent cluster expansion",
	}, userID)
	if err != nil {
		t.Fatalf("failed to generate ad-hoc PO: %v", err)
	}
	if adhocPO.Status != domain.OrderStatusApproved {
		t.Fatalf("expected ad-hoc PO to be approved, got: %v", adhocPO.Status)
	}

	batchRes, err := procService.BatchReceiveAssets(ctx, domain.BatchReceiveAssetsRequest{
		OrderID:          adhocPO.ID,
		OrderItemID:      adhocPO.Items[0].ID,
		TargetLocationID: locID,
		SerialNumbers:    []string{"SN-TEST-001", "SN-TEST-002", "SN-TEST-003"},
		AssetTagPrefix:   "SRV-",
		Manufacturer:     "Dell EMC",
		ModelName:        "PowerEdge R750",
		DeviceType:       "server",
		FormFactorU:      2,
		PowerWatts:       750,
		PurchaseCost:     4500.00,
		Notes:            "Cluster node batch",
	}, userID)
	if err != nil {
		t.Fatalf("failed to batch receive assets: %v", err)
	}

	if batchRes.CreatedAssetsCount != 3 {
		t.Fatalf("expected 3 assets created, got %d", batchRes.CreatedAssetsCount)
	}

	// Verify assets in repo
	for _, sn := range []string{"SN-TEST-001", "SN-TEST-002", "SN-TEST-003"} {
		a, err := assetRepo.GetBySerialNumber(ctx, sn)
		if err != nil || a == nil {
			t.Fatalf("expected asset with SN %s to exist in DB", sn)
		}
		if a.Manufacturer != "Dell EMC" || a.FormFactorU != 2 || a.Status != domain.AssetStatusInStock {
			t.Fatalf("mismatched asset properties on SN %s: %+v", sn, a)
		}
	}

	// 3. Test Audit Workflow: Start -> Record Scan -> Reconcile
	cc, err := auditService.StartCycleCount(ctx, StartAuditInput{
		TargetLocationID: &locID,
		ScopeType:        "location",
		Notes:            "Q3 Audit",
	}, userID)
	if err != nil {
		t.Fatalf("failed to start cycle count: %v", err)
	}

	scannedCC, err := auditService.RecordScan(ctx, cc.ID, "SFP-10G-SR", nil, "Box of 1 scanned", nil, nil)
	if err != nil {
		t.Fatalf("failed to record scan: %v", err)
	}
	if len(scannedCC.Items) == 0 {
		t.Fatalf("expected items in cycle count")
	}

	reconciledCC, err := auditService.FinalizeAndComplete(ctx, cc.ID, userID, "Audit completed")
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
	assetRepo := sqlite.NewAssetRepo(db)
	activityRepo := sqlite.NewOrderActivityRepo(db)
	procService := NewProcurementService(orderRepo, itemRepo, ledgerRepo, assetRepo, activityRepo)

	order, err := procService.CreateOrder(ctx, &domain.Order{
		OrderNumber: "PO-FORCED-01",
		OrderType:   domain.OrderTypeInboundPO,
		Status:      domain.OrderStatusApproved,
	})
	if err != nil {
		t.Fatalf("failed to create order: %v", err)
	}

	if order.Status != domain.OrderStatusPendingApproval && order.Status != domain.OrderStatusDraft {
		t.Fatalf("security violation: expected forced initial status %v or %v, got %v", domain.OrderStatusPendingApproval, domain.OrderStatusDraft, order.Status)
	}
}
