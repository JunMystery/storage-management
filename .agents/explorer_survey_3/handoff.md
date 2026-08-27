# Handoff Report — Step 0 Exploration: Tables, Grids, Layout, Nav, Shared Components, and i18n Infrastructure

**Agent**: `explorer_survey_3`  
**Working Directory**: `d:\Git\storage-management\.agents\explorer_survey_3\`  
**Date**: 2026-08-28  
**Handoff Type**: Hard (Task Complete)

---

## 1. Observation

1. **i18n Core Infrastructure & Types**:
   - `frontend/src/i18n/types/core.ts` (139 LOC) defines `CoreTranslations` (`common`, `auth`, `nav`, `dashboard`, `locations`).
   - `frontend/src/i18n/types/modules.ts` (189 LOC) defines `ModuleTranslations` (`assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`).
   - `frontend/src/i18n/types.ts` (50 LOC) combines both into `TranslationSchema`.
   - `frontend/src/i18n/I18nContext.tsx` (178 LOC) implements multi-strategy key resolution supporting short namespace keys (e.g. `t('assets.title')`) and nested keys (e.g. `t('core.common.save')`), plus fallback to English and parameter replacement `{param}`.
   - All 8 language locale directories (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`) implement `CoreTranslations` and `ModuleTranslations` with 100% compile-time type parity.

2. **LOC Count & 300 LOC Risk Thresholds**:
   - `views/logistics/POStagingView.tsx`: **297 LOC** (99% of 300 cap) — 🔴 **Critical risk**.
   - `components/RelocateAssetModal.tsx`: **293 LOC** (98% of 300 cap) — 🔴 **Critical risk**.
   - `views/InventoryView.tsx`: **290 LOC** (97% of 300 cap) — 🔴 **Critical risk**.
   - `views/AssetsView.tsx`: **286 LOC** (95% of 300 cap) — 🟠 **High risk**.
   - `components/common/ComboBox.tsx`: **262 LOC** (87% of 300 cap) — 🟡 **Medium risk**.
   - `views/logistics/DispatchTransferView.tsx`: **254 LOC** (85% of 300 cap) — 🟡 **Medium risk**.
   - `components/ProcurementModals.tsx`: **244 LOC** (81% of 300 cap) — 🟡 **Medium risk**.
   - `components/Sidebar.tsx`: **243 LOC** (81% of 300 cap) — 🟡 **Medium risk**.
   - `components/asset/AssetSerializedTable.tsx`: **236 LOC** (79% of 300 cap) — 🟢 **Low-Med risk**.
   - Remaining 35+ surveyed components are < 230 LOC (mostly < 150 LOC).

