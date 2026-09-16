# Frontend Architecture: Invoicing & Procurement Manager

## 1. Subsystem Overview & Navigation

The Invoicing & Procurement Hub (`/invoices` & `/orders`) bridges financial procurement with warehouse inventory intake:

```mermaid
graph TD
    Procure[Procurement Hub]
    Procure --> Tab1[Tab 1: Vendor Invoices & Bills]
    Procure --> Tab2[Tab 2: Inbound Purchase Orders]
    Procure --> Tab3[Tab 3: Outbound Deployment Work Orders]
    
    Tab1 --> Attach[PDF Receipt Upload & Hash Verification]
    Tab1 --> Pay[Payment Status Tracking: Unpaid / Paid / Void]
    
    Tab2 --> Match[Three-Way Match Engine: PO vs Invoice vs Physical Intake]
    Tab2 --> Recv[Direct Scan Inbound Intake Launch]
```

---

## 2. Invoices & Bills Screen Wireframe

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 📑 Invoices & Procurement Hub  |  [+ Record Vendor Invoice]  [+ New Purchase Order]                    │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────┐ ┌─────────────────────────┐ ┌─────────────────────────┐                  │
│ │ 💰 Total Spend (Month)  │ │ ⏳ Outstanding Unpaid   │ │ 📦 Active Inbound POs   │                  │
│ │   $76,500.00            │ │   $24,500.00 (1 Invoice)│ │   3 Orders in Transit   │                  │
│ └─────────────────────────┘ └─────────────────────────┘ └─────────────────────────┘                  │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🔍 [Search Invoice #, PO #, Vendor...]  [Status: All ▼]  [Payment: All ▼]  [Currency: USD ▼]           │
├────────────────┬──────────────┬──────────────────┬──────────────┬──────────────┬──────────────┬────────┤
│ Invoice #      │ Linked PO #  │ Vendor / Supplier│ Total Amount │ Payment Stat │ Issue Date   │ File   │
├────────────────┼──────────────┼──────────────────┼──────────────┼──────────────┼──────────────┼────────┤
│ INV-DELL-8910  │ PO-2026-0042 │ Dell Technologies│ $48,200.00   │ 🟢 PAID      │ 2026-08-15   │ 📄 PDF │
│                │ (4x R750)    │                  │              │              │              │ [View] │
├────────────────┼──────────────┼──────────────────┼──────────────┼──────────────┼──────────────┼────────┤
│ INV-CSCO-3301  │ PO-2026-0038 │ Cisco Systems    │ $24,500.00   │ 🟡 UNPAID    │ 2026-08-20   │ 📄 PDF │
│                │ (2x 9300-48P)│                  │              │              │              │ [View] │
├────────────────┼──────────────┼──────────────────┼──────────────┼──────────────┼──────────────┼────────┤
│ INV-FS-1029    │ PO-2026-0049 │ FS.com Optics    │ $3,800.00    │ 🟢 PAID      │ 2026-08-22   │ 📄 PDF │
│                │ (100x SFP+)  │                  │              │              │              │ [View] │
└────────────────┴──────────────┴──────────────────┴──────────────┴──────────────┴──────────────┴────────┘
```

---

## 3. Core Functional Workflows

### 3.1 Purchase Order Lifecycle
1. **Drafting**: Manager selects Vendor $\rightarrow$ adds SKU lines (e.g. 4x Dell R750 @ $12,050 each) $\rightarrow$ sets Target Staging Room.
2. **Approval**: Supervisor approves PO $\rightarrow$ status changes to `approved` / `in_progress`.
3. **Receiving via Scanner**: Floor operator scans deliveries $\rightarrow$ `quantity_fulfilled` increments live until complete ($4/4$).
4. **Completion**: When all lines match, PO status automatically transitions to `completed`.

### 3.2 Three-Way Matching Protocol
The system validates consistency across:
- **Purchase Order**: Ordered quantity and agreed unit prices.
- **Vendor Invoice**: Billed amount, tax, and currency.
- **Physical Receiving Ledger**: Exact scanned serialized units in `movement_ledger`.
- If discrepancies occur (e.g. billed for 5 servers but only 4 scanned in), a **"Variance Flag"** is highlighted on the invoice record.

### 3.3 Receipt Attachment & Document Management
- Drag-and-drop file upload for PDF invoices and scan receipts.
- Saved to localized storage directory (`./data/attachments/`) with SHA-256 integrity hash verification.
