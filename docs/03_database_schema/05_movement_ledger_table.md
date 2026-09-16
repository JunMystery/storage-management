# Schema: `movement_ledger` Table (Comprehensive Audit Journal)

Provides an immutable, double-entry audit history of every stock transaction, invoice arrival, outbound dispatch, and transfer.

```sql
CREATE TABLE movement_ledger (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    movement_type VARCHAR(32) NOT NULL,                  -- 'inbound', 'outbound', 'relocation', 'deployment', 'unmount', 'rma_out', 'rma_in', 'adjustment'
    
    -- Entity Tracked (Either serialized asset or bulk item SKU)
    asset_id VARCHAR(36) REFERENCES assets(id) ON DELETE SET NULL,
    item_id VARCHAR(36) REFERENCES items(id) ON DELETE SET NULL,
    
    -- Movement Coordinates
    source_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    dest_location_id VARCHAR(36) REFERENCES locations(id) ON DELETE SET NULL,
    quantity INT NOT NULL DEFAULT 1,
    
    -- Operational Document Linkages
    order_id VARCHAR(36) REFERENCES orders(id) ON DELETE SET NULL,       -- PO or Work Order
    transfer_id VARCHAR(36) REFERENCES transfers(id) ON DELETE SET NULL, -- Transfer Ticket
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL,   -- Financial Invoice
    reference_ticket VARCHAR(64),                                        -- External Jira/ServiceNow Ref
    
    -- Audit & Accountability
    performed_by_user_id VARCHAR(36) NOT NULL,
    notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_movement_type CHECK (
        movement_type IN (
            'inbound', 'outbound', 'relocation', 
            'deployment', 'unmount', 'rma_out', 'rma_in', 'adjustment'
        )
    )
);

CREATE INDEX idx_ledger_timestamp ON movement_ledger(timestamp DESC);
CREATE INDEX idx_ledger_asset ON movement_ledger(asset_id);
CREATE INDEX idx_ledger_item ON movement_ledger(item_id);
CREATE INDEX idx_ledger_order ON movement_ledger(order_id);
CREATE INDEX idx_ledger_transfer ON movement_ledger(transfer_id);
CREATE INDEX idx_ledger_invoice ON movement_ledger(invoice_id);
CREATE INDEX idx_ledger_source ON movement_ledger(source_location_id);
CREATE INDEX idx_ledger_dest ON movement_ledger(dest_location_id);
```
