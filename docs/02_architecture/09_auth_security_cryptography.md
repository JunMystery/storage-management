# Security Architecture: OWASP Password Hashing & Session Management

This specification is codified against the **OWASP Password Storage Cheat Sheet** and **OWASP Session Management Cheat Sheet**.

---

## 1. Password Hashing Specification (Argon2id)

The system uses **Argon2id** (the winner of the Password Hashing Competition and OWASP Gold Standard), providing maximum resistance against GPU/ASIC brute-force attacks.

```mermaid
graph LR
    Input[Plaintext Password] --> Salt[Generate 16-Byte Cryptographic Salt]
    Salt --> Argon2[Argon2id Hash Function\nTime: 3 passes, Memory: 64MB, Threads: 2]
    Argon2 --> EncodedString["Encoded Hash String: $argon2id$v=19$m=65536,t=3,p=2$..."]
    EncodedString --> DB[(users.password_hash)]
```

### 1.1 Cryptographic Parameters
- **Memory Cost ($m$)**: `64 * 1024 KiB` (64 MB).
- **Time Cost / Iterations ($t$)**: `3 passes`.
- **Parallelism ($p$)**: `2 threads`.
- **Salt Length**: `16 bytes` from `crypto/rand`.
- **Hash Output Length**: `32 bytes`.

### 1.2 Verification & Side-Channel Mitigation
Password comparison is executed using `crypto/subtle.ConstantTimeCompare` to eliminate timing-attack vulnerabilities.

---

## 2. Session Management & Token Storage (OWASP Standards)

> [!IMPORTANT]
> **Zero LocalStorage Credential Rule**: Per OWASP guidance, access tokens and refresh tokens must never be stored in `localStorage` or `sessionStorage` due to XSS extraction risks.

```mermaid
sequenceDiagram
    autonumber
    participant Client as React SPA (In-Memory State)
    participant Backend as Go Auth Service
    participant DB as user_sessions Table

    Client->>Backend: POST /auth/login (username, password)
    Backend->>Backend: Verify Argon2id Hash
    Backend->>DB: Store SHA256(RefreshToken)
    Backend-->>Client: Return AccessToken (JSON body) + Set-Cookie: __Host-RefreshToken (HttpOnly)

    Note over Client,Backend: Regular API Calls with Header 'Authorization: Bearer AccessToken'

    Client->>Backend: POST /auth/refresh (Cookie automatically sent by browser)
    Backend->>DB: Verify & Revoke Old RefreshToken (RTR)
    Backend->>DB: Store New SHA256(NewRefreshToken)
    Backend-->>Client: Return New AccessToken + Set-Cookie: __Host-RefreshToken
```

---

## 3. Cookie Directives & Name Prefixes

### `__Host-RefreshToken` Cookie
- **Name Prefix**: `__Host-` (Enforces `Secure`, `Path=/`, and forbids subdomain overriding).
- **Attributes**:
  ```http
  Set-Cookie: __Host-RefreshToken=<256-bit-token>; Secure; HttpOnly; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800
  ```

---

## 4. Cache Control & Logout Sanitation

### 4.1 Anti-Caching Directives
Every response from `/api/v1/auth/*` returns:
```http
Cache-Control: no-store
Pragma: no-cache
```

### 4.2 Logout & Complete Client Purge
When `POST /api/v1/auth/logout` is called:
1. Backend marks `user_sessions.revoked_at = NOW()`.
2. Backend responds with the `Clear-Site-Data` header to force browser sanitation:
   ```http
   Clear-Site-Data: "cache", "cookies", "storage"
   ```

---

## 5. Brute-Force Lockout & Session Fixation Protection
- **Lockout Policy**: After **5 consecutive failed attempts**, the account is locked for **15 minutes** (`users.locked_until = NOW() + 15 min`).
- **Session Fixation Defense**: A completely new session identifier and token pair is generated on every login, privilege change, and password reset.
