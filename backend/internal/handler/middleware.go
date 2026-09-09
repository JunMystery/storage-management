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
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			Error(w, domain.ErrUnauthorized)
			return
		}

		tokenString := strings.TrimPrefix(authHeader, "Bearer ")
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
