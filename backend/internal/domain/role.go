package domain

import (
	"context"
	"time"
)

// RoleEntity defines a dynamic role with default granular permissions and allowed navigation views.
type RoleEntity struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Label        string    `json:"label"`
	Description  string    `json:"description"`
	IsSystem     bool      `json:"is_system"`
	Permissions  []string  `json:"permissions"`
	AllowedViews []string  `json:"allowed_views"`
	UserCount    int       `json:"user_count"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// RoleRepository provides persistence operations for dynamic roles.
type RoleRepository interface {
	Create(ctx context.Context, role *RoleEntity) error
	GetByID(ctx context.Context, id string) (*RoleEntity, error)
	GetByName(ctx context.Context, name string) (*RoleEntity, error)
	List(ctx context.Context) ([]RoleEntity, error)
	Update(ctx context.Context, role *RoleEntity) error
	Delete(ctx context.Context, id string) error
	CountUsersWithRole(ctx context.Context, roleName string) (int, error)
	SyncUserPermissionsByRole(ctx context.Context, roleName string, permissions []string, allowedViews []string) (int, error)
}
