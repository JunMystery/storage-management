package domain

import (
	"context"
	"time"
)

type DepartmentRole string

const (
	DeptRoleManager  DepartmentRole = "manager"
	DeptRoleOperator DepartmentRole = "operator"
	DeptRoleViewer   DepartmentRole = "viewer"
)

type Department struct {
	ID          string    `json:"id"`
	Code        string    `json:"code"`
	Name        string    `json:"name"`
	Description string    `json:"description,omitempty"`
	IsActive    bool      `json:"is_active"`
	MemberCount int       `json:"member_count,omitempty"`
	AssetCount  int       `json:"asset_count,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type UserDepartment struct {
	ID           string         `json:"id"`
	UserID       string         `json:"user_id"`
	DepartmentID string         `json:"department_id"`
	Role         DepartmentRole `json:"role"`
	IsPrimary    bool           `json:"is_primary"`
	CreatedAt    time.Time      `json:"created_at"`

	// Enriched fields for response
	DepartmentCode string `json:"department_code,omitempty"`
	DepartmentName string `json:"department_name,omitempty"`
	Username       string `json:"username,omitempty"`
	FullName       string `json:"full_name,omitempty"`
	UserEmail      string `json:"user_email,omitempty"`
}

type DepartmentRepository interface {
	Create(ctx context.Context, dept *Department) error
	GetByID(ctx context.Context, id string) (*Department, error)
	GetByCode(ctx context.Context, code string) (*Department, error)
	List(ctx context.Context) ([]Department, error)
	Update(ctx context.Context, dept *Department) error
	Delete(ctx context.Context, id string) error

	// Memberships
	ListUserDepartments(ctx context.Context, userID string) ([]UserDepartment, error)
	ListDepartmentMembers(ctx context.Context, departmentID string) ([]UserDepartment, error)
	AssignUserDepartment(ctx context.Context, ud *UserDepartment) error
	RemoveUserDepartment(ctx context.Context, userID string, departmentID string) error
	GetUserRoleInDepartment(ctx context.Context, userID string, departmentID string) (DepartmentRole, error)
}
