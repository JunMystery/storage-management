package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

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

	if err := locRepo.Delete(ctx, locID); err != nil {
		t.Fatalf("failed to delete location: %v", err)
	}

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
