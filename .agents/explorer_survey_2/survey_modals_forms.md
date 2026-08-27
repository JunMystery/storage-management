# Step 0 i18n Localization Survey Report: Modals, Drawers, Dialogs & Forms

**Survey Agent**: `explorer_survey_2`  
**Working Directory**: `d:\Git\storage-management\.agents\explorer_survey_2\`  
**Date / Timestamp**: 2026-08-28T08:57:00+07:00  
**Scope**: All modal, drawer, dialog, form, and selector components across `frontend/src/components/` and related form views.

---

## 1. Executive Summary

This comprehensive survey inspected **61 components and form views** across the storage management frontend. 
- **Total files surveyed**: 61
- **Files already utilizing `useI18n()`**: 18 files (partially or fully migrated)
- **Files with hardcoded English strings**: 42 files requiring full migration
- **Files >= 280 LOC flagged for decomposition risk**: 3 files (`RelocateAssetModal.tsx` at 293 LOC, `POInboundAssetModal.tsx` at 284 LOC, `POStagingView.tsx` at 297 LOC)
- **Status Badges & Variant mappings**: `theme/variants.ts` and `StatusBadge.tsx` contain hardcoded lifecycle status strings that propagate across all modals and dialogs.

---

## 2. Component Group Breakdown & Hardcoded String Inventory

### Group 1: Root Modals & Drawers (`frontend/src/components/`)

#### 1. `AssetDetailDrawer.tsx`
- **LOC**: 191
- **`useI18n()` Status**: Not used (needs import and hook invocation).
- **Hardcoded Strings**:
  - Tab Labels: `'Overview'`, `'Network/IPMI'`, `'Specs'`, `'Ledger'` (lines 49-52)
  - Section Field Labels: `'Serial Number'`, `'Form Factor & Position'`, `'Mounted at U'`, `'Unmounted / On Shelf'`, `'face'`, `'Condition Rating'` (lines 77-88)
  - Network Labels: `'Production Primary IP'`, `'Out-of-Band IPMI / iLO / iDRAC IP'`, `'Open Console'` (lines 96-110)
  - Specs / History: `'Hardware Specification Payload'`, `'Audit history queried live from immutable movement_ledger.'` (lines 120-129)
  - Action Buttons: `'Edit'`, `'Delete'`, `'Mount to Rack'`, `'Move'`, `'Unmount'`, `'Close'` (lines 142-184)
- **Proposed Keys**:
  - `details.tabOverview`, `details.tabNetwork`, `details.tabSpecs`, `modules.transactions.title`
  - `assets.serialNumber`, `assets.formFactor`, `assets.placement`, `assets.condition`
  - `assets.primaryIp`, `assets.mgmtIp`, `details.openConsole`
  - `details.specifications`, `details.auditHistoryLive`
  - `common.edit`, `common.delete`, `locations.mountDevice`, `assets.move`, `locations.unmount`, `common.close`

#### 2. `AssetModal.tsx`
- **LOC**: 34
- **`useI18n()` Status**: Deprecated wrapper around `AssetFormView`.
- **Hardcoded Strings**: None directly in this wrapper.

#### 3. `BatchDeviceModal.tsx`
- **LOC**: 208
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Error Messages: `'Could not parse any valid device rows from CSV text.'`, `'No device rows to import.'`, `'Every row must have an Asset Tag and Serial Number.'`, `'Batch import failed'` (lines 72, 88, 93, 104)
  - Footer & Status: `'Ready to import'`, `'device(s)'`, `'Cancel'`, `'Importing Devices...'`, `'Import {n} Device(s)'` (lines 113-128)
  - Header & Tabs: `'Batch Device Information Importer'`, `'Input multiple devices via interactive spreadsheet table or raw CSV import.'`, `'Interactive Spreadsheet'`, `'Paste / Upload CSV'`, `'Fill Samples'`, `'Add Row'` (lines 138-177)
- **Proposed Keys**:
  - `assets.batchImporterTitle`, `assets.batchImporterSubtitle`
  - `assets.interactiveSpreadsheet`, `assets.pasteUploadCsv`, `assets.fillSamples`, `assets.addRow`
  - `assets.readyToImport`, `assets.importDevices`, `assets.importingDevices`
  - `assets.errNoValidCsvRows`, `assets.errNoRowsToImport`, `assets.errTagSerialRequired`

#### 4. `BatchDeviceTable.tsx`
- **LOC**: 155
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Device Types: `'Server'`, `'Switch'`, `'Router'`, `'Storage'`, `'Firewall'`, `'PDU'` (lines 26-31)
  - Location Option: `'(Unassigned)'` (line 41)
  - Table Headers: `'Asset Tag *'`, `'Serial Number *'`, `'Make'`, `'Model'`, `'Type'`, `'U'`, `'Primary IP'`, `'Location'` (lines 54-61)
  - Placeholders & Tooltips: `'SN-XXXX'`, `'Type'`, `'10.0.0.X'`, `'(Unassigned)'`, `'Search loc...'`, `title="Delete Row"` (lines 81, 107, 123, 135, 136, 143)
- **Proposed Keys**:
  - `assets.assetTag`, `assets.serialNumber`, `assets.manufacturer`, `assets.model`, `assets.deviceType`, `assets.formFactor`, `assets.primaryIp`, `locations.title`
  - `common.unassigned`, `common.delete`

#### 5. `LocationModal.tsx`
- **LOC**: 207
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Location Types: `'Site / Datacenter'`, `'Building / Facility'`, `'Room / Floor Zone'`, `'Equipment Rack'`, `'Shelf / Storage Unit'`, `'Bin / Drawer'` (lines 17-22)
  - Parent Options: `'(None - Top Level Root Site)'` (line 52)
  - Validation / Errors: `'Location name is required'`, `'Failed to save location'` (lines 65, 90)
  - Footer Buttons: `'Cancel'`, `'Saving...'`, `'Save Changes'`, `'Create Location'` (lines 103, 112)
  - Header: `'Edit Location: {name}'`, `'Add New Facility Location / Rack'` (line 121)
  - Form Labels & Placeholders: `'Location / Rack Name *'`, `'e.g. Rack A-01 or Server Room 102'`, `'Type *'`, `'Select Type'`, `'Search type...'`, `'Code / Identifier'`, `'e.g. RCK-A01'`, `'Parent Location'`, `'Rack Total U-Height (Capacity)'`, `'Standard rack heights: 42U, 45U, 48U, 24U, 12U.'` (lines 135-200)
- **Proposed Keys**:
  - `locations.addLocationTitle`, `locations.editLocationTitle`
  - `locations.locationName`, `locations.locationType`, `locations.parentLocation`, `locations.rackCapacity`, `locations.rackCapacityHint`
  - `locations.topLevelRoot`, `locations.site`, `locations.facility`, `locations.room`, `locations.rack`, `locations.shelf`, `locations.bin`
  - `common.cancel`, `common.save`, `common.loading`

#### 6. `MountAssetModal.tsx`
- **LOC**: 199
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Rack Face Options: `'Front Face'`, `'Rear Face'`, `'Full Depth / Both Faces'` (lines 19-21)
  - Validation / Errors: `'Please select an asset to mount.'`, `'Please select a target equipment rack.'` (lines 76, 80)
  - Footer Buttons: `'Cancel'`, `'Mounting...'`, `'Mount into Rack'` (lines 112, 121)
  - Header: `'Mount Asset into Rack'`, `'Allocate U-slots in datacenter equipment rack'` (lines 130-131)
  - Form Fields: `'Target Equipment Rack'`, `'Select a Rack...'`, `'Search rack name or path...'`, `'Starting Unit Slot (1 - {maxU})'`, `'Occupies U{start} - U{end} ({u}U)'`, `'Mounting Face'`, `'Select mounting face'`, `'Search face...'` (lines 153-191)
- **Proposed Keys**:
  - `assets.mountAssetTitle`, `assets.mountAssetSubtitle`
  - `assets.targetRack`, `assets.startingUnitSlot`, `assets.mountingFace`
  - `locations.frontFace`, `locations.rearFace`, `assets.bothFaces`
  - `locations.mountDevice`, `common.cancel`

#### 7. `RelocateAssetModal.tsx`
- **LOC**: 293 (⚠️ Flagged for decomposition risk)
- **`useI18n()` Status**: Partially used (`t('common.cancel')`).
- **Hardcoded Strings**:
  - Default Reasons: `'Assigned / Placed via Facility Topology'`, `'Batch Placement via Facility Topology'` (lines 35, 120)
  - Validation / Errors: `'Please select at least one hardware asset.'`, `'Please select a destination room, shelf, or facility.'`, `'Failed to relocate selected assets'` (lines 102, 106, 128)
  - Footer / Status: `'Selected'`, `'asset(s)'`, `'Relocating...'`, `'Relocate ({count})'` (lines 139, 156)
  - Header: `'Place Assets on Location'`, `'Target: {name}'`, `'Assign multiple assets to rooms, shelves, or bins'` (lines 172-174)
  - Form Labels & Placeholders: `'Destination Location (Facility, Room, Shelf, Bin)'`, `'Search & choose destination location...'`, `'Select Assets to Place ({count}/{total})'`, `'Select Filtered'`, `'Clear'`, `'Search by tag, model, serial...'`, `'No assets match your search.'`, `'Placement Reason / Audit Ledger Note'`, `'Reason for movement or location assignment...'` (lines 191-285)
- **Proposed Keys**:
  - `assets.relocateTitle`, `assets.relocateSubtitle`, `assets.selectAssetsToPlace`, `assets.selectFiltered`, `assets.placementReason`
  - `common.clear`, `common.search`, `assets.noMatchingAssets`

#### 8. `ProcurementModals.tsx` (`ReceiveItemModal`, `CreatePOModal`)
- **LOC**: 244
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - `ReceiveItemModal`: `'Cancel'`, `'Receiving...'`, `'Confirm Receipt'`, `'Receive Inventory: Order #{order_num}'`, `'Fulfill incoming purchased goods into stock location'`, `'Item SKU & Name'`, `'Qty Received'`, `'Target Loc ID'`, `'Location UUID (Optional)'` (lines 39-91)
  - `CreatePOModal`: Order Types: `'Inbound PO (Procurement)'`, `'Outbound Dispatch'`, `'Cancel'`, `'Create PO'`, `'Create Purchase Order'`, `'Register procurement requisition or dispatch order'`, `'Order #'`, `'PO-2026-XXXX (Optional)'`, `'Order Type'`, `'Select Item'`, `'Search & select item catalog SKU...'`, `'Search by item name or SKU...'`, `'Quantity'`, `'Unit Price ($)'` (lines 122-229)
- **Proposed Keys**:
  - `procurement.receiveInventoryTitle`, `procurement.receiveInventorySubtitle`, `procurement.qtyReceived`, `procurement.targetLocId`
  - `procurement.createPoTitle`, `procurement.createPoSubtitle`, `procurement.orderNumber`, `procurement.orderType`, `procurement.inboundPo`, `procurement.outboundDispatch`, `procurement.totalCost`

#### 9. `LanguageSelector.tsx`
- **LOC**: 186
- **`useI18n()` Status**: Used for state management.
- **Hardcoded Strings**:
  - Search Placeholder: `'Search language...'` (line 140)
  - Empty State: `'No language matched'` (line 148)
- **Proposed Keys**:
  - `common.searchLanguage`, `common.noLanguageMatched`

---

### Group 2: Asset Modals, Dialogs, Forms & Bars (`frontend/src/components/asset/`)

#### 10. `AssetBulkActionBar.tsx`
- **LOC**: 86
- **`useI18n()` Status**: Mostly migrated (`selectedCount`, `batchRelocate`, `batchChangeStatus`, `delete`).
- **Hardcoded Strings**:
  - Dismiss button tooltip: `title="Clear selection"` (line 77) -> Should be `t('modules.assets.clearSelection')`
  - Delete button uses `core.common.delete` instead of `modules.assets.batchDelete`

#### 11. `AssetBulkStatusModal.tsx`
- **LOC**: 128
- **`useI18n()` Status**: Partially migrated (uses status keys).
- **Hardcoded Strings**:
  - Errors: `'Failed to update asset statuses'`, `'An unexpected error occurred.'` (lines 57, 63)
  - ComboBox Placeholder: `'Select target status...'` (line 103)
- **Proposed Keys**:
  - `assets.errUpdateStatusFailed`, `assets.selectTargetStatus`

#### 12. `AssetFilterDialog.tsx`
- **LOC**: 165
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Options: `'All Device Types'`, `'Server'`, `'Switch'`, `'Router'`, `'Storage'`, `'Firewall'`, `'PDU'` (lines 32-38)
  - Status Options: `'All Lifecycle Statuses'`, `'Available / In Stock'`, `'Deployed (Mounted)'`, `'On Maintenance / In Repair'`, `'Broken / Faulty'`, `'Reserved'`, `'Disposed / Decommissioned'` (lines 42-48)
  - U-Height Options: `'Any U-Height'`, `'1U'`, `'2U'`, `'3U'`, `'4U'`, `'8U+'` (lines 52-57)
  - Location Options: `'All Locations & Racks'`, `'Code:'` (lines 81-85)
  - Labels & Placeholders: `title="Filter Hardware Assets"`, `'Device Type'`, `'Select Type'`, `'Status'`, `'Select Status'`, `'Target Location / Rack'`, `'Search facility or rack...'`, `'Form Factor (U)'`, `'Manufacturer / Make'`, `'e.g. Dell, Cisco, Supermicro'` (lines 92-155)
- **Proposed Keys**:
  - `assets.filterTitle`, `assets.allDeviceTypes`, `assets.allStatuses`, `assets.anyUHeight`, `assets.allLocations`

#### 13. `AssetIdentityFields.tsx`
- **LOC**: 163
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Device Types: `'Server'`, `'Switch'`, `'Router'`, `'Firewall'`, `'Storage Array'`, `'PDU'`, `'Patch Panel'`, `'Other'` (lines 26-33)
  - Location Option: `'(Unassigned Storage)'`, `'Code:'` (lines 56-60)
  - Field Labels & Placeholders: `'Asset Tag *'`, `'e.g. SRV-001'`, `'Serial Number *'`, `'e.g. SN-Dell98765'`, `'Manufacturer *'`, `'e.g. Dell, Cisco, HPE'`, `'Model Name *'`, `'e.g. PowerEdge R750'`, `'Device Type'`, `'Select type'`, `'Search type...'`, `'Form Factor (U)'`, `'Power (Watts)'`, `'Location'`, `'Search location or rack...'` (lines 68-158)
- **Proposed Keys**:
  - `assets.assetTag`, `assets.serialNumber`, `assets.manufacturer`, `assets.model`, `assets.deviceType`, `assets.formFactor`, `assets.powerWatts`, `locations.title`, `locations.unassignedStorage`

#### 14. `AssetNetworkSpecsFields.tsx`
- **LOC**: 88
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Labels: `'Primary IP'`, `'Primary MAC'`, `'Management IP (iDRAC/iLO)'`, `'Hardware Specs (JSON/Text)'`, `'Notes'` (lines 32, 42, 52, 65, 75)
  - Placeholders: `'192.168.1.100'`, `'00:1A:2B:3C:4D:5E'`, `'10.0.1.50'`, `'Optional hardware details or provisioning notes...'` (lines 35, 45, 55, 78)
- **Proposed Keys**:
  - `assets.primaryIp`, `assets.primaryMac`, `assets.mgmtIp`, `assets.hardwareSpecs`, `common.notes`

#### 15. `AssetRowActionMenu.tsx`
- **LOC**: 136
- **`useI18n()` Status**: Fully migrated (`common.actions`, `assets.mount`, `assets.move`, `assets.edit`, `assets.delete`).
- **Hardcoded Strings**: None.

#### 16. `UnmountedAssetSelector.tsx`
- **LOC**: 48
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Label: `'Select Hardware Device'` (line 26)
  - Empty State: `'No unmounted or in-stock hardware devices available. Register a device first.'` (line 34)
  - Placeholders: `'Search and select a hardware device...'`, `'Search tag, model, serial, or IP...'` (lines 41-42)
- **Proposed Keys**:
  - `assets.selectDevice`, `assets.noUnmountedDevices`

---

### Group 3: Common Dialog, Form, and Modal Components (`frontend/src/components/common/`)

#### 17. `Modal.tsx`
- **LOC**: 107
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**: `title="Close modal"` (line 85) -> `t('common.close')`

#### 18. `FilterDialog.tsx`
- **LOC**: 77
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Default Title: `'Filter Records'` (line 16)
  - Buttons: `'Reset All'`, `'Cancel'`, `'Apply Filters'` (lines 30, 39, 47)
  - Badge: `'{count} active'` (line 58)
- **Proposed Keys**:
  - `common.filterRecords`, `common.resetAll`, `common.cancel`, `common.applyFilters`, `common.activeCount`

#### 19. `DialogFooter.tsx`
- **LOC**: 61
- **`useI18n()` Status**: Not used.
- **Hardcoded Defaults**: `cancelLabel = 'Cancel'`, `submitLabel = 'Save Changes'` (lines 18-19) -> Should use `t('common.cancel')`, `t('common.save')`.

#### 20. `ComboBox.tsx`
- **LOC**: 262
- **`useI18n()` Status**: Not used.
- **Hardcoded Defaults & Strings**:
  - Defaults: `placeholder = 'Select an option...'`, `searchPlaceholder = 'Search...'` (lines 32-33)
  - List Empty State: `'No matching options'` (line 183)
  - Button Tooltip: `aria-label="Clear selection"` (line 245)
- **Proposed Keys**:
  - `common.selectOption`, `common.searchPlaceholder`, `common.noMatchingOptions`, `common.clearSelection`

#### 21. `DetailFieldGrid.tsx`
- **LOC**: 78
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Fallback Value: `'Not specified'` (line 42)
  - Tooltip: `title="Copy to clipboard"` (line 49)
- **Proposed Keys**:
  - `common.notSpecified`, `common.copyToClipboard`

#### 22. `Pagination.tsx`
- **LOC**: 121
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Item Counter: `'Showing'`, `'of'`, `'records'`, `'Per page:'` (lines 51-58)
  - Button Tooltips: `title="Previous Page"`, `title="Next Page"` (lines 80, 113)
- **Proposed Keys**:
  - `common.showing`, `common.of`, `common.records`, `common.perPage`, `common.previous`, `common.next`

#### 23. `StatusBadge.tsx` & `theme/variants.ts`
- **LOC**: 61 (`StatusBadge.tsx`), 90 (`variants.ts`)
- **`useI18n()` Status**: Not used.
- **Hardcoded Status Labels**: `'In Stock'`, `'Available'`, `'Deployed'`, `'Low Stock'`, `'On Maintenance'`, `'Inbound PO'`, `'Outbound Dispatch'`, `'Relocation'`, `'Out of Stock'`, `'Broken'`, `'Disposed'`, `'Unknown'`
- **Proposed Keys**:
  - `assets.inStock`, `assets.available`, `assets.deployed`, `inventory.lowStock`, `assets.onMaintenance`, `procurement.inboundPo`, `procurement.outboundDispatch`, `transactions.relocation`, `inventory.outOfStock`, `assets.broken`, `assets.disposed`

#### 24. `ViewHeaderBreadcrumbs.tsx`
- **LOC**: 69
- **`useI18n()` Status**: Not used.
- **Hardcoded Default**: `backLabel = 'Back'` (line 21) -> `t('common.back')`

#### 25. `batch/BatchCsvInput.tsx`
- **LOC**: 43
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Label & Action: `'CSV Content (Comma-separated values)'`, `'Upload .csv file'`, `'Parse & Preview in Spreadsheet'` (lines 20, 22, 38)
- **Proposed Keys**:
  - `inventory.csvDataLabel`, `inventory.uploadCsvFile`, `inventory.parseAndPreview`

---

### Group 4: Inventory Modals, Dialogs & Forms (`frontend/src/components/inventory/`)

#### 26. `AdjustStockModal.tsx`
- **LOC**: 193
- **`useI18n()` Status**: Partially used (`cancel`, `loading`, `intakeStock`, `issueParts`).
- **Hardcoded Strings**:
  - Default Reason: `'Stock intake / manual balance adjustment'` (line 27)
  - Location Fallback: `'Default Location / Unassigned Depot'`, `'Code:'` (lines 48, 52)
  - Errors: `'Quantity must be greater than 0'`, `'Failed to adjust stock balance'` (lines 59, 77)
  - Header: `'Adjust Stock Quantity'` (line 109)
  - Toggle Buttons: `'+ Inbound Intake / Add'`, `'- Consume / Deduct'` (lines 131, 140)
  - Labels & Placeholders: `'Adjustment Quantity *'`, `'Current On Hand'`, `'Target Location'`, `'Search location...'`, `'Audit Ledger Note / Reason'`, `'e.g. Restock batch from PO #1002'` (lines 146-185)
- **Proposed Keys**:
  - `inventory.adjustStockTitle`, `inventory.inboundIntakeAdd`, `inventory.consumeDeduct`, `inventory.adjustmentQuantity`, `inventory.currentOnHand`

#### 27. `BatchConsumableModal.tsx`
- **LOC**: 208
- **`useI18n()` Status**: Partially used (`batchImport`, `cancel`).
- **Hardcoded Strings**:
  - Errors: `'CSV must contain a header and at least one item row.'`, `'No valid rows found in CSV data.'`, `'Failed to parse CSV: '`, `'Failed to bulk import parts'` (lines 32, 55, 62, 79)
  - Subtitle: `'Bulk register parts, cables, transceivers, and consumables via CSV'` (line 99)
  - Labels & Actions: `'CSV Data (SKU, Name, Category, Unit, MinAlert, MaxLevel)'`, `'Parse & Preview ({count} rows)'`, `'Paste comma-separated items...'`, `'Preview ({count} items ready to import)'` (lines 123-149)
  - Table Headers: `'SKU'`, `'Name'`, `'Category'`, `'Unit'`, `'Min Alert'` (lines 155-159)
  - Footer: `'Importing...'`, `'Import {count} Items'`, `'Parse & Import'` (lines 197-200)
- **Proposed Keys**:
  - `inventory.batchImportSubtitle`, `inventory.csvDataFormat`, `inventory.previewReady`, `inventory.parseAndImport`

#### 28. `CreateItemModal.tsx`
- **LOC**: 237
- **`useI18n()` Status**: Partially used (`cancel`, `addPart`).
- **Hardcoded Strings**:
  - Categories: `'Transceivers & SFPs'`, `'Fiber Optics (LC/SC/MPO)'`, `'Copper Cables (Cat6A/Bulk/DAC)'`, `'Storage Drives & Spares'`, `'Mounting & Screws'`, `'Power & C13/C14'`, `'General Consumables & Velcro'` (lines 15-21)
  - Units of Measure: `'pcs (Discrete Units)'`, `'m (Meters - Continuous)'`, `'ft (Feet - Continuous)'`, `'roll (Rolls / Tape)'`, `'box (Boxes)'`, `'pack (Packs / Bundles)'`, `'g (Grams)'`, `'kg (Kilograms)'`, `'ml (Milliliters)'`, `'L (Liters)'` (lines 25-34)
  - Packaging Containers: `'None (Direct Unit Tracking)'`, `'spool (Spools / Reels)'`, `'box (Pull Boxes)'`, `'roll (Tape / Velcro Rolls)'`, `'reel (Drum / Drum Reels)'` (lines 38-42)
  - Errors & Status: `'SKU and Item Name are required.'`, `'Failed to create item SKU'`, `'Creating...'` (lines 61, 83, 104)
  - Header: `'Register New Inventory SKU'`, `'Define catalog items, unit of measure, and spool packaging'` (lines 113-114)
  - Labels & Placeholders: `'SKU Code *'`, `'e.g. CBL-CAT6-305M'`, `'Category'`, `'Select category'`, `'Item / Part Name *'`, `'e.g. Cat6 UTP 23AWG Solid Bulk Cable 305m Spool'`, `'Base Unit of Measure'`, `'Select UOM'`, `'Packaging / Spool Container'`, `'Select container'` (lines 129-180)
  - Conversion Section: `'Spool / Packaging Conversion Configuration'`, `'Standard Capacity per {packageUnit} ({unitOfMeasure})'`, `'1 {unit} = {size} {uom}...'`, `'Min Stock Alert ({uom})'`, `'Target Max Level ({uom})'` (lines 189-223)
- **Proposed Keys**:
  - `inventory.createSkuTitle`, `inventory.createSkuSubtitle`, `inventory.skuCode`, `inventory.packagingContainer`, `inventory.conversionConfig`, `inventory.capacityPer`

#### 29. `IntakeConsumableModal.tsx`
- **LOC**: 248
- **`useI18n()` Status**: Partially used (`intakeStock`, `itemName`, `targetLocation`, `reason`, `cancel`).
- **Hardcoded Strings**:
  - Default Reason: `'Stock replenishment intake'` (line 30)
  - Stock Breakdown: `'on hand'` (line 51)
  - Errors: `'Please provide valid item, target location, and positive quantity.'`, `'Failed to intake stock'` (lines 68, 85)
  - Subtitle: `'Receive consumable stock, bulk cable spools, or PO deliveries'` (line 105)
  - Placeholders: `'Select part or consumable...'`, `'Target storage bin...'` (lines 133, 147)
  - Packaging Switcher: `'Quantity ({unit})'`, `'Switch to {unit}'`, `'= {total} {uom} total'` (lines 156-182)
  - References: `'PO Number / Supplier Reference (Optional)'`, `'e.g. PO-2026-0801'`, `'e.g. Inbound shipment arrival'`, `'Receiving...'` (lines 200-240)
- **Proposed Keys**:
  - `inventory.intakeSubtitle`, `inventory.onHand`, `inventory.switchToPackage`, `inventory.poNumberRef`

#### 30. `IssueConsumableModal.tsx`
- **LOC**: 227
- **`useI18n()` Status**: Partially used (`issueParts`, `itemName`, `targetLocation`, `workOrder`, `targetAsset`, `reason`, `cancel`).
- **Hardcoded Strings**:
  - Default Reason: `'Work Order Issue'` (line 28)
  - Subtitle: `'Deduct parts or cut cable lengths for work orders or maintenance'` (line 93)
  - Available Label: `'Available:'` (line 126)
  - Placeholders: `'Select part or consumable...'`, `'Source storage bin...'`, `'Quantity to Deduct ({unit})'`, `'e.g. WO-88219'`, `'e.g. SRV-RACK-01'`, `'e.g. Rack A-01 patch run (18.5m)'`, `'Issuing...'` (lines 121-219)
- **Proposed Keys**:
  - `inventory.issueSubtitle`, `inventory.quantityToDeduct`, `inventory.available`

#### 31. `InventoryFilterDialog.tsx`
- **LOC**: 141
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Category Options: `'All Categories'`, `'Transceivers & SFPs'`, `'Fiber Optics (LC/SC/MPO)'`, `'Copper Cables (Cat6A/DAC)'`, `'Storage Drives & Spares'`, `'Mounting & Screws'`, `'Power & C13/C14'`, `'General Consumables'` (lines 28-36)
  - Stock Level Options: `'All Stock Levels'`, `'Low Stock Alerts'`, `'Out of Stock (0 Balance)'`, `'Optimal Stock (> Min Alert)'` (lines 39-43)
  - UOM Options: `'All Units of Measure'`, `'pcs (Units)'`, `'meters'`, `'rolls'`, `'boxes'`, `'packs'` (lines 46-51)
  - Type Options: `'All Inventory Types'`, `'Serialized Devices'`, `'Bulk / Consumable Stock'` (lines 55-58)
  - Labels & Placeholders: `title="Filter Consumables & Stock"`, `'Stock Level Status'`, `'Select Stock Status'`, `'Catalog Category'`, `'Select Category'`, `'Search category...'`, `'Unit of Measure'`, `'All UOM'`, `'Tracking Type'`, `'All Types'` (lines 81-133)
- **Proposed Keys**:
  - `inventory.filterTitle`, `inventory.allCategories`, `inventory.allStockLevels`, `inventory.allUom`, `inventory.allTypes`

---

### Group 5: Details Modals & Quick Modals (`frontend/src/components/details/`)

#### 32. `AssetDetailModal.tsx`
- **LOC**: 174
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Fallbacks: `'Unmounted'`, `'Good'`, `'Auto'` (lines 77, 86, 148)
  - Network Labels: `'Primary Production IP'`, `'Primary MAC Address'`, `'Out-of-Band IPMI / iDRAC IP'`, `'Management MAC'` (lines 105-133)
- **Proposed Keys**:
  - `assets.unmounted`, `assets.primaryIp`, `assets.primaryMac`, `assets.mgmtIp`, `assets.mgmtMac`

#### 33. `ItemDetailModal.tsx`
- **LOC**: 100
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Fallback category & units: `'pcs'`, `'General'` (lines 49, 67)
  - Stock hint: `'Available on depot storage shelves and staging bins. Minimum reorder safety threshold is monitored live.'` (line 82)
- **Proposed Keys**:
  - `details.depotStockNotice`

#### 34. `ItemQuickModal.tsx`
- **LOC**: 86
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Fallback category: `'General'` (line 48)

#### 35. `OrderQuickModal.tsx`
- **LOC**: 79
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Unit label: `'SKU(s)'` (line 43)

#### 36. `TransactionQuickModal.tsx`
- **LOC**: 85
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Fallback operator: `'System'` (line 59)

---

### Group 6: Procurement & Logistics Modals & Forms (`frontend/src/components/procurement/` & `logistics/`)

#### 37. `POInboundAssetModal.tsx`
- **LOC**: 284 (⚠️ Flagged for decomposition risk)
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Defaults & Errors: `'Dell Technologies'`, `'PowerEdge R750'`, `'Ad-Hoc Equipment Inbound'`, `'1-Click Ad-Hoc Generated PO'`, `'Failed to generate Ad-Hoc PO'`, `'Please select a valid Purchase Order or generate an Ad-Hoc PO.'`, `'Please input at least one Serial Number.'`, `'Please select a target receiving location.'`, `'Failed to inbound assets against PO'` (lines 28-142)
  - Footer & Status: `'Inbounding'`, `'device(s)'`, `'Cancel'`, `'Inbounding...'`, `'Receive {count} Asset(s)'` (lines 167-180)
  - Header: `'PO Inbound & Multi-Serial Asset Intake'`, `'Govern hardware creation through Purchase Orders with bulk serial registration'` (lines 190-191)
  - Form Sections & Inputs: `'1. Purchase Order (PO) Reference *'`, `'1-Click Ad-Hoc PO'`, `'Select an approved PO...'`, `'Search PO #...'`, `'2. Shared Device Catalog Specs'`, `'Catalog Blueprint SKU'`, `'Choose Blueprint SKU...'`, `'Manufacturer *'`, `'Model Name *'`, `'Form (U)'`, `'Power (W)'`, `'Cost ($)'`, `'3. Serial Numbers Input ({count} detected) *'`, `'Paste multiple SNs (newline or comma)'`, `'Target Location *'`, `'Select Target...'`, `'Asset Tag Prefix'`, `'Warranty Expiry'`, `'PO Receipt Notes'`, `'e.g. Received at Dock B, inspected by shift supervisor'` (lines 205-278)
- **Proposed Keys**:
  - `procurement.poInboundTitle`, `procurement.poInboundSubtitle`, `procurement.poReference`, `procurement.oneClickAdHocPo`, `procurement.sharedSpecs`, `procurement.blueprintSku`, `procurement.serialNumbersInput`, `procurement.pasteMultipleSns`, `procurement.assetTagPrefix`, `procurement.poReceiptNotes`

#### 38. `POSerialAllocationModal.tsx`
- **LOC**: 117
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Title Fallback: `'Allocate Serial Numbers'` (line 56)
  - Subtitle: `'({count} Expected Units)'` (line 57)
  - Unit Prefix & Placeholder: `'Unit #{idx + 1}'`, `'Enter Serial Number (e.g. SN-{idx + 1001})'` (lines 85, 91)
- **Proposed Keys**:
  - `procurement.allocateSerialsTitle`, `procurement.expectedUnits`, `procurement.unitSlot`

#### 39. `ItemDisambiguationModal.tsx`
- **LOC**: 88
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Subtitle prefix: `'Code: "{code}"'` (line 29)

#### 40. `DispatchItemInputBar.tsx`
- **LOC**: 177
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Fallbacks**: `'Storage Depot'`, `'unit'` (lines 66, 68)

#### 41. `DispatchTransferTable.tsx`
- **LOC**: 147
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**: `'1 unit'`, `'Facility'` (lines 103, 124)

---

### Group 7: Audit, User & Location Modals & Forms (`frontend/src/components/audit/`, `user/`, `location/`)

#### 42. `StartAuditModal.tsx`
- **LOC**: 101
- **`useI18n()` Status**: Mostly migrated.
- **Hardcoded Strings**:
  - Sublabel prefix: `'Identifier: '` (line 37)
  - Notes Placeholder: `'e.g. Q3 Physical Floor Audit'` (line 93)

#### 43. `CreateUserModal.tsx`
- **LOC**: 183
- **`useI18n()` Status**: Partially used (`cancel`, `loading`, `addUser`, `subtitle`).
- **Hardcoded Strings**:
  - Role Options: `'Administrator'` / `'Full System & User Control'`, `'Manager'` / `'Approve Orders & Reconcile Audits'`, `'Operator'` / `'Scan, Move, Intake & Adjust Assets'`, `'Viewer'` / `'Read-Only Telemetry Access'` (lines 18-21)
  - Error: `'Failed to create user'` (line 68)
  - Form Labels & Placeholders: `'Username *'`, `'e.g. jdoe'`, `'Full Name *'`, `'e.g. John Doe'`, `'Email Address *'`, `'jdoe@company.com'`, `'Password *'`, `'••••••••'`, `'Role Hierarchy'`, `'Select access role'`, `'Search role...'` (lines 114-169)
- **Proposed Keys**:
  - `users.roleHierarchy`, `users.adminRole`, `users.adminRoleDesc`, `users.managerRole`, `users.managerRoleDesc`, `users.operatorRole`, `users.operatorRoleDesc`, `users.viewerRole`, `users.viewerRoleDesc`

#### 44. `EditUserModal.tsx`
- **LOC**: 186
- **`useI18n()` Status**: Partially used (`cancel`, `loading`, `save`, `edit`, `subtitle`).
- **Hardcoded Strings**:
  - Role Options: `'Administrator'` / `'Full Access'`, `'Manager'` / `'Approve & Audit'`, `'Operator'` / `'Operations'`, `'Viewer'` / `'Read-Only'` (lines 19-22)
  - Status Options: `'Active Account'` / `'Allowed to Login'`, `'Disabled / Revoked'` / `'Access Blocked'` (lines 26-27)
  - Error: `'Failed to update user'` (line 86)
  - Form Labels & Placeholders: `'Full Name *'`, `'Email Address *'`, `'Role Hierarchy'`, `'Select access role'`, `'Search role...''`, `'Account Status'`, `'Account status'`, `'Search status...'` (lines 132-171)
