-- ============================================================================
-- 019_EMPLOYEE_PROFILES.SQL
-- Employee Profile details linked 1-1 to users table
-- ============================================================================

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

-- Seed profile for admin if exists and profile not yet created
INSERT OR IGNORE INTO employee_profiles (
    id,
    user_id,
    employee_code,
    job_title,
    phone_number,
    gender,
    date_of_birth,
    address,
    joined_date,
    bio
)
SELECT
    'emp-prof-admin',
    id,
    'EMP-0001',
    'Senior Systems Architect',
    '+84 901 234 567',
    'male',
    '1990-05-15',
    'Floor 8, Tech Tower, Hanoi',
    '2023-01-15',
    'Lead administrator overseeing data center storage and server topology.'
FROM users
WHERE username = 'admin'
LIMIT 1;