3. **Surveyed Tables & Grids**:
   - `UserTable.tsx` (162 LOC): Table headers ("User & Identity", "Allowed Views / Scopes"), statuses ("Active", "Disabled"), loading/empty states, action button titles are hardcoded. Missing `useI18n()`.
   - `TransactionTable.tsx` (170 LOC): Context menu labels ("Copy Transaction ID", "Copy Asset Tag", `Tx: ${type}`), fallback operator ("System") are hardcoded.
   - `InventoryTable.tsx` (207 LOC): Table headers ("SKU & Item Name", "Stock Gauge", "Thresholds"), loading/empty messages, threshold prefixes ("Min:", "Max:"), fallback category ("General"), context menu labels are hardcoded.
   - `ProcurementOrdersTable.tsx` (159 LOC): Table headers ("Order #", "Line Items", "Created Date"), empty message, action buttons ("Approve", "Receive"), line item counter template, unlocalized date formatting (`toLocaleDateString()`), context menu labels are hardcoded.
   - `ProcurementInvoicesTable.tsx` (77 LOC): Table headers ("Invoice #", "Entity", "Payment", "Issue Date"), empty state ("No invoices recorded"), date formatting are hardcoded.
   - `ProcurementMetricStrip.tsx` (64 LOC): Metric card headers ("Active Orders", "In Progress", "Completed POs", "Total Value"), count suffixes ("POs", "Shipments", "Received"), descriptions are hardcoded.
   - `AuditSessionsGrid.tsx` (95 LOC): Loading/empty states ("Loading audit sessions...", "No audit sessions found."), fallback location ("Datacenter Floor"), action link ("View Session Details") are hardcoded.
   - `AuditDetailView.tsx` (209 LOC): Alert dialogs, buttons ("Back to All Sessions", "Reconcile & Close Audit", "Record Scan"), stat labels ("Target Location:", "Matched", "Discrepancies"), input placeholder, table headers ("Tag / SKU", "Name / Model", "Expected", "Counted", "Discrepancy", "Resolution"), empty/fallbacks are hardcoded.
   - `AssetSerializedTable.tsx` (236 LOC): Checkbox tooltips ("Select All", "Deselect All"), location fallback ("Unmounted"), context menu fallbacks are hardcoded.
   - `BatchDeviceTable.tsx` (155 LOC): Device type options, unassigned labels, table headers, input placeholders, row delete title are hardcoded.
   - `LocationAssetsTable.tsx` (196 LOC): Tooltips, section title ("Directly Placed Equipment"), table headers, empty state, button labels are hardcoded.
   - `RackElevation.tsx` (211 LOC): Capacity badge, lock toggle ("Mount Mode: ON", "Lock Rack"), tag/SN label prefix, empty slot labels ("Available", "Mount Here") are hardcoded.
   - `OrderItemsTable.tsx` (91 LOC): Section title, item count template, table headers, empty state, unit suffixes are hardcoded.
   - `ItemMovementHistory.tsx` (125 LOC): Section title, event counter template, table headers, loading/empty states, location fallbacks are hardcoded.
   - `DispatchTransferTable.tsx` (147 LOC): Unit label ("1 unit"), fallback location type, destination placeholder option are hardcoded.
   - `InventoryKpiGrid.tsx` (50 LOC): Metric card titles, subtext descriptions are hardcoded.
   - `DashboardMetricGrid.tsx` (189 LOC): Subtext templates (`${n} Deployed (${pct}%)`, `${n} Active`, `${n} Spares`, `${n} / ${total} U Allocated`, `${n} U Available capacity`, "Optimal supply level", "Reorder threshold reached", "Expiring within 90 days", "All warranties valid", "Review maintenance agreements") are hardcoded.
   - `SpatialCapacitySection.tsx` (68 LOC): Empty state ("No spatial rooms configured yet."), asset count template (`${n} assets`) are hardcoded.
   - `SpatialLocationVisualizer.tsx` (193 LOC): Section headers, unit labels, button labels are hardcoded.
   - `FacilityTopologyNav.tsx` (140 LOC): Empty state messages are hardcoded.
   - `TransactionPathVisualizer.tsx` (55 LOC): Header, labels, fallback placeholders are hardcoded.

4. **Surveyed Layout & Navigation**:
   - `Sidebar.tsx` (243 LOC): Nav section headers ('Overview', 'Infrastructure', 'Logistics & Movements', 'Operations', 'Administration'), new view labels ('Dispatch & Transfer', 'PO Staging & Inbound') are hardcoded.
   - `Navbar.tsx` (76 LOC): Entirely hardcoded ('Dashboard', 'Locations & Racks', 'Hardware Assets', 'Procurement', 'Cycle Count', 'Floor Scanner', 'STORAGE MANAGER', 'IT Infrastructure Hub', 'Sign Out').
   - `ThemeToggle.tsx` (31 LOC): Tooltip strings and aria-label are hardcoded.
   - `LanguageSelector.tsx` (186 LOC): Search input placeholder ('Search language...') and empty state ('No language matched') are hardcoded.
   - `Pagination.tsx` (121 LOC): Item counter template, per-page label, button tooltips are hardcoded.
   - `FilterDialog.tsx` (77 LOC): Title default, reset button, apply button, active counter are hardcoded.

5. **Surveyed Common Components & Modals**:
   - `DetailFieldGrid.tsx` (78 LOC): Fallback "Not specified", copy tooltip "Copy to clipboard" are hardcoded.
   - `DialogFooter.tsx` (61 LOC): Defaults `cancelLabel = 'Cancel'`, `submitLabel = 'Save Changes'` are hardcoded.
   - `ComboBox.tsx` (262 LOC): Default placeholders, empty state "No matching options", clear button aria-label are hardcoded.
   - `Modal.tsx` (107 LOC): Close tooltip "Close modal" is hardcoded.
   - `ViewHeaderBreadcrumbs.tsx` (69 LOC): Default `backLabel = 'Back'` is hardcoded.
   - `StatusBadge.tsx` (61 LOC) & `resolveStatusVariant` in `theme/variants.ts` (90 LOC): Hardcoded English labels for status variants.
   - Quick Modals (`ItemQuickModal`, `OrderQuickModal`, `TransactionQuickModal`, `AssetDetailModal`, `ItemDetailModal`): Bug in using `t('details.close')` (which is non-existent, should be `t('common.close')`), plus hardcoded units and fallbacks.
   - `TransactionDetailView.tsx` (108 LOC): Fully hardcoded (~25 labels and titles).
   - `AssetFormView.tsx` (218 LOC): Fully hardcoded form labels and action titles.

