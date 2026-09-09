-- Migration 017: Index on order_invoices(invoice_id) for fast reverse lookups
CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice_id ON order_invoices(invoice_id);
