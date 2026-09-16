package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type DepartmentRepo struct {
	db *DB
}

func NewDepartmentRepo(db *DB) *DepartmentRepo {
	return &DepartmentRepo{db: db}
}

func (r *DepartmentRepo) Create(ctx context.Context, d *domain.Department) error {
	if d.ID == "" {
		d.ID = uuid.NewString()
	}
	now := time.Now().UTC()
	d.CreatedAt = now
	d.UpdatedAt = now

	query := `
		INSERT INTO departments (id, code, name, description, is_active, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query, d.ID, d.Code, d.Name, d.Description, d.IsActive, d.CreatedAt, d.UpdatedAt)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return domain.ErrAlreadyExists
		}
		return err
	}
	return nil
}

func (r *DepartmentRepo) GetByID(ctx context.Context, id string) (*domain.Department, error) {
	query := `
		SELECT d.id, d.code, d.name, COALESCE(d.description, ''), d.is_active, d.created_at, d.updated_at,
		       (SELECT COUNT(*) FROM user_departments WHERE department_id = d.id) as member_count,
		       (SELECT COUNT(*) FROM assets WHERE department_id = d.id) as asset_count
		FROM departments d
		WHERE d.id = ?
	`
	var d domain.Department
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&d.ID, &d.Code, &d.Name, &d.Description, &d.IsActive, &d.CreatedAt, &d.UpdatedAt,
		&d.MemberCount, &d.AssetCount,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}
	return &d, nil
}

func (r *DepartmentRepo) GetByCode(ctx context.Context, code string) (*domain.Department, error) {
	query := `
		SELECT d.id, d.code, d.name, COALESCE(d.description, ''), d.is_active, d.created_at, d.updated_at,
		       (SELECT COUNT(*) FROM user_departments WHERE department_id = d.id) as member_count,
		       (SELECT COUNT(*) FROM assets WHERE department_id = d.id) as asset_count
		FROM departments d
		WHERE d.code = ?
	`
	var d domain.Department
	err := r.db.QueryRowContext(ctx, query, code).Scan(
		&d.ID, &d.Code, &d.Name, &d.Description, &d.IsActive, &d.CreatedAt, &d.UpdatedAt,
		&d.MemberCount, &d.AssetCount,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}
	return &d, nil
}

func (r *DepartmentRepo) List(ctx context.Context) ([]domain.Department, error) {
	query := `
		SELECT d.id, d.code, d.name, COALESCE(d.description, ''), d.is_active, d.created_at, d.updated_at,
		       (SELECT COUNT(*) FROM user_departments WHERE department_id = d.id) as member_count,
		       (SELECT COUNT(*) FROM assets WHERE department_id = d.id) as asset_count
		FROM departments d
		ORDER BY d.name ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := make([]domain.Department, 0)
	for rows.Next() {
		var d domain.Department
		if err := rows.Scan(
			&d.ID, &d.Code, &d.Name, &d.Description, &d.IsActive, &d.CreatedAt, &d.UpdatedAt,
			&d.MemberCount, &d.AssetCount,
		); err != nil {
			return nil, err
		}
		result = append(result, d)
	}
	return result, nil
}

func (r *DepartmentRepo) Update(ctx context.Context, d *domain.Department) error {
	d.UpdatedAt = time.Now().UTC()
	query := `
		UPDATE departments
		SET code = ?, name = ?, description = ?, is_active = ?, updated_at = ?
		WHERE id = ?
	`
	res, err := r.db.ExecContext(ctx, query, d.Code, d.Name, d.Description, d.IsActive, d.UpdatedAt, d.ID)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *DepartmentRepo) Delete(ctx context.Context, id string) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM departments WHERE id = ?`, id)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *DepartmentRepo) ListUserDepartments(ctx context.Context, userID string) ([]domain.UserDepartment, error) {
	query := `
		SELECT ud.id, ud.user_id, ud.department_id, ud.role, ud.is_primary, ud.created_at,
		       d.code, d.name
		FROM user_departments ud
		JOIN departments d ON d.id = ud.department_id
		WHERE ud.user_id = ?
		ORDER BY ud.is_primary DESC, d.name ASC
	`
	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]domain.UserDepartment, 0)
	for rows.Next() {
		var ud domain.UserDepartment
		if err := rows.Scan(
			&ud.ID, &ud.UserID, &ud.DepartmentID, &ud.Role, &ud.IsPrimary, &ud.CreatedAt,
			&ud.DepartmentCode, &ud.DepartmentName,
		); err != nil {
			return nil, err
		}
		list = append(list, ud)
	}
	return list, nil
}

func (r *DepartmentRepo) ListDepartmentMembers(ctx context.Context, departmentID string) ([]domain.UserDepartment, error) {
	query := `
		SELECT ud.id, ud.user_id, ud.department_id, ud.role, ud.is_primary, ud.created_at,
		       u.username, u.full_name, u.email
		FROM user_departments ud
		JOIN users u ON u.id = ud.user_id
		WHERE ud.department_id = ?
		ORDER BY ud.role ASC, u.full_name ASC
	`
	rows, err := r.db.QueryContext(ctx, query, departmentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]domain.UserDepartment, 0)
	for rows.Next() {
		var ud domain.UserDepartment
		if err := rows.Scan(
			&ud.ID, &ud.UserID, &ud.DepartmentID, &ud.Role, &ud.IsPrimary, &ud.CreatedAt,
			&ud.Username, &ud.FullName, &ud.UserEmail,
		); err != nil {
			return nil, err
		}
		list = append(list, ud)
	}
	return list, nil
}

func (r *DepartmentRepo) AssignUserDepartment(ctx context.Context, ud *domain.UserDepartment) error {
	if ud.ID == "" {
		ud.ID = uuid.NewString()
	}
	ud.CreatedAt = time.Now().UTC()

	// If marked as primary, reset other primary flags for this user
	if ud.IsPrimary {
		_, _ = r.db.ExecContext(ctx, `UPDATE user_departments SET is_primary = 0 WHERE user_id = ?`, ud.UserID)
	}

	query := `
		INSERT INTO user_departments (id, user_id, department_id, role, is_primary, created_at)
		VALUES (?, ?, ?, ?, ?, ?)
		ON CONFLICT(user_id, department_id) DO UPDATE SET
			role = excluded.role,
			is_primary = excluded.is_primary
	`
	_, err := r.db.ExecContext(ctx, query, ud.ID, ud.UserID, ud.DepartmentID, ud.Role, ud.IsPrimary, ud.CreatedAt)
	return err
}

func (r *DepartmentRepo) RemoveUserDepartment(ctx context.Context, userID string, departmentID string) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM user_departments WHERE user_id = ? AND department_id = ?`, userID, departmentID)
	return err
}

func (r *DepartmentRepo) GetUserRoleInDepartment(ctx context.Context, userID string, departmentID string) (domain.DepartmentRole, error) {
	var role domain.DepartmentRole
	err := r.db.QueryRowContext(ctx, `SELECT role FROM user_departments WHERE user_id = ? AND department_id = ?`, userID, departmentID).Scan(&role)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return "", domain.ErrNotFound
		}
		return "", err
	}
	return role, nil
}
