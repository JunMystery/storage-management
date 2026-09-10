package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/config"
	"github.com/JunMystery/storage-management/backend/internal/handler"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

func main() {
	cfg := config.Load()
	if err := cfg.Validate(); err != nil {
		log.Fatalf("Configuration error: %v", err)
	}

	log.Printf("Starting Storage Management Server on %s:%d (env: %s)...", cfg.Host, cfg.Port, cfg.AppEnv)

	// 1. Initialize SQLite Database
	db, err := sqlite.Open(cfg.SQLitePath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	// 2. Auto-run Migration DDL & Seed
	migrationDirs := []string{"migrations", "backend/migrations", "/app/migrations", "/app/backend/migrations"}
	var migrationDir string
	for _, d := range migrationDirs {
		if stat, err := os.Stat(d); err == nil && stat.IsDir() {
			migrationDir = d
			break
		}
	}
	if migrationDir != "" {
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
		}
		for _, sf := range schemaFiles {
			mPath := filepath.Join(migrationDir, sf)
			if bytes, err := os.ReadFile(mPath); err == nil && len(bytes) > 0 {
				if err := db.Migrate(context.Background(), string(bytes)); err != nil {
					log.Printf("Migration %s notice: %v", sf, err)
				} else {
					log.Printf("Applied schema migration: %s", sf)
				}
			}
		}
	}

	// 3. Initialize Repositories
	userRepo := sqlite.NewUserRepo(db)
	locRepo := sqlite.NewLocationRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	categoryRepo := sqlite.NewCategoryRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	orderRepo := sqlite.NewOrderRepo(db)
	activityRepo := sqlite.NewOrderActivityRepo(db)
	auditRepo := sqlite.NewAuditRepo(db)
	vendorRepo := sqlite.NewVendorRepo(db)
	syncRepo := sqlite.NewSyncRepo(db)

	// 4. Initialize Core Services & Default Admin
	authService := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.TokenTTLHour)
	userService := service.NewUserService(userRepo, authService)

	// Ensure default administrator account exists (admin / admin123)
	if count, _ := userRepo.Count(context.Background()); count == 0 {
		if _, err := authService.SetupMasterAdmin(context.Background(), "admin", "admin@datacenter.local", "admin123", "System Administrator"); err == nil {
			log.Println("Initialized default administrator account: username=admin, password=admin123")
		}
	}

	// 5. Apply Demo Seed (with users available for FK resolution)
	seedFiles := []string{
		"migrations/002_demo_data.sql",
		"backend/migrations/002_demo_data.sql",
	}
	for _, sFile := range seedFiles {
		if bytes, err := os.ReadFile(sFile); err == nil && len(bytes) > 0 {
			if err := db.Migrate(context.Background(), string(bytes)); err != nil {
				log.Printf("Seed warning (%s): %v", sFile, err)
			} else {
				log.Printf("Applied demo data seed: %s", sFile)
			}
			break
		}
	}

	// Ensure legacy/demo items have category_id mapped if missing
	_, _ = db.ExecContext(context.Background(), `
		UPDATE items SET category_id = 'cat-net-xcvr' WHERE category_id IS NULL AND (category = 'Transceivers' OR sku LIKE 'SFP%' OR sku LIKE 'QSFP%');
		UPDATE items SET category_id = 'cat-net-cab' WHERE category_id IS NULL AND (category IN ('Copper Cables', 'Fiber Optics') OR sku LIKE 'CAB%');
		UPDATE items SET category_id = 'cat-cmp-drv' WHERE category_id IS NULL AND (category = 'Storage Drives' OR sku LIKE 'SSD%');
		UPDATE items SET category_id = 'cat-fac-pwr' WHERE category_id IS NULL AND (category IN ('Power & PDU', 'Hardware Mounting') OR sku LIKE 'C13%' OR sku LIKE 'CAGE%');
		UPDATE items SET category_id = 'cat-net-sw' WHERE category_id IS NULL AND (category = 'Switch' OR sku LIKE '%SW%');
		UPDATE items SET category_id = 'cat-cmp-srv' WHERE category_id IS NULL AND (category = 'Rackmount Server' OR sku LIKE '%R750%' OR sku LIKE '%DL380%');
	`)

	locationService := service.NewLocationService(locRepo)
	assetService := service.NewAssetService(assetRepo, locRepo, ledgerRepo)
	categoryService := service.NewCategoryService(categoryRepo)
	consumableService := service.NewConsumableService(itemRepo, ledgerRepo)
	ledgerService := service.NewLedgerService(ledgerRepo)
	procurementService := service.NewProcurementService(orderRepo, itemRepo, ledgerRepo, assetRepo, activityRepo)
	transferService := service.NewTransferService(orderRepo, assetRepo, itemRepo, locRepo, ledgerRepo)
	auditService := service.NewAuditService(auditRepo, assetRepo, itemRepo, ledgerRepo)
	vendorService := service.NewVendorService(vendorRepo)
	syncService := service.NewSyncService(syncRepo)

	// 5. Assemble Router & Server
	router := handler.NewRouter(handler.RouterDependencies{
		AuthService:        authService,
		UserService:        userService,
		LocationService:    locationService,
		AssetService:       assetService,
		CategoryService:    categoryService,
		ConsumableService:  consumableService,
		LedgerService:      ledgerService,
		ProcurementService: procurementService,
		TransferService:    transferService,
		AuditService:       auditService,
		VendorService:      vendorService,
		SyncService:        syncService,
		AllowedOrigins:     cfg.AllowedOrigins,
	})

	addr := fmt.Sprintf("%s:%d", cfg.Host, cfg.Port)
	srv := &http.Server{
		Addr:         addr,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		log.Printf("⚡ Server is ready at http://%s", addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("HTTP server failure: %v", err)
		}
	}()

	// 6. Graceful Shutdown on SIGINT / SIGTERM
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server gracefully...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}
	log.Println("Server exited cleanly.")
}
