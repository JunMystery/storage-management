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
		schemaFile := "001_initial_schema.sql"
		schemaPath := filepath.Join(migrationDir, schemaFile)
		if bytes, err := os.ReadFile(schemaPath); err == nil && len(bytes) > 0 {
			if err := db.Migrate(context.Background(), string(bytes)); err != nil {
				log.Printf("Master schema migration error (%s): %v", schemaFile, err)
			} else {
				log.Printf("Applied master schema: %s", schemaFile)
			}
		}
	}

	// 3. Initialize Repositories
	userRepo := sqlite.NewUserRepo(db)
	roleRepo := sqlite.NewRoleRepo(db)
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
	deptRepo := sqlite.NewDepartmentRepo(db)
	tmplRepo := sqlite.NewDocumentTemplateRepo(db)
	presetRepo := sqlite.NewDocumentTemplatePresetRepository(db)
	profileRepo := sqlite.NewEmployeeProfileRepo(db)
	numberingRepo := sqlite.NewNumberingRepo(db)

	// 4. Initialize Core Services & Default Admin
	authService := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.TokenTTLHour)
	userService := service.NewUserService(userRepo, authService)
	userService.SetRoleRepo(roleRepo)
	roleService := service.NewRoleService(roleRepo)

	// 4. Apply Demo Seed (with users available for FK resolution)
	if migrationDir != "" {
		seedPath := filepath.Join(migrationDir, "002_demo_data.sql")
		if bytes, err := os.ReadFile(seedPath); err == nil && len(bytes) > 0 {
			if err := db.Migrate(context.Background(), string(bytes)); err != nil {
				log.Printf("Seed warning (%s): %v", seedPath, err)
			} else {
				log.Printf("Applied demo data seed: %s", seedPath)
			}
		}
	}

	// Ensure default administrator account exists (admin / admin123) if no seed was applied
	if count, _ := userRepo.Count(context.Background()); count == 0 {
		if _, err := authService.SetupMasterAdmin(context.Background(), "admin", "admin@datacenter.local", "admin123", "System Administrator"); err == nil {
			log.Println("Initialized default administrator account: username=admin, password=admin123")
		}
	}

	locationService := service.NewLocationService(locRepo)
	assetService := service.NewAssetService(assetRepo, locRepo, ledgerRepo)
	categoryService := service.NewCategoryService(categoryRepo)
	consumableService := service.NewConsumableService(itemRepo, ledgerRepo)
	itemCascadeService := service.NewItemCascadeService(assetRepo)
	ledgerService := service.NewLedgerService(ledgerRepo)
	procurementService := service.NewProcurementService(orderRepo, itemRepo, ledgerRepo, assetRepo, activityRepo)
	procurementService.SetNumberingRepo(numberingRepo)
	transferService := service.NewTransferService(orderRepo, assetRepo, itemRepo, locRepo, ledgerRepo)
	transferService.SetNumberingRepo(numberingRepo)
	auditService := service.NewAuditService(auditRepo, assetRepo, itemRepo, ledgerRepo)
	auditService.SetNumberingRepo(numberingRepo)
	vendorService := service.NewVendorService(vendorRepo)
	syncService := service.NewSyncService(syncRepo)
	photoService := service.NewPhotoService(assetRepo, itemRepo)
	deptService := service.NewDepartmentService(deptRepo, userRepo, assetRepo, ledgerRepo, orderRepo)
	docService := service.NewDocumentTemplateService(tmplRepo, locRepo, deptRepo, assetRepo)
	warrantyService := service.NewWarrantyService(assetRepo, vendorRepo, tmplRepo)
	profileService := service.NewEmployeeProfileService(profileRepo, userRepo, deptRepo)

	// 5. Assemble Router & Server
	router := handler.NewRouter(handler.RouterDependencies{
		AuthService:        authService,
		UserService:        userService,
		LocationService:    locationService,
		AssetService:       assetService,
		CategoryService:    categoryService,
		ConsumableService:  consumableService,
		ItemCascadeService: itemCascadeService,
		LedgerService:      ledgerService,
		ProcurementService: procurementService,
		TransferService:    transferService,
		AuditService:       auditService,
		VendorService:      vendorService,
		SyncService:        syncService,
		PhotoService:       photoService,
		DepartmentService:  deptService,
		DocService:         docService,
		WarrantyService:    warrantyService,
		ProfileService:     profileService,
		RoleService:        roleService,
		TmplRepo:           tmplRepo,
		PresetRepo:         presetRepo,
		NumberingRepo:      numberingRepo,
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