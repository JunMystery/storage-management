package service

import (
	"context"
	"testing"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestItemCascadeService_SyncsModelSpecsToAssets(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	cascadeSvc := NewItemCascadeService(assetRepo)

	// 1. Create serialized hardware model
	modelID := uuid.NewString()
	mfg := "Dell"
	modelName := "PowerEdge R650"
	devType := "server"
	item := &domain.Item{
		ID:           modelID,
		Name:         "Dell R650",
		SKU:          "DELL-R650",
		Manufacturer: &mfg,
		ModelName:    &modelName,
		DeviceType:   &devType,
		FormFactorU:  1,
		PowerWatts:   350,
		IsFullDepth:  true,
		IsSerialized: true,
		CreatedAt:    time.Now(),
	}
	if err := itemRepo.Create(ctx, item); err != nil {
		t.Fatalf("failed to create model: %v", err)
	}

	// 2. Create physical asset attached to this model with custom specs
	assetID := uuid.NewString()
	customSpecs := `{"RAM":"128GB DDR4","ExtraNIC":"Mellanox 25G"}`
	asset := &domain.Asset{
		ID:           assetID,
		ItemID:       &modelID,
		AssetTag:     "AST-001",
		SerialNumber: "SN-DELL-001",
		Manufacturer: mfg,
		ModelName:    modelName,
		DeviceType:   devType,
		FormFactorU:  1,
		PowerWatts:   350,
		IsFullDepth:  true,
		SpecsJSON:    customSpecs,
		Status:       domain.AssetStatusInStock,
		RackFace:     "front",
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := assetRepo.Create(ctx, asset); err != nil {
		t.Fatalf("failed to create asset: %v", err)
	}

	// 3. Update model specs (upgrade to 2U, 750W, FullDepth = false, Manufacturer = "Dell Enterprise")
	updatedMfg := "Dell Enterprise"
	updatedModel := "PowerEdge R650 Max"
	item.Manufacturer = &updatedMfg
	item.ModelName = &updatedModel
	item.FormFactorU = 2
	item.PowerWatts = 750
	item.IsFullDepth = false

	if err := itemRepo.Update(ctx, item); err != nil {
		t.Fatalf("failed to update item: %v", err)
	}

	// 4. Trigger cascade sync
	if err := cascadeSvc.CascadeModelSpecs(ctx, item); err != nil {
		t.Fatalf("cascade failed: %v", err)
	}

	// 5. Verify asset received updated base model specs AND preserved custom specs_json
	refreshedAsset, err := assetRepo.GetByID(ctx, assetID)
	if err != nil {
		t.Fatalf("failed to get refreshed asset: %v", err)
	}

	if refreshedAsset.Manufacturer != "Dell Enterprise" {
		t.Errorf("expected manufacturer Dell Enterprise, got %s", refreshedAsset.Manufacturer)
	}
	if refreshedAsset.ModelName != "PowerEdge R650 Max" {
		t.Errorf("expected model name PowerEdge R650 Max, got %s", refreshedAsset.ModelName)
	}
	if refreshedAsset.FormFactorU != 2 {
		t.Errorf("expected form factor 2U, got %d", refreshedAsset.FormFactorU)
	}
	if refreshedAsset.PowerWatts != 750 {
		t.Errorf("expected power 750W, got %d", refreshedAsset.PowerWatts)
	}
	if refreshedAsset.IsFullDepth != false {
		t.Errorf("expected is_full_depth false, got %v", refreshedAsset.IsFullDepth)
	}
	if refreshedAsset.SpecsJSON != customSpecs {
		t.Errorf("expected specs_json to be preserved exactly, got %s", refreshedAsset.SpecsJSON)
	}
}
