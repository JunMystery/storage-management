# Schema: Governance, Users, Sessions, Audits & RMA

This document details the SQL definitions for authentication, user sessions, supplier directories, physical cycle count audits, hardware RMA lifecycle, and dynamic system settings.

---

## 1. Production SQL DDL

### 1.1 `users` Table (4-Tier RBAC & Brute-Force Protection)
```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,               -- Argon2id / bcrypt hash
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'operator',       -- 'admin', 'manager', 'operator', 'viewer'
    is_active BOOLEAN NOT NULL DEFAULT 1,
    
    -- Security & Brute-Force Lockout
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP,
    
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_user_role CHECK (
        role IN ('admin', 'manager', 'operator', 'viewer')
    )
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
```

### 1.2 `user_sessions` Table (Refresh Tokens & Active Sessions)
```sql
CREATE TABLE user_sessions (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token_hash VARCHAR(255) NOT NULL UNIQUE,
    user_agent VARCHAR(255),
    ip_address VARCHAR(45),
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(refresh_token_hash);
```

### 1.3 `vendors` Table (Suppliers & OEMs)
```sql
CREATE TABLE vendors (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    code VARCHAR(64) NOT NULL UNIQUE,                   -- e.g. "VEND-DELL"
    name VARCHAR(255) NOT NULL,                         -- "Dell Technologies Inc."
    contact_person VARCHAR(128),
    email VARCHAR(128),
    phone VARCHAR(32),
    support_portal_url VARCHAR(255),
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vendors_code ON vendors(code);
```

### 1.4 `cycle_counts` & `cycle_count_items` Tables (Physical Auditing)
```sql
CREATE TABLE cycle_counts (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    count_number VARCHAR(128) NOT NULL UNIQUE,          -- e.g. "AUDIT-2026-Q1"
    target_location_id VARCHAR(36) NOT NULL REFERENCES locations(id),
    status VARCHAR(32) NOT NULL DEFAULT 'in_progress',  -- 'in_progress', 'completed', 'approved', 'rejected'
    
    audited_by_user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    approved_by_user_id VARCHAR(36) REFERENCES users(id),
    
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT,

    CONSTRAINT chk_audit_status CHECK (
        status IN ('in_progress', 'completed', 'approved', 'rejected')
    )
);

CREATE TABLE cycle_count_items (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    cycle_count_id VARCHAR(36) NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
    asset_id VARCHAR(36) REFERENCES assets(id),
    item_id VARCHAR(36) REFERENCES items(id),
    expected_qty INT NOT NULL,
    counted_qty INT NOT NULL,
    discrepancy INT NOT NULL,                           -- counted_qty - expected_qty
    resolution_status VARCHAR(32) DEFAULT 'pending',    -- 'pending', 'adjusted', 'ignored'
    adjustment_notes TEXT
);

CREATE INDEX idx_cycle_counts_status ON cycle_counts(status);
CREATE INDEX idx_cycle_count_items_count ON cycle_count_items(cycle_count_id);
```

### 1.5 `maintenance_rma` Table (Hardware Warranty & Repairs)
```sql
CREATE TABLE maintenance_rma (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    ticket_number VARCHAR(128) NOT NULL UNIQUE,         -- e.g. "RMA-CISCO-8821"
    asset_id VARCHAR(36) NOT NULL REFERENCES assets(id),
    vendor_id VARCHAR(36) REFERENCES vendors(id),
    vendor_rma_case_no VARCHAR(128),
    issue_description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'opened',       -- 'opened', 'shipped_to_vendor', 'under_repair', 'returned_repaired', 'replaced', 'scrapped'
    sent_date DATE,
    estimated_return_date DATE,
    actual_return_date DATE,
    repair_cost DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_maintenance_asset ON maintenance_rma(asset_id);
CREATE INDEX idx_maintenance_status ON maintenance_rma(status);
```

### 1.6 `system_settings` Table (Dynamic Config)
```sql
CREATE TABLE system_settings (
    setting_key VARCHAR(64) PRIMARY KEY,                -- e.g. 'is_setup_completed', 'active_db_driver'
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
