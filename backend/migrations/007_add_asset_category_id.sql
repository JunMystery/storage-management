-- 007_add_asset_category_id.sql
-- Link Hardware Assets to Product Category Taxonomy

ALTER TABLE assets ADD COLUMN category_id VARCHAR(36) REFERENCES categories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_assets_category_id ON assets(category_id);

-- Backfill existing hardware assets with initial category taxonomy mappings
UPDATE assets SET category_id = 'cat-cmp-srv' WHERE category_id IS NULL AND device_type IN ('server', 'compute', 'blade');
UPDATE assets SET category_id = 'cat-net-sw'  WHERE category_id IS NULL AND device_type IN ('switch', 'network_switch');
UPDATE assets SET category_id = 'cat-net-rt'  WHERE category_id IS NULL AND device_type IN ('router', 'gateway', 'firewall');
UPDATE assets SET category_id = 'cat-cmp-str' WHERE category_id IS NULL AND device_type IN ('storage', 'storage_array', 'san', 'nas', 'jbod');
UPDATE assets SET category_id = 'cat-fac-pwr' WHERE category_id IS NULL AND device_type IN ('pdu', 'ups', 'power');
