package handler

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

type AuthHandler struct {
	authService *service.AuthService
}

func NewAuthHandler(authService *service.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

type SetupRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
	FullName string `json:"full_name"`
}

type LoginRequest struct {
	Username   string `json:"username"`
	Password   string `json:"password"`
	RememberMe bool   `json:"remember_me"`
}

func (h *AuthHandler) GetStatus(w http.ResponseWriter, r *http.Request) {
	completed, err := h.authService.IsSetupCompleted(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]bool{"is_setup_completed": completed})
}

func (h *AuthHandler) Setup(w http.ResponseWriter, r *http.Request) {
	var req SetupRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Username == "" || req.Email == "" || req.Password == "" || req.FullName == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	tokens, err := h.authService.SetupMasterAdmin(r.Context(), req.Username, req.Email, req.Password, req.FullName)
	if err != nil {
		Error(w, err)
		return
	}

	h.setRefreshCookie(w, tokens.RefreshToken, true)
	JSON(w, http.StatusCreated, tokens)
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	tokens, err := h.authService.Login(r.Context(), req.Username, req.Password, r.UserAgent(), r.RemoteAddr, req.RememberMe)
	if err != nil {
		Error(w, err)
		return
	}

	h.setRefreshCookie(w, tokens.RefreshToken, req.RememberMe)
	JSON(w, http.StatusOK, tokens)
}

func (h *AuthHandler) Refresh(w http.ResponseWriter, r *http.Request) {
	var refreshToken string

	if r.Body != nil {
		var req struct {
			RefreshToken string `json:"refresh_token"`
		}
		_ = json.NewDecoder(r.Body).Decode(&req)
		refreshToken = req.RefreshToken
	}

	if refreshToken == "" {
		if cookie, err := r.Cookie("refresh_token"); err == nil && cookie.Value != "" {
			refreshToken = cookie.Value
		} else if cookie, err := r.Cookie("__Host-RefreshToken"); err == nil && cookie.Value != "" {
			refreshToken = cookie.Value
		}
	}

	if refreshToken == "" {
		h.clearRefreshCookie(w)
		Error(w, domain.ErrUnauthorized)
		return
	}

	tokens, err := h.authService.RefreshTokens(r.Context(), refreshToken, r.UserAgent(), r.RemoteAddr)
	if err != nil {
		h.clearRefreshCookie(w)
		Error(w, err)
		return
	}

	isPersistent := true
	if cookie, err := r.Cookie("refresh_token"); err == nil {
		if cookie.MaxAge < 0 || (cookie.Expires.IsZero() && cookie.MaxAge == 0) {
			isPersistent = false
		}
	}
	h.setRefreshCookie(w, tokens.RefreshToken, isPersistent)
	JSON(w, http.StatusOK, tokens)
}

func (h *AuthHandler) Logout(w http.ResponseWriter, r *http.Request) {
	var refreshToken string

	if r.Body != nil {
		var req struct {
			RefreshToken string `json:"refresh_token"`
		}
		_ = json.NewDecoder(r.Body).Decode(&req)
		refreshToken = req.RefreshToken
	}

	if refreshToken == "" {
		if cookie, err := r.Cookie("refresh_token"); err == nil && cookie.Value != "" {
			refreshToken = cookie.Value
		} else if cookie, err := r.Cookie("__Host-RefreshToken"); err == nil && cookie.Value != "" {
			refreshToken = cookie.Value
		}
	}

	if refreshToken != "" {
		_ = h.authService.Logout(r.Context(), refreshToken)
	}

	h.clearRefreshCookie(w)
	w.Header().Set("Clear-Site-Data", `"cache", "cookies", "storage"`)
	JSON(w, http.StatusOK, map[string]string{"message": "successfully logged out"})
}

func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}
	JSON(w, http.StatusOK, claims)
}

func (h *AuthHandler) setRefreshCookie(w http.ResponseWriter, token string, rememberMe bool) {
	cookie := &http.Cookie{
		Name:     "refresh_token",
		Value:    token,
		Path:     "/api/v1/auth",
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
	}
	if rememberMe {
		cookie.MaxAge = 30 * 86400
		cookie.Expires = time.Now().Add(30 * 24 * time.Hour)
	}
	http.SetCookie(w, cookie)
}

func (h *AuthHandler) clearRefreshCookie(w http.ResponseWriter) {
	http.SetCookie(w, &http.Cookie{
		Name:     "refresh_token",
		Value:    "",
		Path:     "/api/v1/auth",
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
		Expires:  time.Unix(0, 0),
	})
	http.SetCookie(w, &http.Cookie{
		Name:     "__Host-RefreshToken",
		Value:    "",
		Path:     "/api/v1/auth",
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
		Expires:  time.Unix(0, 0),
	})
}
