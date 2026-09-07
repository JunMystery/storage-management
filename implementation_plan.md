# Kế hoạch Triển khai: Tách Biệt Khai Báo Danh Mục (Master Catalog) Khỏi Kho Tồn Kho (Inventory Stock)

## Mô tả mục tiêu

Tách hoàn toàn chức năng khai báo danh mục (`Item` / `Asset Model`) ra khỏi hai giao diện hiện tại:
1. **Kho Vật Tư Tiêu Hao (`Parts & Consumables` / `InventoryView`)**
2. **Kho Thiết Bị Phần Cứng (`Hardware Asset Registry` / `AssetsView`)**

Thay vào đó, gộp việc khai báo danh mục kỹ thuật thành **1 chức năng với giao diện duy nhất**: **`Master Catalog` (Khai Báo Danh Mục Mẫu)**.
Hai giao diện `InventoryView` và `AssetsView` sẽ được coi là **Inventory Stock thuần túy**: chỉ dùng để kiểm tra số lượng tồn kho thực tế, tình trạng phân bổ (Rack/Shelf/Bin) và thực hiện các thao tác điều chuyển nhanh (Quick Relocation / Transfer / Intake / Issue).

---

## User Review Required

> [!IMPORTANT]
> **Thay đổi luồng thao tác người dùng (UX Navigation)**:
> - Nút **"Thêm SKU / Thêm Vật Tư"** trên màn hình Kho Vật Tư (`InventoryView`) và nút **"Khai Báo Mẫu Thiết Bị"** trên màn hình Tài Sản (`AssetsView`) sẽ được **loại bỏ hoàn toàn**.
> - Người dùng khi cần khai báo thông số kỹ thuật (Blueprint/Model) cho vật tư mới hoặc dòng máy chủ mới sẽ truy cập vào mục **"Danh Mục Mẫu (Master Catalog)"** trên Sidebar.
> - Mọi thao tác khai báo tại `Master Catalog` tiếp tục tuân thủ quy tắc: **Chỉ lưu thông tin kỹ thuật vào DB (0 tồn kho, không tạo tài sản vật lý, không sinh Ledger)**. Tồn kho chỉ xuất hiện khi tiếp nhận qua PO hoặc nhập kho trực tiếp.

---

## Proposed Changes

### 1. Phân Hệ Điều Hướng & Thanh Bên (Navigation & Sidebar)

#### [MODIFY] [Sidebar.tsx](file:///d:/Git/storage-management/frontend/src/components/Sidebar.tsx)
- Thêm mục điều hướng `catalog` với biểu tượng `Library` hoặc `Layers` trong nhóm `Infrastructure` (hoặc vị trí phù hợp).
- Hỗ trợ kiểm tra quyền hiển thị qua `isViewAllowed('catalog')`.

#### [MODIFY] [App.tsx](file:///d:/Git/storage-management/frontend/src/App.tsx)
- Đăng ký view mới: `{currentView === 'catalog' && <CatalogView />}`.

---

### 2. Giao Diện Danh Mục Mẫu Duy Nhất (Master Catalog View)

Xây dựng bộ giao diện mới theo tiêu chuẩn Clean Architecture & giới hạn nghiêm ngặt `< 300 LOC` (mục tiêu `< 150 LOC` mỗi file):

#### [NEW] [CatalogView.tsx](file:///d:/Git/storage-management/frontend/src/views/CatalogView.tsx) (~150 LOC)
- Coordinator điều phối trung tâm cho danh mục Master Data.
- Quản lý state tải danh sách (`Item[]`), bộ lọc phân loại (`all` / `hardware_models` / `consumable_parts`), từ khóa tìm kiếm và modal khai báo mới.