---

## 2. Logic Chain

1. **Step 0 Requirement**: The project requires establishing dual-language parity across all frontend UI elements for 8 supported languages without exceeding 300 LOC per file or breaking TypeScript build.
2. **Type Safety Enforcement**: The TypeScript configuration strictly validates `CoreTranslations` and `ModuleTranslations` across all 8 locale files in `frontend/src/i18n/locales/`. Therefore, any new translation keys must first be added to `types/core.ts` or `types/modules.ts` before updating the 8 locale dictionaries.
3. **LOC Constraints**: `POStagingView.tsx` (297 LOC), `RelocateAssetModal.tsx` (293 LOC), `InventoryView.tsx` (290 LOC), and `AssetsView.tsx` (286 LOC) are within 1-5% of the 300 LOC limit. Directly injecting translation hooks, imports, and multi-line key references without pre-refactoring will violate the 300 LOC limit.
4. **Resolution Capability**: `I18nContext.tsx` handles short key syntax (`t('assets.title')`), nested syntax (`t('core.common.save')`), English fallback, and interpolation (`{param}`). Implementing agents can use the clean, concise `t('namespace.key')` convention.
5. **Component Migration Strategy**: Components can be migrated incrementally once the types and 8 locale dictionaries are populated with the proposed keys cataloged in `survey_tables_infra.md`.

---

## 3. Caveats

1. **No Backend Changes**: Go backend responses and API error messages remain in English by design (as required by system rules). Frontend views handle fallback messages with localization where feasible.
2. **Interactive Date Formatting**: Multiple components currently invoke `.toLocaleDateString()` directly without passing the current locale from `useI18n()`. During Step 1, these should be replaced with `formatDate()` or `formatDateTime()` from `useI18n()`.
3. **Dynamic Status Variants**: `theme/variants.ts` contains hardcoded English status strings. Refactoring `StatusBadge.tsx` to dynamically resolve keys via `t('assets.<status>')` or `t('common.<status>')` is recommended over mutating `theme/variants.ts`.

---

## 4. Conclusion

- Step 0 exploration for tables, grids, layout, navigation, chips, shared components, and i18n infrastructure is **100% complete**.
- Comprehensive survey report is written to `d:\Git\storage-management\.agents\explorer_survey_3\survey_tables_infra.md`.
- All ~180 hardcoded strings have been indexed with line numbers and proposed translation key paths.
- Complete translation key extensions for `types/core.ts` and `types/modules.ts` have been designed, accompanied by human-quality translation mappings across all 8 languages (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`).
- High-LOC risk files (`POStagingView.tsx` at 297 LOC and `RelocateAssetModal.tsx` at 293 LOC) have been flagged for decomposition prior to or during text migration.

---

## 5. Verification Method

To verify the findings and survey artifacts:

1. **Inspect Survey Report**:
   - Check `d:\Git\storage-management\.agents\explorer_survey_3\survey_tables_infra.md` for complete line-by-line tables, LOC metrics, and 8-language translations.
2. **Inspect Codebase Files**:
   - Verify LOC counts with PowerShell:
     ```powershell
     (Get-Content frontend/src/views/logistics/POStagingView.tsx).Count
     (Get-Content frontend/src/components/RelocateAssetModal.tsx).Count
     (Get-Content frontend/src/views/InventoryView.tsx).Count
     (Get-Content frontend/src/views/AssetsView.tsx).Count
     ```
3. **Verify Type Definitions & 8 Locales**:
   - Inspect `frontend/src/i18n/types/core.ts` and `frontend/src/i18n/types/modules.ts`.
   - Verify TypeScript compilation:
     ```powershell
     cd d:\Git\storage-management\frontend; npm run build
     ```
