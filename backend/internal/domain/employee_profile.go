package domain

import (
	"context"
	"time"
)

type EmployeeGender string

const (
	GenderMale   EmployeeGender = "male"
	GenderFemale EmployeeGender = "female"
	GenderOther  EmployeeGender = "other"
)

type EmployeeProfile struct {
	ID           string         `json:"id"`
	UserID       string         `json:"user_id"`
	EmployeeCode string         `json:"employee_code"`
	JobTitle     string         `json:"job_title"`
	PhoneNumber  string         `json:"phone_number"`
	AvatarURL    string         `json:"avatar_url"`
	Gender       EmployeeGender `json:"gender"`
	DateOfBirth  *string        `json:"date_of_birth,omitempty"`
	Address      string         `json:"address"`
	JoinedDate   *string        `json:"joined_date,omitempty"`
	Bio          string         `json:"bio"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`

	// Enriched user & department fields
	FullName       string `json:"full_name,omitempty"`
	Username       string `json:"username,omitempty"`
	Email          string `json:"email,omitempty"`
	Role           Role   `json:"role,omitempty"`
	DepartmentID   string `json:"department_id,omitempty"`
	DepartmentCode string `json:"department_code,omitempty"`
	DepartmentName string `json:"department_name,omitempty"`
	IsActive       bool   `json:"is_active"`
}

type UpdateEmployeeProfileInput struct {
	UserID          string          `json:"user_id"`
	FullName        string          `json:"full_name"`
	Email           string          `json:"email"`
	PhoneNumber     string          `json:"phone_number"`
	Address         string          `json:"address"`
	Gender          *EmployeeGender `json:"gender,omitempty"`
	DateOfBirth     *string         `json:"date_of_birth,omitempty"`
	Bio             string          `json:"bio"`
	AvatarURL       *string         `json:"avatar_url,omitempty"`
	EmployeeCode    *string         `json:"employee_code,omitempty"`
	JobTitle        *string         `json:"job_title,omitempty"`
	DepartmentID    *string         `json:"department_id,omitempty"`
	JoinedDate      *string         `json:"joined_date,omitempty"`
	CanEditWorkInfo bool            `json:"can_edit_work_info"`
}

type EmployeeProfileRepository interface {
	GetByUserID(ctx context.Context, userID string) (*EmployeeProfile, error)
	Upsert(ctx context.Context, profile *EmployeeProfile) error
}
