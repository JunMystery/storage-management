package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/config"
	"github.com/JunMystery/storage-management/backend/internal/handler"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

func main() {
	cfg := config.Load()

	log.Printf("Starting Storage Management Server on %s:%d...", cfg.Host, cfg.Port)

	// 1. Initialize SQLite Database
	db, err := sqlite.Open(cfg.SQLitePath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	// 2. Auto-run Migration DDL
	migrationBytes, err := os.ReadFile("migrations/001_initial_schema.sql")
	if err != nil {
		migrationBytes, _ = os.ReadFile("backend/migrations/001_initial_schema.sql")
	}
	if len(migrationBytes) > 0 {
		if err := db.Migrate(context.Background(), string(migrationBytes)); err != nil {
			log.Fatalf("Migration failed: %v", err)
		}
		log.Printf("Applied schema migrations successfully.")
	}

	// 3. Initialize Repositories
	userRepo := sqlite.NewUserRepo(db)
	locRepo := sqlite.NewLocationRepo(db)
	assetRepo := sqlite.NewAssetRepo(db)
	itemRepo := sqlite.NewItemRepo(db)
	ledgerRepo := sqlite.NewLedgerRepo(db)
	orderRepo := sqlite.NewOrderRepo(db)
	auditRepo := sqlite.NewAuditRepo(db)

	// 4. Initialize Core Services
	authService := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.TokenTTLHour)
	locationService := service.NewLocationService(locRepo)
	assetService := service.NewAssetService(assetRepo, locRepo, ledgerRepo)
	consumableService := service.NewConsumableService(itemRepo, ledgerRepo)
	ledgerService := service.NewLedgerService(ledgerRepo)
	procurementService := service.NewProcurementService(orderRepo, itemRepo, ledgerRepo)
	auditService := service.NewAuditService(auditRepo, assetRepo, itemRepo, ledgerRepo)

	// 5. Assemble Router & Server
	router := handler.NewRouter(handler.RouterDependencies{
		AuthService:        authService,
		LocationService:    locationService,
		AssetService:       assetService,
		ConsumableService:  consumableService,
		LedgerService:      ledgerService,
		ProcurementService: procurementService,
		AuditService:       auditService,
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
