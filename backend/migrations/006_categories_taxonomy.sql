-- 006_categories_taxonomy.sql
-- Hierarchical Product Category Taxonomy & Universal Equipment Management

CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    parent_id VARCHAR(36) REFERENCES categories(id) ON DELETE RESTRICT,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    icon VARCHAR(32) DEFAULT 'folder',
    color VARCHAR(32) DEFAULT 'emerald',
    level_depth INT NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    id_path VARCHAR(1024) NOT NULL,
    name_path VARCHAR(2048) NOT NULL,
    classification VARCHAR(32) NOT NULL DEFAULT 'general',
    attributes_schema_json TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_id_path ON categories(id_path);
CREATE INDEX IF NOT EXISTS idx_categories_name_path ON categories(name_path);
CREATE INDEX IF NOT EXISTS idx_categories_code ON categories(code);

-- Alter items table to support taxonomy and universal attributes
ALTER TABLE items ADD COLUMN category_id VARCHAR(36) REFERENCES categories(id) ON DELETE SET NULL;
ALTER TABLE items ADD COLUMN custom_attributes_json TEXT;
ALTER TABLE items ADD COLUMN description TEXT;
CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id);

-- Seed initial versatile cross-industry category hierarchy
-- 1. Root: Network & Telecom
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-net', NULL, 'NET', 'Network & Telecom', 'Networking infrastructure, switches, routers, and optical links', 'network', 'blue', 0, 10, '/cat-net', 'Network & Telecom', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-net-sw', 'cat-net', 'NET_SW', 'Switch', 'Network switching equipment (L2, L3, Core, Access)', 'layers', 'blue', 1, 10, '/cat-net/cat-net-sw', 'Network & Telecom > Switch', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-net-rt', 'cat-net', 'NET_RT', 'Router & Gateway', 'Edge routers, WAN gateways, and perimeter devices', 'router', 'blue', 1, 20, '/cat-net/cat-net-rt', 'Network & Telecom > Router & Gateway', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-net-xcvr', 'cat-net', 'NET_XCVR', 'Transceivers & Optics', 'SFP, SFP+, QSFP28 optical modules and DAC cables', 'cpu', 'cyan', 1, 30, '/cat-net/cat-net-xcvr', 'Network & Telecom > Transceivers & Optics', 'consumable_part');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-net-cab', 'cat-net', 'NET_CAB', 'Cabling & Patch Cords', 'Ethernet patch cables, fiber optic duplex cords, and trunks', 'cable', 'cyan', 1, 40, '/cat-net/cat-net-cab', 'Network & Telecom > Cabling & Patch Cords', 'consumable_part');

-- 2. Root: Compute & Datacenter
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-cmp', NULL, 'CMP', 'Compute & Servers', 'Enterprise servers, compute nodes, and storage appliances', 'server', 'indigo', 0, 20, '/cat-cmp', 'Compute & Servers', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-cmp-srv', 'cat-cmp', 'CMP_SRV', 'Rackmount Server', '1U-4U high-density rackmount computing servers', 'server', 'indigo', 1, 10, '/cat-cmp/cat-cmp-srv', 'Compute & Servers > Rackmount Server', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-cmp-str', 'cat-cmp', 'CMP_STR', 'Storage Arrays', 'SAN, NAS, and high-density disk enclosures', 'hard-drive', 'indigo', 1, 20, '/cat-cmp/cat-cmp-str', 'Compute & Servers > Storage Arrays', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-cmp-drv', 'cat-cmp', 'CMP_DRV', 'Storage Drives', 'Enterprise NVMe, SAS, and SATA solid-state/hard drives', 'database', 'purple', 1, 30, '/cat-cmp/cat-cmp-drv', 'Compute & Servers > Storage Drives', 'consumable_part');

-- 3. Root: Facilities & Utilities (M&E, HVAC, Power)
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-fac', NULL, 'FAC', 'Facilities & M&E', 'Electrical power, cooling, environmental control and datacenter physical plant', 'zap', 'emerald', 0, 30, '/cat-fac', 'Facilities & M&E', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-fac-pwr', 'cat-fac', 'FAC_PWR', 'Power & PDU', 'UPS systems, rack PDUs, ATS, and power distribution cords', 'battery-charging', 'emerald', 1, 10, '/cat-fac/cat-fac-pwr', 'Facilities & M&E > Power & PDU', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-fac-hvac', 'cat-fac', 'FAC_HVAC', 'HVAC & Climate Control', 'Precision in-row cooling units, chillers, and airflow management', 'wind', 'teal', 1, 20, '/cat-fac/cat-fac-hvac', 'Facilities & M&E > HVAC & Climate Control', 'hardware_asset');

-- 4. Root: Office & Workplace Equipment
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-ofc', NULL, 'OFC', 'Office & Workplace', 'Office hardware, printers, AV conferencing and workstation gear', 'briefcase', 'amber', 0, 40, '/cat-ofc', 'Office & Workplace', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-ofc-prn', 'cat-ofc', 'OFC_PRN', 'Printers & Imaging', 'Laser printers, multifunction copiers, and document scanners', 'printer', 'amber', 1, 10, '/cat-ofc/cat-ofc-prn', 'Office & Workplace > Printers & Imaging', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-ofc-dev', 'cat-ofc', 'OFC_DEV', 'Computing Devices', 'Employee workstations, laptops, monitors and docking stations', 'monitor', 'amber', 1, 20, '/cat-ofc/cat-ofc-dev', 'Office & Workplace > Computing Devices', 'hardware_asset');

-- 5. Root: Tools & Technical Machinery
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-tls', NULL, 'TLS', 'Tools & Machinery', 'Maintenance equipment, precision test tools, calibration machinery', 'wrench', 'rose', 0, 50, '/cat-tls', 'Tools & Machinery', 'general');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-tls-pwr', 'cat-tls', 'TLS_PWR', 'Power Tools', 'Cordless drills, impact drivers, torque screwdrivers and cutters', 'tool', 'rose', 1, 10, '/cat-tls/cat-tls-pwr', 'Tools & Machinery > Power Tools', 'hardware_asset');

INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification)
VALUES ('cat-tls-tst', 'cat-tls', 'TLS_TST', 'Test & Measurement', 'Fiber OTDR, cable certifiers, multimeters and thermal cameras', 'activity', 'rose', 1, 20, '/cat-tls/cat-tls-tst', 'Tools & Machinery > Test & Measurement', 'hardware_asset');

-- Link existing demo catalog items to their categories
UPDATE items SET category_id = 'cat-net-xcvr' WHERE sku IN ('SFP-10G-SR', 'SFP-25G-SR', 'QSFP-100G-SR4');
UPDATE items SET category_id = 'cat-net-cab' WHERE sku IN ('CAB-FIBER-LC-5M', 'CAB-CAT6A-3M');
UPDATE items SET category_id = 'cat-cmp-drv' WHERE sku = 'SSD-SATA-960G';
UPDATE items SET category_id = 'cat-fac-pwr' WHERE sku IN ('C13-C14-2M', 'CAGE-NUT-M6-100PK');
UPDATE items SET category_id = 'cat-net-sw' WHERE sku IN ('CISCO-C9300-48P', 'ARISTA-7050SX3');
UPDATE items SET category_id = 'cat-cmp-srv' WHERE sku IN ('DELL-R750-2U', 'HPE-DL380-GEN10');
