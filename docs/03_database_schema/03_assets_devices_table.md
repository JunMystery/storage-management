# Schema: `assets` Table (Serialized IT Hardware)

```sql
CREATE TABLE assets (
    id VARCHAR(36) PRIMARY KEY,
    asset_tag VARCHAR(64) NOT NULL UNIQUE,
    serial_number VARCHAR(128) NOT NULL UNIQUE,
    barcode VARCHAR(64) UNIQUE,
    manufacturer VARCHAR(64) NOT NULL,
    model_name VARCHAR(128) NOT NULL,
    device_type VARCHAR(32) NOT NULL,
    form_factor_u INT NOT NULL DEFAULT 1,
    primary_ip VARCHAR(45),
    primary_mac VARCHAR(18),
    mgmt_ip VARCHAR(45), -- IPMI / iLO / iDRAC
    mgmt_mac VARCHAR(18),
    location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    rack_unit_start INT,
    rack_unit_height INT NOT NULL DEFAULT 1,
    rack_face VARCHAR(16) NOT NULL DEFAULT 'front',
    specs_json TEXT, -- JSON: CPU, RAM, Disk, RAID, PSU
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
    
    CONSTRAINT chk_device_type CHECK (
        device_type IN ('server', 'switch', 'router', 'storage_array', 'pdu', 'ups', 'patch_panel', 'other')
    ),
    CONSTRAINT chk_asset_status CHECK (
        status IN ('in_stock', 'deployed', 'in_repair', 'reserved', 'decommissioned')
    ),
    CONSTRAINT chk_rack_face CHECK (
        rack_face IN ('front', 'rear', 'both')
    )
);

CREATE INDEX idx_assets_location_status ON assets(location_id, status);
CREATE INDEX idx_assets_rack_pos ON assets(location_id, rack_unit_start);
CREATE INDEX idx_assets_tag ON assets(asset_tag);
CREATE INDEX idx_assets_serial ON assets(serial_number);
```
