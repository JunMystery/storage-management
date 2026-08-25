package sqlite

import (
	"context"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"time"

	_ "modernc.org/sqlite"
)

type DB struct {
	*sql.DB
}

func Open(dbPath string) (*DB, error) {
	if dbPath != ":memory:" {
		dir := filepath.Dir(dbPath)
		if err := os.MkdirAll(dir, 0755); err != nil {
			return nil, fmt.Errorf("failed to create db directory: %w", err)
		}
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, fmt.Errorf("failed to open sqlite database: %w", err)
	}

	pragmas := []string{
		"PRAGMA journal_mode = WAL;",
		"PRAGMA busy_timeout = 5000;",
		"PRAGMA synchronous = NORMAL;",
		"PRAGMA foreign_keys = ON;",
	}

	for _, pragma := range pragmas {
		if _, err := db.Exec(pragma); err != nil {
			db.Close()
			return nil, fmt.Errorf("failed to execute pragma '%s': %w", pragma, err)
		}
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(time.Hour)

	return &DB{DB: db}, nil
}

func (db *DB) Migrate(ctx context.Context, migrationSQL string) error {
	_, err := db.ExecContext(ctx, migrationSQL)
	if err != nil {
		return fmt.Errorf("migration execution failed: %w", err)
	}
	// Safely add permissions_json column if missing on existing DB instances
	_, _ = db.ExecContext(ctx, `ALTER TABLE users ADD COLUMN permissions_json TEXT DEFAULT '["dashboard","locations","assets","inventory","procurement","audits","scanner"]'`)
	return nil
}
