package service

import (
	"context"
	"testing"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestProcurementService_BatchIntakePO(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	// Seed user and location for foreign keys
	_, err := db.ExecContext(ctx, `INSERT INTO users (id, username, email, password_hash, full_name, role, is_active, created_at, updated_at) VALUES ('admin-1', 'admin', 'admin@example.com', 'hash', 'Admin', 'admin', 1, datetime('now'), datetime('now'))`)
	if err != nil {
		t.Fatalf("failed to insert test user: %v", err)
	}

	locRepo := sqlite.NewLocationRepo(db)
	err = locRepo.Create(ctx, &domain.Location{
		ID:           "loc-room-a",
		Name:         "Room A",
		LocationType: "room",
		IsActive:     true,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	})
	if err != nil {
		t.Fatalf("failed to create test location: %v", err)
	}

	orderRepo := sqlite.NewOrderRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	activityRepo := sqlite.NewOrderActivityRepo(db)
	procService := NewProcurementService(orderRepo, itemRepo, ledgerRepo, assetRepo, activityRepo)

	// Create test consumable item
	consumableID := uuid.New().String()
	err = itemRepo.Create(ctx, &domain.Item{
		ID:           consumableID,
		Name:         "CAT6 Cable Box",
		SKU:          "CBL-CAT6-01",
		IsSerialized: false,
		CreatedAt:    time.Now(),
	})
	if err != nil {
		t.Fatalf("failed to create consumable item: %v", err)
	}

	// Create test serialized hardware item
	hardwareID := uuid.New().String()
	err = itemRepo.Create(ctx, &domain.Item{
		ID:           hardwareID,
		Name:         "Cisco Switch 24P",
		SKU:          "SW-CS24-01",
		IsSerialized: true,
		CreatedAt:    time.Now(),
	})
	if err != nil {
		t.Fatalf("failed to create hardware item: %v", err)
	}

	orderItemID1 := uuid.New().String()
	orderItemID2 := uuid.New().String()

	order, err := procService.CreateOrder(ctx, &domain.Order{
		OrderNumber: "PO-BATCH-001",
		OrderType:   domain.OrderTypeInboundPO,
		Items: []domain.OrderItem{
			{
				ID:                orderItemID1,
				ItemID:            consumableID,
				ItemName:          "CAT6 Cable Box",
				ItemSKU:           "CBL-CAT6-01",
				IsSerialized:      false,
				QuantityRequested: 5,
				UnitPrice:         50.0,
			},
			{
				ID:                orderItemID2,
				ItemID:            hardwareID,
				ItemName:          "Cisco Switch 24P",
				ItemSKU:           "SW-CS24-01",
				IsSerialized:      true,
				QuantityRequested: 2,
				UnitPrice:         500.0,
			},
		},
	})
	if err != nil {
		t.Fatalf("failed to create PO: %v", err)
	}

	// Approve PO
	if err := procService.ApproveOrder(ctx, order.ID, "admin-1"); err != nil {
		t.Fatalf("failed to approve PO: %v", err)
	}

	targetLoc := "loc-room-a"
	intakeReq := domain.BatchPOIntakeRequest{
		OrderID: order.ID,
		Notes:   "Test batch intake arrival",
		Lines: []domain.StagedLineIntakeInput{
			{
				OrderItemID:      orderItemID1,
				ItemSKU:          "CBL-CAT6-01",
				Quantity:         5,
				TargetLocationID: targetLoc,
			},
			{
				OrderItemID:      orderItemID2,
				ItemSKU:          "SW-CS24-01",
				Quantity:         2,
				TargetLocationID: targetLoc,
				SerialNumbers:    []string{"SN-CISCO-001", "SN-CISCO-002"},
				AssetTagPrefix:   "NET",
			},
		},
	}

	res, err := procService.BatchIntakePO(ctx, intakeReq, "admin-1")
	if err != nil {
		t.Fatalf("BatchIntakePO failed: %v", err)
	}

	if res.ReceivedItemsCount != 7 {
		t.Errorf("expected 7 items received, got %d", res.ReceivedItemsCount)
	}
	if res.CreatedAssetsCount != 2 {
		t.Errorf("expected 2 assets created, got %d", res.CreatedAssetsCount)
	}
	if res.OrderStatus != string(domain.OrderStatusCompleted) {
		t.Errorf("expected order status completed, got %s", res.OrderStatus)
	}

	// Verify consumable balance
	bal, err := itemRepo.GetBalance(ctx, consumableID, targetLoc)
	if err != nil || bal.QuantityOnHand != 5 {
		t.Fatalf("expected 5 cables on hand, got %v (err: %v)", bal, err)
	}

	// Verify serialized asset creation
	asset1, err := assetRepo.GetBySerialNumber(ctx, "SN-CISCO-001")
	if err != nil || asset1 == nil {
		t.Fatalf("expected asset SN-CISCO-001 to exist, err: %v", err)
	}
	if asset1.Status != domain.AssetStatusInStock {
		t.Errorf("expected asset status in_stock, got %s", asset1.Status)
	}
}
