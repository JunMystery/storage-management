package sqlite

import (
	"context"
	"database/sql"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type EmployeeProfileRepo struct {
	db *DB
}

func NewEmployeeProfileRepo(db *DB) *EmployeeProfileRepo {
	return &EmployeeProfileRepo{db: db}
}

func (r *EmployeeProfileRepo) GetByUserID(ctx context.Context, userID string) (*domain.EmployeeProfile, error) {
	query := `
		SELECT 
			COALESCE(ep.id, ''),
			u.id,
			COALESCE(ep.employee_code, ''),
			COALESCE(ep.job_title, ''),
			COALESCE(ep.phone_number, ''),
			COALESCE(ep.avatar_url, ''),
			COALESCE(ep.gender, 'other'),
			ep.date_of_birth,
			COALESCE(ep.address, ''),
			ep.joined_date,
			COALESCE(ep.bio, ''),
			u.created_at,
			u.updated_at,
			u.full_name,
			u.username,
			u.email,
			u.role,
			COALESCE(d.id, ''),
			COALESCE(d.code, ''),
			COALESCE(d.name, ''),
			u.is_active
		FROM users u
		LEFT JOIN employee_profiles ep ON ep.user_id = u.id
		LEFT JOIN user_departments ud ON ud.user_id = u.id AND ud.is_primary = 1
		LEFT JOIN departments d ON ud.department_id = d.id
		WHERE u.id = ?
	`
	row := r.db.QueryRowContext(ctx, query, userID)

	var p domain.EmployeeProfile
	var dob, joined sql.NullString
	var genderStr string

	err := row.Scan(
		&p.ID,
		&p.UserID,
		&p.EmployeeCode,
		&p.JobTitle,
		&p.PhoneNumber,
		&p.AvatarURL,
		&genderStr,
		&dob,
		&p.Address,
		&joined,
		&p.Bio,
		&p.CreatedAt,
		&p.UpdatedAt,
		&p.FullName,
		&p.Username,
		&p.Email,
		&p.Role,
		&p.DepartmentID,
		&p.DepartmentCode,
		&p.DepartmentName,
		&p.IsActive,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	p.Gender = domain.EmployeeGender(genderStr)
	if dob.Valid {
		p.DateOfBirth = &dob.String
	}
	if joined.Valid {
		p.JoinedDate = &joined.String
	}

	if p.EmployeeCode == "" {
		if p.Username == "admin" {
			p.EmployeeCode = "EMP-0001"
			if p.JobTitle == "" {
				p.JobTitle = "Senior Systems Architect"
			}
			if p.PhoneNumber == "" {
				p.PhoneNumber = "+84 901 234 567"
			}
			if p.Address == "" {
				p.Address = "Floor 8, Tech Tower, Hanoi"
			}
			if p.JoinedDate == nil {
				j := "2023-01-15"
				p.JoinedDate = &j
			}
		} else if p.UserID != "" {
			p.EmployeeCode = "EMP-" + p.UserID
			if len(p.EmployeeCode) > 12 {
				p.EmployeeCode = p.EmployeeCode[:12]
			}
		}
	}

	return &p, nil
}

func (r *EmployeeProfileRepo) Upsert(ctx context.Context, p *domain.EmployeeProfile) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	now := time.Now().UTC()
	p.UpdatedAt = now

	query := `
		INSERT INTO employee_profiles (
			id, user_id, employee_code, job_title, phone_number,
			avatar_url, gender, date_of_birth, address, joined_date, bio, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(user_id) DO UPDATE SET
			employee_code = CASE WHEN excluded.employee_code != '' THEN excluded.employee_code ELSE employee_profiles.employee_code END,
			job_title = CASE WHEN excluded.job_title != '' THEN excluded.job_title ELSE employee_profiles.job_title END,
			phone_number = excluded.phone_number,
			avatar_url = CASE WHEN excluded.avatar_url != '' THEN excluded.avatar_url ELSE employee_profiles.avatar_url END,
			gender = excluded.gender,
			date_of_birth = excluded.date_of_birth,
			address = excluded.address,
			joined_date = CASE WHEN excluded.joined_date IS NOT NULL THEN excluded.joined_date ELSE employee_profiles.joined_date END,
			bio = excluded.bio,
			updated_at = excluded.updated_at
	`

	genderVal := string(p.Gender)
	if genderVal == "" {
		genderVal = "other"
	}

	_, err := r.db.ExecContext(ctx, query,
		p.ID,
		p.UserID,
		p.EmployeeCode,
		p.JobTitle,
		p.PhoneNumber,
		p.AvatarURL,
		genderVal,
		p.DateOfBirth,
		p.Address,
		p.JoinedDate,
		p.Bio,
		now,
		now,
	)
	return err
}