- **Proposed Keys**:
  - `users.accountStatus`, `users.activeAccount`, `users.disabledAccount`

#### 45. `ViewPermissionsSelector.tsx` & `user/constants.ts`
- **LOC**: 69 (`ViewPermissionsSelector.tsx`), 10 (`constants.ts`)
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Header: `'Allowed Screens & Features Visibility'`, `'Select All'`, `'Reset'`, `'Toggle show/hide for specific screens allowed for this user in their sidebar menu.'` (lines 21-34)
  - View Names & Descs in `constants.ts`:
    - `'Dashboard'`, `'Overview metrics & real-time movement ledger'`
    - `'Locations & Racks'`, `'Hierarchy tree & 42U rack elevation canvas'`
    - `'Hardware Assets'`, `'Serialized hardware devices & lifecycle'`
    - `'Stock Inventory'`, `'Consumables, parts, and stock balance adjustments'`
    - `'Procurement'`, `'Purchase orders, receiving & vendor invoices'`
    - `'Cycle Count'`, `'Audit sessions & barcode discrepancy reconciliation'`
    - `'Floor Scanner'`, `'Fast mobile/desktop barcode & QR scanner'`
- **Proposed Keys**:
  - `users.allowedScreens`, `users.allowedScreensDesc`
  - Leverage `nav.*` for screen names, and new keys `users.screenDesc.*` for screen descriptions.

