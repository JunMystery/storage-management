package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

func setupSyncTestServer(t *testing.T) (http.Handler, string, *sqlite.AssetRepo, *sqlite.LocationRepo) {
	db, err := sqlite.Open(":memory:")
	if err != nil {
		t.Fatalf("failed to open memory db: %v", err)
	}

	schemaFiles := []string{
		"001_initial_schema.sql",
		"003_add_asset_statuses.sql",
		"004_continuous_uom_and_spools.sql",
		"005_catalog_hardware_models.sql",
		"006_categories_taxonomy.sql",
		"007_add_asset_category_id.sql",
		"008_order_drafts_and_activities.sql",
		"009_po_assets_serials.sql",
		"010_order_currency.sql",
		"011_system_virtual_staging.sql",
		"012_upgrade_audit_system.sql",
		"013_vendor_management.sql",
		"014_audit_assignees.sql",
		"015_deep_access_control.sql",
		"016_procurement_vendor_invoices_many_to_many.sql",
		"017_add_order_invoices_index.sql",
		"018_rack_capabilities_and_aisles.sql",
		"019_relax_rack_face_check.sql",
	}
	for _, sf := range schemaFiles {
		mPath := "../../migrations/" + sf
		if b, err := os.ReadFile(mPath); err == nil && len(b) > 0 {
			_ = db.Migrate(context.Background(), string(b))
		}
	}

	userRepo := sqlite.NewUserRepo(db)
	locRepo := sqlite.NewLocationRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	syncRepo := sqlite.NewSyncRepo(db)

	authService := service.NewAuthService(userRepo, "test-secret-key-1234567890", 24)
	locService := service.NewLocationService(locRepo)
	assetService := service.NewAssetService(assetRepo, locRepo, ledgerRepo)
	itemService := service.NewConsumableService(itemRepo, ledgerRepo)
	ledgerService := service.NewLedgerService(ledgerRepo)
	syncService := service.NewSyncService(syncRepo)

	server := NewRouter(RouterDependencies{
		AuthService:       authService,
		LocationService:   locService,
		AssetService:      assetService,
		ConsumableService: itemService,
		LedgerService:     ledgerService,
		SyncService:       syncService,
	})

	// Setup Master Admin
	setupBody := []byte(`{"username":"admin","email":"admin@test.local","password":"MasterPassword123!","full_name":"Admin User"}`)
	req := httptest.NewRequest("POST", "/api/v1/auth/setup", bytes.NewReader(setupBody))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	var setupRes struct {
		Data struct {
			AccessToken string `json:"access_token"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &setupRes); err != nil {
		t.Fatalf("failed to decode setup response: %v", err)
	}

	return server, setupRes.Data.AccessToken, assetRepo, locRepo
}

func TestHTTP_DeltaSyncFlow(t *testing.T) {
	server, token, assetRepo, _ := setupSyncTestServer(t)

	// 1. Full Initial Sync (no since parameter)
	req := httptest.NewRequest("GET", "/api/v1/sync/delta", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for initial delta sync, got %d (%s)", rec.Code, rec.Body.String())
	}

	var syncRes struct {
		Data domain.DeltaSyncResponse `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &syncRes); err != nil {
		t.Fatalf("failed to decode initial sync response: %v", err)
	}

	cursorTime := syncRes.Data.ServerTime

	// 2. Create an asset after the cursor time
	time.Sleep(10 * time.Millisecond)
	asset := &domain.Asset{
		ID:             "test-asset-1",
		AssetTag:       "TAG-SYNC-001",
		SerialNumber:   "SN-SYNC-001",
		Manufacturer:   "Dell",
		ModelName:      "PowerEdge R740",
		DeviceType:     "server",
		RackFace:       "front",
		RackUnitHeight: 1,
		Status:         domain.AssetStatusInStock,
		Condition:      "new",
	}
	if err := assetRepo.Create(context.Background(), asset); err != nil {
		t.Fatalf("failed to create test asset: %v", err)
	}

	// 3. Query Delta Sync since cursorTime
	deltaURL := "/api/v1/sync/delta?since=" + cursorTime.Format(time.RFC3339Nano)
	req = httptest.NewRequest("GET", deltaURL, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for incremental delta sync, got %d (%s)", rec.Code, rec.Body.String())
	}

	var deltaRes struct {
		Data domain.DeltaSyncResponse `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &deltaRes); err != nil {
		t.Fatalf("failed to decode delta response: %v", err)
	}

	if len(deltaRes.Data.Assets) != 1 {
		t.Fatalf("expected 1 updated asset in delta, got %d", len(deltaRes.Data.Assets))
	}
	if deltaRes.Data.Assets[0].AssetTag != "TAG-SYNC-001" {
		t.Fatalf("expected asset tag TAG-SYNC-001, got %s", deltaRes.Data.Assets[0].AssetTag)
	}

	// 4. Test Pull Sync with POST
	pullBody := []byte(`{"since":"` + cursorTime.Format(time.RFC3339Nano) + `","entities":["assets"]}`)
	req = httptest.NewRequest("POST", "/api/v1/sync/pull", bytes.NewReader(pullBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for pull sync, got %d", rec.Code)
	}

	// 5. Test Deletion Tombstone
	secondCursor := deltaRes.Data.ServerTime
	time.Sleep(10 * time.Millisecond)
	if err := assetRepo.Delete(context.Background(), "test-asset-1"); err != nil {
		t.Fatalf("failed to delete test asset: %v", err)
	}

	tombstoneURL := "/api/v1/sync/delta?since=" + secondCursor.Format(time.RFC3339Nano)
	req = httptest.NewRequest("GET", tombstoneURL, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for tombstone query, got %d", rec.Code)
	}

	var tombstoneRes struct {
		Data domain.DeltaSyncResponse `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &tombstoneRes); err != nil {
		t.Fatalf("failed to decode tombstone response: %v", err)
	}

	if len(tombstoneRes.Data.Deleted) != 1 {
		t.Fatalf("expected 1 deleted record tombstone, got %d", len(tombstoneRes.Data.Deleted))
	}
	if tombstoneRes.Data.Deleted[0].EntityID != "test-asset-1" {
		t.Fatalf("expected tombstone entity ID test-asset-1, got %s", tombstoneRes.Data.Deleted[0].EntityID)
	}
}
