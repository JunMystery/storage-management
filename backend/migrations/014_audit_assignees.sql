-- Migration 014: Cycle Count Assignees & Auditor Delegation
-- Allows Admin, Manager, or Authorized Creator to assign 1 to many users to perform audits

CREATE TABLE IF NOT EXISTS cycle_count_assignees (
    id VARCHAR(36) PRIMARY KEY,
    cycle_count_id VARCHAR(36) NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by_user_id VARCHAR(36) REFERENCES users(id),
    CONSTRAINT uq_cycle_count_user UNIQUE (cycle_count_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_cca_cycle_count ON cycle_count_assignees(cycle_count_id);
CREATE INDEX IF NOT EXISTS idx_cca_user ON cycle_count_assignees(user_id);