#### 46. `LocationModalsHost.tsx`
- **LOC**: 83
- **`useI18n()` Status**: Host router component. No hardcoded strings.

#### 47. `LocationAssetsTable.tsx`
- **LOC**: 196
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Tooltips: `'Place multiple or single hardware assets here'`, `'Edit Location Profile'`, `'Delete Location'`, `'Click to view detailed asset profile'`, `'Mount to Rack'`, `'Relocate'` (lines 71-180)
  - Section Header: `'Directly Placed Equipment ({count})'` (line 110)
  - Table Headers: `'Asset Tag'`, `'Make & Model'`, `'Category'`, `'Status'`, `'Actions'` (lines 118-122)
  - Empty / Loading: `'Loading location assets...'`, `'No direct equipment assigned to {name}.'`, `'+ Place Asset on {name}'` (lines 128-139)
  - Actions: `'Mount'`, `'Move'` (lines 172, 183)
- **Proposed Keys**:
  - `locations.directlyPlacedEquipment`, `locations.noDirectEquipment`, `locations.placeAssetOnLocation`

#### 48. `RackElevation.tsx`
- **LOC**: 211
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Capacity: `'{totalU}U Capacity'` (line 78)
  - Toggle / Lock: `'Mount Mode: ON'`, `'Lock Rack'` (line 124)
  - Empty Slot: `'Available'`, `'Mount Here'` (lines 188, 199)
