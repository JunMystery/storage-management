# Frontend Architecture: SPA Lifecycle, Contexts & UI Rules

## 1. Kiến Trúc Ứng Dụng React 18 SPA

Ứng dụng frontend được xây dựng trên nền tảng **React 18**, **TypeScript**, **Vite** và **Tailwind CSS**, tích hợp hệ thống hoạt ảnh mượt mà và giao diện chuẩn Dark Theme (`bg-[#090D16]`).

```mermaid
graph TD
    App[App.tsx - Router Root]
    App --> AuthProvider[AuthContext: Session & Token Lifecycle]
    AuthProvider --> ToastProvider[ToastContext: Global Notifications]
    ToastProvider --> I18nEngine[useI18n Hook: Bilingual Parity Engine]
    
    I18nEngine --> AppRoutes[AppRoutes: Protected Navigation Guards]
    
    subgraph Views [Modular Views Layer < 300 LOC]
        Dashboard[DashboardView: Refactored Compact KPIs]
        Locations[LocationsView: Floor Topology & Rack Elevation]
        Assets[AssetsView: Hardware Registry & Serials]
        Inventory[InventoryView: Consumable Stocks]
        Procurement[ProcurementView: PO-Centric Hub & Matching]
        Audits[AuditView: Cycle Count Management]
        Scanner[ScannerView: Floor Scanner Gun Interface]
        Users[UsersView: User Administration & Permissions]
    end
    
    AppRoutes --> Views
```

---

## 2. Quản Lý Phiên & Bảo Mật (`AuthContext.tsx`)

- **State Management**: Quản lý tập trung qua React Context (`AuthContext.tsx`), không sử dụng thư viện cồng kềnh ngoài luồng.
- **Vòng đời xác thực**:
  - `access_token` được lưu trữ phục vụ các lời gọi REST API trong header `Authorization: Bearer <token>`.
  - Tự động kiểm tra trạng thái thiết lập ban đầu qua `/api/v1/auth/status`.
  - Cơ chế tự làm mới phiên qua `/api/v1/auth/refresh`.
- **Bảo vệ tuyến đường (`ProtectedRoute.tsx`)**:
  - Kiểm tra xem người dùng đã đăng nhập chưa và đối chiếu danh sách quyền động (`permissions_json`) để chuyển hướng hợp lệ hoặc chặn truy cập không hợp lệ.

---

## 3. Các Quy Tắc Giao Diện Bắt Buộc (Mandatory UI Invariants)

### 3.1 Bắt buộc sử dụng `ComboBox` thay thế native `<select>`
- Tất cả các menu chọn lựa, danh mục vị trí, nhà cung cấp, trạng thái và thực thể đều **bắt buộc** sử dụng `@/components/common/ComboBox`.
- **Nghiêm cấm** sử dụng thẻ HTML `<select>` thô (do phá vỡ tương phản Dark Theme, không hỗ trợ tìm kiếm và bị lỗi hiển thị theo OS). Ngoại lệ duy nhất là chuyển đổi số dòng hiển thị phân trang nhỏ (10, 20, 50).
- `ComboBox` tự động đẩy ra ngoài qua React Portal (`createPortal`) để không bị cắt xén (clipping) bởi các khung modal hoặc bảng dữ liệu.

### 3.2 Chuẩn thiết kế phẳng cho ô bảng danh mục (No Pill Outline)
- Các cell thông tin trong bảng dữ liệu hiển thị dạng văn bản rõ ràng hoặc badge phẳng tinh tế, **tuyệt đối không bọc outline pill** thô cứng quanh cell.

### 3.3 Chuẩn song ngữ 100% (Dual-Language Parity)
- Mọi văn bản hiển thị trên giao diện người dùng phải được khai báo trong `frontend/src/i18n/locales/vi/` và `frontend/src/i18n/locales/en/`.
- Định kiểu TypeScript nghiêm ngặt trong `frontend/src/i18n/types/` để đảm bảo an toàn kiểu dữ liệu lúc biên dịch.

### 3.4 Giới hạn cứng $< 300\text{ LOC}$ (300 LOC Hard Cap)
- Tất cả các component, modal, hook và view đều duy trì $< 300\text{ LOC}$ (mục tiêu $< 150\text{ LOC}$ cho các sub-component chuyên biệt).
