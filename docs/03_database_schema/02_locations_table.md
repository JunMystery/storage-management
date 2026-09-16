# Schema: `locations` Table (Custom Names & Multi-Level Indexing)

## 1. Multi-Level Indexing Architecture

To support unlimited nested levels of user-defined custom location names with instantaneous search and subtree traversal, the schema implements **4-tier multi-level indexing**:

```mermaid
graph TD
    L0["Level 0: 'Datacenter Alpha'\npath: /uuid-0\nname_path: /Datacenter Alpha"]
    L0 --> L1["Level 1: 'Server Room 1'\npath: /uuid-0/uuid-1\nname_path: /Datacenter Alpha/Server Room 1"]
    L1 --> L2["Level 2: 'Cold Aisle Cage A'\npath: /uuid-0/uuid-1/uuid-2\nname_path: .../Cold Aisle Cage A"]
    L2 --> L3["Level 3: 'Rack 04 (42U)'\npath: /uuid-0/uuid-1/uuid-2/uuid-3\nname_path: .../Rack 04"]
    L3 --> L4["Level 4: 'U12 Slot'\npath: /uuid-0/uuid-1/uuid-2/uuid-3/uuid-4\nname_path: .../U12 Slot"]
```

---

## 2. Production SQL DDL with Multi-Level Indexes

```sql
CREATE TABLE locations (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4 primary key
    parent_id VARCHAR(36) REFERENCES locations(id) ON DELETE CASCADE, -- Parent UUID or NULL
    
    -- Custom Naming & Classification
    name VARCHAR(255) NOT NULL,                         -- Custom user-defined name (e.g. "Cold Aisle Cage A")
    location_type VARCHAR(64) NOT NULL DEFAULT 'custom',-- User custom type or standard: 'room', 'rack', 'bin'
    code VARCHAR(64),                                   -- Optional user short code (e.g. "CAGE-A")
    barcode VARCHAR(64) UNIQUE,                         -- Scannable barcode (auto-defaults to UUID)
    
    -- Multi-Level Hierarchy Tracking
    level_depth INT NOT NULL DEFAULT 0,                 -- 0 for Root, 1 for Room, 2 for Cage, 3 for Rack, etc.
    sort_order INT NOT NULL DEFAULT 0,                  -- Visual display ordering within the same parent
    id_path VARCHAR(1024) NOT NULL,                     -- UUID Path: e.g. "/uuid0/uuid1/uuid2/uuid3"
    name_path VARCHAR(2048) NOT NULL,                   -- Human Path: e.g. "/DC-Alpha/Room-1/Cage-A/Rack-04"
    
    -- Capacity Management
    capacity_total INT DEFAULT 0,                       -- Total slots or Rack Units (e.g. 42 for 42U rack)
    capacity_used INT DEFAULT 0,                        -- Occupied count
    
    -- Flexible Metadata (JSON)
    metadata_json TEXT,                                 -- Custom JSON attributes (power limit, cooling, lock pins)
    
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- MULTI-LEVEL PERFORMANCE INDEXES
-- ==========================================

-- 1. Direct children query sorted by user order (e.g. Expand room to see its racks in order)
CREATE INDEX idx_locations_parent_order ON locations(parent_id, sort_order, name);

-- 2. Depth-level filtering (e.g. Query all Racks at level 3 across the entire datacenter)
CREATE INDEX idx_locations_level_depth ON locations(level_depth, location_type);

-- 3. UUID Materialized Path prefix index (Subtree instant queries)
CREATE INDEX idx_locations_id_path ON locations(id_path);

-- 4. Human-Readable Name Path prefix index (Breadcrumb auto-complete & fuzzy search)
CREATE INDEX idx_locations_name_path ON locations(name_path);

-- 5. Fast Barcode & Code lookups
CREATE INDEX idx_locations_barcode ON locations(barcode);
CREATE INDEX idx_locations_code ON locations(code);
```

---

## 3. How Multi-Level Queries Execute in SQL

### Query 1: Get all direct children of a node, sorted for UI display
```sql
SELECT id, name, location_type, level_depth, capacity_total, capacity_used
FROM locations
WHERE parent_id = $1 AND is_active = 1
ORDER BY sort_order ASC, name ASC;
```

### Query 2: Get all descendant assets under any level (e.g., everything inside "Cage A")
```sql
SELECT a.id, a.asset_tag, a.model_name, a.status, l.name_path
FROM assets a
JOIN locations l ON a.location_id = l.id
WHERE l.id_path LIKE '/uuid-0/uuid-1/uuid-2/%';
```

### Query 3: Search locations by typing any part of the path (Fuzzy Multi-Level Search)
```sql
SELECT id, name, name_path, level_depth, location_type
FROM locations
WHERE name_path LIKE '%Cage A%' OR name LIKE '%Cage A%'
LIMIT 20;
```
