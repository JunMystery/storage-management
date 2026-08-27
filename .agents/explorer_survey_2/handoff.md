# Handoff Report — Step 0 i18n Localization Survey: Modals, Drawers, Dialogs & Forms

**Agent**: `explorer_survey_2`  
**Working Directory**: `d:\Git\storage-management\.agents\explorer_survey_2\`  
**Date**: 2026-08-28T08:57:30+07:00  
**Handoff Type**: Hard (Task Complete)

---

## 1. Observation

Direct examination was performed across **61 frontend component files and form views** under `frontend/src/components/` and related directories.

Key observations with exact file paths and line numbers:
- **`frontend/src/components/AssetDetailDrawer.tsx` (191 LOC)**: Does not import or use `useI18n`. Hardcoded tab titles on lines 49–52 (`'Overview'`, `'Network/IPMI'`, `'Specs'`, `'Ledger'`), field labels on lines 77–120 (`'Serial Number'`, `'Form Factor & Position'`, `'Production Primary IP'`, `'Hardware Specification Payload'`), and action buttons on lines 142–184 (`'Edit'`, `'Delete'`, `'Mount to Rack'`, `'Move'`, `'Unmount'`, `'Close'`).
- **`frontend/src/components/BatchDeviceModal.tsx` (208 LOC)**: Does not use `useI18n`. Hardcoded modal header on lines 138–139 (`'Batch Device Information Importer'`), tab buttons on lines 153–177 (`'Interactive Spreadsheet'`, `'Paste / Upload CSV'`, `'Fill Samples'`, `'Add Row'`), and error strings on lines 72, 88, 93.
- **`frontend/src/components/BatchDeviceTable.tsx` (155 LOC)**: Does not use `useI18n`. Hardcoded device type combo options on lines 26–31 (`'Server'`, `'Switch'`, `'Router'`, `'Storage'`, `'Firewall'`, `'PDU'`), table headers on lines 54–61 (`'Asset Tag *'`, `'Serial Number *'`, `'Make'`, `'Model'`, `'Type'`, `'U'`, `'Primary IP'`, `'Location'`), and delete tooltip on line 143 (`title="Delete Row"`).
- **`frontend/src/components/LocationModal.tsx` (207 LOC)**: Does not use `useI18n`. Hardcoded location types on lines 17–22 (`'Site / Datacenter'`, `'Building / Facility'`, `'Room / Floor Zone'`, `'Equipment Rack'`, `'Shelf / Storage Unit'`, `'Bin / Drawer'`), labels on lines 135–200 (`'Location / Rack Name *'`, `'Type *'`, `'Code / Identifier'`, `'Parent Location'`, `'Rack Total U-Height (Capacity)'`).
- **`frontend/src/components/MountAssetModal.tsx` (199 LOC)**: Does not use `useI18n`. Hardcoded rack face options on lines 19–21 (`'Front Face'`, `'Rear Face'`, `'Full Depth / Both Faces'`), modal title on line 130 (`'Mount Asset into Rack'`), field labels on lines 153–185 (`'Target Equipment Rack'`, `'Starting Unit Slot'`, `'Mounting Face'`).
- **`frontend/src/components/RelocateAssetModal.tsx` (293 LOC)**: Uses `useI18n` only for cancel button (line 147). Contains hardcoded titles on lines 172–174 (`'Place Assets on Location'`), labels on lines 192–279 (`'Destination Location (Facility, Room, Shelf, Bin)'`, `'Select Assets to Place'`, `'Select Filtered'`, `'Placement Reason / Audit Ledger Note'`). **Flagged for LOC decomposition (293 LOC)**.
- **`frontend/src/components/ProcurementModals.tsx` (244 LOC)**: Does not use `useI18n`. Both `ReceiveItemModal` and `CreatePOModal` contain hardcoded titles, order types, field labels, and button texts (lines 39–229).
- **`frontend/src/components/asset/AssetFilterDialog.tsx` (165 LOC)**: Does not use `useI18n`. Contains hardcoded options for device types, lifecycle statuses, and U-heights (lines 32–58), and form labels (lines 92–159).
- **`frontend/src/components/asset/AssetIdentityFields.tsx` (163 LOC)**: Does not use `useI18n`. Hardcoded device types on lines 26–33 and input labels on lines 68–151.
- **`frontend/src/components/asset/AssetNetworkSpecsFields.tsx` (88 LOC)**: Does not use `useI18n`. Hardcoded network labels and placeholders on lines 32–82.
- **`frontend/src/components/inventory/CreateItemModal.tsx` (237 LOC)**: Contains hardcoded category options on lines 15–21, unit options on lines 25–34, packaging options on lines 38–42, and section headers on lines 113–223.
- **`frontend/src/components/inventory/AdjustStockModal.tsx` (193 LOC)**: Hardcoded tab buttons on lines 131–140 (`'+ Inbound Intake / Add'`, `'- Consume / Deduct'`), labels on lines 146–180 (`'Adjustment Quantity *'`, `'Current On Hand'`, `'Target Location'`).
- **`frontend/src/components/inventory/IntakeConsumableModal.tsx` (248 LOC)**: Hardcoded packaging switcher labels on lines 156–182, reference input labels on lines 200–213.
- **`frontend/src/components/inventory/IssueConsumableModal.tsx` (227 LOC)**: Hardcoded labels on lines 148–198 (`'Quantity to Deduct'`, `'Available:'`, work order placeholders).
- **`frontend/src/components/inventory/InventoryFilterDialog.tsx` (141 LOC)**: Hardcoded categories, stock levels, UOMs, and serialization options on lines 28–58.
- **`frontend/src/components/user/CreateUserModal.tsx` (183 LOC)** & **`EditUserModal.tsx` (186 LOC)**: Hardcoded role hierarchy options on lines 18–21 and form fields on lines 114–178.
- **`frontend/src/components/user/ViewPermissionsSelector.tsx` (69 LOC)** & **`user/constants.ts` (10 LOC)**: Hardcoded screen visibility labels and descriptions across 7 application views.
- **`frontend/src/components/procurement/POInboundAssetModal.tsx` (284 LOC)**: Does not use `useI18n`. Hardcoded headers, step titles, field labels, and button strings on lines 167–278. **Flagged for LOC decomposition (284 LOC)**.
- **`frontend/src/views/logistics/POStagingView.tsx` (297 LOC)**: Contains hardcoded staging table headers and metadata form labels. **Flagged for LOC decomposition (297 LOC)**.

---

## 2. Logic Chain

1. **Rule Constraint (Mandatory Dual-Language Parity & Strict <300 LOC Cap)**: Every UI string must be loaded from `frontend/src/i18n/` through `useI18n()`. Any component exceeding 300 LOC will fail build gates.
2. **Current State Assessment**:
   - Out of 61 surveyed components, 42 components contain directly hardcoded UI strings that bypass the `useI18n()` hook.
   - 18 components already use `useI18n()` partially or fully, but many still retain hardcoded error messages, fallbacks, tooltips, or options.
   - 3 files (`RelocateAssetModal.tsx` at 293 LOC, `POInboundAssetModal.tsx` at 284 LOC, `POStagingView.tsx` at 297 LOC) are within 16 LOC of the hard 300 LOC limit and will exceed the limit once i18n hook imports and multi-line `t()` calls are introduced.
3. **Synthesis & Strategy**:
   - Defined new semantic translation keys in `survey_modals_forms.md` organized under `core.common`, `core.locations`, `modules.assets`, `modules.inventory`, `modules.procurement`, and `modules.users`.
   - Identified modular extraction points for the 3 high-LOC components into dedicated subcomponents before or during text migration.

---

## 3. Caveats

- **Status Badges & Variants**: `frontend/src/theme/variants.ts` provides default status labels (`In Stock`, `Deployed`, `Low Stock`, `On Maintenance`, `Inbound PO`, etc.) directly as static English strings. These badges appear inside modals (`AssetBulkStatusModal`, `OrderQuickModal`, `TransactionQuickModal`, `RackElevation`). When migrating, `resolveStatusVariant` or `StatusBadge` should be integrated with `useI18n()` so that translated badge labels are consistently rendered.
- **Views vs Components**: `AssetFormView.tsx`, `POStagingView.tsx`, and `DispatchTransferView.tsx` are located under `frontend/src/views/` but operate as pure modal-like forms/workbenches and were surveyed as part of this analysis.

---

## 4. Conclusion

- A comprehensive survey report has been generated and saved to:
  `d:\Git\storage-management\.agents\explorer_survey_2\survey_modals_forms.md`
- All 61 modal, drawer, dialog, and form components are cataloged with line-number precision, exact hardcoded string listings, and proposed key mappings.
- Three components (`RelocateAssetModal.tsx`, `POInboundAssetModal.tsx`, and `POStagingView.tsx`) must be decomposed into submodules to prevent exceeding the 300 LOC hard cap during implementation.

---

## 5. Verification Method

To independently verify the survey findings:
1. **Inspect Survey Report**:
   `view_file` at `d:\Git\storage-management\.agents\explorer_survey_2\survey_modals_forms.md`
2. **Check LOC of flagged files**:
   - `frontend/src/components/RelocateAssetModal.tsx` (293 LOC)
   - `frontend/src/components/procurement/POInboundAssetModal.tsx` (284 LOC)
   - `frontend/src/views/logistics/POStagingView.tsx` (297 LOC)
3. **Check Hardcoded Strings**:
   Run grep for JSX text in surveyed components:
   `grep_search` with Query `>[A-Z][a-z]` under `frontend/src/components/`
