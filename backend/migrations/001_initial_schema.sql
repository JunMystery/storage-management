-- ========================================================
-- 001_INITIAL_SCHEMA.SQL
-- Dual SQLite (WAL) & PostgreSQL 15+ Compatible DDL
-- ========================================================

-- 1. SYSTEM SETTINGS
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(64) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS & ACCESS CONTROL (4-Tier RBAC)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'operator',
    is_active BOOLEAN NOT NULL DEFAULT 1,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_user_role CHECK (role IN ('admin', 'manager', 'operator', 'viewer'))
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 3. USER SESSIONS (Refresh Token Rotation)
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token_hash VARCHAR(255) NOT NULL UNIQUE,
    user_agent VARCHAR(255),
    ip_address VARCHAR(45),
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(refresh_token_hash);

-- 4. LOCATIONS HIERARCHY (Multi-Level Indexed Tree)
CREATE TABLE IF NOT EXISTS locations (
    id VARCHAR(36) PRIMARY KEY,
    parent_id VARCHAR(36) REFERENCES locations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location_type VARCHAR(64) NOT NULL DEFAULT 'custom',
    code VARCHAR(64),
    barcode VARCHAR(64) UNIQUE,
    level_depth INT NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    id_path VARCHAR(1024) NOT NULL,
    name_path VARCHAR(2048) NOT NULL,
    capacity_total INT DEFAULT 0,
    capacity_used INT DEFAULT 0,
    metadata_json TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_locations_parent_order ON locations(parent_id, sort_order, name);
CREATE INDEX IF NOT EXISTS idx_locations_level_depth ON locations(level_depth, location_type);
CREATE INDEX IF NOT EXISTS idx_locations_id_path ON locations(id_path);
CREATE INDEX IF NOT EXISTS idx_locations_name_path ON locations(name_path);
CREATE INDEX IF NOT EXISTS idx_locations_barcode ON locations(barcode);

-- 4b. PRODUCT CATEGORIES TAXONOMY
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

-- 5. ITEM CATALOG (Bulk SKUs & Device Definitions)
CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(36) PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    is_serialized BOOLEAN NOT NULL DEFAULT 0,
    unit_of_measure VARCHAR(16) NOT NULL DEFAULT 'pcs',
    package_unit VARCHAR(32),
    package_size DECIMAL(12, 4) DEFAULT 0,
    manufacturer VARCHAR(64),
    model_name VARCHAR(128),
    device_type VARCHAR(32),
    form_factor_u INT DEFAULT 1,
    power_watts INT DEFAULT 0,
    specs_template TEXT,
    min_stock_alert INT NOT NULL DEFAULT 0,
    max_stock_level INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_items_sku ON items(sku);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);

-- 6. SERIALIZED ASSETS (Unique IT Hardware Units)
CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    category_id VARCHAR(36),
    asset_tag VARCHAR(64) NOT NULL UNIQUE,
    serial_number VARCHAR(128) NOT NULL,
    barcode VARCHAR(64) UNIQUE,
    manufacturer VARCHAR(64) NOT NULL,
    model_name VARCHAR(128) NOT NULL,
    device_type VARCHAR(32) NOT NULL,
    form_factor_u INT NOT NULL DEFAULT 1,
    primary_ip VARCHAR(45),
    primary_mac VARCHAR(18),
    mgmt_ip VARCHAR(45),
    mgmt_mac VARCHAR(18),
    location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    rack_unit_start INT,
    rack_unit_height INT NOT NULL DEFAULT 1,
    rack_face VARCHAR(16) NOT NULL DEFAULT 'front',
    specs_json TEXT,
    power_watts INT DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'in_stock',
    condition VARCHAR(32) NOT NULL DEFAULT 'new',
    purchase_date DATE,
    purchase_cost DECIMAL(12, 2),
    warranty_expiry DATE,
    assigned_project VARCHAR(128),
    assigned_owner VARCHAR(128),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unq_item_serial UNIQUE (item_id, serial_number),
    CONSTRAINT chk_asset_status CHECK (status IN ('in_stock', 'deployed', 'in_repair', 'reserved', 'decommissioned')),
    CONSTRAINT chk_rack_face CHECK (rack_face IN ('front', 'rear', 'both'))
);

