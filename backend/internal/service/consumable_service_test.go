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

	spool := "spool"
	itemID := uuid.NewString()
	if err := itemRepo.Create(ctx, &domain.Item{
		ID:            itemID,
		SKU:           "CAT6-305M",
		Name:          "Cat6 Bulk Spool",
		UnitOfMeasure: "m",
		PackageUnit:   &spool,
		PackageSize:   305,
	}); err != nil {
		t.Fatalf("failed to create test item: %v", err)
	}

	if err := itemRepo.SetBalance(ctx, itemID, locID, 50.5, 0); err != nil {
		t.Fatalf("failed to set initial balance: %v", err)
	}

	// Try deducting more than available (60m)
	err := consumableService.AdjustStock(ctx, itemID, locID, -60, "tester", "overselling")
	if err != domain.ErrInsufficientBalance {
		t.Fatalf("expected ErrInsufficientBalance, got %v", err)
	}

	// Deduct valid decimal length (18.5m)
	if err := consumableService.IssueStock(ctx, itemID, locID, 18.5, "tester", "cable run", "WO-101", "SRV-01"); err != nil {
		t.Fatalf("failed to issue 18.5m: %v", err)
	}

	bal, err := itemRepo.GetBalance(ctx, itemID, locID)
	if err != nil || bal.QuantityOnHand != 32.0 {
		t.Fatalf("expected balance to remain 32.0, got %.2f (err: %v)", bal.QuantityOnHand, err)
	}
}
