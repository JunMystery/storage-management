# Frontend Architecture: Barcode & QR Scanner Floor Terminal

## 1. Scanner Architecture & Dual-Input Pipeline

The Floor Scanner Terminal (`/scanner`) enables hands-free and rapid warehouse execution for technicians using handheld USB/Bluetooth barcode guns or mobile/tablet cameras.

```mermaid
graph TD
    subgraph Inputs [Physical Scanning Methods]
        Gun[USB / Bluetooth Scanner Gun\nKeyboard Wedge < 50ms keystrokes]
        Cam[Device Camera Feed\nhtml5-qrcode / WebRTC 60 FPS]
    end

    subgraph Scanner_Engine [React Scanner Dispatcher Engine]
        Engine[Global Keypress Buffer & QR Decoder]
        Audio[Web Audio API Chimes / Buzzers]
        Resolver[Entity Resolver: Asset Tag / Serial / Location / SKU]
    end

    subgraph Operation_Modes [Operational Workflows]
        M1[Mode 1: Rapid Inbound Intake]
        M2[Mode 2: Pick & Rack Mount]
        M3[Mode 3: Relocate & Transfer]
        M4[Mode 4: Instant Inspector]
        M5[Mode 5: Cycle Count Audit]
    end

    Gun --> Engine
    Cam --> Engine
    Engine --> Audio
    Engine --> Resolver
    Resolver --> Operation_Modes
```

---

## 2. The 5 Operational Scanning Modes

### Mode 1: Rapid Inbound Intake (PO Receiving)
- **Workflow**:
  1. Operator scans Purchase Order Barcode (e.g. `PO-2026-0042`).
  2. Operator scans serialized chassis stickers or bulk SKU packages one by one.
  3. System matches against PO line items in `order_items`, increments `quantity_fulfilled`, registers new asset records in SQL, and logs to `movement_ledger`.

### Mode 2: Pick & Mount / Deployment
- **Workflow**:
  1. Operator scans target Rack Barcode (e.g. `LOC-DC1-SR01-R02`).
  2. Operator enters or selects starting Rack Unit (e.g. `U12`).
  3. Operator scans Asset Tag or Serial Number of the server to be mounted.
  4. System executes U-space collision check; if clear, mounts asset, sets status to `deployed`, and updates ledger.

### Mode 3: Quick Relocate (Source $\rightarrow$ Item $\rightarrow$ Destination)
- **Workflow**:
  1. Scan **Source Location Barcode** (e.g. `Bin B-02`).
  2. Scan **Asset / Part Barcode** (e.g. `SRV-0042` or `SFP-10G-SR`).
  3. Scan **Destination Location Barcode** (e.g. `Rack 04 Shelf 1`).
  4. System executes atomic relocation transaction.

### Mode 4: Instant Asset Inspector
- **Workflow**:
  - Scan any random Asset Tag, Serial, or Barcode on the floor $\rightarrow$ instantly pulls up its 4-tab spec drawer with current location, IP/IPMI, and specs.

### Mode 5: Cycle Count Audit (Physical Stocktake)
- **Workflow**:
  - Scan items consecutively within an audited room/rack $\rightarrow$ automatically increments counted quantity and flags variances in real time.

---

## 3. Audio-Tactile Feedback Engine (Web Audio API)

To allow technicians to keep their eyes on the physical hardware without looking constantly at the monitor:
1. **Success Chime (High Pitch Dual-Tone `800Hz -> 1200Hz`)**: Played when a barcode is recognized and successfully processed.
2. **Warning / Low Stock Chime (`600Hz -> 600Hz`)**: Played when an item is scanned but triggers a low-stock alert.
3. **Error Buzz (Low Pitch Triple-Buzz `200Hz`)**: Played on U-space collision, unknown barcode, or over-fulfillment error.
4. **Vibration (Mobile API `navigator.vibrate`)**: Triggers $100\text{ms}$ tactile pulse on mobile devices.