CREATE INDEX IF NOT EXISTS idx_assets_location_status ON assets(location_id, status);
CREATE INDEX IF NOT EXISTS idx_assets_rack_pos ON assets(location_id, rack_unit_start);
CREATE INDEX IF NOT EXISTS idx_assets_tag ON assets(asset_tag);
CREATE INDEX IF NOT EXISTS idx_assets_item_serial ON assets(item_id, serial_number);

-- 7. CONSUMABLE BALANCES (Bulk Stock Quantities per Location)
CREATE TABLE IF NOT EXISTS consumable_balances (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    location_id VARCHAR(36) NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    quantity_reserved INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_qty_positive CHECK (quantity_on_hand >= 0),
    CONSTRAINT chk_res_positive CHECK (quantity_reserved >= 0),
    CONSTRAINT uq_item_location UNIQUE (item_id, location_id)
);

CREATE INDEX IF NOT EXISTS idx_balances_item_loc ON consumable_balances(item_id, location_id);

-- 8. VENDORS & SUPPLIERS
CREATE TABLE IF NOT EXISTS vendors (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(128),
    email VARCHAR(128),
    phone VARCHAR(32),
    support_portal_url VARCHAR(255),
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vendors_code ON vendors(code);

-- 9. INVOICES & BILLS
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(36) PRIMARY KEY,
    invoice_number VARCHAR(128) NOT NULL UNIQUE,
    invoice_type VARCHAR(32) NOT NULL,
    entity_name VARCHAR(255) NOT NULL,
    total_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',
    payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
    issue_date DATE NOT NULL,
    due_date DATE,
    paid_date DATE,
    attachment_file_path VARCHAR(512),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_invoice_type CHECK (invoice_type IN ('vendor_purchase', 'customer_sales', 'service_rma', 'other')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('unpaid', 'partially_paid', 'paid', 'void'))
);

CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);

