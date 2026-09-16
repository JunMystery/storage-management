# Schema: Operations, Invoices, Orders & Transfers

## 1. Operational Domain Model

This subsystem connects financial procurement documents (**Invoices**, **Purchase Orders**) to operational warehouse actions (**Inbound Receiving**, **Outbound Dispatch**, **Internal Transfers**), all tracked by the immutable `movement_ledger`.

```mermaid
erDiagram
    INVOICES ||--o{ ORDERS : "financial backing"
    ORDERS ||--o{ ORDER_ITEMS : "contains lines"
    ORDERS ||--o{ TRANSFERS : "authorizes"
    ORDER_ITEMS ||--o{ ASSETS : "receives/dispatches"
    TRANSFERS ||--o{ MOVEMENT_LEDGER : "generates ledger entry"
    ORDER_ITEMS ||--o{ MOVEMENT_LEDGER : "links transaction"
```

---

## 2. Production SQL Table Definitions

### 2.1 `invoices` Table (Financial & Procurement Record)
```sql
CREATE TABLE invoices (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    invoice_number VARCHAR(128) NOT NULL UNIQUE,        -- e.g. "INV-DELL-2026-0891"
    invoice_type VARCHAR(32) NOT NULL,                  -- 'vendor_purchase', 'customer_sales', 'service_rma'
    entity_name VARCHAR(255) NOT NULL,                  -- Vendor / Supplier / Customer name (e.g. "Dell Direct")
    
    total_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,  -- Gross total
    tax_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,    -- Tax / VAT
    currency VARCHAR(8) NOT NULL DEFAULT 'USD',         -- USD, EUR, JPY, etc.
    
    payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'partially_paid', 'paid', 'void'
    issue_date DATE NOT NULL,
    due_date DATE,
    paid_date DATE,
    
    attachment_file_path VARCHAR(512),                  -- PDF / scan attachment file reference
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_invoice_type CHECK (
        invoice_type IN ('vendor_purchase', 'customer_sales', 'service_rma', 'other')
    ),
    CONSTRAINT chk_payment_status CHECK (
        payment_status IN ('unpaid', 'partially_paid', 'paid', 'void')
    )
);

CREATE INDEX idx_invoices_number ON invoices(invoice_number);
CREATE INDEX idx_invoices_status ON invoices(payment_status);
CREATE INDEX idx_invoices_issue_date ON invoices(issue_date);
```

### 2.2 `orders` Table (Inbound PO / Outbound Work Order)
```sql
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    order_number VARCHAR(128) NOT NULL UNIQUE,          -- e.g. "PO-2026-0042" or "WO-DEPLOY-990"
    order_type VARCHAR(32) NOT NULL,                    -- 'inbound_po', 'outbound_dispatch', 'rma_return'
    status VARCHAR(32) NOT NULL DEFAULT 'draft',        -- 'draft', 'pending_approval', 'approved', 'in_progress', 'completed', 'cancelled'
    
    invoice_id VARCHAR(36) REFERENCES invoices(id) ON DELETE SET NULL, -- Linked financial invoice
    assigned_user_id VARCHAR(36),                       -- Responsible technician
    approved_by_user_id VARCHAR(36),                    -- Approving manager
    
    target_location_id VARCHAR(36) REFERENCES locations(id), -- Default staging or destination area
    reference_ticket VARCHAR(128),                      -- External Jira / ServiceNow ticket ID
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_order_type CHECK (
        order_type IN ('inbound_po', 'outbound_dispatch', 'rma_return', 'internal_project')
    ),
    CONSTRAINT chk_order_status CHECK (
        status IN ('draft', 'pending_approval', 'approved', 'in_progress', 'completed', 'cancelled')
    )
);

CREATE INDEX idx_orders_type_status ON orders(order_type, status);
CREATE INDEX idx_orders_invoice ON orders(invoice_id);
```

### 2.3 `order_items` Table (Order Line Items)
```sql
CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    order_id VARCHAR(36) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id),  -- Catalog SKU definition
    
    quantity_requested INT NOT NULL,                    -- Ordered quantity
    quantity_fulfilled INT NOT NULL DEFAULT 0,          -- Received or Dispatched so far
    unit_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,    -- Unit price
    subtotal DECIMAL(14, 2) NOT NULL DEFAULT 0.00,      -- quantity_requested * unit_price
    
    status VARCHAR(32) NOT NULL DEFAULT 'pending',      -- 'pending', 'partial', 'fulfilled', 'cancelled'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_order_item_qty CHECK (quantity_requested > 0),
    CONSTRAINT chk_order_item_fulfilled CHECK (quantity_fulfilled >= 0 AND quantity_fulfilled <= quantity_requested)
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_item ON order_items(item_id);
```

### 2.4 `transfers` Table (Location-to-Location Relocation Workflows)
```sql
CREATE TABLE transfers (
    id VARCHAR(36) PRIMARY KEY,                         -- UUIDv4
    transfer_number VARCHAR(128) NOT NULL UNIQUE,       -- e.g. "TR-2026-0019"
    source_location_id VARCHAR(36) NOT NULL REFERENCES locations(id),
    dest_location_id VARCHAR(36) NOT NULL REFERENCES locations(id),
    
    status VARCHAR(32) NOT NULL DEFAULT 'pending',      -- 'pending', 'in_transit', 'completed', 'cancelled'
    requested_by_user_id VARCHAR(36) NOT NULL,
    transferred_by_user_id VARCHAR(36),
    approved_by_user_id VARCHAR(36),
    
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,

    CONSTRAINT chk_transfer_locations CHECK (source_location_id != dest_location_id),
    CONSTRAINT chk_transfer_status CHECK (
        status IN ('pending', 'in_transit', 'completed', 'cancelled')
    )
);

CREATE INDEX idx_transfers_status ON transfers(status);
CREATE INDEX idx_transfers_source ON transfers(source_location_id);
CREATE INDEX idx_transfers_dest ON transfers(dest_location_id);
```

---

## 3. Integration with `movement_ledger` (ACID Atomic Execution)

When an Inbound receiving, Outbound dispatch, or Transfer completes:
1. **Balance / Asset State Modified**: Asset is updated to new `location_id` / status or consumable balance is adjusted.
2. **Ledger Record Inserted**: `movement_ledger` writes a row linking `order_id` / `invoice_id` / `transfer_id`.
3. **Order Item Counter Incremented**: `order_items.quantity_fulfilled` increases atomically.
4. **All 3 steps execute in a single SQL Transaction (`BEGIN ... COMMIT`)**. If any step fails, the entire operation is rolled back.
