-- Migration: 010_order_currency.sql
-- Description: Add currency column to orders table (USD or VND, default USD)

ALTER TABLE orders ADD COLUMN currency VARCHAR(8) NOT NULL DEFAULT 'USD';