-- 10. ORDERS (Purchase Orders & Outbound Dispatch)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(128) NOT NULL UNIQUE,
    order_type VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL,
    assigned_user_id VARCHAR(36),
    approved_by_user_id VARCHAR(36),
    target_location_id VARCHAR(36) REFERENCES locations(id),
    reference_ticket VARCHAR(128),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_order_type CHECK (order_type IN ('inbound_po', 'outbound_dispatch', 'rma_return', 'internal_project')),
    CONSTRAINT chk_order_status CHECK (status IN ('draft', 'pending_approval', 'approved', 'in_progress', 'completed', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_orders_type_status ON orders(order_type, status);

-- 11. ORDER ITEMS (Line Items)
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id),
    quantity_requested INT NOT NULL,
    quantity_fulfilled INT NOT NULL DEFAULT 0,
    unit_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    subtotal DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    is_serialized BOOLEAN NOT NULL DEFAULT 0,
    serial_numbers TEXT DEFAULT '[]',
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_order_item_qty CHECK (quantity_requested > 0),
    CONSTRAINT chk_order_item_fulfilled CHECK (quantity_fulfilled >= 0 AND quantity_fulfilled <= quantity_requested)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 12. TRANSFERS & BATCH RELOCATIONS (Location Relocations)
CREATE TABLE IF NOT EXISTS transfers (
    id VARCHAR(36) PRIMARY KEY,
    transfer_number VARCHAR(128) NOT NULL UNIQUE,
    source_location_id VARCHAR(36) REFERENCES locations(id),
    dest_location_id VARCHAR(36) REFERENCES locations(id),
    status VARCHAR(32) NOT NULL DEFAULT 'completed',
    requested_by_user_id VARCHAR(36) NOT NULL,
    transferred_by_user_id VARCHAR(36),
    approved_by_user_id VARCHAR(36),
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    CONSTRAINT chk_transfer_status CHECK (status IN ('pending', 'in_transit', 'completed', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_transfers_status ON transfers(status);
CREATE INDEX IF NOT EXISTS idx_transfers_number ON transfers(transfer_number);

CREATE TABLE IF NOT EXISTS transfer_items (
    id VARCHAR(36) PRIMARY KEY,
    transfer_id VARCHAR(36) NOT NULL REFERENCES transfers(id) ON DELETE CASCADE,
    entity_type VARCHAR(32) NOT NULL,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    source_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    dest_location_id VARCHAR(36) NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    quantity DECIMAL(12, 2) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_transfer_item_type CHECK (entity_type IN ('asset', 'consumable'))
);

CREATE INDEX IF NOT EXISTS idx_transfer_items_transfer ON transfer_items(transfer_id);
CREATE INDEX IF NOT EXISTS idx_transfer_items_asset ON transfer_items(asset_id);
CREATE INDEX IF NOT EXISTS idx_transfer_items_item ON transfer_items(item_id);

-- 13. CYCLE COUNTS (Auditing)
CREATE TABLE IF NOT EXISTS cycle_counts (
    id VARCHAR(36) PRIMARY KEY,
    count_number VARCHAR(128) NOT NULL UNIQUE,
    target_location_id VARCHAR(36) NOT NULL REFERENCES locations(id),
    status VARCHAR(32) NOT NULL DEFAULT 'in_progress',
    audited_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    approved_by_user_id VARCHAR(36) REFERENCES users(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,
    CONSTRAINT chk_audit_status CHECK (status IN ('in_progress', 'completed', 'approved', 'rejected'))
);

CREATE TABLE IF NOT EXISTS cycle_count_items (
    id VARCHAR(36) PRIMARY KEY,
    cycle_count_id VARCHAR(36) NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    asset_id VARCHAR(36) REFERENCES assets(id),
    item_id VARCHAR(36) REFERENCES items(id),
    expected_qty INT NOT NULL,
    counted_qty INT NOT NULL,
    discrepancy INT NOT NULL,
    resolution_status VARCHAR(32) DEFAULT 'pending',
    adjustment_notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_cycle_counts_status ON cycle_counts(status);

-- 14. MAINTENANCE & RMA
CREATE TABLE IF NOT EXISTS maintenance_rma (
    id VARCHAR(36) PRIMARY KEY,
    ticket_number VARCHAR(128) NOT NULL UNIQUE,
    asset_id VARCHAR(36) NOT NULL REFERENCES assets(id),
    vendor_id VARCHAR(36) REFERENCES vendors(id),
    vendor_rma_case_no VARCHAR(128),
    issue_description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'opened',
    sent_date DATE,
    estimated_return_date DATE,
    actual_return_date DATE,
    repair_cost DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_maintenance_asset ON maintenance_rma(asset_id);

-- 15. IMMUTABLE MOVEMENT LEDGER (Comprehensive Double-Entry Audit Trail)
CREATE TABLE IF NOT EXISTS movement_ledger (
    id VARCHAR(36) PRIMARY KEY,
    movement_type VARCHAR(32) NOT NULL,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    source_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    dest_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    quantity INT NOT NULL DEFAULT 1,
    order_id VARCHAR(36) REFERENCES orders(id) ON DELETE SET NULL,
    transfer_id VARCHAR(36) REFERENCES transfers(id) ON DELETE SET NULL,
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL,
    reference_ticket VARCHAR(64) NOT NULL,
    performed_by_user_id VARCHAR(36) NOT NULL,
    notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_movement_type CHECK (
        movement_type IN ('inbound', 'outbound', 'relocation', 'deployment', 'unmount', 'rma_out', 'rma_in', 'adjustment')
    )
);

CREATE INDEX IF NOT EXISTS idx_ledger_timestamp ON movement_ledger(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_ledger_asset ON movement_ledger(asset_id);
CREATE INDEX IF NOT EXISTS idx_ledger_item ON movement_ledger(item_id);
CREATE INDEX IF NOT EXISTS idx_ledger_reference_ticket ON movement_ledger(reference_ticket);
