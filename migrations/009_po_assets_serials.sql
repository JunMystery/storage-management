-- 009_po_assets_serials.sql: Add serialized device tracking to order_items

ALTER TABLE order_items ADD COLUMN is_serialized BOOLEAN NOT NULL DEFAULT 0;
ALTER TABLE order_items ADD COLUMN serial_numbers TEXT DEFAULT '[]';

-- Fast lookup for per-item serial numbers
CREATE INDEX IF NOT EXISTS idx_assets_item_serial ON assets(item_id, serial_number);
