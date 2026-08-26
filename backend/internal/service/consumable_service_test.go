package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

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

	if err := itemRepo.SetBalance(ctx, itemID, locID, 5, 0); err != nil {
		t.Fatalf("failed to set initial balance: %v", err)
	}

	err := consumableService.AdjustStock(ctx, itemID, locID, -10, "tester", "overselling")
	if err != domain.ErrInsufficientBalance {
		t.Fatalf("expected ErrInsufficientBalance, got %v", err)
	}

	bal, err := itemRepo.GetBalance(ctx, itemID, locID)
	if err != nil || bal.QuantityOnHand != 5 {
		t.Fatalf("expected balance to remain 5, got %d (err: %v)", bal.QuantityOnHand, err)
	}
}
