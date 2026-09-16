# Frontend Architecture: SPA Lifecycle, Contexts & UI Rules

## 1. Kiến Trúc Ứng Dụng React 18 SPA

Ứng dụng frontend được xây dựng trên nền tảng **React 18**, **TypeScript**, **Vite** và **Tailwind CSS**, tích hợp hệ thống hoạt ảnh mượt mà và giao diện chuẩn Dark Theme (`bg-[#090D16]`). Cơ chế định tuyến là **state-based conditional rendering** trực tiếp trong `App.tsx` thông qua `NavigationContext` (`currentView`), không sử dụng thư viện router cồng kềnh.

```mermaid
graph TD
    App[App.tsx - State-Based Conditional Router Root]
    App --> AuthProvider[AuthContext: Session & Token Lifecycle]
    AuthProvider --> ToastProvider[ToastContext: Global Notifications]
    ToastProvider --> I18nEngine[useI18n Hook: 8 Languages Engine en/vi/ja/zh-CN/zh-TW/fr/de/es]
    I18nEngine --> NavProvider[NavigationContext: State-Based currentView Dispatcher]

    subgraph Views [15 Modular Production Views < 300 LOC]
        Dashboard[DashboardView: Compact KPIs & Health Overview]
        Locations[LocationsView: Floor Topology & Rack Elevation]
        Categories[CategoriesView: Product Taxonomy Hierarchy]
        Catalog[CatalogView: Master Catalog & Hardware Models]
        Assets[AssetsView: Hardware Registry & Serials]
        Inventory[InventoryView: Consumable Bulk Stocks]
        Dispatch[DispatchTransferView: Logistics Hub Outbound Transfers]
        POStaging[POStagingView: Logistics Hub Staged Orders]
        StagingIntake[StagingIntakeView: Logistics Hub Barcode Intake]
        Transactions[TransactionsView: Immutable Stock Ledger]
        Procurement[ProcurementView: PO-Centric Hub & Matching]
        Vendors[VendorView: Supplier Management]
        Audits[AuditView: Cycle Count Management]
        Scanner[ScannerView: Floor Scanner Gun Interface]
        Users[UsersView: User Administration & Permissions]
    end

    NavProvider --> Views
```

---

## 2. Quản Lý Phiên, Điều Hướng & Bảo Mật

- **State-Based Navigation**: Điều hướng hoàn toàn dựa trên state `currentView` trong `NavigationContext` và render có điều kiện trong `App.tsx`. Khi chưa xác thực, hiển thị `LoginView`.
- **State Management**: Quản lý tập trung qua React Context (`AuthContext.tsx`), không sử dụng thư viện cồng kềnh ngoài luồng.
- **Vòng đời xác thực**:
  - `access_token` được lưu trữ phục vụ các lời gọi REST API trong header `Authorization: Bearer <token>`.
  - Tự động kiểm tra trạng thái thiết lập ban đầu qua `/api/v1/auth/status`.
  - Cơ chế tự làm mới phiên qua `/api/v1/auth/refresh`.
  - Lắng nghe sự kiện `auth:unauthorized` phát đi từ tầng gọi API (`api.ts`) khi gặp lỗi HTTP 401 để tự động đăng xuất và dọn dẹp phiên.
- **Kiểm soát quyền truy cập**:
  - Đối chiếu danh sách quyền động (`permissions_json`) và vai trò người dùng (`admin`, `manager`, `operator`, `viewer`) để phân quyền hiển thị từng view và thao tác.

---

## 3. Các Quy Tắc Giao Diện Bắt Buộc (Mandatory UI Invariants)

### 3.1 Bắt buộc sử dụng `ComboBox` thay thế native `<select>`
- Tất cả các menu chọn lựa, danh mục vị trí, nhà cung cấp, trạng thái và thực thể đều **bắt buộc** sử dụng `@/components/common/ComboBox`.
- **Nghiêm cấm** sử dụng thẻ HTML `<select>` thô (do phá vỡ tương phản Dark Theme, không hỗ trợ tìm kiếm và bị lỗi hiển thị theo OS). Ngoại lệ duy nhất là chuyển đổi số dòng hiển thị phân trang nhỏ (10, 20, 50).
- `ComboBox` tự động đẩy ra ngoài qua React Portal (`createPortal`) để không bị cắt xén (clipping) bởi các khung modal hoặc bảng dữ liệu.

### 3.2 Chuẩn thiết kế phẳng cho ô bảng danh mục (No Pill Outline)
- Các cell thông tin trong bảng dữ liệu hiển thị dạng văn bản rõ ràng hoặc badge phẳng tinh tế, **tuyệt đối không bọc outline pill** thô cứng quanh cell.

### 3.3 Chuẩn đa ngôn ngữ 8 Locales (i18n Parity)
- Mọi văn bản hiển thị trên giao diện người dùng phải được khai báo đầy đủ trong cả 8 ngôn ngữ hỗ trợ: `en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es` tại `frontend/src/i18n/`.
- Định kiểu TypeScript nghiêm ngặt trong `frontend/src/i18n/types/` để đảm bảo an toàn kiểu dữ liệu lúc biên dịch.

### 3.4 Giới hạn cứng $< 300\text{ LOC}$ (300 LOC Hard Cap)
- Tất cả các component, modal, hook và view đều duy trì $< 300\text{ LOC}$ (mục tiêu $< 150\text{ LOC}$ cho các sub-component chuyên biệt).
