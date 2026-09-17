-- Migration 005: Add vendor_po_number to orders table
ALTER TABLE orders ADD COLUMN vendor_po_number VARCHAR(128);
