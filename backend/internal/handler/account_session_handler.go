package handler

import (
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/go-chi/chi/v5"
)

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
