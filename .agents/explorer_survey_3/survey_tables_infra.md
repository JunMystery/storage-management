# i18n Localization Deep Survey & Infrastructure Analysis

**Agent**: `explorer_survey_3`  
**Date**: 2026-08-28  
**Scope**: Tables, Grids, Layout, Navigation, Chips, Shared Components, and Core i18n Infrastructure (Types & 8 Locales)  
**Target Repository**: `storage-management` (`frontend/src/`)

---

## 1. Executive Summary

This survey report provides an exhaustive investigation of the frontend components in `storage-management` focusing on:
1. **Tables & Grids** (15 components: `UserTable`, `TransactionTable`, `InventoryTable`, `ProcurementOrdersTable`, `ProcurementInvoicesTable`, `ProcurementMetricStrip`, `AuditSessionsGrid`, `AuditDetailView`, `AssetSerializedTable`, `BatchDeviceTable`, `LocationAssetsTable`, `RackElevation`, `OrderItemsTable`, `ItemMovementHistory`, `DispatchTransferTable`, `InventoryKpiGrid`, `DashboardMetricGrid`, `SpatialCapacitySection`, `SpatialLocationVisualizer`, `FacilityTopologyNav`, `TransactionPathVisualizer`).
2. **Layout & Navigation** (6 components: `Sidebar`, `Navbar`, `ThemeToggle`, `LanguageSelector`, `Pagination`, `FilterDialog`).
3. **Chips, Subcomponents & Details** (18 components: `AssetChip`, `SKUChip`, `OrderChip`, `TransactionChip`, `TransactionBadge`, `AssetIdentityFields`, `AssetNetworkSpecsFields`, `AssetRowActionMenu`, `AssetsViewHeader`, `InventoryViewHeader`, `DispatchItemInputBar`, `BatchCsvInput`, `ViewPermissionsSelector`, `EntityDetailContext`, `ItemQuickModal`, `OrderQuickModal`, `TransactionQuickModal`, `AssetDetailModal`, `ItemDetailModal`, `OrderDetailView`, `AssetDetailView`, `ItemDetailView`, `TransactionDetailView`, `AssetFormView`).
4. **Shared Common UI Components** (14 components: `Button`, `Card`, `ComboBox`, `DetailFieldGrid`, `DialogFooter`, `DialogSectionHeader`, `EmptyState`, `MetricStatCard`, `Modal`, `Select`, `SkeletonLoader`, `StatusBadge`, `StatusPillSelector`, `TextInput`, `ViewHeaderBreadcrumbs`).
5. **i18n Infrastructure**: Type contracts (`types/core.ts`, `types/modules.ts`, `types.ts`), Context & Hooks (`I18nContext.tsx`, `useI18n.ts`, `formatters.ts`), and all 8 language locale dictionaries (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`).

---

## 2. LOC Count & Architecture Risk Audit

The repository has a strict **300 LOC hard cap** (target < 150 LOC per submodule). When adding translation hooks (`useI18n`), imports, and localized strings, files that are currently near 300 LOC risk breaching the limit unless managed carefully.

### LOC Audit of Surveyed Files

| Component / File Path | Current LOC | Risk Level | Notes / Action Required |
|---|---|---|---|
| `views/logistics/POStagingView.tsx` | **297** | 🔴 **CRITICAL** (99% of 300) | **Must decompose** or extract line item table / metadata header to submodules before migrating strings. |
| `components/RelocateAssetModal.tsx` | **293** | 🔴 **CRITICAL** (98% of 300) | **High risk**; adding imports/hooks will exceed 300 LOC. Extract asset selector list. |
| `views/InventoryView.tsx` | **290** | 🔴 **CRITICAL** (97% of 300) | **High risk**; decompose view handlers or extract modal hosts. |
| `views/AssetsView.tsx` | **286** | 🟠 **HIGH** (95% of 300) | Approaching limit. Modal targets already separated, but requires concise migration. |
| `components/common/ComboBox.tsx` | **262** | 🟡 **MEDIUM** (87% of 300) | Self-contained portal dropdown; ensure minimal string replacements. |
| `views/logistics/DispatchTransferView.tsx` | **254** | 🟡 **MEDIUM** (85% of 300) | Near ceiling; keep hooks concise. |
| `components/ProcurementModals.tsx` | **244** | 🟡 **MEDIUM** (81% of 300) | Contains 2 modals (`ReceiveItemModal` & `CreatePOModal`); consider splitting if expanded. |
| `components/Sidebar.tsx` | **243** | 🟡 **MEDIUM** (81% of 300) | Safe, but nav section titles and brand text need translation keys. |
| `components/asset/AssetSerializedTable.tsx` | **236** | 🟢 **LOW-MED** (79% of 300) | Safe; table headers already use `t()`, context menu and empty states need keys. |
| `views/ScannerView.tsx` | **228** | 🟢 **LOW** (76% of 300) | Stable. |
| `views/LocationsView.tsx` | **224** | 🟢 **LOW** (75% of 300) | Stable. |
| `views/details/AssetFormView.tsx` | **218** | 🟢 **LOW** (73% of 300) | Stable. |
| `components/RackElevation.tsx` | **211** | 🟢 **LOW** (70% of 300) | Stable. |
| `components/audit/AuditDetailView.tsx` | **209** | 🟢 **LOW** (70% of 300) | Stable. |
| `components/BatchDeviceModal.tsx` | **208** | 🟢 **LOW** (69% of 300) | Stable. |
| `components/inventory/InventoryTable.tsx` | **207** | 🟢 **LOW** (69% of 300) | Stable. |
| `components/LocationModal.tsx` | **207** | 🟢 **LOW** (69% of 300) | Stable. |
| `components/MountAssetModal.tsx` | **199** | 🟢 **LOW** (66% of 300) | Stable. |
| `views/LoginView.tsx` | **199** | 🟢 **LOW** (66% of 300) | Stable. |
| `components/LocationAssetsTable.tsx` | **196** | 🟢 **LOW** (65% of 300) | Stable. |
| `components/location/SpatialLocationVisualizer.tsx` | **193** | 🟢 **LOW** (64% of 300) | Stable. |
| `components/AssetDetailDrawer.tsx` | **191** | 🟢 **LOW** (64% of 300) | Stable. |
| `views/ProcurementView.tsx` | **189** | 🟢 **LOW** (63% of 300) | Stable. |
| `components/dashboard/DashboardMetricGrid.tsx` | **189** | 🟢 **LOW** (63% of 300) | Stable. |
| `components/LanguageSelector.tsx` | **186** | 🟢 **LOW** (62% of 300) | Stable. |
| `views/DashboardView.tsx` | **179** | 🟢 **LOW** (60% of 300) | Stable. |
| `components/logistics/DispatchItemInputBar.tsx` | **177** | 🟢 **LOW** (59% of 300) | Stable. |
| `components/details/AssetDetailModal.tsx` | **174** | 🟢 **LOW** (58% of 300) | Stable. |
| `components/transactions/TransactionTable.tsx` | **170** | 🟢 **LOW** (57% of 300) | Stable. |
| `components/details/EntityDetailContext.tsx` | **169** | 🟢 **LOW** (56% of 300) | Stable. |
| `views/details/AssetDetailView.tsx` | **168** | 🟢 **LOW** (56% of 300) | Stable. |
| `views/AuditView.tsx` | **165** | 🟢 **LOW** (55% of 300) | Stable. |
| `components/asset/AssetIdentityFields.tsx` | **163** | 🟢 **LOW** (54% of 300) | Stable. |
| `components/user/UserTable.tsx` | **162** | 🟢 **LOW** (54% of 300) | Stable. |
| `views/details/ItemDetailView.tsx` | **161** | 🟢 **LOW** (54% of 300) | Stable. |
| `components/procurement/ProcurementOrdersTable.tsx` | **159** | 🟢 **LOW** (53% of 300) | Stable. |
| `components/BatchDeviceTable.tsx` | **155** | 🟢 **LOW** (52% of 300) | Stable. |
| `components/location/FacilityTopologyNav.tsx` | **140** | 🟢 **LOW** (47% of 300) | Stable. |
| `views/TransactionsView.tsx` | **139** | 🟢 **LOW** (46% of 300) | Stable. |
| `components/asset/AssetRowActionMenu.tsx` | **136** | 🟢 **LOW** (45% of 300) | Stable. |
| `views/details/OrderDetailView.tsx` | **132** | 🟢 **LOW** (44% of 300) | Stable. |
| `views/UsersView.tsx` | **127** | 🟢 **LOW** (42% of 300) | Stable. |
| `views/details/ItemMovementHistory.tsx` | **125** | 🟢 **LOW** (42% of 300) | Stable. |
| `components/common/Pagination.tsx` | **121** | 🟢 **LOW** (40% of 300) | Stable. |
| `views/details/TransactionDetailView.tsx` | **108** | 🟢 **LOW** (36% of 300) | Stable. |
| `components/common/Modal.tsx` | **107** | 🟢 **LOW** (36% of 300) | Stable. |
| `components/details/ItemDetailModal.tsx` | **100** | 🟢 **LOW** (33% of 300) | Stable. |
| `components/asset/AssetsViewHeader.tsx` | **95** | 🟢 **LOW** (32% of 300) | Stable. |
| `components/audit/AuditSessionsGrid.tsx` | **95** | 🟢 **LOW** (32% of 300) | Stable. |
| `views/details/OrderItemsTable.tsx` | **91** | 🟢 **LOW** (30% of 300) | Stable. |
| `components/inventory/InventoryViewHeader.tsx` | **89** | 🟢 **LOW** (30% of 300) | Stable. |
| `components/asset/AssetNetworkSpecsFields.tsx` | **88** | 🟢 **LOW** (29% of 300) | Stable. |
| `components/details/ItemQuickModal.tsx` | **86** | 🟢 **LOW** (29% of 300) | Stable. |
| `components/details/TransactionQuickModal.tsx` | **85** | 🟢 **LOW** (28% of 300) | Stable. |
| `components/details/OrderQuickModal.tsx` | **79** | 🟢 **LOW** (26% of 300) | Stable. |
| `components/common/DetailFieldGrid.tsx` | **78** | 🟢 **LOW** (26% of 300) | Stable. |
| `components/common/FilterDialog.tsx` | **77** | 🟢 **LOW** (26% of 300) | Stable. |
| `components/procurement/ProcurementInvoicesTable.tsx` | **77** | 🟢 **LOW** (26% of 300) | Stable. |
| `components/Navbar.tsx` | **76** | 🟢 **LOW** (25% of 300) | Stable. |
| `components/user/ViewPermissionsSelector.tsx` | **69** | 🟢 **LOW** (23% of 300) | Stable. |
| `components/common/ViewHeaderBreadcrumbs.tsx` | **69** | 🟢 **LOW** (23% of 300) | Stable. |
| `components/dashboard/SpatialCapacitySection.tsx` | **68** | 🟢 **LOW** (23% of 300) | Stable. |
| `components/common/StatusPillSelector.tsx` | **66** | 🟢 **LOW** (22% of 300) | Stable. |
| `components/procurement/ProcurementMetricStrip.tsx` | **64** | 🟢 **LOW** (21% of 300) | Stable. |
| `components/common/DialogFooter.tsx` | **61** | 🟢 **LOW** (20% of 300) | Stable. |
| `components/common/StatusBadge.tsx` | **61** | 🟢 **LOW** (20% of 300) | Stable. |
| `components/common/Select.tsx` | **59** | 🟢 **LOW** (20% of 300) | Stable. |
| `views/details/TransactionPathVisualizer.tsx` | **55** | 🟢 **LOW** (18% of 300) | Stable. |
| `components/transactions/TransactionBadge.tsx` | **53** | 🟢 **LOW** (18% of 300) | Stable. |
| `components/inventory/InventoryKpiGrid.tsx` | **50** | 🟢 **LOW** (17% of 300) | Stable. |
| `components/batch/BatchCsvInput.tsx` | **43** | 🟢 **LOW** (14% of 300) | Stable. |
| `components/common/Card.tsx` | **41** | 🟢 **LOW** (14% of 300) | Stable. |
| `components/common/TextInput.tsx` | **40** | 🟢 **LOW** (13% of 300) | Stable. |
| `components/common/MetricStatCard.tsx` | **40** | 🟢 **LOW** (13% of 300) | Stable. |
| `components/details/TransactionChip.tsx` | **39** | 🟢 **LOW** (13% of 300) | Stable. |
| `components/details/OrderChip.tsx` | **38** | 🟢 **LOW** (13% of 300) | Stable. |
| `components/AssetModal.tsx` | **34** | 🟢 **LOW** (11% of 300) | Deprecated wrapper, safe. |
| `components/details/AssetChip.tsx` | **32** | 🟢 **LOW** (11% of 300) | Stable. |
| `components/details/SKUChip.tsx` | **32** | 🟢 **LOW** (11% of 300) | Stable. |
| `components/common/Button.tsx` | **32** | 🟢 **LOW** (11% of 300) | Stable. |
| `components/common/DialogSectionHeader.tsx` | **31** | 🟢 **LOW** (10% of 300) | Stable. |
| `components/ThemeToggle.tsx` | **31** | 🟢 **LOW** (10% of 300) | Stable. |
| `components/common/EmptyState.tsx` | **28** | 🟢 **LOW** (9% of 300) | Stable. |

---

## 3. Current i18n Infrastructure Assessment

### 3.1 Type Contracts
- `frontend/src/i18n/types/core.ts`: Contains `CoreTranslations` interface with namespaces: `common`, `auth`, `nav`, `dashboard`, `locations`.
- `frontend/src/i18n/types/modules.ts`: Contains `ModuleTranslations` interface with namespaces: `assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`.
- `frontend/src/i18n/types.ts`: Combines core and modules into `TranslationSchema` providing top-level namespace access (e.g. `t('common.save')`, `t('assets.title')`) as well as backward-compatible nested access (`t('core.common.save')`, `t('modules.assets.title')`).

### 3.2 Key Resolution Architecture
`I18nContext.tsx` implements a 5-strategy recursive resolver:
1. Direct top-level lookup (`dict[path]`)
2. Stripped lookup (stripping `core.` or `modules.` prefix)
3. Explicit namespace lookup (`dict.core[path]` or `dict.modules[path]`)
4. English dictionary fallback if translation in current language is missing
5. Raw key string return if completely unresolvable

Parameter substitution is fully supported: `{paramKey}` replacements via `t(key, { count: 5 })`.

### 3.3 Status of Supported Locales (8 Languages)
All 8 locale directories exist:
- `en` (English - US)
- `vi` (Vietnamese)
- `ja` (Japanese)
- `zh-CN` (Chinese Simplified)
- `zh-TW` (Chinese Traditional)
- `fr` (French)
- `de` (German)
- `es` (Spanish)

Each locale directory contains:
- `core.ts` exporting `<lang>Core: CoreTranslations`
- `modules.ts` exporting `<lang>Modules: ModuleTranslations`
- `index.ts` merging both into `export const <lang>: TranslationSchema`

**Current State**: TypeScript build verifies that all 8 dictionaries implement `CoreTranslations` and `ModuleTranslations` with 100% type parity. Any missing key added to `types/core.ts` or `types/modules.ts` will trigger a compile-time type error unless provided across all 8 languages.

---

## 4. Hardcoded Strings Survey by Component Category

### 4.1 Tables and Grids

| Component | File Path | Line(s) | Hardcoded String / Snippet | Proposed Translation Key |
|---|---|---|---|---|
| `UserTable` | `components/user/UserTable.tsx` | 52 | `"User & Identity"` | `users.userIdentity` |
| `UserTable` | `components/user/UserTable.tsx` | 53 | `"Email"` | `users.email` |
| `UserTable` | `components/user/UserTable.tsx` | 54 | `"Role"` | `users.role` |
| `UserTable` | `components/user/UserTable.tsx` | 55 | `"Status"` | `common.status` |
| `UserTable` | `components/user/UserTable.tsx` | 56 | `"Allowed Views / Scopes"` | `users.allowedViews` |
| `UserTable` | `components/user/UserTable.tsx` | 57 | `"Actions"` | `common.actions` |
| `UserTable` | `components/user/UserTable.tsx` | 65 | `"Loading accounts..."` | `users.loadingAccounts` |
| `UserTable` | `components/user/UserTable.tsx` | 72 | `"No users found."` | `users.noUsers` |
| `UserTable` | `components/user/UserTable.tsx` | 104 | `"Active"` | `users.active` |
| `UserTable` | `components/user/UserTable.tsx` | 109 | `"Disabled"` | `users.inactive` |
| `UserTable` | `components/user/UserTable.tsx` | 129 | `"Edit user"` | `users.editUser` |
| `UserTable` | `components/user/UserTable.tsx` | 136 | `"Delete user"` | `users.deleteUser` |
| `TransactionTable` | `components/transactions/TransactionTable.tsx` | 49 | `'Copy Transaction ID'` | `transactions.copyTxId` |
| `TransactionTable` | `components/transactions/TransactionTable.tsx` | 58 | `'Copy Asset Tag ({tag})'` | `transactions.copyAssetTag` |
| `TransactionTable` | `components/transactions/TransactionTable.tsx` | 144 | `'System'` | `common.system` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 83 | `"SKU & Item Name"` | `inventory.skuAndName` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 84 | `"Category"` | `inventory.category` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 85 | `"Stock Gauge"` | `inventory.stockGauge` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 86 | `"On Hand"` | `inventory.onHand` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 87 | `"Thresholds"` | `inventory.thresholds` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 88 | `"Actions"` | `common.actions` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 96 | `"Loading inventory catalog..."` | `inventory.loadingCatalog` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 103 | `"No consumable items found..."` | `inventory.noItemsFound` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 127 | `'General'` | `inventory.generalCategory` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 159, 160 | `"Min:"`, `"Max:"` | `inventory.minLabel`, `inventory.maxLabel` |
| `InventoryTable` | `components/inventory/InventoryTable.tsx` | 70 | `'Copy SKU ({sku})'` | `inventory.copySku` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 81 | `"Order #"` | `procurement.orderNumber` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 82 | `"Type"` | `transactions.type` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 83 | `"Status"` | `common.status` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 84 | `"Line Items"` | `procurement.itemsCount` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 85 | `"Created Date"` | `procurement.createdDate` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 86 | `"Actions"` | `common.actions` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 93 | `"No purchase or dispatch orders found."` | `procurement.noOrdersFound` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 114 | `"{count} line item(s)"` | `procurement.lineItemsCount` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 126 | `"Approve"` | `procurement.approveOrder` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 135 | `"Receive"` | `procurement.receiveItem` |
| `ProcurementOrdersTable` | `components/procurement/ProcurementOrdersTable.tsx` | 39, 49, 58, 66 | `'View Order Details'`, `'Approve Order'`, `'Receive Line Items'`, `'Copy PO Number'` | `procurement.viewOrderDetails`, `procurement.approveOrder`, `procurement.receiveLineItems`, `procurement.copyPoNumber` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 29 | `"Invoice #"` | `procurement.invoiceNumber` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 30 | `"Entity"` | `transactions.entity` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 31 | `"Amount"` | `procurement.amount` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 32 | `"Payment"` | `procurement.paymentStatus` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 33 | `"Issue Date"` | `procurement.issueDate` |
| `ProcurementInvoicesTable` | `components/procurement/ProcurementInvoicesTable.tsx` | 40 | `"No invoices recorded"` | `procurement.noInvoices` |
| `ProcurementMetricStrip` | `components/procurement/ProcurementMetricStrip.tsx` | 26, 30 | `"Active Orders"`, `"Pending fulfillment"` | `procurement.activeOrders`, `procurement.pendingFulfillment` |
| `ProcurementMetricStrip` | `components/procurement/ProcurementMetricStrip.tsx` | 35, 39 | `"In Progress"`, `"On delivery route"` | `procurement.inProgressShipments`, `procurement.onDeliveryRoute` |
| `ProcurementMetricStrip` | `components/procurement/ProcurementMetricStrip.tsx` | 44, 48 | `"Completed POs"`, `"Fully stocked"` | `procurement.completedPOs`, `procurement.fullyStocked` |
| `ProcurementMetricStrip` | `components/procurement/ProcurementMetricStrip.tsx` | 53, 59 | `"Total Value"`, `"Committed inventory cost"` | `procurement.totalSpendValue`, `procurement.committedCost` |
| `AuditSessionsGrid` | `components/audit/AuditSessionsGrid.tsx` | 36, 41 | `"Loading audit sessions..."`, `"No audit sessions found."` | `audits.loadingSessions`, `audits.noSessionsFound` |
| `AuditSessionsGrid` | `components/audit/AuditSessionsGrid.tsx` | 64, 72 | `'Datacenter Floor'`, `"View Session Details"` | `audits.datacenterFloor`, `audits.viewSessionDetails` |
| `AuditDetailView` | `components/audit/AuditDetailView.tsx` | 76, 86 | `"Back to All Sessions"`, `"Reconcile & Close Audit"` | `audits.backToSessions`, `audits.reconcileAndClose` |
| `AuditDetailView` | `components/audit/AuditDetailView.tsx` | 107, 115, 119 | `"Target Location:"`, `"{count} Matched"`, `"{count} Discrepancies"` | `audits.targetLocation`, `audits.matchedCount`, `audits.discrepancyCount` |
| `AuditDetailView` | `components/audit/AuditDetailView.tsx` | 133, 145 | `"Scan or type barcode..."`, `"Record Scan"` | `audits.scanPlaceholder`, `audits.recordScan` |
| `AuditDetailView` | `components/audit/AuditDetailView.tsx` | 157-162 | `"Tag / SKU"`, `"Name / Model"`, `"Expected"`, `"Counted"`, `"Discrepancy"`, `"Resolution"` | `audits.tagSku`, `audits.nameModel`, `audits.expected`, `audits.counted`, `audits.discrepancy`, `audits.resolution` |
| `AuditDetailView` | `components/audit/AuditDetailView.tsx` | 170 | `"No items in this audit session."` | `audits.noItems` |
| `AssetSerializedTable` | `components/asset/AssetSerializedTable.tsx` | 129 | `'Deselect All'` / `'Select All'` | `assets.deselectAll` / `assets.selectAll` |
| `AssetSerializedTable` | `components/asset/AssetSerializedTable.tsx` | 200 | `'Unmounted'` | `assets.unmounted` |
| `BatchDeviceTable` | `components/BatchDeviceTable.tsx` | 26-31 | `'Server'`, `'Switch'`, `'Router'`, `'Storage'`, `'Firewall'`, `'PDU'` | `assets.deviceTypes.*` |
| `BatchDeviceTable` | `components/BatchDeviceTable.tsx` | 41, 135 | `'(Unassigned)'` | `locations.unassigned` |
| `BatchDeviceTable` | `components/BatchDeviceTable.tsx` | 54-61 | `"Asset Tag *"`, `"Serial Number *"`, `"Make"`, `"Model"`, `"Type"`, `"U"`, `"Primary IP"`, `"Location"` | `assets.assetTagRequired`, `assets.serialNumberRequired`, `assets.manufacturer`, `assets.model`, `assets.deviceType`, `assets.formFactor`, `assets.ipAddress`, `assets.placement` |
| `BatchDeviceTable` | `components/BatchDeviceTable.tsx` | 143 | `"Delete Row"` | `common.delete` |
| `LocationAssetsTable` | `components/LocationAssetsTable.tsx` | 71, 78, 85 | `"Place multiple or single hardware assets here"`, `"Edit Location Profile"`, `"Delete Location"` | `locations.placeAssetsDesc`, `locations.editProfile`, `locations.deleteLocation` |
| `LocationAssetsTable` | `components/LocationAssetsTable.tsx` | 110, 128, 134 | `"Directly Placed Equipment ({count})"`, `"Loading location assets..."`, `"No direct equipment assigned to {name}."` | `locations.directEquipment`, `locations.loadingAssets`, `locations.noDirectEquipment` |
| `LocationAssetsTable` | `components/LocationAssetsTable.tsx` | 118-122 | `"Asset Tag"`, `"Make & Model"`, `"Category"`, `"Status"`, `"Actions"` | `assets.assetTag`, `assets.modelMake`, `inventory.category`, `common.status`, `common.actions` |
| `LocationAssetsTable` | `components/LocationAssetsTable.tsx` | 139, 149, 169, 180 | `"+ Place Asset on {name}"`, `"Click to view detailed asset profile"`, `"Mount to Rack"`, `"Relocate"` | `locations.placeAssetButton`, `assets.inspectProfileTooltip`, `locations.mountDevice`, `locations.relocate` |
| `RackElevation` | `components/RackElevation.tsx` | 78, 124 | `"{count}U Capacity"`, `'Mount Mode: ON'` / `'Lock Rack'` | `locations.capacityUnits`, `locations.mountModeOn` / `locations.lockRack` |
| `RackElevation` | `components/RackElevation.tsx` | 188, 199 | `'Available'`, `'Mount Here'` | `assets.available`, `locations.mountHere` |
| `OrderItemsTable` | `views/details/OrderItemsTable.tsx` | 17, 21 | `"Order Line Items & Fulfillment Progress"`, `"{count} line item(s)"` | `procurement.orderLineItems`, `procurement.lineItemsCount` |
| `OrderItemsTable` | `views/details/OrderItemsTable.tsx` | 29-33 | `"Item / SKU"`, `"Item Description"`, `"Fulfillment Progress"`, `"Unit Price"`, `"Subtotal"` | `procurement.itemSku`, `procurement.itemDesc`, `procurement.fulfillment`, `procurement.unitPrice`, `procurement.subtotal` |
| `OrderItemsTable` | `views/details/OrderItemsTable.tsx` | 40, 55, 60 | `"No line items attached to this order."`, `'Consumable SKU Item'`, `"{ful} / {req} pcs"` | `procurement.noLineItems`, `inventory.consumableItemFallback`, `procurement.pcsProgress` |
| `ItemMovementHistory` | `views/details/ItemMovementHistory.tsx` | 47, 51 | `"Recent Movement Ledger & Audit Logs"`, `"{count} events recorded"` | `transactions.recentLedger`, `transactions.eventsRecorded` |
| `ItemMovementHistory` | `views/details/ItemMovementHistory.tsx` | 59-64 | `"Timestamp"`, `"Type"`, `"Qty Delta"`, `"Movement Path"`, `"Operator"`, `"Notes & Ticket"` | `transactions.timestamp`, `transactions.type`, `transactions.qtyDelta`, `transactions.path`, `transactions.operator`, `transactions.notesAndTicket` |
| `ItemMovementHistory` | `views/details/ItemMovementHistory.tsx` | 72, 78 | `"Loading item movement history..."`, `"No movement logs recorded for this SKU yet."` | `transactions.loadingHistory`, `transactions.noHistory` |
| `ItemMovementHistory` | `views/details/ItemMovementHistory.tsx` | 98, 100, 109 | `'Origin'`, `'Destination'`, `'System'` | `transactions.origin`, `transactions.destination`, `common.system` |
| `DispatchTransferTable` | `components/logistics/DispatchTransferTable.tsx` | 103, 124 | `'1 unit'`, `'Facility'` | `common.oneUnit`, `locations.facility` |
| `InventoryKpiGrid` | `components/inventory/InventoryKpiGrid.tsx` | 20, 22 | `"Total SKUs"`, `"Active consumable catalog"` | `inventory.totalSkus`, `inventory.activeCatalogDesc` |
| `InventoryKpiGrid` | `components/inventory/InventoryKpiGrid.tsx` | 26, 28 | `"Total Units On Hand"`, `"Across all depots & rooms"` | `inventory.totalUnitsOnHand`, `inventory.allDepotsDesc` |
| `InventoryKpiGrid` | `components/inventory/InventoryKpiGrid.tsx` | 34, 37 | `"Low Stock Alerts"`, `"At or below reorder threshold"` | `inventory.lowStockAlerts`, `inventory.reorderThresholdDesc` |
| `InventoryKpiGrid` | `components/inventory/InventoryKpiGrid.tsx` | 43, 45 | `"Out of Stock"`, `"Immediate restock required"` | `inventory.outOfStock`, `inventory.immediateRestockDesc` |
| `DashboardMetricGrid` | `components/dashboard/DashboardMetricGrid.tsx` | 56, 80, 83 | `"{count} Deployed ({pct}%)"`, `"{count} Active"`, `"{count} Spares"` | `dashboard.deployedPct`, `dashboard.activeCount`, `dashboard.sparesCount` |
| `DashboardMetricGrid` | `components/dashboard/DashboardMetricGrid.tsx` | 104, 127 | `"{used} / {total} U Allocated"`, `"{count} U Available capacity"` | `dashboard.allocatedUnitsU`, `dashboard.availableCapacityU` |
| `DashboardMetricGrid` | `components/dashboard/DashboardMetricGrid.tsx` | 155 | `'Optimal supply level'` / `'Reorder threshold reached'` | `dashboard.optimalSupply` / `dashboard.reorderThresholdReached` |
| `DashboardMetricGrid` | `components/dashboard/DashboardMetricGrid.tsx` | 177, 183 | `'Expiring within 90 days'`, `'All warranties valid'` / `'Review maintenance agreements'` | `dashboard.expiring90Days`, `dashboard.allWarrantiesValid` / `dashboard.reviewAgreements` |
| `SpatialCapacitySection` | `components/dashboard/SpatialCapacitySection.tsx` | 37, 51 | `"No spatial rooms configured yet."`, `"{count} assets"` | `dashboard.noRoomsConfigured`, `dashboard.assetsCount` |
| `SpatialLocationVisualizer` | `components/location/SpatialLocationVisualizer.tsx` | 62, 72 | `"Place Asset(s) Here"`, `"Containment Racks ({count})"` | `locations.placeAssetsHere`, `locations.containmentRacks` |
| `SpatialLocationVisualizer` | `components/location/SpatialLocationVisualizer.tsx` | 93, 107, 108 | `"{count}U Standard Rack"`, `"{used}U Used"`, `"{free}U Free"` | `locations.standardRackU`, `locations.usedU`, `locations.freeU` |
| `SpatialLocationVisualizer` | `components/location/SpatialLocationVisualizer.tsx` | 114, 124 | `"Open Rack Elevation"`, `"+ Mount"` | `locations.openRackElevation`, `locations.mountDevice` |
| `SpatialLocationVisualizer` | `components/location/SpatialLocationVisualizer.tsx` | 138, 156, 169 | `"Storage Shelves & Bins ({count})"`, `"{count} Assets"`, `"Sub-Facilities & Cages ({count})"` | `locations.shelvesAndBins`, `locations.assetsCount`, `locations.subFacilitiesAndCages` |
| `FacilityTopologyNav` | `components/location/FacilityTopologyNav.tsx` | 69 | `'No matching locations found.'` / `'No locations configured yet.'` | `locations.noMatchingLocations` / `locations.noLocationsConfigured` |
| `TransactionPathVisualizer` | `views/details/TransactionPathVisualizer.tsx` | 18, 26, 29 | `"Physical Topology Movement Path"`, `"Origin Location"`, `"External Origin / Unassigned"` | `transactions.topologyPath`, `transactions.originLocation`, `transactions.externalOrigin` |
| `TransactionPathVisualizer` | `views/details/TransactionPathVisualizer.tsx` | 45, 48 | `"Destination Location"`, `"Consumed / Decommissioned"` | `transactions.destinationLocation`, `transactions.consumedOrDecommissioned` |

---

### 4.2 Navigation and Layout

| Component | File Path | Line(s) | Hardcoded String / Snippet | Proposed Translation Key |
|---|---|---|---|---|
| `Sidebar` | `components/Sidebar.tsx` | 59, 65, 73, 81, 91 | `'Overview'`, `'Infrastructure'`, `'Logistics & Movements'`, `'Operations'`, `'Administration'` | `nav.sections.overview`, `nav.sections.infrastructure`, `nav.sections.logistics`, `nav.sections.operations`, `nav.sections.administration` |
| `Sidebar` | `components/Sidebar.tsx` | 75, 76 | `'Dispatch & Transfer'`, `'PO Staging & Inbound'` | `nav.dispatch`, `nav.poStaging` |
| `Sidebar` | `components/Sidebar.tsx` | 120, 123 | `'StorageOps'`, `'DCIM Platform'` | `nav.brand`, `nav.brandSub` |
| `Sidebar` | `components/Sidebar.tsx` | 129, 140 | `"Collapse sidebar"`, `"Expand sidebar"` | `nav.collapseSidebar`, `nav.expandSidebar` |
| `Navbar` | `components/Navbar.tsx` | 14-19 | `'Dashboard'`, `'Locations & Racks'`, `'Hardware Assets'`, `'Procurement'`, `'Cycle Count'`, `'Floor Scanner'` | `nav.dashboard`, `nav.locations`, `nav.assets`, `nav.procurement`, `nav.audits`, `nav.scanner` |
| `Navbar` | `components/Navbar.tsx` | 31, 32 | `'STORAGE MANAGER'`, `'IT Infrastructure Hub'` | `nav.brand`, `nav.brandSub` |
| `Navbar` | `components/Navbar.tsx` | 66 | `"Sign Out"` | `auth.signOut` |
| `ThemeToggle` | `components/ThemeToggle.tsx` | 20, 21 | `'Switch to Light theme'` / `'Switch to Dark theme'`, `"Toggle theme"` | `common.switchToLight`, `common.switchToDark`, `common.toggleTheme` |
| `LanguageSelector` | `components/LanguageSelector.tsx` | 139, 148 | `"Search language..."`, `"No language matched"` | `common.searchLanguage`, `common.noLanguageMatched` |
| `Pagination` | `components/common/Pagination.tsx` | 51-54 | `"Showing"`, `"of"`, `"records"` | `common.paginationShowing`, `common.paginationOf`, `common.paginationRecords` |
| `Pagination` | `components/common/Pagination.tsx` | 58, 80, 113 | `"Per page:"`, `"Previous Page"`, `"Next Page"` | `common.paginationPerPage`, `common.paginationPrev`, `common.paginationNext` |
| `FilterDialog` | `components/common/FilterDialog.tsx` | 16, 30, 47, 58 | `'Filter Records'`, `"Reset All"`, `"Apply Filters"`, `"{count} active"` | `common.filterRecords`, `common.resetAll`, `common.applyFilters`, `common.activeFiltersCount` |

---

### 4.3 Chips and Subcomponents

| Component | File Path | Line(s) | Hardcoded String / Snippet | Proposed Translation Key |
|---|---|---|---|---|
| `AssetChip` | `components/details/AssetChip.tsx` | 25 | `"Click to view full hardware asset details"` | `assets.viewAssetTooltip` |
| `SKUChip` | `components/details/SKUChip.tsx` | 25 | `"Click to view full SKU inventory & threshold details"` | `inventory.viewSkuTooltip` |
| `OrderChip` | `components/details/OrderChip.tsx` | 26, 32 | `{'View Order ' + orderNumber}`, `'PO' : 'Dispatch'` | `procurement.viewOrderTooltip`, `procurement.poShort` / `procurement.dispatchShort` |
| `TransactionChip` | `components/details/TransactionChip.tsx` | 27 | `{'View Transaction ' + txId}` | `transactions.viewTxTooltip` |
| `AssetIdentityFields` | `components/asset/AssetIdentityFields.tsx` | 26-33 | `'Server'`, `'Switch'`, `'Router'`, `'Firewall'`, `'Storage Array'`, `'PDU'`, `'Patch Panel'`, `'Other'` | `assets.deviceTypes.*` |
| `AssetIdentityFields` | `components/asset/AssetIdentityFields.tsx` | 56, 156 | `'(Unassigned Storage)'` | `locations.unassignedStorage` |
| `AssetIdentityFields` | `components/asset/AssetIdentityFields.tsx` | 68, 79, 93, 104, 118, 128, 139, 151 | `"Asset Tag *"`, `"Serial Number *"`, `"Manufacturer *"`, `"Model Name *"`, `"Device Type"`, `"Form Factor (U)"`, `"Power (Watts)"`, `"Location"` | `assets.assetTagRequired`, `assets.serialNumberRequired`, `assets.manufacturerRequired`, `assets.modelRequired`, `assets.deviceType`, `assets.formFactor`, `assets.powerWatts`, `assets.placement` |
| `AssetIdentityFields` | `components/asset/AssetIdentityFields.tsx` | 72, 83, 97, 108, 123, 124, 157 | `"e.g. SRV-001"`, `"Select type"`, `"Search type..."`, `"Search location or rack..."` | `assets.placeholders.*` |
| `AssetNetworkSpecsFields` | `components/asset/AssetNetworkSpecsFields.tsx` | 32, 42, 52, 65, 75 | `"Primary IP"`, `"Primary MAC"`, `"Management IP (iDRAC/iLO)"`, `"Hardware Specs (JSON/Text)"`, `"Notes"` | `assets.ipAddress`, `assets.macAddress`, `assets.mgmtIpLabel`, `assets.hardwareSpecs`, `common.notes` |
| `AssetNetworkSpecsFields` | `components/asset/AssetNetworkSpecsFields.tsx` | 78 | `"Optional hardware details or provisioning notes..."` | `assets.notesPlaceholder` |
| `DispatchItemInputBar` | `components/logistics/DispatchItemInputBar.tsx` | 66, 68 | `'Storage Depot'`, `'unit'` | `locations.storageDepot`, `common.unit` |
| `BatchCsvInput` | `components/batch/BatchCsvInput.tsx` | 20, 22, 38 | `"CSV Content (Comma-separated values)"`, `"Upload .csv file"`, `"Parse & Preview in Spreadsheet"` | `assets.csvContentLabel`, `assets.uploadCsv`, `assets.parseAndPreview` |
| `ViewPermissionsSelector` | `components/user/ViewPermissionsSelector.tsx` | 21, 25, 29, 34 | `"Allowed Screens & Features Visibility"`, `"Select All"`, `"Reset"`, `"Toggle show/hide..."` | `users.permissionsVisibility`, `common.selectAll`, `common.reset`, `users.permissionsHelpText` |
| `ItemQuickModal` | `components/details/ItemQuickModal.tsx` | 48, 70 | `'General'`, `t('details.close')` (bug) | `inventory.generalCategory`, `common.close` |
| `OrderQuickModal` | `components/details/OrderQuickModal.tsx` | 43, 63 | `"{count} SKU(s)"`, `t('details.close')` (bug) | `procurement.skusCount`, `common.close` |
| `TransactionQuickModal` | `components/details/TransactionQuickModal.tsx` | 59, 69 | `'System'`, `t('details.close')` (bug) | `common.system`, `common.close` |
| `AssetDetailModal` | `components/details/AssetDetailModal.tsx` | 77, 86, 105, 109, 116, 133, 148, 167 | `'Unmounted'`, `'Good'`, `"Primary Production IP"`, `"Primary MAC Address"`, `"Out-of-Band IPMI / iDRAC IP"`, `"Management MAC"`, `'Auto'`, `t('details.close')` | `assets.unmounted`, `assets.conditionGood`, `assets.primaryIpTitle`, `assets.primaryMacTitle`, `assets.mgmtIpTitle`, `assets.mgmtMacTitle`, `assets.powerAuto`, `common.close` |
| `ItemDetailModal` | `components/details/ItemDetailModal.tsx` | 49, 67, 82, 93 | `'pcs'`, `'General'`, `"Available on depot storage shelves..."`, `t('details.close')` | `inventory.pcsUnit`, `inventory.generalCategory`, `details.stockLocationNotice`, `common.close` |

---

### 4.4 Detail Views and Form Views

| Component | File Path | Line(s) | Hardcoded String / Snippet | Proposed Translation Key |
|---|---|---|---|---|
| `OrderDetailView` | `views/details/OrderDetailView.tsx` | 32, 75, 80, 82, 88, 94, 120 | `'Inbound Purchase Order'`, `'Outbound Dispatch'`, `"Current workflow lifecycle state"`, `"SKUs"`, `"{ful} of {req} pcs received"`, `"Cumulative line item valuation"`, `"Logistics routing direction"`, `"Order Instructions & Notes"` | `procurement.inboundPo`, `procurement.outboundRma`, `procurement.workflowStateDesc`, `procurement.skusUnit`, `procurement.receivedPcsDesc`, `procurement.valuationDesc`, `procurement.routingDesc`, `procurement.orderInstructions` |
| `AssetDetailView` | `views/details/AssetDetailView.tsx` | 108, 110, 116, 121, 123, 129, 146, 147, 149, 150, 151, 154 | `'SERVER'`, `'Standard Unit'`, `'Unmounted'`, `'Watts'`, `"Nominal power profile"`, `"OEM hardware coverage"`, `'Generic'`, `'Standard Model'`, `"{u} Rack Units (U)"`, `'Unassigned Depot / Warehouse'`, `'Not Rack Mounted'`, `"Out-of-Band (BMC/IPMI)"` | `assets.deviceTypeServer`, `assets.standardUnit`, `assets.unmounted`, `assets.wattsUnit`, `assets.nominalPowerDesc`, `assets.oemCoverageDesc`, `assets.genericManufacturer`, `assets.standardModel`, `assets.rackUnitsU`, `assets.unassignedDepot`, `assets.notRackMounted`, `assets.outOfBand` |
| `ItemDetailView` | `views/details/ItemDetailView.tsx` | 109, 115, 122, 129, 138, 149, 150, 152 | `'Available for consumption'`, `"Cap capacity: {max} {unit}"`, `"Trigger replenishment threshold"`, `"Maximum shelf capacity limit"`, `"Item Specifications & Profile"`, `"Spool / Packaging"`, `'Standard Unit Tracking'`, `"Registered At"` | `inventory.availableConsumptionDesc`, `inventory.capCapacityDesc`, `inventory.replenishmentThresholdDesc`, `inventory.maxCapacityDesc`, `inventory.specsProfileTitle`, `inventory.spoolPackaging`, `inventory.standardUnitTracking`, `inventory.registeredAt` |
| `TransactionDetailView` | `views/details/TransactionDetailView.tsx` | 25, 27, 36, 39, 42, 44, 46, 49, 52, 55, 66, 70-78, 84, 85, 91, 92, 99 | Entire view contains ~25 hardcoded labels (`"Back to Ledger"`, `"Movement Ledger"`, `"Movement Type"`, `"Quantity"`, `"Units"`, `"Logged User"`, `"Transaction Audit Record"`, `"Asset Target"`, `"Item SKU"`, `"Quantity Changed"`, `"Source Node"`, `"Target Node"`, etc.) | `transactions.detail.*` |
| `AssetFormView` | `views/details/AssetFormView.tsx` | 91, 100, 108, 110, 111, 121, 130, 148, 177, 211 | `'Failed to save asset device'`, `'Editing: {tag}'` / `'New Hardware Registration'`, `"Back to Assets"`, `"Hardware Assets"`, `'Edit Asset'` / `'Register New Device'`, `"Cancel"`, `'Saving...'`, `"Device Identity & Physical Form Factor"`, `"Network Specifications & Configuration Notes"`, `'Update Hardware Device'` / `'Register Hardware Device'` | `assets.form.*` |

---

### 4.5 Modals and Hosts

| Component | File Path | Line(s) | Hardcoded String / Snippet | Proposed Translation Key |
|---|---|---|---|---|
| `RelocateAssetModal` | `components/RelocateAssetModal.tsx` | 102, 106, 128, 139, 156, 172, 174, 191, 198, 206, 214, 222, 233, 241, 279, 286 | `"Please select at least one hardware asset."`, `"Please select a destination..."`, `"Selected {count} asset(s)"`, `"Place Assets on Location"`, `"Destination Location (Facility, Room, Shelf, Bin)"`, `"Select Assets to Place"`, `"Select Filtered"`, `"Clear"`, `"Search by tag, model, serial..."`, `"No assets match your search."`, `"Placement Reason / Audit Ledger Note"`, etc. | `locations.relocateModal.*` |
| `MountAssetModal` | `components/MountAssetModal.tsx` | 19-21, 76, 80, 121, 130, 131, 153, 158, 167, 185, 190 | `'Front Face'`, `'Rear Face'`, `'Full Depth / Both Faces'`, `"Mount Asset into Rack"`, `"Allocate U-slots in datacenter equipment rack"`, `"Target Equipment Rack"`, `"Select a Rack..."`, `"Starting Unit Slot (1 - {max})"`, `"Mounting Face"`, `"Mount into Rack"`, etc. | `locations.mountModal.*` |
| `LocationModal` | `components/LocationModal.tsx` | 17-22, 52, 65, 90, 112, 121, 135, 150, 162, 176, 189, 200 | `'Site / Datacenter'`, `'Building / Facility'`, `'Room / Floor Zone'`, `'Equipment Rack'`, `'Shelf / Storage Unit'`, `'Bin / Drawer'`, `'(None - Top Level Root Site)'`, `"Location / Rack Name *"`, `"Type *"`, `"Code / Identifier"`, `"Parent Location"`, `"Rack Total U-Height (Capacity)"`, etc. | `locations.locationModal.*` |
| `ProcurementModals` | `components/ProcurementModals.tsx` | 48, 57, 58, 66, 75, 87, 91, 122, 123, 161, 170, 171, 180, 192, 204, 217, 229 | `"Confirm Receipt"`, `"Receive Inventory: Order #{num}"`, `"Item SKU & Name"`, `"Qty Received"`, `"Target Loc ID"`, `'Inbound PO (Procurement)'`, `'Outbound Dispatch'`, `"Create PO"`, `"Create Purchase Order"`, `"Order #"`, `"Order Type"`, `"Select Item"`, `"Quantity"`, `"Unit Price ($)"`, etc. | `procurement.modals.*` |
| `BatchDeviceModal` | `components/BatchDeviceModal.tsx` | 72, 88, 93, 104, 113, 128, 138, 139, 153, 161, 171, 177 | `"Batch Device Information Importer"`, `"Input multiple devices via interactive spreadsheet..."`, `"Interactive Spreadsheet ({count})"`, `"Paste / Upload CSV"`, `"Fill Samples"`, `"Add Row"`, `"Import {count} Device(s)"`, etc. | `assets.batchModal.*` |
| `POStagingView` | `views/logistics/POStagingView.tsx` | 130, 131, 137, 146, 154, 163, 172, 233, 235, 241, 259 | `"PO Staging & Inbound Center"`, `"Generated Inbound Code"`, `"Submit PO & Intake ({count})"`, `"PO Number"`, `"Vendor / Supplier"`, `"Receiving Depot"`, `"Staged Line Items"`, `"Total Staged Value: ${val}"`, `"Edit S/N ({count} units)"`, etc. | `procurement.poStaging.*` |

---

### 4.6 Theme & Status Constants

In `frontend/src/theme/variants.ts`:
- Function `resolveStatusVariant(status: string)` defines raw English fallback strings:
  `'In Stock'`, `'Available'`, `'Deployed'`, `'Low Stock'`, `'On Maintenance'`, `'Inbound PO'`, `'Outbound Dispatch'`, `'Relocation'`, `'Out of Stock'`, `'Broken'`, `'Disposed'`, `'Unknown'`.
- In `components/common/StatusBadge.tsx`:
  Uses `resolved.label` from `resolveStatusVariant`. To make status badges truly localized, `StatusBadge` should pass the status code into `t('assets.<status>')` or `t('common.<status>')` with fallback to `resolved.label`.

---

## 5. Comprehensive Translation Schema Additions

To fulfill Dual-Language Parity for all 8 languages, the following key structures are recommended for addition into `types/core.ts` and `types/modules.ts`:

### 5.1 Additions to `types/core.ts`

```typescript
export interface CoreTranslations {
  common: {
    // Existing keys...
    // New additions:
    switchToLight: string;
    switchToDark: string;
    toggleTheme: string;
    searchLanguage: string;
    noLanguageMatched: string;
    paginationShowing: string;
    paginationOf: string;
    paginationRecords: string;
    paginationPerPage: string;
    paginationPrev: string;
    paginationNext: string;
    filterRecords: string;
    resetAll: string;
    applyFilters: string;
    activeFiltersCount: string;
    system: string;
    unit: string;
    oneUnit: string;
    copyToClipboard: string;
    notSpecified: string;
    selectAll: string;
  };
  nav: {
    // Existing keys...
    // New additions:
    dispatch: string;
    poStaging: string;
    sections: {
      overview: string;
      infrastructure: string;
      logistics: string;
      operations: string;
      administration: string;
    };
  };
  // ...
}
```

### 5.2 Additions to `types/modules.ts`

```typescript
export interface ModuleTranslations {
  assets: {
    // Existing keys...
    // New additions:
    selectAll: string;
    deselectAll: string;
    unmounted: string;
    conditionGood: string;
    viewAssetTooltip: string;
    primaryIpTitle: string;
    primaryMacTitle: string;
    mgmtIpTitle: string;
    mgmtMacTitle: string;
    powerAuto: string;
    deviceTypes: {
      server: string;
      switch: string;
      router: string;
      firewall: string;
      storage: string;
      pdu: string;
      patchPanel: string;
      other: string;
    };
    form: {
      backToAssets: string;
      editAsset: string;
      registerNew: string;
      editingTitle: string;
      newRegistrationTitle: string;
      deviceIdentitySection: string;
      networkSpecsSection: string;
      updateHardware: string;
      registerHardware: string;
      failedSave: string;
    };
  };
  inventory: {
    // Existing keys...
    // New additions:
    skuAndName: string;
    stockGauge: string;
    thresholds: string;
    loadingCatalog: string;
    noItemsFound: string;
    generalCategory: string;
    minLabel: string;
    maxLabel: string;
    copySku: string;
    viewSkuTooltip: string;
    totalSkus: string;
    activeCatalogDesc: string;
    totalUnitsOnHand: string;
    allDepotsDesc: string;
    lowStockAlerts: string;
    reorderThresholdDesc: string;
    immediateRestockDesc: string;
    registeredAt: string;
    spoolPackaging: string;
    standardUnitTracking: string;
  };
  procurement: {
    // Existing keys...
    // New additions:
    createdDate: string;
    noOrdersFound: string;
    lineItemsCount: string;
    invoiceNumber: string;
    amount: string;
    paymentStatus: string;
    issueDate: string;
    noInvoices: string;
    activeOrders: string;
    pendingFulfillment: string;
    inProgressShipments: string;
    onDeliveryRoute: string;
    completedPOs: string;
    fullyStocked: string;
    totalSpendValue: string;
    committedCost: string;
    viewOrderDetails: string;
    receiveLineItems: string;
    copyPoNumber: string;
    viewOrderTooltip: string;
    poShort: string;
    dispatchShort: string;
    unitPrice: string;
    subtotal: string;
    orderLineItems: string;
    itemSku: string;
    itemDesc: string;
    noLineItems: string;
    pcsProgress: string;
  };
  audits: {
    // Existing keys...
    // New additions:
    loadingSessions: string;
    noSessionsFound: string;
    datacenterFloor: string;
    viewSessionDetails: string;
    backToSessions: string;
    reconcileAndClose: string;
    matchedCount: string;
    discrepancyCount: string;
    scanPlaceholder: string;
    tagSku: string;
    nameModel: string;
    resolution: string;
    noItems: string;
  };
  users: {
    // Existing keys...
    // New additions:
    userIdentity: string;
    allowedViews: string;
    loadingAccounts: string;
    noUsers: string;
    editUser: string;
    deleteUser: string;
    permissionsVisibility: string;
    permissionsHelpText: string;
  };
  transactions: {
    // Existing keys...
    // New additions:
    copyTxId: string;
    copyAssetTag: string;
    viewTxTooltip: string;
    recentLedger: string;
    eventsRecorded: string;
    qtyDelta: string;
    notesAndTicket: string;
    loadingHistory: string;
    noHistory: string;
    topologyPath: string;
    originLocation: string;
    destinationLocation: string;
    externalOrigin: string;
    consumedOrDecommissioned: string;
  };
}
```

---

## 6. 8-Language Human-Quality Translation Matrix

Below is a curated sample matrix representing translation quality across all 8 languages for essential keys:

| Key Path | English (en) | Vietnamese (vi) | Japanese (ja) | Chinese Simp (zh-CN) | Chinese Trad (zh-TW) | French (fr) | German (de) | Spanish (es) |
|---|---|---|---|---|---|---|---|---|
| `nav.sections.overview` | Overview | Tổng Quan | 概要 | 概览 | 概覽 | Vue d'ensemble | Übersicht | Resumen |
| `nav.sections.infrastructure` | Infrastructure | Hạ Tầng | インフラ | 基础设施 | 基礎設施 | Infrastructure | Infrastruktur | Infraestructura |
| `nav.sections.logistics` | Logistics & Movements | Vận Chuyển & Luân Chuyển | 物流・移動 | 物流与流转 | 物流與流轉 | Logistique & Flux | Logistik & Bewegungen | Logística y Movimientos |
| `nav.sections.operations` | Operations | Vận Hành | 運用・オペレーション | 运营与作业 | 營運與作業 | Opérations | Betrieb | Operaciones |
| `nav.sections.administration` | Administration | Quản Trị Hệ Thống | 管理・ガバナンス | 系统管理 | 系統管理 | Administration | Verwaltung | Administración |
| `nav.dispatch` | Dispatch & Transfer | Điều Chuyển & Phân Phối | 出庫・移管 | 调拨与分发 | 調撥與分發 | Expédition & Transfert | Versand & Transfer | Despacho y Transferencia |
| `nav.poStaging` | PO Staging & Inbound | Tập Kết Đơn PO & Nhập Hàng | PO受入・ステージング | PO 暂存与入库 | PO 暫存與入庫 | Réception & Mise en baie PO | PO-Bereitstellung & Eingang | Preparación de PO y Entrada |
| `common.paginationShowing` | Showing | Hiển thị | 表示中 | 显示 | 顯示 | Affichage | Angezeigt | Mostrando |
| `common.paginationOf` | of | trong tổng số | / | 共 | 共 | sur | von | de |
| `common.paginationRecords` | records | bản ghi | 件のレコード | 条记录 | 條記錄 | enregistrements | Einträge | registros |
| `common.paginationPerPage` | Per page: | Mỗi trang: | 表示件数: | 每页显示: | 每頁顯示: | Par page : | Pro Seite: | Por página: |
| `common.paginationPrev` | Previous Page | Trang trước | 前のページ | 上一页 | 上一頁 | Page précédente | Vorherige Seite | Página anterior |
| `common.paginationNext` | Next Page | Trang sau | 次のページ | 下一页 | 下一頁 | Page suivante | Nächste Seite | Página siguiente |
| `common.resetAll` | Reset All | Đặt Lại Tất Cả | すべてリセット | 重置全部 | 重設全部 | Tout réinitialiser | Alles zurücksetzen | Restablecer todo |
| `common.applyFilters` | Apply Filters | Áp Dụng Bộ Lọc | フィルターを適用 | 应用筛选 | 套用篩選 | Appliquer les filtres | Filter anwenden | Aplicar filtros |
| `users.userIdentity` | User & Identity | Người Dùng & Danh Tính | ユーザー・ID情報 | 用户与身份 | 使用者與身分 | Utilisateur & Identité | Benutzer & Identität | Usuario e Identidad |
| `users.allowedViews` | Allowed Views / Scopes | Màn Hình Được Phép Truy Cập | 許可された画面・スコープ | 允许访问的界面/权限范围 | 允許存取的畫面/權限範圍 | Écrans & Portées autorisés | Erlaubte Ansichten / Bereiche | Pantallas y Permisos permitidos |
| `inventory.skuAndName` | SKU & Item Name | Mã SKU & Tên Vật Tư | SKU・品名 | SKU 与物品名称 | SKU 與品名 | SKU & Nom de pièce | SKU & Artikelname | SKU y Nombre del artículo |
| `procurement.orderLineItems` | Order Line Items | Danh Mục Hàng Đặt | 発注品目明細 | 采购订单明细 | 採購訂單明細 | Lignes de commande | Bestellpositionen | Líneas de pedido |
| `transactions.topologyPath` | Movement Topology Path | Lộ Trình Luân Chuyển Không Gian | 移動トポロジー経路 | 空间流转拓扑路径 | 空間流轉拓撲路徑 | Trajet topologique | Topologischer Bewegungspfad | Ruta topológica de movimiento |

---

## 7. Migration Recommendations for Step 1 Implementers

1. **High LOC Pre-refactor**:
   - `views/logistics/POStagingView.tsx` (297 LOC) and `components/RelocateAssetModal.tsx` (293 LOC) must be refactored into smaller sub-components before or during text replacement to stay < 300 LOC.
2. **Standardize `useI18n()` imports**:
   - Avoid creating new wrapper hooks; import directly: `import { useI18n } from '../i18n/useI18n';`.
   - Call `const { t, formatDate, formatDateTime, formatCurrency } = useI18n();`.
3. **Fix Key Path Inconsistencies**:
   - Fix `t('details.close')` instances in `ItemQuickModal`, `OrderQuickModal`, `TransactionQuickModal`, `AssetDetailModal`, `ItemDetailModal` to use `t('common.close')`.
4. **Dynamic Status Localization in Badges**:
   - Enhance `StatusBadge.tsx` so that status badges automatically lookup localized status terms via `t('assets.<status>')` or `t('common.<status>')`.
5. **Empirical Verification**:
   - Run `npm run build` in `frontend/` after every batch of dictionary updates to guarantee 100% type safety and zero missing keys across all 8 locales.
