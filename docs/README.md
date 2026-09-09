# 📚 Storage Management — Documentation Hub

Hệ thống tài liệu kỹ thuật, kiến trúc và quy chuẩn phát triển cho dự án **Storage Management (IT Infrastructure & Inventory Hub)**.

---

## 🗺️ Cấu trúc Tài Liệu

### 1. [Yêu cầu Nghiệp Vụ (`01_requirements/`)](file:///d:/Git/storage-management/docs/01_requirements/)
- [01_business_domain.md](file:///d:/Git/storage-management/docs/01_requirements/01_business_domain.md): Miền nghiệp vụ IT Asset Scope, phân loại thiết bị phần cứng ($N=1$) vs vật tư tiêu hao (Continuous), vòng đời, quy tắc loại bỏ vật tư tiêu hao khi xuất kho, và ma trận phân quyền người dùng (RBAC).

### 2. [Kiến Trúc Kỹ Thuật (`02_architecture/`)](file:///d:/Git/storage-management/docs/02_architecture/)
- [01_system_overview.md](file:///d:/Git/storage-management/docs/02_architecture/01_system_overview.md): Kiến trúc tổng quan hệ thống, giao tiếp Client SPA và Backend Go, mô hình đa cơ sở dữ liệu (SQLite WAL / PostgreSQL).
- [02_backend_modular_layout.md](file:///d:/Git/storage-management/docs/02_architecture/02_backend_modular_layout.md): Tổ chức thư mục backend chuẩn Clean Architecture, danh mục Domain, Repository, Service, Handler và 17 bản Migration SQLite.
- [03_frontend_architecture.md](file:///d:/Git/storage-management/docs/02_architecture/03_frontend_architecture.md): Cấu trúc React 18 SPA, quản lý phiên đăng nhập qua Context (`AuthContext`), định tuyến bảo vệ (`ProtectedRoute`), hệ thống đa ngôn ngữ (`useI18n`), và quy chuẩn UI ComboBox.
- [04_procurement_and_inventory.md](file:///d:/Git/storage-management/docs/02_architecture/04_procurement_and_inventory.md): Phân hệ Mua Sắm & Đơn Hàng (PO trung tâm), quan hệ Nhiều - Nhiều với Hóa đơn NCC (`order_invoices`), đối chiếu 3 bên (3-Way Matching), lưu trữ tệp scan và quy trình xuất kho vật tư tiêu hao.
- [05_barcode_scanner_subsystem.md](file:///d:/Git/storage-management/docs/02_architecture/05_barcode_scanner_subsystem.md): Phân hệ quét mã vạch hai chế độ (Máy quét phần cứng Keyboard Wedge Hook & Camera Web HTML5 QR/Barcode).
- [06_server_backend_specs.md](file:///d:/Git/storage-management/docs/02_architecture/06_server_backend_specs.md): Chu trình khởi động server, cờ CLI runtime, chuỗi middleware (CORS, Rate Limiting, JWT, RBAC), và nhúng tĩnh SPA qua `go:embed`.

### 3. [Nhật Ký Phiên Bản (`changelogs/`)](file:///d:/Git/storage-management/docs/changelogs/)
- [v0.1.6.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.6.md): Tái cấu trúc Mua Sắm (PO trung tâm, Hóa đơn NCC N-N, 3-Way Matching, xem scan inline), xuất kho vật tư tiêu hao, redesign Dashboard, vá bảo mật F1-F5.
- [v0.1.5.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.5.md): Delta Synchronization API, tinh gọn song ngữ vi/en, ComboBox toàn diện.
- [v0.1.4.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.4.md): Logistics Operations Hub (Dispatch, PO Staging), mã phiếu tuần tự.
- [v0.1.3.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.3.md): Nhập kho hàng loạt qua số serial, trực quan hóa mặt bằng không gian.
- [v0.1.2.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.2.md): Tái cấu trúc mô-đun hóa toàn diện, tuân thủ giới hạn LOC.
- [v0.1.1.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.1.md): Phân quyền view động, tích hợp đa ngôn ngữ i18n US/VN.
- [v0.1.0.md](file:///d:/Git/storage-management/docs/changelogs/v0.1.0.md): Bản phát hành đầu tiên, bảo mật HTTP headers, giao dịch ACID.

---

## ⚖️ Quy Chuẩn Bảo Trì Tài Liệu (Living Docs)
1. **Đồng bộ theo Code**: Mọi thay đổi về Schema DB, REST endpoint hoặc Component cốt lõi bắt buộc phải cập nhật tương ứng vào `docs/`.
2. **Khống chế kích thước**: Mỗi tài liệu markdown tập trung vào một chủ đề duy nhất, sử dụng biểu đồ Mermaid thay cho văn bản dài dòng.
3. **Tuyệt đối không tạo Git tag**: Theo quy tắc repository, version bump chỉ ghi vào `package.json` và `docs/changelogs/`.
