package sqlite

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func setupTestDB(t *testing.T) *DB {
	db, err := Open(":memory:")
	if err != nil {
		t.Fatalf("failed to open memory db: %v", err)
	}

	migrationDirs := []string{
		"../../../migrations",
		"../../migrations",
		"migrations",
		"backend/migrations",
	}
	var migrationDir string
	for _, d := range migrationDirs {
		if stat, err := os.Stat(d); err == nil && stat.IsDir() {
			migrationDir = d
			break
		}
	}
	if migrationDir == "" {
		t.Fatalf("failed to find migration directory")
	}

	files := []string{
		"001_initial_schema.sql",
		"003_add_photos.sql",
		"004_add_departments.sql",
	}
	for _, f := range files {
		path := migrationDir + "/" + f
		if b, err := os.ReadFile(path); err == nil && len(b) > 0 {
			if err := db.Migrate(context.Background(), string(b)); err != nil {
				t.Fatalf("migration %s failed: %v", f, err)
			}
		}
	}

	return db
}

func TestSQLite_FullIntegration(t *testing.T) {
	ctx := context.Background()
	db := setupTestDB(t)
	defer db.Close()

	userRepo := NewUserRepo(db)
	locRepo := NewLocationRepo(db)
	assetRepo := NewAssetRepo(db)
	itemRepo := NewItemRepo(db)
	ledgerRepo := NewLedgerRepo(db)

	// 1. Test User Repo
	adminID := uuid.New().String()
	user := &domain.User{
		ID:           adminID,
		Username:     "admin",
		Email:        "admin@test.local",
		PasswordHash: "$argon2id$v=19$m=65536,t=3,p=2$fakehash",
		FullName:     "System Admin",
		Role:         domain.RoleAdmin,
		IsActive:     true,
	}
	if err := userRepo.Create(ctx, user); err != nil {
		t.Fatalf("failed to create user: %v", err)
	}

	fetchedUser, err := userRepo.GetByUsernameOrEmail(ctx, "admin")
	if err != nil || fetchedUser.ID != adminID {
		t.Fatalf("failed to get user by username: %v", err)
	}

	count, err := userRepo.Count(ctx)
	if err != nil || count != 1 {
		t.Fatalf("expected 1 user, got %d (err: %v)", count, err)
	}

	// 2. Test Location Hierarchy & Multi-level paths
	facID := uuid.New().String()
	facility := &domain.Location{
		ID:           facID,
		Name:         "Datacenter Alpha",
		LocationType: "facility",
		Code:         "DC-ALPHA",
		Barcode:      "LOC-DC-ALPHA",
		LevelDepth:   0,
		IDPath:       "/" + facID,
		NamePath:     "/Datacenter Alpha",
		IsActive:     true,
	}
	if err := locRepo.Create(ctx, facility); err != nil {
		t.Fatalf("failed to create facility: %v", err)
	}

	rackID := uuid.New().String()
	rack := &domain.Location{
		ID:            rackID,
		ParentID:      &facID,
		Name:          "Rack 02",
		LocationType:  "rack",
		Code:          "DC-RACK-02",
		Barcode:       "LOC-RACK-02",
		LevelDepth:    1,
		IDPath:        "/" + facID + "/" + rackID,
		NamePath:      "/Datacenter Alpha/Rack 02",
		CapacityTotal: 42,
		IsActive:      true,
	}
	if err := locRepo.Create(ctx, rack); err != nil {
		t.Fatalf("failed to create rack: %v", err)
	}

	children, err := locRepo.ListChildren(ctx, &facID)
	if err != nil || len(children) != 1 || children[0].ID != rackID {
		t.Fatalf("expected 1 child rack, got %d", len(children))
	}

	// 3. Test Asset Repo & Rack Collision Engine
	uStart := 12
	asset1 := &domain.Asset{
		ID:             uuid.New().String(),
		AssetTag:       "SRV-0042",
		SerialNumber:   "SN-CZ24109B8L",
		Manufacturer:   "Dell",
		ModelName:      "PowerEdge R750",
		DeviceType:     "server",
		FormFactorU:    2,
		LocationID:     &rackID,
		RackUnitStart:  &uStart,
		RackUnitHeight: 2, // Occupies U12 and U13
		RackFace:       "front",
		Status:         domain.AssetStatusDeployed,
		Condition:      "new",
	}
	if err := assetRepo.Create(ctx, asset1); err != nil {
		t.Fatalf("failed to create asset: %v", err)
	}

	// Collision check 1: Overlapping slot U13 (should conflict with U12-U13)
	conflicts, err := assetRepo.GetRackCollisions(ctx, rackID, "", 13, 1, "front", true)
	if err != nil || len(conflicts) != 1 {
		t.Fatalf("expected collision at U13, got %d conflicts (err: %v)", len(conflicts), err)
	}

	// Collision check 2: Free slot U14 (should NOT conflict)
	conflictsFree, err := assetRepo.GetRackCollisions(ctx, rackID, "", 14, 2, "front", true)
	if err != nil || len(conflictsFree) != 0 {
		t.Fatalf("expected 0 collisions at U14, got %d (err: %v)", len(conflictsFree), err)
	}

	// 4. Test Item Repo & Balance Adjustments
	itemID := uuid.New().String()
	item := &domain.Item{
		ID:            itemID,
		SKU:           "SFP-10G-SR",
		Name:          "10G SFP+ Optical Transceiver",
		Category:      "transceiver",
		UnitOfMeasure: "pcs",
		MinStockAlert: 10,
		MaxStockLevel: 100,
	}
	if err := itemRepo.Create(ctx, item); err != nil {
		t.Fatalf("failed to create item: %v", err)
	}

	if err := itemRepo.AdjustBalance(ctx, itemID, facID, 50); err != nil {
		t.Fatalf("failed to adjust balance: %v", err)
	}

	bal, err := itemRepo.GetBalance(ctx, itemID, facID)
	if err != nil || bal.QuantityOnHand != 50 {
		t.Fatalf("expected 50 on hand, got %.0f (err: %v)", bal.QuantityOnHand, err)
	}

	// 5. Test Ledger Repo
	ledgerEntry := &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   domain.MovementDeployment,
		AssetID:        &asset1.ID,
		DestLocationID: &rackID,
		Quantity:       1,
		PerformedBy:    adminID,
		Notes:          "Mounted Dell R750 into Rack 02 U12",
		Timestamp:      time.Now().UTC(),
	}
	if err := ledgerRepo.Record(ctx, ledgerEntry); err != nil {
		t.Fatalf("failed to record ledger entry: %v", err)
	}

	recent, err := ledgerRepo.GetRecent(ctx, 10)
	if err != nil || len(recent) != 1 {
		t.Fatalf("expected 1 recent ledger entry, got %d (err: %v)", len(recent), err)
	}
	if recent[0].AssetTag != "SRV-0042" {
		t.Fatalf("expected asset tag SRV-0042 in joined ledger, got '%s'", recent[0].AssetTag)
	}
}
