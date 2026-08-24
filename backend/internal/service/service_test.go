package service

import (
	"context"
	"os"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
)

func setupTestServices(t *testing.T) (*AuthService, *LocationService, *AssetService, *ConsumableService, *LedgerService) {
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

	userRepo := sqlite.NewUserRepo(db)
	locRepo := sqlite.NewLocationRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)

	authSvc := NewAuthService(userRepo, "test-secret-key-1234567890", 24)
	locSvc := NewLocationService(locRepo)
	assetSvc := NewAssetService(assetRepo, locRepo, ledgerRepo)
	itemSvc := NewConsumableService(itemRepo, ledgerRepo)
	ledgerSvc := NewLedgerService(ledgerRepo)

	return authSvc, locSvc, assetSvc, itemSvc, ledgerSvc
}

func TestAuthService_FullLifecycle(t *testing.T) {
	ctx := context.Background()
	authSvc, _, _, _, _ := setupTestServices(t)

	// 1. Initial Setup
	tokens, err := authSvc.SetupMasterAdmin(ctx, "admin", "admin@storage.local", "StrongPassword123!", "Master Admin")
	if err != nil {
		t.Fatalf("SetupMasterAdmin failed: %v", err)
	}
	if tokens.AccessToken == "" || tokens.RefreshToken == "" {
		t.Fatalf("expected tokens, got empty")
	}

	// 2. Setup idempotency check (should error)
	_, err = authSvc.SetupMasterAdmin(ctx, "admin2", "admin2@storage.local", "Pass123!", "Second Admin")
	if err != domain.ErrSetupAlreadyDone {
		t.Fatalf("expected ErrSetupAlreadyDone, got: %v", err)
	}

	// 3. Login with correct credentials
	loginTokens, err := authSvc.Login(ctx, "admin", "StrongPassword123!", "TestAgent", "127.0.0.1")
	if err != nil {
		t.Fatalf("Login failed: %v", err)
	}

	// 4. Validate Access Token
	claims, err := authSvc.ValidateAccessToken(loginTokens.AccessToken)
	if err != nil || claims.Username != "admin" {
		t.Fatalf("token validation failed: %v", err)
	}

	// 5. Refresh Token Rotation (RTR)
	refreshed, err := authSvc.RefreshTokens(ctx, loginTokens.RefreshToken, "TestAgent", "127.0.0.1")
	if err != nil {
		t.Fatalf("RefreshTokens failed: %v", err)
	}
	if refreshed.AccessToken == "" {
		t.Fatalf("expected refreshed access token")
	}

	// Old refresh token must now be revoked
	_, err = authSvc.RefreshTokens(ctx, loginTokens.RefreshToken, "TestAgent", "127.0.0.1")
	if err != domain.ErrUnauthorized {
		t.Fatalf("expected old refresh token to fail with ErrUnauthorized, got: %v", err)
	}
}

func TestAssetService_RackMountingCollision(t *testing.T) {
	ctx := context.Background()
	_, locSvc, assetSvc, _, ledgerSvc := setupTestServices(t)

	// Create Facility & 42U Rack
	fac, err := locSvc.CreateLocation(ctx, CreateLocationInput{
		Name:         "Datacenter Beta",
		LocationType: "facility",
	})
	if err != nil {
		t.Fatalf("failed to create facility: %v", err)
	}

	rack, err := locSvc.CreateLocation(ctx, CreateLocationInput{
		ParentID:      &fac.ID,
		Name:          "Rack 01",
		LocationType:  "rack",
		CapacityTotal: 42,
	})
	if err != nil {
		t.Fatalf("failed to create rack: %v", err)
	}

	// Register 2U Server
	srv1, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag:     "SRV-1001",
		SerialNumber: "SN-998811",
		Manufacturer: "Dell",
		ModelName:    "PowerEdge R750",
		DeviceType:   "server",
		FormFactorU:  2,
		PerformedBy:  "admin",
	})
	if err != nil {
		t.Fatalf("failed to register server: %v", err)
	}

	// Mount srv1 at U10 (spans U10 - U11)
	mounted1, err := assetSvc.MountAssetIntoRack(ctx, srv1.ID, rack.ID, 10, "front", "admin")
	if err != nil || mounted1.Status != domain.AssetStatusDeployed {
		t.Fatalf("failed to mount server at U10: %v", err)
	}

	// Register second 2U server
	srv2, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag:     "SRV-1002",
		SerialNumber: "SN-998822",
		Manufacturer: "Dell",
		ModelName:    "PowerEdge R750",
		DeviceType:   "server",
		FormFactorU:  2,
		PerformedBy:  "admin",
	})
	if err != nil {
		t.Fatalf("failed to register second server: %v", err)
	}

	// Try mounting srv2 at U11 (overlaps with srv1 U10-U11) -> Must return ErrRackUnitOccupied
	_, err = assetSvc.MountAssetIntoRack(ctx, srv2.ID, rack.ID, 11, "front", "admin")
	if err != domain.ErrRackUnitOccupied {
		t.Fatalf("expected ErrRackUnitOccupied, got: %v", err)
	}

	// Mount srv2 at U12 (free slot) -> Must succeed
	mounted2, err := assetSvc.MountAssetIntoRack(ctx, srv2.ID, rack.ID, 12, "front", "admin")
	if err != nil || mounted2.Status != domain.AssetStatusDeployed {
		t.Fatalf("failed to mount server at U12: %v", err)
	}

	// Verify ledger entries
	movements, err := ledgerSvc.GetRecentMovements(ctx, 10)
	if err != nil || len(movements) < 4 { // 2 registrations + 2 mounts
		t.Fatalf("expected at least 4 ledger movements, got %d", len(movements))
	}
}
