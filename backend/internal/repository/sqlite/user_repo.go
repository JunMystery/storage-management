package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type UserRepo struct {
	db *DB
}

func NewUserRepo(db *DB) *UserRepo {
	return &UserRepo{db: db}
}

func populatePermissions(u *domain.User, permJSON string) {
	u.PermissionsJSON = permJSON
	trimmed := strings.TrimSpace(permJSON)
	if trimmed != "" {
		if strings.HasPrefix(trimmed, "{") {
			var policy domain.UserAccessPolicy
			if err := json.Unmarshal([]byte(trimmed), &policy); err == nil {
				u.AllowedViews = policy.AllowedViews
				u.Permissions = policy.Permissions
			}
		} else if strings.HasPrefix(trimmed, "[") {
			_ = json.Unmarshal([]byte(trimmed), &u.AllowedViews)
		}
	}
	if len(u.AllowedViews) == 0 {
		u.AllowedViews = domain.DefaultViewsForRole(u.Role)
	}
	if len(u.Permissions) == 0 {
		u.Permissions = domain.DefaultPermissionsForRole(u.Role)
	}
}

func (r *UserRepo) Create(ctx context.Context, u *domain.User) error {
	query := `
		INSERT INTO users (id, username, email, password_hash, full_name, role, is_active, must_change_password, permissions_json, failed_login_attempts, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	u.CreatedAt = now
	u.UpdatedAt = now

	policy := domain.UserAccessPolicy{
		AllowedViews: u.AllowedViews,
		Permissions:  u.Permissions,
	}
	if len(policy.AllowedViews) == 0 {
		policy.AllowedViews = domain.DefaultViewsForRole(u.Role)
	}
	if len(policy.Permissions) == 0 {
		policy.Permissions = domain.DefaultPermissionsForRole(u.Role)
	}
	b, _ := json.Marshal(policy)
	u.PermissionsJSON = string(b)
	u.AllowedViews = policy.AllowedViews
	u.Permissions = policy.Permissions

	_, err := r.db.ExecContext(ctx, query, u.ID, u.Username, u.Email, u.PasswordHash, u.FullName, string(u.Role), u.IsActive, u.MustChangePassword, u.PermissionsJSON, u.FailedLoginAttempts, u.CreatedAt, u.UpdatedAt)
	return err
}

func (r *UserRepo) GetByID(ctx context.Context, id string) (*domain.User, error) {
	query := `
		SELECT u.id, u.username, u.email, u.password_hash, u.full_name, u.role, u.is_active, COALESCE(u.must_change_password, 0), COALESCE(u.permissions_json, ''), u.failed_login_attempts, u.locked_until, u.last_login_at, u.created_at, u.updated_at, COALESCE(ep.employee_code, '')
		FROM users u
		LEFT JOIN employee_profiles ep ON ep.user_id = u.id
		WHERE u.id = ?
	`
	var u domain.User
	var roleStr string
	var permJSON string
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&u.ID, &u.Username, &u.Email, &u.PasswordHash, &u.FullName, &roleStr,
		&u.IsActive, &u.MustChangePassword, &permJSON, &u.FailedLoginAttempts, &u.LockedUntil, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt, &u.EmployeeCode,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	u.Role = domain.Role(roleStr)
	populatePermissions(&u, permJSON)
	return &u, err
}

func (r *UserRepo) GetByUsernameOrEmail(ctx context.Context, identifier string) (*domain.User, error) {
	query := `
		SELECT u.id, u.username, u.email, u.password_hash, u.full_name, u.role, u.is_active, COALESCE(u.must_change_password, 0), COALESCE(u.permissions_json, ''), u.failed_login_attempts, u.locked_until, u.last_login_at, u.created_at, u.updated_at, COALESCE(ep.employee_code, '')
		FROM users u
		LEFT JOIN employee_profiles ep ON ep.user_id = u.id
		WHERE u.username = ? OR u.email = ?
	`
	var u domain.User
	var roleStr string
	var permJSON string
	err := r.db.QueryRowContext(ctx, query, identifier, identifier).Scan(
		&u.ID, &u.Username, &u.Email, &u.PasswordHash, &u.FullName, &roleStr,
		&u.IsActive, &u.MustChangePassword, &permJSON, &u.FailedLoginAttempts, &u.LockedUntil, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt, &u.EmployeeCode,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	u.Role = domain.Role(roleStr)
	populatePermissions(&u, permJSON)
	return &u, err
}

func (r *UserRepo) List(ctx context.Context) ([]domain.User, error) {
	query := `
		SELECT u.id, u.username, u.email, u.password_hash, u.full_name, u.role, u.is_active, COALESCE(u.must_change_password, 0), COALESCE(u.permissions_json, ''), u.failed_login_attempts, u.locked_until, u.last_login_at, u.created_at, u.updated_at, COALESCE(ep.employee_code, '')
		FROM users u
		LEFT JOIN employee_profiles ep ON ep.user_id = u.id
		ORDER BY u.created_at ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []domain.User
	for rows.Next() {
		var u domain.User
		var roleStr string
		var permJSON string
		if err := rows.Scan(
			&u.ID, &u.Username, &u.Email, &u.PasswordHash, &u.FullName, &roleStr,
			&u.IsActive, &u.MustChangePassword, &permJSON, &u.FailedLoginAttempts, &u.LockedUntil, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt, &u.EmployeeCode,
		); err != nil {
			return nil, err
		}
		u.Role = domain.Role(roleStr)
		populatePermissions(&u, permJSON)
		users = append(users, u)
	}
	return users, rows.Err()
}

func (r *UserRepo) Count(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM users").Scan(&count)
	return count, err
}

func (r *UserRepo) Update(ctx context.Context, u *domain.User) error {
	query := `
		UPDATE users
		SET username = ?, email = ?, full_name = ?, role = ?, is_active = ?, must_change_password = ?, permissions_json = ?, updated_at = ?
		WHERE id = ?
	`
	u.UpdatedAt = time.Now().UTC()
	policy := domain.UserAccessPolicy{
		AllowedViews: u.AllowedViews,
		Permissions:  u.Permissions,
	}
	if len(policy.AllowedViews) == 0 {
		policy.AllowedViews = domain.DefaultViewsForRole(u.Role)
	}
	if len(policy.Permissions) == 0 {
		policy.Permissions = domain.DefaultPermissionsForRole(u.Role)
	}
	b, _ := json.Marshal(policy)
	u.PermissionsJSON = string(b)
	u.AllowedViews = policy.AllowedViews
	u.Permissions = policy.Permissions

	_, err := r.db.ExecContext(ctx, query, u.Username, u.Email, u.FullName, string(u.Role), u.IsActive, u.MustChangePassword, u.PermissionsJSON, u.UpdatedAt, u.ID)
	return err
}

func (r *UserRepo) Delete(ctx context.Context, id string) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM users WHERE id = ?", id)
	return err
}


