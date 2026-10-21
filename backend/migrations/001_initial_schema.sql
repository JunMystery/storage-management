-- ============================================================================
-- 001_INITIAL_SCHEMA.SQL
-- Consolidated Master Database Schema (Dual SQLite WAL & PostgreSQL compatible)
-- PURE DDL KHUNG DB - KHONG CHUA DU LIEU DEMO
-- ============================================================================

-- 1. SYSTEM SETTINGS
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(64) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ROLES TABLE (Dynamic RBAC)
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(64) NOT NULL UNIQUE,
    label VARCHAR(128) NOT NULL,
    description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT 0,
    permissions_json TEXT NOT NULL DEFAULT '[]',
    allowed_views_json TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

-- 2.1 USERS & ACCESS CONTROL (Role-Based + Permission Matrix)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'operator',
    permissions_json TEXT DEFAULT '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":[]}',
    is_active BOOLEAN NOT NULL DEFAULT 1,
    must_change_password BOOLEAN NOT NULL DEFAULT 0,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2.2 EMPLOYEE PROFILES (Linked 1-1 to users)
CREATE TABLE IF NOT EXISTS employee_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    employee_code VARCHAR(32) UNIQUE,
    job_title VARCHAR(64),
    phone_number VARCHAR(32),
    avatar_url TEXT,
    gender VARCHAR(16) DEFAULT 'other',
    date_of_birth DATE,
    address TEXT,
    joined_date DATE,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_employee_profiles_user_id ON employee_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_employee_profiles_code ON employee_profiles(employee_code);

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

-- 4. DEPARTMENTS TABLE (Master Entity)
CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_departments_code ON departments(code);
CREATE INDEX IF NOT EXISTS idx_departments_active ON departments(is_active);

-- 5. USER DEPARTMENTS MEMBERSHIP TABLE (Fine-grained per-department roles)
CREATE TABLE IF NOT EXISTS user_departments (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id VARCHAR(36) NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    role VARCHAR(32) NOT NULL DEFAULT 'viewer',
    is_primary BOOLEAN NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_dept UNIQUE(user_id, department_id),
    CONSTRAINT chk_dept_role CHECK (role IN ('manager', 'operator', 'viewer'))
);
CREATE INDEX IF NOT EXISTS idx_user_dept_user ON user_departments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_dept_dept ON user_departments(department_id);

-- 6. LOCATIONS HIERARCHY (Multi-Level Indexed Tree)
CREATE TABLE IF NOT EXISTS locations (
    id VARCHAR(36) PRIMARY KEY,
    department_id VARCHAR(36) REFERENCES departments(id) ON DELETE CASCADE,
    parent_id VARCHAR(36) REFERENCES locations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location_type VARCHAR(64) NOT NULL DEFAULT 'custom',
    code VARCHAR(64),
    barcode VARCHAR(64) UNIQUE,
    level_depth INT NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    id_path VARCHAR(1024) NOT NULL,
    name_path VARCHAR(2048) NOT NULL,
    aisle TEXT DEFAULT '',
    capacity_total INT DEFAULT 0,
    capacity_used INT DEFAULT 0,
    metadata_json TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_locations_department ON locations(department_id, parent_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_locations_dept_level ON locations(department_id, level_depth);
CREATE INDEX IF NOT EXISTS idx_locations_parent_order ON locations(parent_id, sort_order, name);
CREATE INDEX IF NOT EXISTS idx_locations_level_depth ON locations(level_depth, location_type);
CREATE INDEX IF NOT EXISTS idx_locations_id_path ON locations(id_path);
CREATE INDEX IF NOT EXISTS idx_locations_name_path ON locations(name_path);
CREATE INDEX IF NOT EXISTS idx_locations_barcode ON locations(barcode);
CREATE INDEX IF NOT EXISTS idx_locations_aisle ON locations(parent_id, aisle);

-- 7. PRODUCT CATEGORIES TAXONOMY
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

-- 8. ITEM CATALOG & BLUEPRINTS (Hardware Models & Consumable SKUs)
CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(36) PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    category_id VARCHAR(36) REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT,
    custom_attributes_json TEXT,
    is_serialized BOOLEAN NOT NULL DEFAULT 0,
    unit_of_measure VARCHAR(16) NOT NULL DEFAULT 'pcs',
    package_unit VARCHAR(32) DEFAULT NULL,
    package_size REAL DEFAULT 0,
    manufacturer VARCHAR(64),
    model_name VARCHAR(128),
    device_type VARCHAR(32),
    form_factor_u INT DEFAULT 1,
    is_full_depth BOOLEAN DEFAULT 1,
    power_watts INT DEFAULT 0,
    specs_template TEXT,
    image_url TEXT,
    min_stock_alert INT NOT NULL DEFAULT 0,
    max_stock_level INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_items_sku ON items(sku);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id);

-- 9. SERIALIZED ASSETS (Unique IT Hardware Units)
CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    category_id VARCHAR(36) REFERENCES categories(id) ON DELETE SET NULL,
    department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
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
    is_full_depth BOOLEAN DEFAULT 1,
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
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unq_item_serial UNIQUE (item_id, serial_number),
    CONSTRAINT chk_asset_status CHECK (status IN ('in_stock', 'available', 'deployed', 'in_repair', 'on_maintenance', 'under_warranty', 'broken', 'reserved', 'decommissioned', 'disposed')),
    CONSTRAINT chk_rack_face CHECK (rack_face IN ('front', 'rear', 'both', 'zero_u_left', 'zero_u_right'))
);
CREATE INDEX IF NOT EXISTS idx_assets_location_status ON assets(location_id, status);
CREATE INDEX IF NOT EXISTS idx_assets_rack_pos ON assets(location_id, rack_unit_start);
CREATE INDEX IF NOT EXISTS idx_assets_tag ON assets(asset_tag);
CREATE INDEX IF NOT EXISTS idx_assets_item_serial ON assets(item_id, serial_number);
CREATE INDEX IF NOT EXISTS idx_assets_item_id ON assets(item_id);
CREATE INDEX IF NOT EXISTS idx_assets_category_id ON assets(category_id);
CREATE INDEX IF NOT EXISTS idx_assets_department ON assets(department_id);

