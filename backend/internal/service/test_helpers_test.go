package service

import (
	"context"
	"os"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
)

func setupServiceTestDB(t *testing.T) *sqlite.DB {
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
	return db
}
