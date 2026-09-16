# 🚀 Production Deployment & Operations Guide

A comprehensive manual for deploying, configuring, and operating the IT Infrastructure Storage Management System.

---

## 1. Deployment Topologies Overview

```mermaid
graph TD
    subgraph Mode_A [Mode A: Desktop Standalone Air-Gapped]
        BinA[storage-app.exe / binary] --> SQLiteA[(Embedded SQLite WAL)]
        BinA --> BrowserA[Local Web Browser :8080]
    end

    subgraph Mode_B [Mode B: Centralized Enterprise Server]
        Nginx[NGINX / Caddy HTTPS :443] --> BinB[Go Backend Service]
        BinB --> PGA[(PostgreSQL 15+ Cluster)]
        BinB --> SPA_Users[Remote Floor Tablets & Tech Laptops]
    end
```

---

## 2. Mode A: Desktop Standalone Execution (Windows / Linux)

Ideal for single-facility operations or isolated air-gapped server rooms.

### Quick Start:
1. Download `storage-app.exe` (Windows) or `storage-app-linux` (Linux) from `bin/`.
2. Double-click `storage-app.exe` (or run `./storage-app-linux` in terminal).
3. Open your browser to `http://localhost:8080`.
4. Follow the **First-Run Wizard** on screen to initialize the Master Administrator account.

> [!NOTE]
> Database data and file attachments are stored locally in `./data/storage.db` and `./data/attachments/`.

---

## 3. Mode B: Linux Server Systemd Daemon Deployment

For permanent datacenter servers running Ubuntu/Debian/RHEL.

### 3.1 Directory Structure
```bash
sudo mkdir -p /opt/storage-manager/{bin,data,config}
sudo cp bin/storage-app-linux /opt/storage-manager/bin/storage-app
sudo chmod +x /opt/storage-manager/bin/storage-app
```

### 3.2 Systemd Service Unit (`/etc/systemd/system/storage-manager.service`)
```ini
[Unit]
Description=IT Infrastructure Storage Management System
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/opt/storage-manager
ExecStart=/opt/storage-manager/bin/storage-app
Restart=always
RestartSec=5s

# Environment Variables
Environment="PORT=8080"
Environment="HOST=0.0.0.0"
Environment="DB_DRIVER=sqlite"
Environment="DB_SQLITE_PATH=/opt/storage-manager/data/storage.db"
Environment="JWT_SECRET=generate-a-random-64-character-hex-string"
Environment="TOKEN_TTL_HOURS=24"

[Install]
WantedBy=multi-user.target
```

### 3.3 Enable and Start Service
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now storage-manager.service
sudo systemctl status storage-manager.service
```

---

## 4. Mode C: PostgreSQL 15+ Enterprise Multi-Facility Setup

To connect to a centralized PostgreSQL cluster:

```bash
export DB_DRIVER="postgres"
export DB_POSTGRES_DSN="postgres://storage_user:StrongPassword@db.internal:5432/storage_db?sslmode=verify-full&pool_max_conns=25"
export JWT_SECRET="your-256-bit-production-secret"
/opt/storage-manager/bin/storage-app
```

---

## 5. Reverse Proxy Configuration (NGINX + TLS HTTPS)

```nginx
server {
    listen 80;
    server_name storage.facility.internal;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name storage.facility.internal;

    ssl_certificate /etc/ssl/certs/storage.crt;
    ssl_certificate_key /etc/ssl/private/storage.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 6. Backup, Disaster Recovery & Maintenance

### 6.1 Online Hot SQLite Backup (Zero Downtime)
```bash
sqlite3 /opt/storage-manager/data/storage.db ".backup '/var/backups/storage_backup_$(date +%Y%m%d_%H%M%S).db'"
```

### 6.2 PostgreSQL Hot Dump
```bash
pg_dump -U storage_user -h db.internal -Fc storage_db > "/var/backups/pg_storage_$(date +%Y%m%d).dump"
```

---

## 7. Production Hardening Checklist

- [ ] Generated unique 64+ char `JWT_SECRET` via `openssl rand -hex 32`.
- [ ] TLS HTTPS terminated via reverse proxy to enable `__Host-RefreshToken` secure cookies.
- [ ] Configured automated daily backup cron job.
- [ ] Tested USB / Bluetooth barcode gun with `CR / Enter` suffix enabled.
