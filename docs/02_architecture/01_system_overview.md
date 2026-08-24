# System Architecture Overview

## 1. High-Level Architecture

The system is structured as a **self-contained desktop backend web server** built in Go, hosting a rich React Single Page Application (SPA).

```mermaid
graph TD
    subgraph Client_Browser [Client Web Interface]
        ReactUI[React 18 + Vite + Tailwind CSS]
        Framer[Framer Motion Rack 2D Visualizer]
        ScannerHook[Global Keyboard Wedge & Camera Scanner]
    end

    subgraph Go_Core [Go Standalone Backend]
        ChiRouter[Chi HTTP Router / REST API]
        Middleware[Auth, RBAC, Recovery, CORS]
        ServiceLayer[Service / UseCase Engine]
        RepoPort[Repository Interface Ports]
        EmbeddedStatic[go:embed Embedded Static Frontend Assets]
    end

    subgraph Storage_Engines [Dual SQL Database Drivers]
        RepoPort -->|SQLite Driver: modernc.org/sqlite| SQLite[(SQLite Local File with WAL Mode)]
        RepoPort -->|Postgres Driver: jackc/pgx/v5| Postgres[(PostgreSQL Network Database)]
    end

    Client_Browser <-->|HTTP / REST JSON :8080| ChiRouter
    Go_Core -.-> EmbeddedStatic
```

---

## 2. Key Architecture Principles
1. **Self-Contained Deployment**: Single binary executable embeds all HTML/CSS/JS frontend assets via `go:embed`.
2. **Dual-Database Portability**: Admin selects SQLite (embedded local file) or PostgreSQL without code modifications.
3. **Strict ACID Concurrency**: Balance modifications and asset movements execute in atomic transactions with row-level locks.
4. **Token-Bounded Modular Code**: Every source file adheres to $< 300\text{ LOC}$ with strict separation of concerns.
