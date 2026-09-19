package handler

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type AccountHandler struct {
	authService *service.AuthService
	userService *service.UserService
}

func NewAccountHandler(authService *service.AuthService, userService *service.UserService) *AccountHandler {
	return &AccountHandler{
		authService: authService,
		userService: userService,
	}
}

type UpdateProfileRequest struct {
	FullName string `json:"full_name"`
	Email    string `json:"email"`
}

type ChangePasswordRequest struct {
	CurrentPassword     string `json:"current_password"`
	NewPassword         string `json:"new_password"`
	RevokeOtherSessions bool   `json:"revoke_other_sessions"`
}

func (h *AccountHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	user, err := h.userService.GetUser(r.Context(), claims.UserID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, user)
}

func (h *AccountHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	var req UpdateProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.FullName == "" || req.Email == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	updated, err := h.userService.UpdateUser(r.Context(), service.UpdateUserInput{
		ID:       claims.UserID,
		FullName: req.FullName,
		Email:    req.Email,
		IsActive: true,
	})
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, updated)
}

func (h *AccountHandler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	var req ChangePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	tokens, err := h.authService.ChangePassword(
		r.Context(),
		claims.UserID,
		req.CurrentPassword,
		req.NewPassword,
		req.RevokeOtherSessions,
		claims.SessionID,
		r.UserAgent(),
		r.RemoteAddr,
	)
	if err != nil {
		Error(w, err)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "refresh_token",
		Value:    tokens.RefreshToken,
		Path:     "/api/v1/auth",
		HttpOnly: true,
		Secure:   false,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   30 * 86400,
		Expires:  time.Now().Add(30 * 24 * time.Hour),
	})

	JSON(w, http.StatusOK, tokens)
}

func (h *AccountHandler) ListSessions(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	sessions, err := h.userService.ListUserSessions(r.Context(), claims.UserID)
	if err != nil {
		Error(w, err)
		return
	}

	for i := range sessions {
		if sessions[i].ID == claims.SessionID {
			sessions[i].IsCurrent = true
		}
	}

	JSON(w, http.StatusOK, sessions)
}

func (h *AccountHandler) RevokeSession(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	targetSessionID := chi.URLParam(r, "id")
	if targetSessionID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userSessions, err := h.userService.ListUserSessions(r.Context(), claims.UserID)
	if err != nil {
		Error(w, err)
		return
	}

	found := false
	for _, s := range userSessions {
		if s.ID == targetSessionID {
			found = true
			break
		}
	}
	if !found {
		Error(w, domain.ErrForbidden)
		return
	}

	if err := h.userService.RevokeUserSession(r.Context(), targetSessionID); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"message": "session revoked successfully"})
}

func (h *AccountHandler) RevokeOtherSessions(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	userSessions, err := h.userService.ListUserSessions(r.Context(), claims.UserID)
	if err != nil {
		Error(w, err)
		return
	}

	for _, s := range userSessions {
		if s.ID != claims.SessionID {
			_ = h.userService.RevokeUserSession(r.Context(), s.ID)
		}
	}

	JSON(w, http.StatusOK, map[string]string{"message": "all other sessions revoked successfully"})
}
