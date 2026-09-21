package handler

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/google/uuid"
)

type AccountHandler struct {
	authService    *service.AuthService
	userService    *service.UserService
	profileService *service.EmployeeProfileService
}

func NewAccountHandler(
	authService *service.AuthService,
	userService *service.UserService,
	profileService *service.EmployeeProfileService,
) *AccountHandler {
	return &AccountHandler{
		authService:    authService,
		userService:    userService,
		profileService: profileService,
	}
}

type UpdateProfileRequest struct {
	FullName     string                 `json:"full_name"`
	Email        string                 `json:"email"`
	PhoneNumber  string                 `json:"phone_number"`
	Address      string                 `json:"address"`
	Gender       *domain.EmployeeGender `json:"gender,omitempty"`
	DateOfBirth  *string                `json:"date_of_birth,omitempty"`
	Bio          string                 `json:"bio"`
	AvatarURL    *string                `json:"avatar_url,omitempty"`
	EmployeeCode *string                `json:"employee_code,omitempty"`
	JobTitle     *string                `json:"job_title,omitempty"`
	DepartmentID *string                `json:"department_id,omitempty"`
	JoinedDate   *string                `json:"joined_date,omitempty"`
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

	if h.profileService != nil {
		profile, err := h.profileService.GetProfile(r.Context(), claims.UserID)
		if err == nil && profile != nil {
			JSON(w, http.StatusOK, profile)
			return
		}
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

	fullName := req.FullName
	email := req.Email
	if fullName == "" || email == "" {
		existingUser, err := h.userService.GetUser(r.Context(), claims.UserID)
		if err != nil {
			Error(w, domain.ErrInvalidInput)
			return
		}
		if fullName == "" {
			fullName = existingUser.FullName
		}
		if email == "" {
			email = existingUser.Email
		}
	}

	canEditWorkInfo := claims.Role == domain.RoleAdmin || claims.Role == domain.RoleManager
	if !canEditWorkInfo {
		for _, p := range claims.Permissions {
			if p == "*" || p == "users:profile_edit" || p == "users:edit" {
				canEditWorkInfo = true
				break
			}
		}
	}

	if h.profileService != nil {
		updated, err := h.profileService.UpdateProfile(r.Context(), domain.UpdateEmployeeProfileInput{
			UserID:          claims.UserID,
			FullName:        fullName,
			Email:           email,
			PhoneNumber:     req.PhoneNumber,
			Address:         req.Address,
			Gender:          req.Gender,
			DateOfBirth:     req.DateOfBirth,
			Bio:             req.Bio,
			AvatarURL:       req.AvatarURL,
			EmployeeCode:    req.EmployeeCode,
			JobTitle:        req.JobTitle,
			DepartmentID:    req.DepartmentID,
			JoinedDate:      req.JoinedDate,
			CanEditWorkInfo: canEditWorkInfo,
		})
		if err != nil {
			Error(w, err)
			return
		}
		JSON(w, http.StatusOK, updated)
		return
	}

	updated, err := h.userService.UpdateUser(r.Context(), service.UpdateUserInput{
		ID:       claims.UserID,
		FullName: fullName,
		Email:    email,
		IsActive: true,
	})
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, updated)
}

func (h *AccountHandler) UploadAvatar(w http.ResponseWriter, r *http.Request) {
	claims := GetUserFromContext(r.Context())
	if claims == nil {
		Error(w, domain.ErrUnauthorized)
		return
	}

	if err := r.ParseMultipartForm(5 << 20); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	file, header, err := r.FormFile("avatar")
	if err != nil {
		file, header, err = r.FormFile("file")
		if err != nil {
			Error(w, domain.ErrInvalidInput)
			return
		}
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	dir := filepath.Join(service.PhotoBaseDir, "avatars")
	if err := os.MkdirAll(dir, 0755); err != nil {
		Error(w, fmt.Errorf("failed to create avatar dir: %w", err))
		return
	}

	filename := fmt.Sprintf("avatar_%s_%s%s", claims.UserID, uuid.New().String()[:8], ext)
	outPath := filepath.Join(dir, filename)
	dst, err := os.Create(outPath)
	if err != nil {
		Error(w, fmt.Errorf("failed to save avatar file: %w", err))
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		Error(w, fmt.Errorf("failed to write avatar: %w", err))
		return
	}

	avatarURL := fmt.Sprintf("/api/v1/photos/avatars/%s", filename)
	if h.profileService != nil {
		p, err := h.profileService.UpdateAvatar(r.Context(), claims.UserID, avatarURL)
		if err == nil && p != nil {
			JSON(w, http.StatusOK, p)
			return
		}
	}

	JSON(w, http.StatusOK, map[string]string{"avatar_url": avatarURL})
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
