package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

func setupTestServer(t *testing.T) http.Handler {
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

	authService := service.NewAuthService(userRepo, "test-secret-key-1234567890", 24)
	locService := service.NewLocationService(locRepo)
	assetService := service.NewAssetService(assetRepo, locRepo, ledgerRepo)
	itemService := service.NewConsumableService(itemRepo, ledgerRepo)
	ledgerService := service.NewLedgerService(ledgerRepo)

	return NewRouter(RouterDependencies{
		AuthService:       authService,
		LocationService:   locService,
		AssetService:      assetService,
		ConsumableService: itemService,
		LedgerService:     ledgerService,
	})
}

func TestHTTP_AuthAndLocationFlow(t *testing.T) {
	server := setupTestServer(t)

	// 1. Check Auth Status (should be uncompleted initially)
	req := httptest.NewRequest("GET", "/api/v1/auth/status", nil)
	rec := httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}

	// 2. Setup Master Admin
	setupBody := []byte(`{"username":"admin","email":"admin@test.local","password":"MasterPassword123!","full_name":"Admin User"}`)
	req = httptest.NewRequest("POST", "/api/v1/auth/setup", bytes.NewReader(setupBody))
	req.Header.Set("Content-Type", "application/json")
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected setup status 201, got %d (%s)", rec.Code, rec.Body.String())
	}

	var setupRes struct {
		Data struct {
			AccessToken string `json:"access_token"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &setupRes); err != nil {
		t.Fatalf("failed to decode setup response: %v", err)
	}
	token := setupRes.Data.AccessToken

	// 3. Create Location with Bearer Token
	locBody := []byte(`{"name":"Datacenter Gamma","location_type":"facility"}`)
	req = httptest.NewRequest("POST", "/api/v1/locations", bytes.NewReader(locBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected create location status 201, got %d (%s)", rec.Code, rec.Body.String())
	}

	// 4. Fetch Tree
	req = httptest.NewRequest("GET", "/api/v1/locations/tree", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected list tree status 200, got %d", rec.Code)
	}
}
