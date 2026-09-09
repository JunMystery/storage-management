-- 016_procurement_vendor_invoices_many_to_many.sql
-- Many-to-Many PO & Vendor Invoices with digital attachment support

-- 1. Create order_invoices join table
CREATE TABLE IF NOT EXISTS order_invoices (
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    invoice_id VARCHAR(36) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    PRIMARY KEY (order_id, invoice_id)
);

CREATE INDEX IF NOT EXISTS idx_order_invoices_order ON order_invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice ON order_invoices(invoice_id);

-- 2. Add digital attachment metadata columns to invoices table
ALTER TABLE invoices ADD COLUMN file_name VARCHAR(255) DEFAULT NULL;
ALTER TABLE invoices ADD COLUMN file_size INT DEFAULT 0;
ALTER TABLE invoices ADD COLUMN file_type VARCHAR(64) DEFAULT NULL;
ALTER TABLE invoices ADD COLUMN vendor_id VARCHAR(36) DEFAULT NULL;

-- 3. Backfill order_invoices from existing orders.invoice_id if any
INSERT OR IGNORE INTO order_invoices (order_id, invoice_id, linked_at)
SELECT id, invoice_id, CURRENT_TIMESTAMP
FROM orders
WHERE invoice_id IS NOT NULL AND invoice_id != '';
