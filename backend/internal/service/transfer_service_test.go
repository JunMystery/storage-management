package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestTransferService_ExecuteBatchTransfer_DepartmentValidation(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	orderRepo := sqlite.NewOrderRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	locRepo := sqlite.NewLocationRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)

	transferSvc := NewTransferService(orderRepo, assetRepo, itemRepo, locRepo, ledgerRepo)

	// Setup locations
	locSource := &domain.Location{
		ID:           uuid.NewString(),
		Name:         "Rack A1",
		Code:         "LOC-A1",
		Barcode:      "BC-LOC-A1",
		LocationType: domain.LocationTypeRack,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := locRepo.Create(ctx, locSource); err != nil {
		t.Fatalf("failed to create locSource: %v", err)
	}

	locDest := &domain.Location{
		ID:           uuid.NewString(),
		Name:         "Rack B2",
		Code:         "LOC-B2",
		Barcode:      "BC-LOC-B2",
		LocationType: domain.LocationTypeRack,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := locRepo.Create(ctx, locDest); err != nil {
		t.Fatalf("failed to create locDest: %v", err)
	}

	deptSec := "dept-sec"
	deptInfra := "dept-infra"

	deptRepo := sqlite.NewDepartmentRepo(db)
	_ = deptRepo.Create(ctx, &domain.Department{
		ID:        deptSec,
		Code:      "SEC",
		Name:      "Security",
		IsActive:  true,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	})
	_ = deptRepo.Create(ctx, &domain.Department{
		ID:        deptInfra,
		Code:      "INFRA",
		Name:      "Infrastructure",
		IsActive:  true,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	})

	userRepo := sqlite.NewUserRepo(db)
	_ = userRepo.Create(ctx, &domain.User{
		ID:           "test-user",
		Username:     "tester",
		PasswordHash: "hash",
		FullName:     "Test Operator",
		Role:         domain.RoleAdmin,
		IsActive:     true,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	})

	// Create asset 1 (dept-sec)
	asset1 := &domain.Asset{
		ID:           uuid.NewString(),
		AssetTag:     "AST-SEC-001",
		SerialNumber: "SN-SEC-001",
		Manufacturer: "Dell",
		ModelName:    "R740",
		DeviceType:   "Server",
		RackFace:     domain.RackFaceFront,
		Status:       domain.AssetStatusInStock,
		LocationID:   &locSource.ID,
		DepartmentID: &deptSec,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := assetRepo.Create(ctx, asset1); err != nil {
		t.Fatalf("failed to create asset1: %v", err)
	}

	// Create asset 2 (dept-infra)
	asset2 := &domain.Asset{
		ID:           uuid.NewString(),
		AssetTag:     "AST-INF-001",
		SerialNumber: "SN-INF-001",
		Manufacturer: "Cisco",
		ModelName:    "C9300",
		DeviceType:   "Switch",
		RackFace:     domain.RackFaceFront,
		Status:       domain.AssetStatusInStock,
		LocationID:   &locSource.ID,
		DepartmentID: &deptInfra,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := assetRepo.Create(ctx, asset2); err != nil {
		t.Fatalf("failed to create asset2: %v", err)
	}

	// Create asset 3 (dept-sec)
	asset3 := &domain.Asset{
		ID:           uuid.NewString(),
		AssetTag:     "AST-SEC-002",
		SerialNumber: "SN-SEC-002",
		Manufacturer: "Dell",
		ModelName:    "R740",
		DeviceType:   "Server",
		RackFace:     domain.RackFaceFront,
		Status:       domain.AssetStatusInStock,
		LocationID:   &locSource.ID,
		DepartmentID: &deptSec,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := assetRepo.Create(ctx, asset3); err != nil {
		t.Fatalf("failed to create asset3: %v", err)
	}

	t.Run("Rejects conflicting departments in same batch", func(t *testing.T) {
		req := domain.BatchTransferRequest{
			Reason: "Cross-department test",
			Items: []domain.BatchTransferItemInput{
				{
					EntityType:     "asset",
					EntityID:       asset1.ID,
					DestLocationID: locDest.ID,
					Quantity:       1,
				},
				{
					EntityType:     "asset",
					EntityID:       asset2.ID,
					DestLocationID: locDest.ID,
					Quantity:       1,
				},
			},
		}

		_, err := transferSvc.ExecuteBatchTransfer(ctx, req, "test-user")
		if err == nil {
			t.Fatal("expected error for conflicting departments, got nil")
		}
		if !errors.Is(err, domain.ErrInvalidInput) {
			t.Fatalf("expected ErrInvalidInput, got %v", err)
		}
	})

	t.Run("Allows same department items in same batch", func(t *testing.T) {
		req := domain.BatchTransferRequest{
			Reason: "Same department test",
			Items: []domain.BatchTransferItemInput{
				{
					EntityType:     "asset",
					EntityID:       asset1.ID,
					DestLocationID: locDest.ID,
					Quantity:       1,
				},
				{
					EntityType:     "asset",
					EntityID:       asset3.ID,
					DestLocationID: locDest.ID,
					Quantity:       1,
				},
			},
		}

		res, err := transferSvc.ExecuteBatchTransfer(ctx, req, "test-user")
		if err != nil {
			t.Fatalf("unexpected error for same department batch: %v", err)
		}
		if res.TotalItems != 2 {
			t.Fatalf("expected 2 items, got %d", res.TotalItems)
		}
	})
}
