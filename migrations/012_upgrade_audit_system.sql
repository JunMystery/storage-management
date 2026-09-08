-- Migration 012: Upgrade Audit & Cycle Count System
-- Supports: Blind Audits, Multi-scope filtering, Dynamic Locations, Misplaced Detection, and Extended Lifecycles

-- 1. Create updated cycle_counts table with nullable target_location_id, scope fields, is_blind, and new status constraints
CREATE TABLE IF NOT EXISTS cycle_counts_new (
    id VARCHAR(36) PRIMARY KEY,
    count_number VARCHAR(128) NOT NULL UNIQUE,
    target_location_id VARCHAR(36) REFERENCES locations(id),
    scope_type VARCHAR(32) NOT NULL DEFAULT 'all',
    scope_category_id VARCHAR(36) REFERENCES categories(id),
    is_blind BOOLEAN NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    audited_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    approved_by_user_id VARCHAR(36) REFERENCES users(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,
    CONSTRAINT chk_audit_status CHECK (status IN ('draft', 'in_progress', 'reconciling', 'completed', 'cancelled', 'approved', 'rejected'))
);

-- Copy existing records safely
INSERT OR IGNORE INTO cycle_counts_new (
    id, count_number, target_location_id, scope_type, is_blind, status, audited_by_user_id, approved_by_user_id, started_at, completed_at, notes
)
SELECT
    id, count_number, target_location_id, 'all', 1, status, audited_by_user_id, approved_by_user_id, started_at, completed_at, notes
FROM cycle_counts;

DROP TABLE IF EXISTS cycle_counts;
ALTER TABLE cycle_counts_new RENAME TO cycle_counts;
CREATE INDEX IF NOT EXISTS idx_cycle_counts_status ON cycle_counts(status);

-- 2. Add columns to cycle_count_items for dynamic scanned location, expected location, and misplaced detection
-- SQLite allows ADD COLUMN with default values
ALTER TABLE cycle_count_items ADD COLUMN scanned_location_id VARCHAR(36) REFERENCES locations(id);
ALTER TABLE cycle_count_items ADD COLUMN expected_location_id VARCHAR(36) REFERENCES locations(id);
ALTER TABLE cycle_count_items ADD COLUMN is_misplaced BOOLEAN DEFAULT 0;
