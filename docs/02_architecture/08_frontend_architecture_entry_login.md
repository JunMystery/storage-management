# Frontend Architecture: Entry Point, Setup Wizard & Login

## 1. Entry Point Routing & Lifecycle Flow (OWASP Aligned)

When a user opens `http://localhost:8080`, the React SPA executes an immediate startup sequence without relying on vulnerable `localStorage` tokens:

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Web Browser (SPA)
    participant AuthStore as Zustand In-Memory Store
    participant API as Backend /api/v1/auth
    participant Router as React Router

    Browser->>API: GET /auth/setup-status
    alt Setup Not Completed (First Run / Fresh DB)
        API-->>Browser: { is_setup_completed: false }
        Browser->>Router: Redirect to /setup (First-Run Admin Wizard)
    else Setup Completed
        API-->>Browser: { is_setup_completed: true }
        Browser->>API: POST /auth/refresh (Browser sends __Host-RefreshToken HttpOnly Cookie)
        alt Valid Cookie Present
            API-->>AuthStore: Return New In-Memory AccessToken + User Profile
            Browser->>Router: Redirect to /dashboard
        else No Cookie / Invalid
            Browser->>Router: Render /login Screen
        end
    end
```

---

## 2. Screen Specifications

### 2.1 First-Run Setup Wizard (`/setup`)
* **Trigger**: Automatically rendered if database has 0 user accounts.
* **UX / Visual Design**:
  - Centered modern glassmorphic card with Framer Motion fade-in.
  - Step 1: **Database Engine Selection** (SQLite local file or PostgreSQL connection test).
  - Step 2: **Create Master Administrator** (Username, Email, Strong Password).
  - Step 3: **Facility Initialization** (Name of the primary facility / datacenter).
* **Security Guard**: Backend permanently locks the `/setup` endpoint once the first admin user is inserted.

### 2.2 Login Screen (`/login`)
* **UX / Visual Design**:
  - Dark mode by default (slate-900 / zinc-950) with animated ambient background mesh.
  - Interactive inputs with floating labels and Lucide icons (User, Lock, Eye toggle for password visibility).
  - "Remember Me" toggle checkbox.
  - Micro-Interactions:
    - **Submit Button**: Loading spinner with disabled state during authentication.
    - **Error Feedback**: Smooth Framer Motion card shake animation + glowing red outline with descriptive toast on invalid credentials or locked account.
* **Client State Management**:
  - Access token is held **strictly in-memory** inside the `Zustand` store.
  - Long-lived refresh session is held securely in the browser's **`__Host-RefreshToken` HttpOnly Cookie**.
  - Silent background refresh interval renews the in-memory access token before expiration.

---

## 3. Frontend Client-Side Route Protection (`ProtectedRoute.tsx`)

```typescript
export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const { user, accessToken, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) {
    return <FullPageLoadingSpinner />;
  }

  if (!accessToken || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
```
