# Schema: `items` & `consumable_balances` Tables

Tracks bulk consumable hardware (patch cords, SFP optics, RAM sticks, drive caddies).

```sql
-- Catalog definition for consumable items & hardware models
CREATE TABLE items (
    id VARCHAR(36) PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL, -- 'cable', 'transceiver', 'memory', 'disk', 'hardware_part'
    is_serialized BOOLEAN NOT NULL DEFAULT 0, -- 0 for bulk parts, 1 for servers/switches
    unit_of_measure VARCHAR(16) NOT NULL DEFAULT 'pcs',
    min_stock_alert INT NOT NULL DEFAULT 0,
    max_stock_level INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_sku ON items(sku);
CREATE INDEX idx_items_category ON items(category);

-- Location-specific inventory balance for bulk parts
CREATE TABLE consumable_balances (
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

CREATE INDEX idx_balances_item_loc ON consumable_balances(item_id, location_id);
```
