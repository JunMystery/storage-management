-- ============================================================================
-- 010_CREATE_ROLES_TABLE.SQL
-- Dynamic RBAC Role Management and Default Permissions
-- ============================================================================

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

-- Seed default initial roles if not existing
INSERT OR IGNORE INTO roles (id, name, label, description, is_system, permissions_json, allowed_views_json)
VALUES 
('role-admin', 'admin', 'Quản Trị Viên', 'Toàn quyền kiểm soát hệ thống và phân quyền người dùng', 1, '["*"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions","users"]'),
('role-manager', 'manager', 'Quản Lý', 'Phê duyệt đơn hàng, đối soát kiểm kê và giám sát vận hành', 0, '["assets:view","assets:create","assets:edit","assets:mount","assets:lifecycle","inventory:view","inventory:create","inventory:edit","inventory:adjust","inventory:view_cost","locations:view","locations:create","locations:edit","procurement:view","procurement:create","procurement:approve","procurement:cancel","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","audits:reconcile","audits:finalize","vendors:view","vendors:create","vendors:edit","users:view","users:profile_edit","system:export","system:logs"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]'),
('role-operator', 'operator', 'Vận Hành Viên', 'Quét mã, nhập kho, di chuyển và kiểm đếm thiết bị', 0, '["assets:view","assets:create","assets:edit","assets:mount","inventory:view","inventory:create","inventory:edit","inventory:adjust","locations:view","procurement:view","procurement:create","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","vendors:view","users:view","system:export"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]'),
('role-viewer', 'viewer', 'Người Kiểm Tra / Xem', 'Chỉ xem dữ liệu giám sát và xuất báo cáo', 0, '["assets:view","inventory:view","locations:view","procurement:view","logistics:view","audits:view","vendors:view","system:export"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]');

-- Recreate users table without hardcoded chk_user_role constraint
PRAGMA foreign_keys=off;
CREATE TABLE IF NOT EXISTS users_temp (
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

INSERT OR IGNORE INTO users_temp (id, username, email, password_hash, full_name, role, permissions_json, is_active, must_change_password, failed_login_attempts, locked_until, last_login_at, created_at, updated_at)
SELECT id, username, email, password_hash, full_name, role, permissions_json, is_active, must_change_password, failed_login_attempts, locked_until, last_login_at, created_at, updated_at FROM users;

DROP TABLE IF EXISTS users;
ALTER TABLE users_temp RENAME TO users;

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
PRAGMA foreign_keys=on;
