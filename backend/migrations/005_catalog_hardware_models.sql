-- 005_catalog_hardware_models.sql
-- Enrich items table as Unified Master Catalog for both Consumables & Hardware Asset Models

ALTER TABLE items ADD COLUMN manufacturer VARCHAR(64);
ALTER TABLE items ADD COLUMN model_name VARCHAR(128);
ALTER TABLE items ADD COLUMN device_type VARCHAR(32);
ALTER TABLE items ADD COLUMN form_factor_u INT DEFAULT 1;
ALTER TABLE items ADD COLUMN power_watts INT DEFAULT 0;
ALTER TABLE items ADD COLUMN specs_template TEXT;

-- Link physical assets back to their catalog item definition
ALTER TABLE assets ADD COLUMN item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_assets_item_id ON assets(item_id);
