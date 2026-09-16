package domain

import (
	"context"
	"time"
)

type Vendor struct {
	ID               string    `json:"id"`
	Code             string    `json:"code"`
	Name             string    `json:"name"`
	ContactPerson    *string   `json:"contact_person,omitempty"`
	Email            *string   `json:"email,omitempty"`
	Phone            *string   `json:"phone,omitempty"`
	SupportPortalURL *string   `json:"support_portal_url,omitempty"`
	Notes            *string   `json:"notes,omitempty"`
	IsActive         bool      `json:"is_active"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type CreateVendorRequest struct {
	Code             string  `json:"code"`
	Name             string  `json:"name"`
	ContactPerson    *string `json:"contact_person,omitempty"`
	Email            *string `json:"email,omitempty"`
	Phone            *string `json:"phone,omitempty"`
	SupportPortalURL *string `json:"support_portal_url,omitempty"`
	Notes            *string `json:"notes,omitempty"`
	IsActive         *bool   `json:"is_active,omitempty"`
}

type UpdateVendorRequest struct {
	Code             *string `json:"code,omitempty"`
	Name             *string `json:"name,omitempty"`
	ContactPerson    *string `json:"contact_person,omitempty"`
	Email            *string `json:"email,omitempty"`
	Phone            *string `json:"phone,omitempty"`
	SupportPortalURL *string `json:"support_portal_url,omitempty"`
	Notes            *string `json:"notes,omitempty"`
	IsActive         *bool   `json:"is_active,omitempty"`
}

type VendorRepository interface {
	Create(ctx context.Context, v *Vendor) error
	GetByID(ctx context.Context, id string) (*Vendor, error)
	GetByCode(ctx context.Context, code string) (*Vendor, error)
	List(ctx context.Context, search string, activeOnly *bool) ([]Vendor, error)
	Update(ctx context.Context, v *Vendor) error
	Delete(ctx context.Context, id string) error
	Count(ctx context.Context) (int64, error)
}
