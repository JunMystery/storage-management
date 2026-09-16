package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type VendorRepo struct {
	db *DB
}

func NewVendorRepo(db *DB) *VendorRepo {
	return &VendorRepo{db: db}
}

func (r *VendorRepo) Create(ctx context.Context, v *domain.Vendor) error {
	query := `
		INSERT INTO vendors (
			id, code, name, contact_person, email, phone, support_portal_url, notes, is_active, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	v.CreatedAt = now
	v.UpdatedAt = now

	_, err := r.db.ExecContext(ctx, query,
		v.ID, v.Code, v.Name, v.ContactPerson, v.Email, v.Phone, v.SupportPortalURL, v.Notes, v.IsActive, v.CreatedAt, v.UpdatedAt,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return domain.ErrAlreadyExists
		}
		return err
	}
	return nil
}

func (r *VendorRepo) scanVendor(row interface {
	Scan(dest ...interface{}) error
}) (*domain.Vendor, error) {
	var v domain.Vendor
	var contactPerson, email, phone, supportURL, notes sql.NullString
	var createdAt time.Time
	var updatedAt sql.NullTime

	err := row.Scan(
		&v.ID, &v.Code, &v.Name, &contactPerson, &email, &phone, &supportURL, &notes, &v.IsActive, &createdAt, &updatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}

	if contactPerson.Valid {
		v.ContactPerson = &contactPerson.String
	}
	if email.Valid {
		v.Email = &email.String
	}
	if phone.Valid {
		v.Phone = &phone.String
	}
	if supportURL.Valid {
		v.SupportPortalURL = &supportURL.String
	}
	if notes.Valid {
		v.Notes = &notes.String
	}
	v.CreatedAt = createdAt
	if updatedAt.Valid {
		v.UpdatedAt = updatedAt.Time
	} else {
		v.UpdatedAt = createdAt
	}

	return &v, nil
}

func (r *VendorRepo) GetByID(ctx context.Context, id string) (*domain.Vendor, error) {
	query := `
		SELECT id, code, name, contact_person, email, phone, support_portal_url, notes, is_active, created_at, updated_at
		FROM vendors WHERE id = ?
	`
	row := r.db.QueryRowContext(ctx, query, id)
	return r.scanVendor(row)
}

func (r *VendorRepo) GetByCode(ctx context.Context, code string) (*domain.Vendor, error) {
	query := `
		SELECT id, code, name, contact_person, email, phone, support_portal_url, notes, is_active, created_at, updated_at
		FROM vendors WHERE UPPER(code) = UPPER(?)
	`
	row := r.db.QueryRowContext(ctx, query, code)
	return r.scanVendor(row)
}

func (r *VendorRepo) List(ctx context.Context, search string, activeOnly *bool) ([]domain.Vendor, error) {
	query := `
		SELECT id, code, name, contact_person, email, phone, support_portal_url, notes, is_active, created_at, updated_at
		FROM vendors WHERE 1=1
	`
	var args []interface{}

	if activeOnly != nil {
		query += " AND is_active = ?"
		args = append(args, *activeOnly)
	}

	if search != "" {
		query += " AND (code LIKE ? OR name LIKE ? OR email LIKE ? OR contact_person LIKE ?)"
		pattern := "%" + search + "%"
		args = append(args, pattern, pattern, pattern, pattern)
	}

	query += " ORDER BY name ASC"

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var vendors []domain.Vendor
	for rows.Next() {
		v, err := r.scanVendor(rows)
		if err != nil {
			return nil, err
		}
		vendors = append(vendors, *v)
	}
	return vendors, rows.Err()
}

func (r *VendorRepo) Update(ctx context.Context, v *domain.Vendor) error {
	query := `
		UPDATE vendors SET
			code = ?, name = ?, contact_person = ?, email = ?, phone = ?, support_portal_url = ?, notes = ?, is_active = ?, updated_at = ?
		WHERE id = ?
	`
	v.UpdatedAt = time.Now().UTC()
	res, err := r.db.ExecContext(ctx, query,
		v.Code, v.Name, v.ContactPerson, v.Email, v.Phone, v.SupportPortalURL, v.Notes, v.IsActive, v.UpdatedAt, v.ID,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return domain.ErrAlreadyExists
		}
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

func (r *VendorRepo) Delete(ctx context.Context, id string) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM vendors WHERE id = ?`, id)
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

func (r *VendorRepo) Count(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM vendors`).Scan(&count)
	return count, err
}