-- 10. CONSUMABLE BALANCES (Bulk Stock Quantities per Location & Department)
CREATE TABLE IF NOT EXISTS consumable_balances (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    location_id VARCHAR(36) NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    department_id VARCHAR(36) REFERENCES departments(id) ON DELETE CASCADE,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    quantity_reserved INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_qty_positive CHECK (quantity_on_hand >= 0),
    CONSTRAINT chk_res_positive CHECK (quantity_reserved >= 0),
    CONSTRAINT uq_item_location_dept UNIQUE (item_id, location_id, department_id)
);
CREATE INDEX IF NOT EXISTS idx_balances_item_loc ON consumable_balances(item_id, location_id);
CREATE INDEX IF NOT EXISTS idx_balances_department ON consumable_balances(department_id);

-- 11. VENDORS & SUPPLIERS
CREATE TABLE IF NOT EXISTS vendors (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(128),
    email VARCHAR(128),
    phone VARCHAR(32),
    support_portal_url VARCHAR(255),
    notes TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_vendors_code ON vendors(code);

-- 12. INVOICES & BILLS
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(36) PRIMARY KEY,
    invoice_number VARCHAR(128) NOT NULL UNIQUE,
    invoice_type VARCHAR(32) NOT NULL,
    entity_name VARCHAR(255) NOT NULL,
    vendor_id VARCHAR(36) REFERENCES vendors(id) ON DELETE SET NULL,
    total_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',
    payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
    issue_date DATE NOT NULL,
    due_date DATE,
    paid_date DATE,
    file_name VARCHAR(255) DEFAULT NULL,
    file_size INT DEFAULT 0,
    file_type VARCHAR(64) DEFAULT NULL,
    attachment_file_path VARCHAR(512),
    notes TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_invoice_type CHECK (invoice_type IN ('vendor_purchase', 'customer_sales', 'service_rma', 'other')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('unpaid', 'partially_paid', 'paid', 'void'))
);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);

-- 13. ORDERS (Purchase Orders & Outbound Dispatch)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(128) NOT NULL UNIQUE,
    order_type VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',
    department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL,
    created_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    assigned_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    approved_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    target_location_id VARCHAR(36) REFERENCES locations(id),
    reference_ticket VARCHAR(128),
    vendor_po_number VARCHAR(128),
    notes TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_order_type CHECK (order_type IN ('inbound_po', 'outbound_dispatch', 'rma_return', 'internal_project')),
    CONSTRAINT chk_order_status CHECK (status IN ('draft', 'pending_approval', 'approved', 'in_progress', 'completed', 'cancelled', 'rejected'))
);
CREATE INDEX IF NOT EXISTS idx_orders_type_status ON orders(order_type, status);
CREATE INDEX IF NOT EXISTS idx_orders_department ON orders(department_id);

-- 14. ORDER ITEMS (Line Items)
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