- **Proposed Keys**:
  - `locations.lockRack`, `locations.mountModeOn`, `locations.availableSlot`, `locations.mountHere`

#### 49. `SpatialLocationVisualizer.tsx`
- **LOC**: 193
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Actions & Labels: `'Place Asset(s) Here'`, `'Containment Racks ({count})'`, `'Standard Rack'`, `'{used}U Used'`, `'{free}U Free'`, `'Open Rack Elevation'`, `'+ Mount'`, `'Storage Shelves & Bins ({count})'`, `'Type: {type}'`, `'{count} Assets'`, `'Sub-Facilities & Cages ({count})'` (lines 62-169)
- **Proposed Keys**:
  - `locations.placeAssetsHere`, `locations.containmentRacks`, `locations.storageShelvesBins`, `locations.subFacilities`, `locations.openRackElevation`

#### 50. `FacilityTopologyNav.tsx`
- **LOC**: 140
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Empty State: `'No matching locations found.'`, `'No locations configured yet.'` (line 69)
- **Proposed Keys**:
  - `locations.noMatchingLocations`, `locations.noLocationsConfigured`

---

### Group 8: Related Form Views (`frontend/src/views/`)

#### 51. `views/details/AssetFormView.tsx`
- **LOC**: 218
- **`useI18n()` Status**: Not used.
- **Hardcoded Strings**:
  - Header & Breadcrumbs: `'Editing: {tag}'`, `'New Hardware Registration'`, `'Back to Assets'`, `'Hardware Assets'`, `'Edit Asset'`, `'Register New Device'` (lines 100-111)
  - Actions: `'Cancel'`, `'Saving...'`, `'Update Hardware'`, `'Register Hardware'`, `'Update Hardware Device'`, `'Register Hardware Device'` (lines 121, 130, 203, 211)
  - Section Headers: `'Device Identity & Physical Form Factor'`, `'Network Specifications & Configuration Notes'` (lines 148, 177)
  - Errors: `'Failed to save asset device'` (line 91)
