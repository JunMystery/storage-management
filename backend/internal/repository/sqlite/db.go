package sqlite

import (
	"context"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"strings"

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

	dsn := dbPath
	if dbPath != ":memory:" && !strings.Contains(dbPath, "?") {
		dsn = fmt.Sprintf("%s?_pragma=busy_timeout(10000)&_pragma=journal_mode(WAL)&_pragma=foreign_keys(1)&_pragma=synchronous(NORMAL)", dbPath)
	}

	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open sqlite database: %w", err)
	}

	pragmas := []string{
		"PRAGMA journal_mode = WAL;",
		"PRAGMA busy_timeout = 10000;",
		"PRAGMA synchronous = NORMAL;",
		"PRAGMA foreign_keys = ON;",
	}

	for _, pragma := range pragmas {
		if _, err := db.Exec(pragma); err != nil {
			db.Close()
			return nil, fmt.Errorf("failed to execute pragma '%s': %w", pragma, err)
		}
	}

	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(0)

	return &DB{DB: db}, nil
}

func (db *DB) Migrate(ctx context.Context, migrationSQL string) error {
	rawStatements := strings.Split(migrationSQL, ";")
	for _, stmt := range rawStatements {
		trimmed := strings.TrimSpace(stmt)
		if trimmed == "" {
			continue
		}
		if _, err := db.ExecContext(ctx, trimmed); err != nil {
			if strings.Contains(err.Error(), "duplicate column name") || strings.Contains(err.Error(), "already exists") {
				continue
			}
			return fmt.Errorf("migration statement failed: %w; stmt: %s", err, trimmed)
		}
	}
	// Safely add any new schema columns if missing on existing DB instances
	_, _ = db.ExecContext(ctx, `ALTER TABLE users ADD COLUMN permissions_json TEXT DEFAULT '["dashboard","locations","assets","inventory","procurement","audits","scanner"]'`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN package_unit VARCHAR(32) DEFAULT NULL`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN package_size REAL DEFAULT 0`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN category_id VARCHAR(36)`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN custom_attributes_json TEXT`)
	_, _ = db.ExecContext(ctx, `ALTER TABLE items ADD COLUMN description TEXT`)
	_, _ = db.ExecContext(ctx, `
		CREATE TABLE IF NOT EXISTS deleted_records (
			id VARCHAR(36) PRIMARY KEY,
			entity_type VARCHAR(32) NOT NULL,
			entity_id VARCHAR(36) NOT NULL,
			deleted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);
		CREATE INDEX IF NOT EXISTS idx_deleted_records_since ON deleted_records(deleted_at);
		CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice_id ON order_invoices(invoice_id);
	`)
	return nil
}
