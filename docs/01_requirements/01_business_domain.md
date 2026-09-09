# Business Domain & IT Asset Scope

## 1. Executive Goal
Hệ thống máy chủ độc lập (self-contained desktop backend) và ứng dụng web quản lý tài sản hạ tầng CNTT (IT infrastructure inventory), cấu trúc không gian trung tâm dữ liệu, vòng đời phần cứng và giao dịch luân chuyển với bảo đảm toàn vẹn giao dịch SQL ACID.

---

## 2. Phân Loại Tài Sản & Vòng Đời

### 2.1 Thiết Bị Phần Cứng Định Danh Serial ($N=1$)
- **Danh mục**: Máy chủ (Servers), Thiết bị mạng (Switches, Routers, Firewalls), Lưu trữ SAN/NAS, PDU, UPS.
- **Thuộc tính**: Asset Tag, Serial Number, MAC Address, IPMI/iLO IP, Nhà sản xuất / Model, Kích thước ($1U$–$4U$), Thông số kỹ thuật (CPU, RAM, Disks), Thời hạn bảo hành.
- **Trạng thái vòng đời**:
  - `in_stock`: Lưu kho tại kệ/kho dự phòng, sẵn sàng điều phối.
  - `deployed`: Đã lắp đặt trên tủ rack/cabinet trong sản xuất.
  - `in_repair`: Đang gửi bảo hành / sửa chữa (RMA).
  - `reserved`: Đã phân bổ cho phiếu công tác / dự án sắp tới.
  - `decommissioned`: Ngừng hoạt động / thanh lý.

### 2.2 Vật Tư Tiêu Hao & Linh Kiện Rời (Quantity-Tracked)
- **Danh mục**: Module quang SFP/QSFP, Cáp DAC, Dây nhảy mạng (Patch Cords), Thanh RAM, Ổ cứng linh kiện, Khay caddy, Ốc vít, Thanh ray tủ rack.
- **Thuộc tính**: SKU / Mã linh kiện, Tên, Danh mục, Đơn vị tính (UOM), Số lượng tồn kho (Quantity on Hand), Ngưỡng an toàn tối thiểu/tối đa.
- **Quy tắc xuất kho (Checkout Rule)**:
  - Vật tư tiêu hao trên lý thuyết khi xuất kho sử dụng sẽ **không có khả năng thu hồi**.
  - Do đó, khi tạo phiếu xuất kho sử dụng, hệ thống tự động trừ trực tiếp và loại bỏ số lượng tương ứng khỏi bảng tồn kho (Inventory).

---

## 3. Mua Sắm & Đơn Hàng (Procurement & Inbound)

- **PO làm trung tâm (PO-Centric)**: Mọi tài sản và vật tư mới chỉ được nhập kho thông qua Đơn Hàng Mua Sắm (Purchase Order - PO) để đảm bảo tính minh bạch và truy xuất nguồn gốc.
- **Hóa đơn NCC là chứng từ số đính kèm**:
  - Không tách rời sổ cái hóa đơn kế toán độc lập trong kho. Hóa đơn NCC được quản lý dưới dạng chứng từ số đính kèm (bản scan PDF, XML hóa đơn điện tử, ảnh chứng từ).
  - **Quan hệ Nhiều - Nhiều (N - N)**: 1 PO có thể có nhiều hóa đơn NCC (giao nhiều đợt) và 1 hóa đơn NCC có thể xuất chung cho nhiều PO. Liên kết quản lý qua bảng `order_invoices`.
- **Đối chiếu 3 bên (3-Way Matching)**:
  - Tự động so khớp 3 chỉ số trong đơn hàng: **Giá trị đơn hàng (PO Valuation)** vs **Giá trị thực nhận kho (Fulfillment Value)** vs **Tổng giá trị hóa đơn NCC (Total Invoiced)**.
  - Phát hiện và cảnh báo sai lệch (variance) để kế toán/thủ kho kiểm soát trước khi quyết toán.

---

## 4. Phân Quyền Người Dùng (RBAC & Dynamic Permissions)

- **Các vai trò cơ bản (Roles)**:
  - `admin`: Quản trị toàn hệ thống, cấu hình DB, quản lý tài khoản người dùng, cấu hình vị trí.
  - `manager`: Phê duyệt đơn hàng mua sắm, xuất kho, điều chỉnh hạn mức tồn kho an toàn.
  - `operator`: Thực hiện nhập kho theo PO, quét mã vạch, gắn rack, chuyển kho, kiểm kê.
  - `viewer`: Chỉ xem thông tin tài sản, sơ đồ tủ rack, báo cáo và nhật ký kiểm toán.
- **Phân quyền giao diện động (`permissions_json`)**:
  - Mỗi tài khoản có danh sách quyền chi tiết cho từng màn hình (`dashboard`, `locations`, `assets`, `inventory`, `procurement`, `audits`, `scanner`).
  - Thanh điều hướng và các route được bảo vệ động theo quyền thực tế của phiên đăng nhập.
