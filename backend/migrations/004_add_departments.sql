-- ============================================================================
-- 004_add_departments.sql: Department Isolation & Multi-Department Access
-- ============================================================================

-- 1. DEPARTMENTS TABLE (Master Entity)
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

-- 2. USER DEPARTMENTS MEMBERSHIP TABLE (Fine-grained per-department roles)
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

-- 3. SCHEMA ALTERATIONS FOR INVENTORY & TRANSFERS
-- Add department_id to assets
ALTER TABLE assets ADD COLUMN department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_assets_department ON assets(department_id);

-- Add department_id to consumable_balances
ALTER TABLE consumable_balances ADD COLUMN department_id VARCHAR(36) REFERENCES departments(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_balances_department ON consumable_balances(department_id);

-- Add cross-department fields to transfers
ALTER TABLE transfers ADD COLUMN source_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL;
ALTER TABLE transfers ADD COLUMN dest_department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL;
ALTER TABLE transfers ADD COLUMN transfer_type VARCHAR(32) NOT NULL DEFAULT 'intra_dept';

-- Add department_id to purchase orders
ALTER TABLE orders ADD COLUMN department_id VARCHAR(36) REFERENCES departments(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_orders_department ON orders(department_id);

-- Add cross-department audit columns to movement ledger
ALTER TABLE movement_ledger ADD COLUMN source_department_id VARCHAR(36);
ALTER TABLE movement_ledger ADD COLUMN dest_department_id VARCHAR(36);

-- 4. DEFAULT DEPARTMENTS SEED
INSERT OR IGNORE INTO departments (id, code, name, description, is_active) VALUES
('dept-infra', 'DEPT-INFRA', 'Infrastructure & Cloud Ops', 'Core server compute, virtualization clusters, and SAN storage systems', 1),
('dept-net', 'DEPT-NET', 'Network Engineering', 'Datacenter fabric, spine-leaf switches, border gateways, and edge connectivity', 1),
('dept-sec', 'DEPT-SEC', 'Information Security', 'Dedicated HSM appliances, NGFW security clusters, and boundary inspection taps', 1);

