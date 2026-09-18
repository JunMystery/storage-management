package handler

import (
	"context"
	"net/http"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

type contextKey string

const (
	UserContextKey contextKey = "authenticated_user"
)

type Middleware struct {
	authService *service.AuthService
}

func NewMiddleware(authService *service.AuthService) *Middleware {
	return &Middleware{authService: authService}
}

func (m *Middleware) Authenticate(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var tokenString string
		authHeader := r.Header.Get("Authorization")
		if strings.HasPrefix(authHeader, "Bearer ") {
			tokenString = strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
		}

		if tokenString == "" {
			Error(w, domain.ErrUnauthorized)
			return
		}

		claims, err := m.authService.ValidateAccessToken(tokenString)
		if err != nil {
			Error(w, domain.ErrUnauthorized)
			return
		}

		ctx := context.WithValue(r.Context(), UserContextKey, claims)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func (m *Middleware) RequireRoles(allowedRoles ...domain.Role) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims, ok := r.Context().Value(UserContextKey).(*service.JWTClaims)
			if !ok || claims == nil {
				Error(w, domain.ErrUnauthorized)
				return
			}

			isAllowed := false
			for _, role := range allowedRoles {
				if claims.Role == role || claims.Role == domain.RoleAdmin {
					isAllowed = true
					break
				}
			}

			if !isAllowed {
				Error(w, domain.ErrForbidden)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func (m *Middleware) RequirePermission(permission string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims, ok := r.Context().Value(UserContextKey).(*service.JWTClaims)
			if !ok || claims == nil {
				Error(w, domain.ErrUnauthorized)
				return
			}

			if claims.Role == domain.RoleAdmin {
				next.ServeHTTP(w, r)
				return
			}

			for _, p := range claims.Permissions {
				if p == "*" || p == permission {
					next.ServeHTTP(w, r)
					return
				}
			}

			Error(w, domain.ErrForbidden)
		})
	}
}

func GetUserFromContext(ctx context.Context) *service.JWTClaims {
	if claims, ok := ctx.Value(UserContextKey).(*service.JWTClaims); ok {
		return claims
	}
	return nil
}

// SecurityHeaders sets baseline protective HTTP headers across all API responses
func SecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		w.Header().Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		next.ServeHTTP(w, r)
	})
}

// GlobalBodyLimit bounds request payload sizes, permitting larger sizes for file uploads
func GlobalBodyLimit(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		maxBytes := int64(2 * 1024 * 1024) // 2MB default for standard JSON payloads
		if strings.HasPrefix(r.Header.Get("Content-Type"), "multipart/form-data") {
			maxBytes = 32 * 1024 * 1024 // 32MB for photo & invoice attachments
		}
		r.Body = http.MaxBytesReader(w, r.Body, maxBytes)
		next.ServeHTTP(w, r)
	})
}
