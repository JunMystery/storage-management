package service

import (
	"context"
	"errors"
	"regexp"
	"strings"

	"github.com/google/uuid"
	"github.com/JunMystery/storage-management/backend/internal/domain"
)

var validVendorCodeRegex = regexp.MustCompile(`^[A-Z0-9_-]+$`)

type VendorService struct {
	vendorRepo domain.VendorRepository
}

func NewVendorService(vendorRepo domain.VendorRepository) *VendorService {
	return &VendorService{vendorRepo: vendorRepo}
}

func (s *VendorService) normalizeCode(code, name string) string {
	clean := strings.ToUpper(strings.TrimSpace(code))
	if clean != "" {
		return clean
	}
	nameClean := regexp.MustCompile(`[^a-zA-Z0-9]`).ReplaceAllString(name, "")
	if len(nameClean) > 8 {
		nameClean = nameClean[:8]
	}
	if nameClean == "" {
		nameClean = strings.ToUpper(uuid.New().String()[:6])
	}
	return "VEND-" + strings.ToUpper(nameClean)
}

func (s *VendorService) CreateVendor(ctx context.Context, req domain.CreateVendorRequest) (*domain.Vendor, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return nil, domain.ErrInvalidInput
	}

	code := s.normalizeCode(req.Code, name)
	if !validVendorCodeRegex.MatchString(code) {
		return nil, errors.New("vendor code must contain only alphanumeric characters, underscores, or dashes")
	}

	existing, err := s.vendorRepo.GetByCode(ctx, code)
	if err == nil && existing != nil {
		return nil, domain.ErrAlreadyExists
	} else if err != nil && !errors.Is(err, domain.ErrNotFound) {
		return nil, err
	}

	isActive := true
	if req.IsActive != nil {
		isActive = *req.IsActive
	}

	vendor := &domain.Vendor{
		ID:               uuid.New().String(),
		Code:             code,
		Name:             name,
		ContactPerson:    req.ContactPerson,
		Email:            req.Email,
		Phone:            req.Phone,
		SupportPortalURL: req.SupportPortalURL,
		Notes:            req.Notes,
		IsActive:         isActive,
	}

	if err := s.vendorRepo.Create(ctx, vendor); err != nil {
		return nil, err
	}
	return vendor, nil
}

func (s *VendorService) GetVendorByID(ctx context.Context, id string) (*domain.Vendor, error) {
	if strings.TrimSpace(id) == "" {
		return nil, domain.ErrInvalidInput
	}
	return s.vendorRepo.GetByID(ctx, id)
}

func (s *VendorService) GetVendorByCode(ctx context.Context, code string) (*domain.Vendor, error) {
	clean := strings.ToUpper(strings.TrimSpace(code))
	if clean == "" {
		return nil, domain.ErrInvalidInput
	}
	return s.vendorRepo.GetByCode(ctx, clean)
}

func (s *VendorService) ListVendors(ctx context.Context, search string, activeOnly *bool) ([]domain.Vendor, error) {
	return s.vendorRepo.List(ctx, strings.TrimSpace(search), activeOnly)
}

func (s *VendorService) UpdateVendor(ctx context.Context, id string, req domain.UpdateVendorRequest) (*domain.Vendor, error) {
	vendor, err := s.vendorRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if req.Name != nil {
		name := strings.TrimSpace(*req.Name)
		if name == "" {
			return nil, domain.ErrInvalidInput
		}
		vendor.Name = name
	}

	if req.Code != nil {
		code := strings.ToUpper(strings.TrimSpace(*req.Code))
		if code == "" || !validVendorCodeRegex.MatchString(code) {
			return nil, errors.New("invalid vendor code format")
		}
		if code != vendor.Code {
			existing, err := s.vendorRepo.GetByCode(ctx, code)
			if err == nil && existing != nil && existing.ID != vendor.ID {
				return nil, domain.ErrAlreadyExists
			} else if err != nil && !errors.Is(err, domain.ErrNotFound) {
				return nil, err
			}
			vendor.Code = code
		}
	}

	if req.ContactPerson != nil {
		vendor.ContactPerson = req.ContactPerson
	}
	if req.Email != nil {
		vendor.Email = req.Email
	}
	if req.Phone != nil {
		vendor.Phone = req.Phone
	}
	if req.SupportPortalURL != nil {
		vendor.SupportPortalURL = req.SupportPortalURL
	}
	if req.Notes != nil {
		vendor.Notes = req.Notes
	}
	if req.IsActive != nil {
		vendor.IsActive = *req.IsActive
	}

	if err := s.vendorRepo.Update(ctx, vendor); err != nil {
		return nil, err
	}
	return vendor, nil
}

func (s *VendorService) DeleteVendor(ctx context.Context, id string) error {
	if strings.TrimSpace(id) == "" {
		return domain.ErrInvalidInput
	}
	return s.vendorRepo.Delete(ctx, id)
}
