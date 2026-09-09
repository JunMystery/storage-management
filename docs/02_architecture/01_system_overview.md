# System Architecture Overview

## 1. High-Level Architecture

Hệ thống được thiết kế theo mô hình **Self-Contained Desktop Backend & Web Application** viết bằng ngôn ngữ Go, tích hợp sẵn React Single Page Application (SPA) thông qua cơ chế `go:embed`.

```mermaid
graph TD
    subgraph Client_Browser [Client Web Interface - React 18 + Vite]
        ReactUI[React SPA + Tailwind CSS + Lucide Icons]
        Framer[Rack 2D Visualizer & Floor Topology]
        ScannerHook[Hardware Wedge & HTML5 Camera Scanner]
        I18nEngine[Dual-Language Parity Engine: vi / en]
        ComboBoxPortal[Viewport-Aware ComboBox Portal]
    end

    subgraph Go_Core [Go Standalone Backend Engine]
        ChiRouter[Chi HTTP Router / REST API /api/v1/*]
        Middleware[Auth, Dynamic RBAC, Panic Recovery, CORS, SecHeaders]
        
        subgraph Subsystems [Core Business Services]
            AssetSvc[Asset & Spatial Placement Service]
            ProcureSvc[PO & Inbound Fulfillment Service]
            InvoiceSvc[Vendor Invoice N-N & 3-Way Matching Service]
            AuditSvc[Cycle Count Audit Service]
            SyncSvc[High-Throughput Delta Sync Service]
            LedgerSvc[Movement Ledger & Stock Balance Service]
        end

        EmbeddedStatic[go:embed Embedded Static SPA Distribution]
    end

    subgraph Storage_Engines [Pluggable Database Adapters]
        RepoPort[Repository Interface Ports]
        RepoPort -->|SQLite Driver: modernc.org/sqlite| SQLite[(SQLite File with WAL Mode + Migrations 001-017)]
        RepoPort -->|Postgres Driver: jackc/pgx/v5| Postgres[(PostgreSQL Database Server)]
        UploadDir[data/uploads/invoices/ - PDF/XML Document Vault]
    end

    Client_Browser <-->|HTTP / REST JSON :8080| ChiRouter
    Go_Core -.-> EmbeddedStatic
    Subsystems --> RepoPort
    InvoiceSvc -.-> UploadDir
```

---

## 2. Các Nguyên Tắc Kiến Trúc Cốt Lõi (Architectural Invariants)

1. **Self-Contained Deployment**: Đóng gói thành 1 file nhị phân duy nhất (single binary), nhúng toàn bộ HTML/CSS/JS frontend mà không cần phụ thuộc runtime Node.js trên máy chủ đích.
2. **Dual-Database Portability**: Hỗ trợ chuyển đổi liền mạch giữa SQLite (file cục bộ kích hoạt chế độ WAL) và PostgreSQL mà không cần sửa đổi mã nguồn nghiệp vụ.
3. **Strict ACID Concurrency**: Mọi thao tác nhập xuất kho, trừ tồn kho vật tư tiêu hao, luân chuyển thiết bị và đính kèm hóa đơn vào PO đều thực thi trong một Database Transaction nguyên tử.
4. **Token-Bounded Modular Code**: Toàn bộ các file mã nguồn tuân thủ trần $< 300\text{ LOC}$ (mục tiêu $< 150\text{ LOC}$ cho mỗi sub-module), phân tách rành mạch Clean Architecture (Domain $\rightarrow$ Repository $\rightarrow$ Service $\rightarrow$ Handler $\rightarrow$ View).
5. **No Native `<select>`**: Toàn bộ giao diện sử dụng component `ComboBox` (`@/components/common/ComboBox`) hỗ trợ tìm kiếm và hiển thị tối ưu cho Dark Theme.
6. **Dual-Language Parity**: 100% nhãn, thông báo và nút bấm trên giao diện đồng bộ song ngữ Anh - Việt qua `frontend/src/i18n/`.
