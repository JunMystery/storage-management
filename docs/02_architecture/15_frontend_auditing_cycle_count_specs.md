# Frontend Architecture: Physical Auditing & Cycle Count Reconciliation

## 1. Audit Lifecycle Architecture

The Cycle Count & Auditing subsystem (`/audits`) enforces physical inventory verification and controlled stock reconciliation:

```mermaid
stateDiagram-v2
    [*] --> Audit_Created : Manager Configures Scope (Room/Rack)
    Audit_Created --> Active_Scanning : Technician Begins Physical Scan
    Active_Scanning --> Scanning_Complete : Technician Finishes Zone
    Scanning_Complete --> Variance_Analysis : System Computes Discrepancies (Δ)
    Variance_Analysis --> Manager_Review : Review Variances (Missing / Extra Items)
    Manager_Review --> Active_Scanning : Reject & Request Re-Count
    Manager_Review --> Reconciled : Approve & Write Adjustments to Ledger
    Reconciled --> [*]
```

---

## 2. Active Audit Screen Wireframe (`/audits/{id}`)

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 📋 Physical Inventory Audit: #AUDIT-2026-Q3  |  Scope: 🚪 Server Room 1  |  Auditor: 👤 John (Tech)    │
│ Status: 🟡 In Progress  (34 / 36 System Items Scanned)                [Finish & Submit for Review]     │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ ⚡ FAST SCANNER LISTENER: [ACTIVE]  |  Point barcode gun at rack stickers & chassis serials            │
├──────────────┬─────────────────────────┬──────────────┬─────────────┬─────────────┬─────────┬──────────┤
│ Asset / SKU  │ Model / Name            │ Expected Qty │ Counted Qty │ Discrepancy │ State   │ Notes    │
├──────────────┼─────────────────────────┼──────────────┼─────────────┼─────────────┼─────────┼──────────┤
│ SRV-0042     │ Dell PowerEdge R750     │ 1            │ 1           │ 0           │ 🟢 Match│ U37 Conf │
├──────────────┼─────────────────────────┼──────────────┼─────────────┼─────────────┼─────────┼──────────┤
│ SW-0109      │ Cisco Catalyst 9300     │ 1            │ 1           │ 0           │ 🟢 Match│ U41 Conf │
├──────────────┼─────────────────────────┼──────────────┼─────────────┼─────────────┼─────────┼──────────┤
│ SFP-10G-SR   │ 10G SFP+ Optical Module │ 40           │ 38          │ 🔴 -2       │ ⚠️ Miss │ Bin B-02 │
├──────────────┼─────────────────────────┼──────────────┼─────────────┼─────────────┼─────────┼──────────┤
│ CAB-CAT6A-2M │ Cat6A Patch Cable 2m    │ 50           │ 53          │ 🟡 +3       │ ⚠️ Extra│ Unlogged │
└──────────────┴─────────────────────────┴──────────────┴─────────────┴─────────────┴─────────┴──────────┘
```

---

## 3. Discrepancy & Variance Logic

For every item in the target audit location:
$$\Delta = \text{Counted Qty} - \text{Expected Qty}$$

1. **🟢 Match ($\Delta = 0$)**: Physical inventory matches system database records exactly.
2. **🔴 Missing ($\Delta < 0$)**: System record indicates item should be present, but was not scanned during physical audit.
3. **🟡 Extra / Misplaced ($\Delta > 0$)**: Physical hardware was scanned in this location, but the database had no record (or thought it was in a different room).

---

## 4. Manager Approval & Reconciliation Gate

- **Security Enforcement**: Operators cannot self-approve inventory write-offs or balance modifications.
- **Supervisor Actions**:
  - **Approve Adjustments**: Executes an atomic SQL transaction:
    1. Adjusts `consumable_balances.quantity_on_hand` to match `counted_qty`.
    2. Updates misplaced serialized assets' `location_id` to the current scanned location.
    3. Writes corresponding `movement_ledger` adjustment entries with `movement_type = 'adjustment'`.
    4. Marks `cycle_counts.status = 'approved'`.
  - **Reject & Request Re-Count**: Resets scanned counts and returns audit session to `active_scanning`.
