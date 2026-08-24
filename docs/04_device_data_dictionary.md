# Phase 2: Device Data Dictionary & SQL Schema Specification

This document details every single data field, type, constraint, and example for IT infrastructure hardware devices managed in SQL.

---

## 1. Device Entity Classification (`assets` Table)

IT infrastructure devices are tracked as unique individual serialized records in the `assets` table.

```mermaid
erDiagram
    LOCATIONS ||--o{ ASSETS : "mounts/stores"
    ITEMS ||--o{ ASSETS : "model definition"
    ASSETS ||--o{ MOVEMENT_LEDGER : "audit history"
    ASSETS {
        uuid id PK
        string asset_tag UK
        string serial_number UK
        string barcode UK
        string manufacturer
        string model_name
        enum device_type
        int form_factor_u
        string primary_ip
        string primary_mac
        string mgmt_ip
        string mgmt_mac
        uuid location_id FK
        int rack_unit_start
        int rack_unit_height
        enum rack_face
        json specs_json
        int power_watts
        enum status
        enum condition
        date purchase_date
        decimal purchase_cost
        date warranty_expiry
        string assigned_project
        string assigned_owner
        text notes
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. Complete Field Dictionary & Specifications

| Field Name | SQL Data Type | Nullable? | Constraints / Defaults | Description & Example |
|---|---|---|---|---|
| **`id`** | `VARCHAR(36)` | NO | `PRIMARY KEY` | UUIDv4 unique record identifier. |
| **`asset_tag`** | `VARCHAR(64)` | NO | `UNIQUE` | Company internal barcode sticker (e.g. `IT-SRV-2026-0042`). |
| **`serial_number`** | `VARCHAR(128)` | NO | `UNIQUE` | Manufacturer serial stamped on chassis (e.g. `CZ24109B8L`). |
| **`barcode`** | `VARCHAR(64)` | YES | `UNIQUE` | Scannable 1D/2D QR code string for rapid scanner lookups. |
| **`manufacturer`** | `VARCHAR(64)` | NO | - | Hardware vendor: `Dell`, `HP`, `Cisco`, `Juniper`, `Supermicro`. |
| **`model_name`** | `VARCHAR(128)` | NO | - | Full model: `PowerEdge R750`, `Catalyst 9300-48P`, `DL380 Gen10`. |
| **`device_type`** | `VARCHAR(32)` | NO | `CHECK IN (...)` | Type category: `server`, `switch`, `router`, `storage_array`, `pdu`, `ups`, `patch_panel`. |
| **`form_factor_u`** | `INT` | NO | `DEFAULT 1` | Chassis height in Rack Units ($1U, 2U, 4U$). |
| **`primary_ip`** | `VARCHAR(45)` | YES | - | Production OS management IPv4/IPv6 (e.g. `10.20.4.15`). |
| **`primary_mac`** | `VARCHAR(18)` | YES | - | Primary NIC MAC address (`AA:BB:CC:DD:EE:FF`). |
| **`mgmt_ip`** | `VARCHAR(45)` | YES | - | Out-of-band IPMI / iLO / iDRAC remote management IP (`10.20.100.15`). |
| **`mgmt_mac`** | `VARCHAR(18)` | YES | - | IPMI / iLO dedicated port MAC address. |
| **`location_id`** | `VARCHAR(36)` | YES | `REFERENCES locations(id)` | Foreign key to the location node (Room, Rack, or Shelf). |
| **`rack_unit_start`**| `INT` | YES | `CHECK (rack_unit_start >= 1)` | Starting bottom unit inside the rack (e.g. `U12`). |
| **`rack_unit_height`**| `INT` | NO | `DEFAULT 1` | Occupied vertical units (e.g. `2` for a 2U server occupying U12-U13). |
| **`rack_face`** | `VARCHAR(16)` | NO | `DEFAULT 'front'` | Orientation: `'front'` or `'rear'`. |
| **`specs_json`** | `TEXT` | YES | Valid JSON | Detailed technical specs: CPU model/cores, RAM GB, Disks, RAID. |
| **`power_watts`** | `INT` | YES | `DEFAULT 0` | Rated/estimated power consumption in Watts. |
| **`status`** | `VARCHAR(32)` | NO | `DEFAULT 'in_stock'` | State: `'in_stock'`, `'deployed'`, `'in_repair'`, `'reserved'`, `'decommissioned'`. |
| **`condition`** | `VARCHAR(32)` | NO | `DEFAULT 'new'` | Health: `'new'`, `'operational'`, `'degraded'`, `'refurbished'`. |
| **`purchase_date`** | `DATE` | YES | - | Date equipment was acquired. |
| **`purchase_cost`** | `DECIMAL(12,2)`| YES | - | Financial purchase price. |
| **`warranty_expiry`**| `DATE` | YES | - | Hardware vendor support expiration date (triggers alert when near). |
| **`assigned_project`**| `VARCHAR(128)`| YES | - | Project or system name (e.g. "Core Virtualization Cluster B"). |
| **`assigned_owner`** | `VARCHAR(128)`| YES | - | Responsible technician / team custodian. |
| **`notes`** | `TEXT` | YES | - | Free-text operational, mounting, or cabling instructions. |
| **`created_at`** | `TIMESTAMP` | NO | `DEFAULT CURRENT_TIMESTAMP` | Initial database registration timestamp. |
| **`updated_at`** | `TIMESTAMP` | NO | `DEFAULT CURRENT_TIMESTAMP` | Last updated timestamp. |

---

## 3. JSON Specification Examples (`specs_json`)

### Server Specification Example
```json
{
  "cpu": {
    "model": "Intel Xeon Gold 6330",
    "sockets": 2,
    "total_cores": 56
  },
  "ram_gb": 256,
  "storage": [
    { "type": "NVMe SSD", "capacity_tb": 1.92, "count": 8, "raid": "RAID 10" }
  ],
  "power_supplies": {
    "count": 2,
    "redundant": true,
    "wattage_each": 800
  },
  "nics": [
    { "speed": "10GbE", "ports": 4, "type": "SFP+" },
    { "speed": "1GbE", "ports": 2, "type": "RJ45" }
  ]
}
```

### Network Switch Specification Example
```json
{
  "port_count": 48,
  "port_speed": "1GbE PoE+",
  "uplink_ports": 4,
  "uplink_speed": "10GbE SFP+",
  "poe_budget_watts": 740,
  "layer": "Layer 3"
}
```

---

## 4. Production SQL DDL (Compatible with SQLite & PostgreSQL)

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
CREATE INDEX idx_assets_warranty ON assets(warranty_expiry);
CREATE INDEX idx_assets_asset_tag ON assets(asset_tag);
CREATE INDEX idx_assets_serial ON assets(serial_number);
```
