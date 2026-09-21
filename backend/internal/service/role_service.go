package service

import (
	"context"
	"errors"
	"fmt"
	"regexp"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

var (
	ErrRoleNameInvalid     = errors.New("role name must be alphanumeric or underscore, length 2-64")
	ErrRoleNameExists      = errors.New("role name already exists")
	ErrCannotDeleteAdmin   = errors.New("cannot delete the supreme admin role")
	ErrRoleHasActiveUsers  = errors.New("cannot delete role that is currently assigned to users")
	roleNameRegex          = regexp.MustCompile(`^[a-zA-Z0-9_]{2,64}$`)
)

type CreateRoleInput struct {
	Name         string   `json:"name"`
	Label        string   `json:"label"`
	Description  string   `json:"description"`
	Permissions  []string `json:"permissions"`
	AllowedViews []string `json:"allowed_views"`
}

type UpdateRoleInput struct {
	Label        string   `json:"label"`
	Description  string   `json:"description"`
	Permissions  []string `json:"permissions"`
	AllowedViews []string `json:"allowed_views"`
	SyncUsers    bool     `json:"sync_users"`
}

type RoleService struct {
	roleRepo domain.RoleRepository
}

func NewRoleService(roleRepo domain.RoleRepository) *RoleService {
	return &RoleService{roleRepo: roleRepo}
}

func (s *RoleService) CreateRole(ctx context.Context, input CreateRoleInput) (*domain.RoleEntity, error) {
	name := strings.ToLower(strings.TrimSpace(input.Name))
	if !roleNameRegex.MatchString(name) {
		return nil, ErrRoleNameInvalid
	}

	existing, err := s.roleRepo.GetByName(ctx, name)
	if err == nil && existing != nil {
		return nil, ErrRoleNameExists
	}

	label := strings.TrimSpace(input.Label)
	if label == "" {
		label = name
	}

	perms := input.Permissions
	if perms == nil {
		perms = []string{}
	}
	views := input.AllowedViews
	if views == nil {
		views = []string{}
	}

	role := &domain.RoleEntity{
		ID:           uuid.New().String(),
		Name:         name,
		Label:        label,
		Description:  strings.TrimSpace(input.Description),
		IsSystem:     false,
		Permissions:  perms,
		AllowedViews: views,
	}

	if err := s.roleRepo.Create(ctx, role); err != nil {
		return nil, fmt.Errorf("failed to create role: %w", err)
	}

	return s.roleRepo.GetByID(ctx, role.ID)
}

func (s *RoleService) GetRole(ctx context.Context, id string) (*domain.RoleEntity, error) {
	return s.roleRepo.GetByID(ctx, id)
}

func (s *RoleService) GetRoleByName(ctx context.Context, name string) (*domain.RoleEntity, error) {
	return s.roleRepo.GetByName(ctx, strings.ToLower(strings.TrimSpace(name)))
}

func (s *RoleService) ListRoles(ctx context.Context) ([]domain.RoleEntity, error) {
	return s.roleRepo.List(ctx)
}

func (s *RoleService) UpdateRole(ctx context.Context, id string, input UpdateRoleInput) (*domain.RoleEntity, error) {
	role, err := s.roleRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	label := strings.TrimSpace(input.Label)
	if label != "" {
		role.Label = label
	}
	role.Description = strings.TrimSpace(input.Description)
	if input.Permissions != nil {
		role.Permissions = input.Permissions
	}
	if input.AllowedViews != nil {
		role.AllowedViews = input.AllowedViews
	}

	if err := s.roleRepo.Update(ctx, role); err != nil {
		return nil, fmt.Errorf("failed to update role: %w", err)
	}

	if input.SyncUsers {
		_, _ = s.roleRepo.SyncUserPermissionsByRole(ctx, role.Name, role.Permissions, role.AllowedViews)
	}

	return s.roleRepo.GetByID(ctx, id)
}

func (s *RoleService) DeleteRole(ctx context.Context, id string) error {
	role, err := s.roleRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	if role.Name == "admin" {
		return ErrCannotDeleteAdmin
	}

	count, err := s.roleRepo.CountUsersWithRole(ctx, role.Name)
	if err != nil {
		return err
	}
	if count > 0 {
		return fmt.Errorf("%w: %d user(s) currently assigned", ErrRoleHasActiveUsers, count)
	}

	return s.roleRepo.Delete(ctx, id)
}
