package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type UserHandler struct {
	userService    *service.UserService
	profileService *service.EmployeeProfileService
}

func NewUserHandler(userService *service.UserService, profileService *service.EmployeeProfileService) *UserHandler {
	return &UserHandler{
		userService:    userService,
		profileService: profileService,
	}
}

func (h *UserHandler) List(w http.ResponseWriter, r *http.Request) {
	users, err := h.userService.ListUsers(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, users)
}

func (h *UserHandler) Create(w http.ResponseWriter, r *http.Request) {
	var input service.CreateUserInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	user, err := h.userService.CreateUser(r.Context(), input)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, user)
}

func (h *UserHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	user, err := h.userService.GetUser(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, user)
}

func (h *UserHandler) GetProfile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if h.profileService != nil {
		profile, err := h.profileService.GetProfile(r.Context(), id)
		if err == nil && profile != nil {
			JSON(w, http.StatusOK, profile)
			return
		}
	}

	user, err := h.userService.GetUser(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, user)
}

func (h *UserHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var input service.UpdateUserInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	input.ID = id

	user, err := h.userService.UpdateUser(r.Context(), input)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, user)
}

func (h *UserHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	callerUserID := ""
	if claims := GetUserFromContext(r.Context()); claims != nil {
		callerUserID = claims.UserID
	}

	if err := h.userService.DeleteUser(r.Context(), id, callerUserID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "user deleted successfully"})
}

func (h *UserHandler) GetPermissionsCatalog(w http.ResponseWriter, r *http.Request) {
	catalog := service.GetAllPermissionsCatalog()
	JSON(w, http.StatusOK, catalog)
}

func (h *UserHandler) UpdatePermissions(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		Permissions  []string `json:"permissions"`
		AllowedViews []string `json:"allowed_views"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	user, err := h.userService.UpdateUserPermissions(r.Context(), id, req.Permissions, req.AllowedViews)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, user)
}

func (h *UserHandler) ListSessions(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	sessions, err := h.userService.ListUserSessions(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, sessions)
}

func (h *UserHandler) RevokeSession(w http.ResponseWriter, r *http.Request) {
	sessionID := chi.URLParam(r, "sessionId")
	if err := h.userService.RevokeUserSession(r.Context(), sessionID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "session revoked successfully"})
}
