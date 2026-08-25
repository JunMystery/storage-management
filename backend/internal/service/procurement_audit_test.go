package service

import (
	"context"
	"os"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func setupServiceTestDB(t *testing.T) *sqlite.DB {
	db, err := sqlite.Open(":memory:")
	if err != nil {
		t.Fatalf("failed to open memory db: %v", err)
	}

	migrationBytes, err := os.ReadFile("../../migrations/001_initial_schema.sql")
	if err != nil {
		t.Fatalf("failed to read migration file: %v", err)
	}

	if err := db.Migrate(context.Background(), string(migrationBytes)); err != nil {
		t.Fatalf("migration failed: %v", err)
	}
	return db
}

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

	// Scan the SFP item by SKU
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

	// Attempt to create order with client-supplied 'approved' status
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

func TestUserService_SelfAndLastAdminProtection(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	userRepo := sqlite.NewUserRepo(db)
	authService := NewAuthService(userRepo, "secret-key", 24)
	userService := NewUserService(userRepo, authService)

	adminID := uuid.NewString()
	_ = userRepo.Create(ctx, &domain.User{
		ID:           adminID,
		Username:     "rootadmin",
		Email:        "root@admin.local",
		PasswordHash: "hash",
		Role:         domain.RoleAdmin,
		IsActive:     true,
	})

	// 1. Test Self-Deletion Prevention
	if err := userService.DeleteUser(ctx, adminID, adminID); err == nil {
		t.Fatalf("expected error deleting self, got nil")
	}

	// 2. Test Last-Admin Deletion Prevention
	otherCallerID := uuid.NewString()
	if err := userService.DeleteUser(ctx, adminID, otherCallerID); err == nil {
		t.Fatalf("expected error deleting last active administrator, got nil")
	}

	// 3. Test Last-Admin Deactivation Prevention
	_, err := userService.UpdateUser(ctx, UpdateUserInput{
		ID:       adminID,
		IsActive: false,
		Role:     domain.RoleAdmin,
	})
	if err == nil {
		t.Fatalf("expected error deactivating last active administrator, got nil")
	}
}

func TestConsumableService_AtomicInsufficientBalance(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	locRepo := sqlite.NewLocationRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	consumableService := NewConsumableService(itemRepo, ledgerRepo)

	locID := uuid.NewString()
	if err := locRepo.Create(ctx, &domain.Location{
		ID:           locID,
		Name:         "Main Warehouse",
		Code:         "WH-01",
		LocationType: "room",
		IsActive:     true,
	}); err != nil {
		t.Fatalf("failed to create test location: %v", err)
	}

	itemID := uuid.NewString()
	if err := itemRepo.Create(ctx, &domain.Item{
		ID:            itemID,
		SKU:           "TEST-CABLE",
		Name:          "Test Cable",
		UnitOfMeasure: "pcs",
	}); err != nil {
		t.Fatalf("failed to create test item: %v", err)
	}

	// Initial stock: 5
	if err := itemRepo.SetBalance(ctx, itemID, locID, 5, 0); err != nil {
		t.Fatalf("failed to set initial balance: %v", err)
	}

	// Deduct 10 (exceeds balance of 5)
	err := consumableService.AdjustStock(ctx, itemID, locID, -10, "tester", "overselling")
	if err != domain.ErrInsufficientBalance {
		t.Fatalf("expected ErrInsufficientBalance, got %v", err)
	}

	// Verify balance remains 5
	bal, err := itemRepo.GetBalance(ctx, itemID, locID)
	if err != nil || bal.QuantityOnHand != 5 {
		t.Fatalf("expected balance to remain 5, got %d (err: %v)", bal.QuantityOnHand, err)
	}
}

func TestLocationRepo_DeleteResetsAssetCoordinates(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	locRepo := sqlite.NewLocationRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)

	locID := uuid.NewString()
	if err := locRepo.Create(ctx, &domain.Location{
		ID:            locID,
		Name:          "Server Rack 01",
		LocationType:  "rack",
		CapacityTotal: 42,
		IDPath:        "/" + locID,
		NamePath:      "/Server Rack 01",
		IsActive:      true,
	}); err != nil {
		t.Fatalf("failed to create test rack location: %v", err)
	}

	uStart := 10
	assetID := uuid.NewString()
	if err := assetRepo.Create(ctx, &domain.Asset{
		ID:             assetID,
		AssetTag:       "SRV-RACK-01",
		SerialNumber:   "SN-RACK-01",
		Manufacturer:   "Dell",
		ModelName:      "PowerEdge R640",
		DeviceType:     "server",
		LocationID:     &locID,
		RackUnitStart:  &uStart,
		RackUnitHeight: 1,
		RackFace:       "front",
		Status:         domain.AssetStatusDeployed,
	}); err != nil {
		t.Fatalf("failed to create deployed asset: %v", err)
	}

	// Delete the location
	if err := locRepo.Delete(ctx, locID); err != nil {
		t.Fatalf("failed to delete location: %v", err)
	}

	// Verify asset state is gracefully reset to in_stock with nil location and coordinates
	asset, err := assetRepo.GetByID(ctx, assetID)
	if err != nil {
		t.Fatalf("failed to retrieve asset after location deletion: %v", err)
	}
	if asset.LocationID != nil {
		t.Fatalf("expected LocationID to be nil, got: %v", *asset.LocationID)
	}
	if asset.RackUnitStart != nil {
		t.Fatalf("expected RackUnitStart to be nil, got: %v", *asset.RackUnitStart)
	}
	if asset.Status != domain.AssetStatusInStock {
		t.Fatalf("expected Status to be in_stock, got: %v", asset.Status)
	}
}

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
