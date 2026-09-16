# Backend Modular Layout & Package Organization

Tất cả các tệp mã nguồn tuân thủ nghiêm ngặt giới hạn $< 300\text{ LOC}$ (mục tiêu $< 150\text{ LOC}$ cho mỗi sub-module) và phân lớp theo Clean Architecture.

```text
backend/
├── cmd/server/
│   └── main.go                         # Khởi tạo server, migrate DB, graceful shutdown
├── internal/
│   ├── config/
│   │   └── config.go                   # Đọc biến môi trường và thiết lập runtime
│   ├── domain/                         # Định nghĩa Entity & Repository Interface Ports
│   │   ├── asset.go                    # Mô hình thiết bị phần cứng & giá đỡ tủ rack
│   │   ├── audit.go                    # Phiên kiểm kê kho (Cycle Count) & biên bản
│   │   ├── item.go                     # Danh mục vật tư tiêu hao & ngưỡng tồn kho
│   │   ├── ledger.go                   # Sổ cái giao dịch luân chuyển tài sản
│   │   ├── location.go                 # Cấu trúc cây vị trí không gian (Site/Room/Rack)
│   │   ├── order.go                    # Đơn hàng mua sắm (PO), Hóa đơn NCC, Phiếu chuyển
│   │   ├── user.go                     # Tài khoản người dùng & ma trận phân quyền
│   │   └── vendor.go                   # Nhà cung cấp & đối tác mua sắm
│   ├── repository/                     # Lớp lưu trữ dữ liệu (SQL Adapters)
│   │   ├── sqlite/
│   │   │   ├── db.go                   # Kết nối SQLite (WAL mode, Foreign Keys)
│   │   │   ├── asset_repo.go           # Truy vấn tài sản phần cứng
│   │   │   ├── asset_elevation_repo.go # Truy vấn mặt đứng và vị trí U trong tủ rack
│   │   │   ├── audit_repo.go           # Truy vấn phiên kiểm kê
│   │   │   ├── audit_assignee_repo.go  # Quản lý người tham gia kiểm kê
│   │   │   ├── audit_items_repo.go     # Chi tiết các dòng kiểm kê
│   │   │   ├── invoice_repo.go         # Lưu trữ & tra cứu hóa đơn NCC
│   │   │   ├── ledger_repo.go          # Ghi sổ cái giao dịch
│   │   │   ├── location_repo.go        # Truy vấn cây cấu trúc vị trí
│   │   │   ├── order_repo.go           # Quản lý đơn hàng PO & các dòng sản phẩm
│   │   │   ├── order_invoice_link_repo.go # Liên kết N-N giữa PO và Hóa đơn NCC
│   │   │   ├── order_query_repo.go     # Tra cứu & lọc đơn hàng nâng cao
│   │   │   ├── order_receive_tx.go     # Giao dịch nguyên tử nhập kho theo PO
│   │   │   ├── user_repo.go            # Quản lý người dùng & phân quyền
│   │   │   └── vendor_repo.go          # Quản lý nhà cung cấp
│   │   └── postgres/                   # Adapter PostgreSQL dự kiến (db.go pool connection; SQLite WAL là engine chính hiện tại)
│   ├── service/                        # Lớp nghiệp vụ cốt lõi (Business UseCases)
│   │   ├── asset_service.go            # Vòng đời tài sản & xung đột không gian U
│   │   ├── asset_rack_service.go       # Nghiệp vụ gắn/tháo thiết bị khỏi tủ rack
│   │   ├── audit_service.go            # Điều phối phiên kiểm kê & đối chiếu
│   │   ├── auth_service.go             # Xác thực & cấp phát phiên người dùng
│   │   ├── consumable_service.go       # Kiểm tra hạn mức tồn kho & xuất kho sử dụng
│   │   ├── jwt_token_service.go        # Ký & xác thực JWT Access/Refresh tokens
│   │   ├── ledger_service.go           # Ghi sổ cái luân chuyển bất biến
│   │   ├── location_service.go         # Quản lý đường dẫn vị trí & cây phả hệ
│   │   ├── order_serial_service.go     # Xác thực & gắn số serial hàng loạt
│   │   ├── procurement_service.go      # Quy trình duyệt PO & nhập hàng
│   │   ├── procurement_invoice_service.go # Đính kèm hóa đơn NCC, tệp scan & 3-Way Matching
│   │   ├── sync_service.go             # Dịch vụ đồng bộ dữ liệu Delta Sync
│   │   ├── transfer_service.go         # Quy trình điều chuyển tài sản
│   │   ├── user_service.go             # Quản lý tài khoản & phân quyền động
│   │   └── vendor_service.go           # Quản lý thông tin nhà cung cấp
│   ├── handler/                        # Lớp giao tiếp HTTP (JSON REST API)
│   │   ├── router.go                   # Định tuyến Chi Router & gắn middleware
│   │   ├── asset_handler.go            # Endpoints tài sản & tìm kiếm
│   │   ├── asset_rack_handler.go       # Endpoints gắn/tháo tủ rack
│   │   ├── audit_handler.go            # Endpoints kiểm kê kho
│   │   ├── auth_handler.go             # Endpoints đăng nhập, refresh, status
│   │   ├── consumable_handler.go       # Endpoints vật tư tiêu hao
│   │   ├── ledger_handler.go           # Endpoints tra cứu sổ cái giao dịch
│   │   ├── location_handler.go         # Endpoints vị trí không gian
│   │   ├── order_handler.go            # Endpoints đơn hàng PO
│   │   ├── order_invoice_handler.go    # Endpoints đính kèm/phục vụ tệp hóa đơn NCC
│   │   ├── order_lifecycle_handler.go  # Endpoints chuyển trạng thái duyệt/hủy PO
│   │   ├── sync_handler.go             # Endpoints delta sync & pull
│   │   ├── transfer_handler.go         # Endpoints phiếu chuyển
│   │   ├── user_handler.go             # Endpoints quản lý người dùng
│   │   └── vendor_handler.go           # Endpoints nhà cung cấp
│   ├── middleware/
│   │   ├── auth.go                     # Xác thực JWT & trích xuất claims
│   │   ├── rbac.go                     # Kiểm tra quyền truy cập động
│   │   ├── headers.go                  # Tiêm các header bảo mật HTTP
│   │   └── logger.go                   # Ghi log có cấu trúc JSON
│   └── web/
│       └── embedded.go                 # Nhúng static assets frontend (`go:embed`)
└── migrations/
    ├── 001_initial_schema.sql          # Bảng cốt lõi (locations, assets, items, ledgers)
    ├── 002_demo_data.sql               # Dữ liệu mẫu demo
    ├── 003_add_asset_statuses.sql      # Trạng thái bổ sung cho tài sản
    ├── 004_continuous_uom_and_spools.sql # Đơn vị tính liên tục cho vật tư
    ├── 005_catalog_hardware_models.sql # Danh mục Master Catalog & mẫu cấu hình thiết bị
    ├── 006_categories_taxonomy.sql     # Cấu trúc cây phân loại danh mục sản phẩm
    ├── 007_add_asset_category_id.sql   # Liên kết tài sản với danh mục taxonomy
    ├── 008_order_drafts_and_activities.sql # Bản nháp PO & lịch sử hoạt động
    ├── 009_po_assets_serials.sql       # Gắn số serial vào đơn hàng
    ├── 010_order_currency.sql          # Tiền tệ và quy đổi giá trị
    ├── 011_system_virtual_staging.sql  # Vùng đệm ảo tiếp nhận hàng
    ├── 012_upgrade_audit_system.sql    # Nâng cấp phân hệ kiểm kê kho & đối chiếu
    ├── 013_vendor_management.sql       # Quản lý nhà cung cấp
    ├── 014_audit_assignees.sql         # Người phụ trách kiểm kê
    ├── 015_deep_access_control.sql     # Phân quyền chi tiết từng view
    ├── 016_procurement_vendor_invoices_many_to_many.sql # Quan hệ N-N PO - Hóa đơn NCC
    └── 017_add_order_invoices_index.sql # Index hóa đơn để truy vấn ngược tốc độ cao
```
