# Core Operational Workflows

```mermaid
stateDiagram-v2
    [*] --> Inbound_Receiving : Vendor Delivery
    Inbound_Receiving --> Staged_In_Stock : Barcode Tag & Shelf Placement
    Staged_In_Stock --> Mounted_Deployed : Mount in Rack U-Slot
    Mounted_Deployed --> Staged_In_Stock : Unmount / Return to Depot
    Mounted_Deployed --> Under_Repair_RMA : Hardware Failure
    Staged_In_Stock --> Under_Repair_RMA : Defective on Arrival
    Under_Repair_RMA --> Staged_In_Stock : Repaired / Replaced
    Staged_In_Stock --> Decommissioned : End of Life / Disposal
```

---

## 1. Inbound & Receiving
1. Receive purchase shipment.
2. Scan / assign unique Serial Number and internal Asset Tag.
3. System verifies against Purchase Order.
4. Generate Put-Away task to designate initial storage bin/shelf.

## 2. Outbound, Picking & Rack Deployment
1. Deployment order created for project/ticket.
2. Operator picks asset from shelf.
3. System validates target Rack and U-space availability (checks for U collision).
4. Operator scans rack barcode and mounts asset; status transitions to `deployed`.

## 3. Relocation & Stock Transfers
1. Operator scans Source Location barcode.
2. Operator scans Asset or Part barcode.
3. Operator scans Destination Location barcode.
4. Atomic database transaction executes: location updated + movement ledger entry created.

## 4. Stocktaking & Cycle Counts
1. Scheduled audit generated for specific Room/Rack.
2. Technician performs blind/scanned physical count.
3. System flags discrepancies (System vs. Physical count).
4. Manager reviews and approves adjustments with mandatory justification notes.

## 5. Min/Max Threshold Alerts
- Consumable items with $\text{Quantity On Hand} \le \text{Min Threshold}$ trigger low-stock banner on dashboard.