-- 15. ORDER INVOICES (Many-to-Many Linking)
CREATE TABLE IF NOT EXISTS order_invoices (
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    invoice_id VARCHAR(36) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    image_url TEXT,
    PRIMARY KEY (order_id, invoice_id)
);
CREATE INDEX IF NOT EXISTS idx_order_invoices_order ON order_invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice ON order_invoices(invoice_id);
CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice_id ON order_invoices(invoice_id);

-- 16. ORDER ACTIVITIES (Audit History Log)
CREATE TABLE IF NOT EXISTS order_activities (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    action VARCHAR(64) NOT NULL,
    performed_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    performed_by_name VARCHAR(128),
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_order_activities_order ON order_activities(order_id, created_at ASC);

-- 17. TRANSFERS & BATCH RELOCATIONS
CREATE TABLE IF NOT EXISTS transfers (
    id VARCHAR(36) PRIMARY KEY,
    transfer_number VARCHAR(128) NOT NULL UNIQUE,
    source_location_id VARCHAR(36) REFERENCES locations(id),
    dest_location_id VARCHAR(36) REFERENCES locations(id),
    source_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
    dest_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
    transfer_type VARCHAR(32) NOT NULL DEFAULT 'intra_dept',
    status VARCHAR(32) NOT NULL DEFAULT 'completed',
    requested_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    transferred_by_user_id VARCHAR(36) REFERENCES users(id),
    approved_by_user_id VARCHAR(36) REFERENCES users(id),
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    CONSTRAINT chk_transfer_status CHECK (status IN ('pending', 'in_transit', 'completed', 'cancelled'))
);
CREATE INDEX IF NOT EXISTS idx_transfers_status ON transfers(status);
CREATE INDEX IF NOT EXISTS idx_transfers_number ON transfers(transfer_number);

-- 18. TRANSFER ITEMS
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

-- 19. CYCLE COUNTS (Auditing)
CREATE TABLE IF NOT EXISTS cycle_counts (
    id VARCHAR(36) PRIMARY KEY,
    count_number VARCHAR(128) NOT NULL UNIQUE,
    target_location_id VARCHAR(36) REFERENCES locations(id),
    scope_type VARCHAR(32) NOT NULL DEFAULT 'all',
    scope_category_id VARCHAR(36) REFERENCES categories(id),
    is_blind BOOLEAN NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    audited_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    approved_by_user_id VARCHAR(36) REFERENCES users(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,
    image_url TEXT,
    CONSTRAINT chk_audit_status CHECK (status IN ('draft', 'in_progress', 'reconciling', 'completed', 'cancelled', 'approved', 'rejected'))
);
CREATE INDEX IF NOT EXISTS idx_cycle_counts_status ON cycle_counts(status);

-- 20. CYCLE COUNT ITEMS
CREATE TABLE IF NOT EXISTS cycle_count_items (
    id VARCHAR(36) PRIMARY KEY,
    cycle_count_id VARCHAR(36) NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    scanned_location_id VARCHAR(36) REFERENCES locations(id),
    expected_location_id VARCHAR(36) REFERENCES locations(id),
    is_misplaced BOOLEAN DEFAULT 0,
    expected_qty INT NOT NULL DEFAULT 0,
    counted_qty INT NOT NULL DEFAULT 0,
    discrepancy INT NOT NULL DEFAULT 0,
    resolution_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    adjustment_notes TEXT
);
CREATE INDEX IF NOT EXISTS idx_cycle_count_items_count ON cycle_count_items(cycle_count_id);

-- 21. CYCLE COUNT ASSIGNEES
CREATE TABLE IF NOT EXISTS cycle_count_assignees (
    id VARCHAR(36) PRIMARY KEY,
    cycle_count_id VARCHAR(36) NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by_user_id VARCHAR(36) REFERENCES users(id),
    CONSTRAINT uq_cycle_count_user UNIQUE (cycle_count_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_cca_cycle_count ON cycle_count_assignees(cycle_count_id);
CREATE INDEX IF NOT EXISTS idx_cca_user ON cycle_count_assignees(user_id);

-- 22. AUDIT SHARE TOKENS
CREATE TABLE IF NOT EXISTS audit_share_tokens (
    id TEXT PRIMARY KEY,
    cycle_count_id TEXT NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    token_type TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    raw_token TEXT,
    assigned_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    worker_name TEXT,
    created_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    claimed_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_share_tokens_cycle_count ON audit_share_tokens(cycle_count_id);
CREATE INDEX IF NOT EXISTS idx_audit_share_tokens_hash ON audit_share_tokens(token_hash);

-- 23. AUDIT SCAN RECORDS
CREATE TABLE IF NOT EXISTS audit_scan_records (
    id TEXT PRIMARY KEY,
    cycle_count_id TEXT NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    cycle_count_item_id TEXT REFERENCES cycle_count_items(id) ON DELETE SET NULL,
    asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
    item_id TEXT REFERENCES items(id) ON DELETE SET NULL,
    scanned_by_type TEXT NOT NULL,
    scanned_by_name TEXT NOT NULL,
    scanned_location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
    counted_qty INTEGER NOT NULL DEFAULT 1,
    barcode TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_scan_records_cycle_count ON audit_scan_records(cycle_count_id);

-- 24. MOVEMENT LEDGER (Audit Trail for Physical Movements)
CREATE TABLE IF NOT EXISTS movement_ledger (
    id VARCHAR(36) PRIMARY KEY,
    movement_type VARCHAR(32) NOT NULL,
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    source_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    dest_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    source_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
    dest_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL,
    quantity DECIMAL(12, 2) NOT NULL DEFAULT 1,
    order_id VARCHAR(36) REFERENCES orders(id) ON DELETE SET NULL,
    transfer_id VARCHAR(36) REFERENCES transfers(id) ON DELETE SET NULL,
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL,
    reference_ticket VARCHAR(128),
    performed_by_user_id VARCHAR(64),
    notes TEXT,
    image_url TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ledger_timestamp ON movement_ledger(timestamp);
CREATE INDEX IF NOT EXISTS idx_ledger_asset ON movement_ledger(asset_id);
CREATE INDEX IF NOT EXISTS idx_ledger_item ON movement_ledger(item_id);
CREATE INDEX IF NOT EXISTS idx_ledger_source ON movement_ledger(source_location_id);
CREATE INDEX IF NOT EXISTS idx_ledger_dest ON movement_ledger(dest_location_id);
CREATE INDEX IF NOT EXISTS idx_ledger_user ON movement_ledger(performed_by_user_id);
CREATE INDEX IF NOT EXISTS idx_ledger_ticket ON movement_ledger(reference_ticket);

-- 25. DELETED RECORDS (Soft Deletes / Offline Sync Tracking)
CREATE TABLE IF NOT EXISTS deleted_records (
    id VARCHAR(36) PRIMARY KEY,
    entity_type VARCHAR(32) NOT NULL,
    entity_id VARCHAR(36) NOT NULL,
    deleted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_deleted_records_since ON deleted_records(deleted_at);

-- 26. DYNAMIC XML SYSTEM DOCUMENT TEMPLATES
CREATE TABLE IF NOT EXISTS document_templates (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    template_type VARCHAR(32) NOT NULL,
    xml_content TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_document_templates_code ON document_templates(code);

-- 27. DOCUMENT TEMPLATE PRESETS (Max 3 manual slots per template)
CREATE TABLE IF NOT EXISTS document_template_presets (
    id TEXT PRIMARY KEY,
    template_code TEXT NOT NULL REFERENCES document_templates(code) ON DELETE CASCADE,
    slot_number INTEGER NOT NULL CHECK(slot_number BETWEEN 1 AND 3),
    name TEXT NOT NULL,
    xml_content TEXT NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE(template_code, slot_number)
);
CREATE INDEX IF NOT EXISTS idx_dt_presets_code ON document_template_presets(template_code);


-- 28. SYSTEM NUMBERING RULES (Admin-configured structured code generators)
CREATE TABLE IF NOT EXISTS numbering_rules (
    entity_type VARCHAR(32) PRIMARY KEY,
    prefix VARCHAR(32) NOT NULL,
    pattern VARCHAR(128) NOT NULL,
    reset_period VARCHAR(16) NOT NULL DEFAULT 'yearly',
    current_sequence INT NOT NULL DEFAULT 0,
    last_reset_year INT DEFAULT 0,
    last_reset_month INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO numbering_rules (entity_type, prefix, pattern, reset_period, current_sequence, last_reset_year, last_reset_month)
VALUES
    ('order_po', 'PO', '{PREFIX}-{YYYYMMDD}-{SEQ:4}', 'yearly', 0, 0, 0),
    ('asset_tag', 'AST', '{PREFIX}-{YY}-{SEQ:6}', 'never', 0, 0, 0),
    ('transaction', 'TX', '{PREFIX}-{YYYYMMDD}-{SEQ:4}', 'monthly', 0, 0, 0),
    ('transfer', 'TR', '{PREFIX}-{YYYYMMDD}-{SEQ:4}', 'monthly', 0, 0, 0),
    ('audit_session', 'AUD', '{PREFIX}-{YYYYMMDD}-{SEQ:4}', 'yearly', 0, 0, 0);
