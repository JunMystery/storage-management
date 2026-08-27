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

	migrationDirs := []string{
		"../../migrations",
		"../../../migrations",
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
		"003_add_asset_statuses.sql",
		"004_continuous_uom_and_spools.sql",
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