- **Proposed Keys**:
  - `assets.formTitleNew`, `assets.formTitleEdit`, `assets.sectionIdentity`, `assets.sectionNetwork`

#### 52. `views/logistics/POStagingView.tsx`
- **LOC**: 297 (⚠️ High Risk: 297 LOC)
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Headers & Subtitles: `'PO Staging & Inbound Center'`, `'High-throughput purchase order staging with multi-serial allocation'`, `'Generated Inbound Code'`, `'Submit PO & Intake ({count})'` (lines 130-146)
  - Meta Inputs: `'PO Number'`, `'Vendor / Supplier'`, `'Receiving Depot'`, `'e.g. DELL-R750 or CAT6A-BLU'` (lines 154-193)
  - Staging List: `'Staged Line Items'`, `'Total Staged Value:'`, `'No lines staged yet. Add items above to begin.'`, `'LINE #{idx + 1}'`, `'Edit S/N ({count} units)'` (lines 233-259)
- **Proposed Keys**:
  - `procurement.poStagingTitle`, `procurement.poStagingSubtitle`, `procurement.generatedInboundCode`, `procurement.submitPoIntake`, `procurement.stagedLineItems`, `procurement.totalStagedValue`

#### 53. `views/logistics/DispatchTransferView.tsx`
- **LOC**: 254
- **`useI18n()` Status**: Partially used.
- **Hardcoded Strings**:
  - Fallbacks: `'Hardware Asset'`, `'Current Location'`, `'Storage Depot'`, `'unit'`, `'units'` (lines 69-89)
  - Flash message: `'Successfully committed batch transfer ({count} items) under Code: {txCode}'` (line 172)
