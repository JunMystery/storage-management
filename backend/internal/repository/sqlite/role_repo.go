package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type RoleRepo struct {
	db *DB
}

func NewRoleRepo(db *DB) *RoleRepo {
	return &RoleRepo{db: db}
}

func (r *RoleRepo) Create(ctx context.Context, role *domain.RoleEntity) error {
	permsJSON, _ := json.Marshal(role.Permissions)
	viewsJSON, _ := json.Marshal(role.AllowedViews)

	query := `
		INSERT INTO roles (id, name, label, description, is_system, permissions_json, allowed_views_json, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now()
	_, err := r.db.ExecContext(ctx, query,
		role.ID, role.Name, role.Label, role.Description, role.IsSystem,
		string(permsJSON), string(viewsJSON), now, now,
	)
	return err
}

func (r *RoleRepo) GetByID(ctx context.Context, id string) (*domain.RoleEntity, error) {
	query := `
		SELECT r.id, r.name, r.label, r.description, r.is_system, r.permissions_json, r.allowed_views_json,
		       r.created_at, r.updated_at, COUNT(u.id) as user_count
		FROM roles r
		LEFT JOIN users u ON u.role = r.name
		WHERE r.id = ?
		GROUP BY r.id
	`
	return r.scanRole(r.db.QueryRowContext(ctx, query, id))
}

func (r *RoleRepo) GetByName(ctx context.Context, name string) (*domain.RoleEntity, error) {
	query := `
		SELECT r.id, r.name, r.label, r.description, r.is_system, r.permissions_json, r.allowed_views_json,
		       r.created_at, r.updated_at, COUNT(u.id) as user_count
		FROM roles r
		LEFT JOIN users u ON u.role = r.name
		WHERE r.name = ?
		GROUP BY r.id
	`
	return r.scanRole(r.db.QueryRowContext(ctx, query, name))
}

func (r *RoleRepo) List(ctx context.Context) ([]domain.RoleEntity, error) {
	query := `
		SELECT r.id, r.name, r.label, r.description, r.is_system, r.permissions_json, r.allowed_views_json,
		       r.created_at, r.updated_at, COUNT(u.id) as user_count
		FROM roles r
		LEFT JOIN users u ON u.role = r.name
		GROUP BY r.id
		ORDER BY r.is_system DESC, r.name ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var roles []domain.RoleEntity
	for rows.Next() {
		var role domain.RoleEntity
		var permsJSON, viewsJSON string
		if err := rows.Scan(
			&role.ID, &role.Name, &role.Label, &role.Description, &role.IsSystem,
			&permsJSON, &viewsJSON, &role.CreatedAt, &role.UpdatedAt, &role.UserCount,
		); err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(permsJSON), &role.Permissions)
		_ = json.Unmarshal([]byte(viewsJSON), &role.AllowedViews)
		if role.Permissions == nil {
			role.Permissions = []string{}
		}
		if role.AllowedViews == nil {
			role.AllowedViews = []string{}
		}
		roles = append(roles, role)
	}
	return roles, rows.Err()
}

func (r *RoleRepo) Update(ctx context.Context, role *domain.RoleEntity) error {
	permsJSON, _ := json.Marshal(role.Permissions)
	viewsJSON, _ := json.Marshal(role.AllowedViews)

	query := `
		UPDATE roles
		SET label = ?, description = ?, permissions_json = ?, allowed_views_json = ?, updated_at = ?
		WHERE id = ?
	`
	res, err := r.db.ExecContext(ctx, query,
		role.Label, role.Description, string(permsJSON), string(viewsJSON), time.Now(), role.ID,
	)
	if err != nil {
		return err
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return errors.New("role not found")
	}
	return nil
}

func (r *RoleRepo) Delete(ctx context.Context, id string) error {
	query := `DELETE FROM roles WHERE id = ?`
	res, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return err
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return errors.New("role not found")
	}
	return nil
}

func (r *RoleRepo) CountUsersWithRole(ctx context.Context, roleName string) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM users WHERE role = ?`
	err := r.db.QueryRowContext(ctx, query, roleName).Scan(&count)
	return count, err
}

func (r *RoleRepo) SyncUserPermissionsByRole(ctx context.Context, roleName string, permissions []string, allowedViews []string) (int, error) {
	policy := domain.UserAccessPolicy{
		AllowedViews: allowedViews,
		Permissions:  permissions,
	}
	bytes, _ := json.Marshal(policy)
	policyStr := string(bytes)

	query := `UPDATE users SET permissions_json = ?, updated_at = ? WHERE role = ?`
	res, err := r.db.ExecContext(ctx, query, policyStr, time.Now(), roleName)
	if err != nil {
		return 0, err
	}
	affected, err := res.RowsAffected()
	return int(affected), err
}

func (r *RoleRepo) scanRole(row *sql.Row) (*domain.RoleEntity, error) {
	var role domain.RoleEntity
	var permsJSON, viewsJSON string
	if err := row.Scan(
		&role.ID, &role.Name, &role.Label, &role.Description, &role.IsSystem,
		&permsJSON, &viewsJSON, &role.CreatedAt, &role.UpdatedAt, &role.UserCount,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("role not found")
		}
		return nil, err
	}
	_ = json.Unmarshal([]byte(permsJSON), &role.Permissions)
	_ = json.Unmarshal([]byte(viewsJSON), &role.AllowedViews)
	if role.Permissions == nil {
		role.Permissions = []string{}
	}
	if role.AllowedViews == nil {
		role.AllowedViews = []string{}
	}
	return &role, nil
}
