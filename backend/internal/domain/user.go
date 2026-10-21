package domain

import (
	"context"
	"time"
)

type Role string

const (
	RoleAdmin    Role = "admin"
	RoleManager  Role = "manager"
	RoleOperator Role = "operator"
	RoleViewer   Role = "viewer"
)

type User struct {
	ID                  string     `json:"id"`
	Username            string     `json:"username"`
	Email               string     `json:"email"`
	PasswordHash        string     `json:"-"`
	FullName            string     `json:"full_name"`
	EmployeeCode        string     `json:"employee_code,omitempty"`
	Role                Role       `json:"role"`
	IsActive            bool       `json:"is_active"`
	MustChangePassword  bool       `json:"must_change_password"`
	PermissionsJSON     string           `json:"permissions_json,omitempty"`
	AllowedViews        []string         `json:"allowed_views,omitempty"`
	Permissions         []string         `json:"permissions,omitempty"`
	PrimaryDepartmentID *string          `json:"primary_department_id,omitempty"`
	Departments         []UserDepartment `json:"departments,omitempty"`
	FailedLoginAttempts int              `json:"failed_login_attempts"`
	LockedUntil         *time.Time `json:"locked_until,omitempty"`
	LastLoginAt         *time.Time `json:"last_login_at,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type UserAccessPolicy struct {
	AllowedViews []string `json:"allowed_views"`
	Permissions  []string `json:"permissions"`
}

type UserSession struct {
	ID               string     `json:"id"`
	UserID           string     `json:"user_id"`
	RefreshTokenHash string     `json:"-"`
	UserAgent        string     `json:"user_agent"`
	IPAddress        string     `json:"ip_address"`
	ExpiresAt        time.Time  `json:"expires_at"`
	RevokedAt        *time.Time `json:"revoked_at,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	IsCurrent        bool       `json:"is_current,omitempty"`
}

type UserRepository interface {
	Create(ctx context.Context, user *User) error
	GetByID(ctx context.Context, id string) (*User, error)
	GetByUsernameOrEmail(ctx context.Context, identifier string) (*User, error)
	List(ctx context.Context) ([]User, error)
	Count(ctx context.Context) (int64, error)
	Update(ctx context.Context, user *User) error
	Delete(ctx context.Context, id string) error
	UpdatePassword(ctx context.Context, userID string, passwordHash string) error
	SetMustChangePassword(ctx context.Context, userID string, mustChange bool) error
	RecordFailedLogin(ctx context.Context, userID string, attempts int, lockedUntil *time.Time) error
	ResetFailedLogins(ctx context.Context, userID string) error
	CreateSession(ctx context.Context, session *UserSession) error
	GetSessionByTokenHash(ctx context.Context, tokenHash string) (*UserSession, error)
	RevokeSession(ctx context.Context, sessionID string) error
	RevokeAllUserSessions(ctx context.Context, userID string) error
	RevokeOtherUserSessions(ctx context.Context, userID string, currentSessionID string) error
	ListSessions(ctx context.Context, userID string) ([]UserSession, error)
}

func DefaultPermissionsForRole(role Role) []string {
	switch role {
	case RoleAdmin:
		return []string{"*"}
	case RoleManager:
		return []string{
			"assets:view", "assets:create", "assets:edit", "assets:mount", "assets:lifecycle",
			"inventory:view", "inventory:create", "inventory:edit", "inventory:adjust", "inventory:view_cost",
			"locations:view", "locations:create", "locations:edit",
			"procurement:view", "procurement:create", "procurement:approve", "procurement:cancel", "procurement:receive",
			"logistics:view", "logistics:transfer", "logistics:putaway",
			"audits:view", "audits:create", "audits:scan", "audits:reconcile", "audits:finalize",
			"vendors:view", "vendors:create", "vendors:edit",
			"users:view", "users:profile_edit",
			"system:export", "system:logs",
		}
	case RoleOperator:
		return []string{
			"assets:view", "assets:create", "assets:edit", "assets:mount",
			"inventory:view", "inventory:create", "inventory:edit", "inventory:adjust",
			"locations:view",
			"procurement:view", "procurement:create", "procurement:receive",
			"logistics:view", "logistics:transfer", "logistics:putaway",
			"audits:view", "audits:create", "audits:scan",
			"vendors:view",
			"users:view",
			"system:export",
		}
	case RoleViewer:
		return []string{
			"assets:view", "inventory:view", "locations:view", "procurement:view",
			"logistics:view", "audits:view", "vendors:view", "system:export",
		}
	default:
		return []string{}
	}
}

func DefaultViewsForRole(role Role) []string {
	all := []string{
		"dashboard", "locations", "categories", "catalog", "assets", "inventory",
		"procurement", "vendors", "po-staging", "staging-intake", "scanner", "audits",
		"dispatch", "transactions", "users",
	}
	if role == RoleAdmin {
		return all
	}
	return []string{
		"dashboard", "locations", "categories", "catalog", "assets", "inventory",
		"procurement", "vendors", "po-staging", "staging-intake", "scanner", "audits",
		"dispatch", "transactions",
	}
}
