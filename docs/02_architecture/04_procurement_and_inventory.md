# Procurement, Inbound & Inventory Subsystem

## 1. Triết Lý Thiết Kế Phân Hệ Mua Sắm (PO-Centric Architecture)

Phân hệ Mua Sắm lấy **Đơn Hàng Mua Sắm (Purchase Order - PO)** làm trọng tâm quản lý xuyên suốt vòng đời tài sản từ lúc đặt hàng đến khi nhận hàng và nhập kho.

```mermaid
sequenceDiagram
    autonumber
    participant Manager as Quản Lý / Kế Toán
    participant PO as Đơn Hàng PO (orders)
    participant Vendor as Nhà Cung Cấp
    participant Vault as Document Vault (File Scan)
    participant Stock as Kho Vận (Assets & Inventory)

    Manager->>PO: Tạo Đơn hàng PO (Draft -> Pending Approval -> Approved)
    Vendor-->>Manager: Gửi Hàng & Hóa Đơn NCC (Bản scan PDF / XML e-Invoice)
    Manager->>PO: Đính kèm hoặc liên kết Hóa đơn NCC (N-N join)
    PO->>Vault: Lưu tệp an toàn (UUID + Timestamp)
    Manager->>Stock: Nhập kho theo từng dòng (Receive Items)
    Note over PO,Stock: Tự động cập nhật Fulfillment & Đối chiếu 3 bên (3-Way Matching)
```

---

## 2. Mô Hình Quan Hệ Nhiều - Nhiều (N - N) PO & Hóa Đơn NCC

Thực tế doanh nghiệp thường có trường hợp:
- **1 PO chia làm nhiều đợt giao**: NCC xuất nhiều hóa đơn cho các đợt giao hàng khác nhau.
- **1 Hóa đơn NCC thanh toán cho nhiều PO**: NCC gom chung nhiều đơn đặt hàng vào một hóa đơn tài chính.

### 2.1 Cấu Trúc Bảng Trung Gian `order_invoices`
```sql
CREATE TABLE IF NOT EXISTS order_invoices (
    order_id VARCHAR(36) NOT NULL,
    invoice_id VARCHAR(36) NOT NULL,
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    PRIMARY KEY (order_id, invoice_id),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- Migration 017: Index phục vụ truy vấn ngược GetOrdersByInvoiceID
CREATE INDEX IF NOT EXISTS idx_order_invoices_invoice_id ON order_invoices(invoice_id);
```

### 2.2 Tính Toàn Vẹn Giao Dịch Khi Đính Kèm Hóa Đơn (`CreateInvoiceAndLinkToOrder`)
Gói gọn thao tác tạo hóa đơn và liên kết PO trong một SQL Transaction:
```go
// BeginTx -> Insert invoices -> Insert order_invoices -> Commit
// Nếu DB fail -> tự động os.Remove(diskPath) để rollback tệp vừa ghi ra đĩa
```

---

## 3. Cơ Chế Đối Chiếu 3 Bên (3-Way Matching)

Để ngăn ngừa thất thoát tài chính và sai lệch hàng hóa, hệ thống tích hợp dashboard đối chiếu 3 bên trực tiếp trong từng PO:

1. **Giá trị đơn hàng (PO Valuation)**: $\sum (\text{Quantity Requested} \times \text{Unit Price})$.
2. **Giá trị thực nhận kho (Fulfillment Value)**: $\sum (\text{Quantity Fulfilled} \times \text{Unit Price})$.
3. **Tổng tiền hóa đơn NCC (Total Invoiced)**: $\sum (\text{Invoice Total Amount})$.

$$\text{Variance} = \text{Total Invoiced} - \text{PO Valuation}$$

- **Variance $= 0$**: Khớp hoàn hảo.
- **Variance $> 0$**: Hóa đơn cao hơn đơn đặt hàng (cảnh báo chênh lệch).
- **Variance $< 0$**: Hóa đơn chưa xuất đủ (giao từng phần).

---

## 4. Bảo Mật Lưu Trữ & Phục Vụ Chứng Từ Số

- **Thư mục lưu trữ**: `data/uploads/invoices/`.
- **Tên file an toàn**: `<invoice_id>_<timestamp><sanitized_ext>`.
- **Phòng chống tấn công MIME / XSS**:
  - Tiêm header `X-Content-Type-Options: nosniff`.
  - **Whitelist xem trực tiếp (Inline)**: Chỉ cho phép `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`.
  - **Ép buộc tải về (Attachment)**: Các tệp `.xml`, `.json` hoặc file lạ được ép chuyển sang `Content-Disposition: attachment; filename="..."` để ngăn chặn thực thi mã độc.

---

## 5. Quy Trình Xuất Kho Vật Tư Tiêu Hao (Consumable Checkout)

- Khác với thiết bị phần cứng ($N=1$ có thu hồi khi ngừng sử dụng), vật tư tiêu hao (cáp mạng, patch cord, ốc vít, module quang) khi đã xuất kho sử dụng thì **không có khả năng thu hồi**.
- Khi thao tác xuất kho sử dụng (checkout), hệ thống tự động:
  1. Trừ trực tiếp `quantity_on_hand` trong bảng `items`.
  2. Ghi một bản ghi sổ cái chuyển động bất biến trong `movement_ledger` với mục đích sử dụng.
  3. Nếu số lượng về 0 và không còn lưu vết, vật tư tự động được giải phóng khỏi danh sách tồn kho hoạt động.
