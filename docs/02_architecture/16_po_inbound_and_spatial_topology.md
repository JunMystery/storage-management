# PO-Driven Asset Inbound & Spatial Facility Topology Architecture

## Overview
This document details the architectural design for two core subsystems introduced in v0.1.3:
1. **PO-Driven Inbound & Multi-Serial Asset Intake Engine**
2. **Spatial Facility Containment Visualizer & Topology Navigator**

---

## 1. PO-Driven Inbound Architecture

### Domain Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as Operator / Admin
    participant UI as POInboundAssetModal
    participant Backend as ProcurementService
    participant AssetDB as AssetRepository
    participant OrderDB as OrderRepository
    participant LedgerDB as LedgerRepository

    User->>UI: Select SKU & Input Serial Numbers (SN-1, SN-2, ...)
    alt Unscheduled Inbound
        User->>UI: Click "1-Click Ad-Hoc PO"
        UI->>Backend: GenerateAdHocPO(req)
        Backend-->>UI: Approved Order (PO-ADHOC-YYYYMMDD-XXXX)
    end
    User->>UI: Click "Receive N Assets"
    UI->>Backend: BatchReceiveAssets(req)
    Note over Backend: Validate unfulfilled count & check SN uniqueness
    loop For each Serial Number
        Backend->>AssetDB: Create Asset (AST-YY-XXXXXX, SN, Specs, in_stock)
        Backend->>LedgerDB: Record MovementLedgerEntry (MovementInbound)
    end
    Backend->>OrderDB: IncrementItemFulfillment(qty)
    Backend->>OrderDB: Update Order Status (in_progress / completed)
    Backend-->>UI: BatchReceiveAssetsResponse (created count, tags, status)
```

### Data Contract (`/api/v1/orders/receive-assets`)
```json
{
  "order_id": "c1f7a08b-9e45-4231-b66a-115f20658421",
  "order_item_id": "90e21a8d-12fb-4e78-8314-72210db23812",
  "item_sku": "SRV-R750",
  "target_location_id": "84e27f91-628d-4f11-8e99-281b372074e0",
  "serial_numbers": ["SN-00101", "SN-00102", "SN-00103"],
  "asset_tag_prefix": "AST-",
  "manufacturer": "Dell EMC",
  "model_name": "PowerEdge R750",
  "device_type": "server",
  "form_factor_u": 2,
  "power_watts": 750,
  "purchase_cost": 4500.00,
  "notes": "Urgent cluster intake"
}
```

---

## 2. Spatial Containment Visualizer

### Visual Matrix Components
- **Child Racks Elevation Gauges**: For rooms and cages containing child racks, renders a 2D preview bar showing unit allocation:
  $$\text{Occupancy Percentage} = \min\left(100, \left\lfloor \frac{\sum \text{Allocated } U}{\text{Total } U} \times 100 \right\rfloor\right)$$
- **Storage Shelves & Bins Matrix**: Live device chips and asset counters for each child bay.
- **Drill-Down Routing**: Direct single-click navigation from parent room to child rack 42U elevation or shelf profile.
