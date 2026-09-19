package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
)

func setupTestServices(t *testing.T) (*AuthService, *LocationService, *AssetService, *ConsumableService, *LedgerService) {
	db := setupServiceTestDB(t)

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
	loginTokens, err := authSvc.Login(ctx, "admin", "StrongPassword123!", "TestAgent", "127.0.0.1", true)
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

	// Mount srv1 at U10 (spans U10 - U11, full-depth)
	mounted1, err := assetSvc.MountAssetIntoRack(ctx, srv1.ID, rack.ID, 10, "front", true, "admin")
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
	_, err = assetSvc.MountAssetIntoRack(ctx, srv2.ID, rack.ID, 11, "front", true, "admin")
	if err != domain.ErrRackUnitOccupied {
		t.Fatalf("expected ErrRackUnitOccupied, got: %v", err)
	}

	// Mount srv2 at U12 (free slot) -> Must succeed
	mounted2, err := assetSvc.MountAssetIntoRack(ctx, srv2.ID, rack.ID, 12, "front", true, "admin")
	if err != nil || mounted2.Status != domain.AssetStatusDeployed {
		t.Fatalf("failed to mount server at U12: %v", err)
	}

	// Test Half-Depth coexistence: Front switch + Rear PDU at U20
	sw1, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "SW-2001", SerialNumber: "SN-SW1", Manufacturer: "Cisco", ModelName: "Nexus", DeviceType: "switch", FormFactorU: 1, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register sw1: %v", err)
	}
	sw2, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "PDU-2002", SerialNumber: "SN-PDU1", Manufacturer: "APC", ModelName: "PDU", DeviceType: "pdu", FormFactorU: 1, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register sw2: %v", err)
	}

	// Mount sw1 at U20 FRONT (half-depth)
	if _, err := assetSvc.MountAssetIntoRack(ctx, sw1.ID, rack.ID, 20, "front", false, "admin"); err != nil {
		t.Fatalf("failed to mount sw1 half-depth at front U20: %v", err)
	}
	// Mount sw2 at U20 REAR (half-depth) -> Must succeed because both are half-depth on different faces
	if _, err := assetSvc.MountAssetIntoRack(ctx, sw2.ID, rack.ID, 20, "rear", false, "admin"); err != nil {
		t.Fatalf("failed to mount sw2 half-depth at rear U20: %v", err)
	}

	// Test Reserved slot blocks mount
	resAsset, err := assetSvc.ReserveRackSlot(ctx, ReserveRackSlotInput{
		RackLocationID:  rack.ID,
		RackUnitStart:   30,
		RackUnitHeight:  1,
		RackFace:        "front",
		IsFullDepth:     false,
		AssignedProject: "AI Infra 2026",
		PerformedBy:     "admin",
	})
	if err != nil || resAsset.Status != domain.AssetStatusReserved {
		t.Fatalf("failed to reserve front U30: %v", err)
	}

	// Reserve rear U30 (half-depth) -> Must succeed with unique tag
	resAssetRear, err := assetSvc.ReserveRackSlot(ctx, ReserveRackSlotInput{
		RackLocationID:  rack.ID,
		RackUnitStart:   30,
		RackUnitHeight:  1,
		RackFace:        "rear",
		IsFullDepth:     false,
		AssignedProject: "Storage Project",
		PerformedBy:     "admin",
	})
	if err != nil || resAssetRear.Status != domain.AssetStatusReserved {
		t.Fatalf("failed to reserve rear U30: %v", err)
	}

	// Mounting full-depth into reserved U30 must return ErrRackUnitOccupied
	sw3, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "SW-3001", SerialNumber: "SN-SW3", Manufacturer: "Cisco", ModelName: "Nexus", DeviceType: "switch", FormFactorU: 1, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register sw3: %v", err)
	}
	if _, err := assetSvc.MountAssetIntoRack(ctx, sw3.ID, rack.ID, 30, "front", true, "admin"); err != domain.ErrRackUnitOccupied {
		t.Fatalf("expected ErrRackUnitOccupied when mounting into reserved slot, got: %v", err)
	}

	// Test Zero-U mounting: slot 1
	pduZeroU1, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "PDU-0U-1", SerialNumber: "SN-PDU0U-1", Manufacturer: "Eaton", ModelName: "ePDU G3", DeviceType: "pdu", FormFactorU: 0, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register pduZeroU1: %v", err)
	}
	if _, err := assetSvc.MountAssetIntoRack(ctx, pduZeroU1.ID, rack.ID, 1, "zero_u_left", false, "admin"); err != nil {
		t.Fatalf("failed to mount Zero-U PDU at slot 1: %v", err)
	}

	// Test Zero-U mounting: slot 2 on same zero_u_left bay -> Must succeed
	pduZeroU2, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "PDU-0U-2", SerialNumber: "SN-PDU0U-2", Manufacturer: "Eaton", ModelName: "ePDU G3", DeviceType: "pdu", FormFactorU: 0, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register pduZeroU2: %v", err)
	}
	if _, err := assetSvc.MountAssetIntoRack(ctx, pduZeroU2.ID, rack.ID, 2, "zero_u_left", false, "admin"); err != nil {
		t.Fatalf("failed to mount Zero-U PDU at slot 2: %v", err)
	}

	// Test Zero-U collision: another device at slot 1 on zero_u_left -> Must fail
	pduZeroU3, err := assetSvc.RegisterAsset(ctx, RegisterAssetInput{
		AssetTag: "PDU-0U-3", SerialNumber: "SN-PDU0U-3", Manufacturer: "Eaton", ModelName: "ePDU G3", DeviceType: "pdu", FormFactorU: 0, PerformedBy: "admin",
	})
	if err != nil {
		t.Fatalf("failed to register pduZeroU3: %v", err)
	}
	if _, err := assetSvc.MountAssetIntoRack(ctx, pduZeroU3.ID, rack.ID, 1, "zero_u_left", false, "admin"); err != domain.ErrRackUnitOccupied {
		t.Fatalf("expected ErrRackUnitOccupied for occupied Zero-U slot 1, got: %v", err)
	}

	// Verify ledger entries
	movements, err := ledgerSvc.GetRecentMovements(ctx, 30)
	if err != nil || len(movements) < 8 {
		t.Fatalf("expected at least 8 ledger movements, got %d", len(movements))
	}
}
