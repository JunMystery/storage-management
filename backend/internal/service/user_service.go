package service

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type UserService struct {
	userRepo    domain.UserRepository
	authService *AuthService
	roleRepo    domain.RoleRepository
}

func NewUserService(userRepo domain.UserRepository, authService *AuthService) *UserService {
	return &UserService{
		userRepo:    userRepo,
		authService: authService,
	}
}

func (s *UserService) SetRoleRepo(roleRepo domain.RoleRepository) {
	s.roleRepo = roleRepo
}

var defaultViews = []string{
	"dashboard",
	"locations",
	"assets",
	"inventory",
	"procurement",
	"audits",
	"scanner",
}

func (s *UserService) ListUsers(ctx context.Context) ([]domain.User, error) {
	users, err := s.userRepo.List(ctx)
	if err != nil {
		return nil, err
	}
	for i := range users {
		if len(users[i].AllowedViews) == 0 {
			users[i].AllowedViews = defaultViews
		}
	}
	return users, nil
}

func (s *UserService) GetUser(ctx context.Context, id string) (*domain.User, error) {
	u, err := s.userRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if len(u.AllowedViews) == 0 {
		u.AllowedViews = defaultViews
	}
	return u, nil
}

type CreateUserInput struct {
	Username     string      `json:"username"`
	Email        string      `json:"email"`
	Password     string      `json:"password"`
	FullName     string      `json:"full_name"`
	Role         domain.Role `json:"role"`
	AllowedViews []string    `json:"allowed_views"`
	Permissions  []string    `json:"permissions,omitempty"`
}

func (s *UserService) CreateUser(ctx context.Context, input CreateUserInput) (*domain.User, error) {
	if input.Username == "" || input.Email == "" || input.Password == "" || input.FullName == "" {
		return nil, domain.ErrInvalidInput
	}
	if input.Role == "" {
		input.Role = domain.RoleViewer
	}

	hash, err := s.authService.HashPassword(input.Password)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	if len(input.Permissions) == 0 && s.roleRepo != nil {
		if r, err := s.roleRepo.GetByName(ctx, string(input.Role)); err == nil && r != nil {
			input.Permissions = r.Permissions
			if len(input.AllowedViews) == 0 && len(r.AllowedViews) > 0 {
				input.AllowedViews = r.AllowedViews
			}
		}
	}

	views := input.AllowedViews
	if len(views) == 0 {
		views = defaultViews
	}
	policy := domain.UserAccessPolicy{
		AllowedViews: views,
		Permissions:  input.Permissions,
	}
	b, _ := json.Marshal(policy)

	user := &domain.User{
		ID:              uuid.New().String(),
		Username:        input.Username,
		Email:           input.Email,
		PasswordHash:    hash,
		FullName:        input.FullName,
		Role:            input.Role,
		IsActive:        true,
		PermissionsJSON: string(b),
		AllowedViews:    views,
		Permissions:     input.Permissions,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}
	return user, nil
}

type UpdateUserInput struct {
	ID                 string      `json:"id"`
	Username           string      `json:"username"`
	Email              string      `json:"email"`
	FullName           string      `json:"full_name"`
	Role               domain.Role `json:"role"`
	IsActive           bool        `json:"is_active"`
	MustChangePassword *bool       `json:"must_change_password,omitempty"`
	AllowedViews       []string    `json:"allowed_views"`
	Permissions        []string    `json:"permissions,omitempty"`
	NewPassword        string      `json:"new_password,omitempty"`
}

func (s *UserService) countActiveAdmins(ctx context.Context) (int, error) {
	users, err := s.userRepo.List(ctx)
	if err != nil {
		return 0, err
	}
	count := 0
	for _, u := range users {
		if u.Role == domain.RoleAdmin && u.IsActive {
			count++
		}
	}
	return count, nil
}

func (s *UserService) UpdateUser(ctx context.Context, input UpdateUserInput) (*domain.User, error) {
	u, err := s.userRepo.GetByID(ctx, input.ID)
	if err != nil {
		return nil, err
	}

	// Security: Prevent deactivating or demoting the last active administrator
	if (input.Role != "" && input.Role != domain.RoleAdmin && u.Role == domain.RoleAdmin) || (!input.IsActive && u.IsActive && u.Role == domain.RoleAdmin) {
		activeAdmins, _ := s.countActiveAdmins(ctx)
		if activeAdmins <= 1 {
			return nil, fmt.Errorf("cannot demote or deactivate the last active administrator")
		}
	}

	if input.Username != "" {
		u.Username = input.Username
	}
	if input.Email != "" {
		u.Email = input.Email
	}
	if input.FullName != "" {
		u.FullName = input.FullName
	}
	if input.Role != "" {
		u.Role = input.Role
	}
	u.IsActive = input.IsActive

	if input.MustChangePassword != nil {
		u.MustChangePassword = *input.MustChangePassword
	}

	if len(input.AllowedViews) > 0 {
		u.AllowedViews = input.AllowedViews
	}
	if len(input.Permissions) > 0 {
		u.Permissions = input.Permissions
	}

	if err := s.userRepo.Update(ctx, u); err != nil {
		return nil, err
	}

	if input.NewPassword != "" {
		newHash, err := s.authService.HashPassword(input.NewPassword)
		if err != nil {
			return nil, fmt.Errorf("failed to hash new password: %w", err)
		}
		if err := s.userRepo.UpdatePassword(ctx, u.ID, newHash); err != nil {
			return nil, err
		}
		mustChange := true
		if input.MustChangePassword != nil {
			mustChange = *input.MustChangePassword
		}
		_ = s.userRepo.SetMustChangePassword(ctx, u.ID, mustChange)
		u.MustChangePassword = mustChange
		_ = s.userRepo.RevokeAllUserSessions(ctx, u.ID)
	}

	return u, nil
}

func (s *UserService) DeleteUser(ctx context.Context, id string, callerUserID string) error {
	if callerUserID != "" && id == callerUserID {
		return fmt.Errorf("cannot delete your own account")
	}

	target, err := s.userRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	if target.Role == domain.RoleAdmin {
		activeAdmins, _ := s.countActiveAdmins(ctx)
		if activeAdmins <= 1 {
			return fmt.Errorf("cannot delete the last active administrator")
		}
	}

	_ = s.userRepo.RevokeAllUserSessions(ctx, id)
	return s.userRepo.Delete(ctx, id)
}

func (s *UserService) UpdateUserPermissions(ctx context.Context, userID string, permissions []string, allowedViews []string) (*domain.User, error) {
	u, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	u.Permissions = permissions
	if len(allowedViews) > 0 {
		u.AllowedViews = allowedViews
	}
	if err := s.userRepo.Update(ctx, u); err != nil {
		return nil, err
	}
	return u, nil
}

func (s *UserService) ListUserSessions(ctx context.Context, userID string) ([]domain.UserSession, error) {
	return s.userRepo.ListSessions(ctx, userID)
}

func (s *UserService) RevokeUserSession(ctx context.Context, sessionID string) error {
	return s.userRepo.RevokeSession(ctx, sessionID)
}