#### [NEW] [CatalogViewHeader.tsx](file:///d:/Git/storage-management/frontend/src/components/catalog/CatalogViewHeader.tsx) (~110 LOC)
- Tiêu đề & phụ đề thông tin: *"Danh mục thông số kỹ thuật Master Data (Không lưu giữ tồn kho vật lý; số dư phát sinh khi nhập kho/PO)"*.
- Thanh tìm kiếm đa trường (SKU, tên gọi, hãng sản xuất, model).
- Nút mở bộ lọc `CatalogFilterDialog`.
- Nút bấm hành động chính: **"+ Khai Báo Mới (Declare Catalog Blueprint)"** -> kích hoạt `CreateCatalogItemModal`.

#### [NEW] [CatalogKpiGrid.tsx](file:///d:/Git/storage-management/frontend/src/components/catalog/CatalogKpiGrid.tsx) (~90 LOC)
- 4 thẻ đo lường tổng quan:
  1. Tổng số mã SKU kỹ thuật đã khai báo (`Total Blueprints`).
  2. Số lượng dòng máy chủ / thiết bị phần cứng (`Hardware Asset Models`).
  3. Số lượng mã vật tư tiêu hao (`Consumable Bulk Parts`).
  4. Số lượng nhà sản xuất liên kết (`Active Manufacturers`).

#### [NEW] [CatalogTable.tsx](file:///d:/Git/storage-management/frontend/src/components/catalog/CatalogTable.tsx) (~190 LOC)
- Bảng danh mục hiển thị trực quan:
  - **Loại danh mục**: Huy hiệu phân biệt rõ nét `[Model]` (icon `Server`, màu xanh dương/tím) vs `[Part]` (icon `Package`, màu xanh lá).
  - **Mã SKU**: Font mono, hỗ trợ copy nhanh.
  - **Tên & Hãng sản xuất**: Model name / Part name kèm hãng (`Dell`, `Cisco`, v.v.).
  - **Thông số kỹ thuật cốt lõi**: Chiều cao Rack U, Công suất điện Watts, Đơn vị tính UoM.
  - **Độ phủ thực tế**: Số lượng thiết bị hoặc số lượng vật tư đang có trong toàn hệ thống.
  - **Hành động**: Xem chi tiết hoặc nút tạo nhanh đơn PO (`Create PO for this item`).

#### [NEW] [CatalogFilterDialog.tsx](file:///d:/Git/storage-management/frontend/src/components/catalog/CatalogFilterDialog.tsx) (~120 LOC)
- Hộp thoại lọc chuyên sâu:
  - Phân loại Blueprint (`Tất cả` / `Mẫu Thiết Bị Có Serial` / `Vật Tư Tiêu Hao`).
  - Danh mục chi tiết (`Servers`, `Networking`, `Storage Arrays`, `Transceivers`, `Cables`, v.v.).
  - Hãng sản xuất (`Manufacturer`).

---

### 3. Tinh Gọn 2 Giao Diện Thành Kho Tồn Kho Thuần Túy (Pure Inventory Stock)

#### [MODIFY] [InventoryViewHeader.tsx](file:///d:/Git/storage-management/frontend/src/components/inventory/InventoryViewHeader.tsx)
- Loại bỏ prop `onOpenCreate` và nút *"Thêm Vật Tư / Thêm SKU"*.
- Giữ nguyên các thao tác tồn kho thực tế: Tiếp nhận (`Intake`), Xuất kho (`Issue`), Nhập hàng loạt CSV (`Batch CSV`), và Làm mới (`Refresh`).

#### [MODIFY] [InventoryView.tsx](file:///d:/Git/storage-management/frontend/src/views/InventoryView.tsx)
- Loại bỏ việc import và render `CreateCatalogItemModal`.
- Màn hình tập trung 100% vào việc theo dõi số lượng tồn kho on-hand, cảnh báo sắp hết hàng (`low_stock`), xem lịch sử và thực hiện điều chuyển tồn kho nhanh.

#### [MODIFY] [AssetsViewHeader.tsx](file:///d:/Git/storage-management/frontend/src/components/asset/AssetsViewHeader.tsx)
- Loại bỏ prop `onOpenCreateCatalogModal` và nút *"Khai Báo Mẫu Thiết Bị"*.
- Giữ nguyên các nút nghiệp vụ sàn máy: Lọc, Nhập danh sách thiết bị CSV (`Batch CSV`), và Tiếp nhận đơn mua (`Receive PO`).

