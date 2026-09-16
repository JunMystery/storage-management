# Dual-SQL Database Architecture

## 1. Abstraction Strategy

The service layer never references a specific SQL driver. Instead, it interacts strictly through repository interfaces defined in `internal/domain`:

```go
type AssetRepository interface {
    Create(ctx context.Context, asset *Asset) error
    GetByID(ctx context.Context, id string) (*Asset, error)
    GetByRackPosition(ctx context.Context, locationID string, uStart, uHeight int) ([]Asset, error)
    UpdateStatus(ctx context.Context, id, status string) error
    Delete(ctx context.Context, id string) error
}
```

---

## 2. SQLite Implementation (Default Embedded Mode)
* **Driver**: `modernc.org/sqlite` (Pure Go, 100% CGO-free, zero C-compiler dependency).
* **Connection PRAGMAs**:
  ```sql
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  ```
* **Concurrency Handling**: `MaxOpenConns = 1` for write safety or connection pooling with `IMMEDIATE` transactions.

---

## 3. PostgreSQL Implementation (Enterprise Network Mode)
* **Driver**: `jackc/pgx/v5` with connection pooling (`pgxpool`).
* **Connection Pooling**:
  ```go
  config, _ := pgxpool.ParseConfig(dsn)
  config.MaxConns = 25
  config.MinConns = 5
  config.MaxConnIdleTime = 5 * time.Minute
  ```
* **Concurrency Locking**: Uses `SELECT ... FOR UPDATE` row-level locks inside transactions during stock moves.
