-- 008_order_drafts_and_activities.sql
-- Add created_by_user_id to orders
ALTER TABLE orders ADD COLUMN created_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL;

-- Create order activities audit history table
CREATE TABLE IF NOT EXISTS order_activities (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    action VARCHAR(64) NOT NULL,
    performed_by_user_id VARCHAR(36) NOT NULL,
    performed_by_name VARCHAR(128),
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_activities_order ON order_activities(order_id, created_at ASC);