#### [MODIFY] [AssetsView.tsx](file:///d:/Git/storage-management/frontend/src/views/AssetsView.tsx)
- Loại bỏ `isCatalogModalOpen`, import và render `CreateCatalogItemModal`.
- Màn hình tập trung 100% vào việc quản lý các thiết bị phần cứng vật lý cụ thể (có Serial/Asset Tag thực tế), trạng thái (`in_stock`, `deployed`, `maintenance`), sơ đồ Rack U và điều chuyển nhanh (`Relocate`).

---

### 4. Đa Ngôn Ngữ & Type Safety (i18n & Types)

#### [NEW] [catalog.ts (i18n types)](file:///d:/Git/storage-management/frontend/src/i18n/types/modules/catalog.ts)
- Định nghĩa kiểu dữ liệu dịch thuật cho toàn bộ phân hệ Catalog.

#### [NEW] [catalog.ts (i18n English)](file:///d:/Git/storage-management/frontend/src/i18n/locales/en/modules/catalog.ts) & [catalog.ts (i18n Vietnamese)](file:///d:/Git/storage-management/frontend/src/i18n/locales/vi/modules/catalog.ts)
- Song ngữ Anh - Việt 100% không để sót bất kỳ chuỗi hardcode nào.

#### [MODIFY] [core.ts](file:///d:/Git/storage-management/frontend/src/i18n/types/core.ts), [en/core.ts](file:///d:/Git/storage-management/frontend/src/i18n/locales/en/core.ts), [vi/core.ts](file:///d:/Git/storage-management/frontend/src/i18n/locales/vi/core.ts)
- Bổ sung key `nav.catalog`: `"Master Catalog"` / `"Danh Mục Mẫu"`.

---

## Verification Plan

### Automated Tests & Type Check
1. **Frontend Compilation**:
   ```powershell
   cd frontend
   npm run build
   ```
   *Mục tiêu: Đạt exit code 0, không có bất kỳ lỗi TypeScript nào.*

2. **Source File Line Count Inspection**:
   *Kiểm tra tất cả file source code mới và sửa đổi đều thỏa mãn hard cap `< 300 LOC`.*

3. **Backend Test Suite Integrity**:
   ```powershell
   cd backend
   go test -count=1 ./...
   ```
   *Mục tiêu: Toàn bộ test suite vượt qua 100%.*

### Manual & Docker End-to-End Verification
1. **Kiểm tra giao diện Kho Vật Tư (`/inventory`)**:
   - Xác nhận nút "Thêm SKU" đã biến mất hoàn toàn.
   - Các tính năng xem số dư, xuất kho, tiếp nhận kho, điều chỉnh kho hoạt động bình thường.
2. **Kiểm tra giao diện Kho Thiết Bị (`/assets`)**:
   - Xác nhận nút "Khai Báo Mẫu Thiết Bị" đã biến mất hoàn toàn.
   - Các tính năng xem Serial, lắp đặt Rack, điều chuyển Relocate hoạt động bình thường.
3. **Kiểm tra giao diện Danh Mục Mẫu mới (`/catalog`)**:
   - Mở view Danh Mục Mẫu từ Sidebar.
   - Kiểm tra các thẻ KPI hiển thị đúng số lượng Blueprints, Hardware Models, Consumables.
   - Chuyển đổi tab/filter giữa "Tất cả", "Chỉ Mẫu Thiết Bị (Hardware Models)", "Chỉ Vật Tư (Consumable Parts)".
   - Thử nghiệm nút **"+ Khai Báo Mới"**: Tạo 1 Model máy chủ mới và 1 mã vật tư mới -> kiểm tra hiển thị ngay lập tức trong bảng danh mục mà không làm tăng số lượng tồn kho hay tài sản vật lý.