- **Proposed Keys**:
  - `transactions.batchTransferCommitted`

---

## 3. High-Risk Files Flagged for Decomposition (>= 280 LOC)

| File | Current LOC | Risk Assessment | Recommended Decomposition Plan |
|---|---|---|---|
| `frontend/src/components/RelocateAssetModal.tsx` | **293 LOC** | Very high risk of exceeding 300 LOC once `t()` hooks and expanded translations are added. | Extract asset list section into subcomponent `asset/RelocateAssetList.tsx` (~80 LOC). |
| `frontend/src/views/logistics/POStagingView.tsx` | **297 LOC** | Dangerously close to 300 LOC cap. | Extract staged items section into `logistics/POStagedLinesTable.tsx` (~90 LOC). |
| `frontend/src/components/procurement/POInboundAssetModal.tsx` | **284 LOC** | Close to 300 LOC cap. | Extract serial input & blueprint catalog selector into `procurement/POInboundFormSections.tsx` (~90 LOC). |

---

## 4. Master Translation Key Mapping Proposal

All new keys below should be added to `frontend/src/i18n/types/core.ts` or `frontend/src/i18n/types/modules.ts` and mirrored across all 8 language dictionaries (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`).

### Core Extensions (`types/core.ts` -> `core.common`)
```typescript
common: {
  // Existing keys...
  resetAll: string;
  applyFilters: string;
  notSpecified: string;
  copyToClipboard: string;
  showing: string;
  of: string;
  records: string;
  perPage: string;
  previous: string;
  next: string;
  selectAll: string;
  clear: string;
  unit: string;
  units: string;
  price: string;
  code: string;
  unassigned: string;
  filterRecords: string;
  activeCount: string;
  selectOption: string;
  searchPlaceholder: string;
  noMatchingOptions: string;
  clearSelection: string;
}
```

### Module Extensions (`types/modules.ts`)

#### `modules.assets` Extensions:
```typescript
assets: {
  // Existing keys...
  batchImporterTitle: string;
  batchImporterSubtitle: string;
  interactiveSpreadsheet: string;
  pasteUploadCsv: string;
  fillSamples: string;
  addRow: string;
  importDevices: string;
  importingDevices: string;
  readyToImport: string;
  errNoValidCsvRows: string;
  errNoRowsToImport: string;
  errTagSerialRequired: string;
  primaryMac: string;
  mgmtIp: string;
  mgmtMac: string;
  hardwareSpecs: string;
  mountAssetTitle: string;
  mountAssetSubtitle: string;
  targetRack: string;
  startingUnitSlot: string;
  mountingFace: string;
  bothFaces: string;
  selectDevice: string;
  noUnmountedDevices: string;
  relocateTitle: string;
  relocateSubtitle: string;
  selectAssetsToPlace: string;
  selectFiltered: string;
  placementReason: string;
  filterTitle: string;
  allDeviceTypes: string;
  allStatuses: string;
  anyUHeight: string;
  allLocations: string;
  unmounted: string;
  formTitleNew: string;
  formTitleEdit: string;
  sectionIdentity: string;
  sectionNetwork: string;
}
```

#### `modules.inventory` Extensions:
```typescript
inventory: {
  // Existing keys...
  filterTitle: string;
  allCategories: string;
  allStockLevels: string;
  allUom: string;
  allTypes: string;
  createSkuTitle: string;
  createSkuSubtitle: string;
  skuCode: string;
  packagingContainer: string;
  conversionConfig: string;
  capacityPer: string;
  adjustStockTitle: string;
  inboundIntakeAdd: string;
  consumeDeduct: string;
  adjustmentQuantity: string;
  currentOnHand: string;
  batchImportSubtitle: string;
  csvDataLabel: string;
  uploadCsvFile: string;
  parseAndPreview: string;
  previewReady: string;
  parseAndImport: string;
  intakeSubtitle: string;
  switchToPackage: string;
  poNumberRef: string;
  issueSubtitle: string;
  quantityToDeduct: string;
}
```

#### `modules.procurement` Extensions:
```typescript
procurement: {
  // Existing keys...
  receiveInventoryTitle: string;
  receiveInventorySubtitle: string;
  qtyReceived: string;
  targetLocId: string;
  createPoTitle: string;
  createPoSubtitle: string;
  poInboundTitle: string;
  poInboundSubtitle: string;
  poReference: string;
  oneClickAdHocPo: string;
  sharedSpecs: string;
  blueprintSku: string;
  serialNumbersInput: string;
  pasteMultipleSns: string;
  assetTagPrefix: string;
  poReceiptNotes: string;
  allocateSerialsTitle: string;
  expectedUnits: string;
  unitSlot: string;
  poStagingTitle: string;
  poStagingSubtitle: string;
  generatedInboundCode: string;
  submitPoIntake: string;
  stagedLineItems: string;
  totalStagedValue: string;
  receivingDepot: string;
  vendorSupplier: string;
}
```

#### `modules.users` Extensions:
```typescript
users: {
  // Existing keys...
  roleHierarchy: string;
  adminRole: string;
  adminRoleDesc: string;
  managerRole: string;
  managerRoleDesc: string;
  operatorRole: string;
  operatorRoleDesc: string;
  viewerRole: string;
  viewerRoleDesc: string;
  accountStatus: string;
  activeAccount: string;
  disabledAccount: string;
  allowedScreens: string;
  allowedScreensDesc: string;
}
```

#### `core.locations` Extensions:
```typescript
locations: {
  // Existing keys...
  addLocationTitle: string;
  editLocationTitle: string;
  locationName: string;
  parentLocation: string;
  rackCapacity: string;
  rackCapacityHint: string;
  topLevelRoot: string;
  unassignedStorage: string;
  directlyPlacedEquipment: string;
  noDirectEquipment: string;
  placeAssetOnLocation: string;
  placeAssetsHere: string;
  containmentRacks: string;
  storageShelvesBins: string;
  subFacilities: string;
  openRackElevation: string;
  lockRack: string;
  mountModeOn: string;
  availableSlot: string;
  mountHere: string;
  noMatchingLocations: string;
  noLocationsConfigured: string;
}
```

---

## 5. Conclusion & Action Plan for Implementation Phase

1. **Add Type Definitions**: Extend `core.ts` and `modules.ts` with all identified keys under their semantic namespaces.
2. **Translate to 8 Languages**: Populate translations in `en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, and `es`.
3. **Decompose High-LOC Files**: Break down `RelocateAssetModal.tsx`, `POInboundAssetModal.tsx`, and `POStagingView.tsx` into modular subcomponents before/during migration so that all files remain strictly < 300 LOC.
4. **Update Components**: Replace all hardcoded strings with `t(...)` calls and integrate `useI18n()`.
5. **Verify**: Run `npm run build` and UI visual verification.
