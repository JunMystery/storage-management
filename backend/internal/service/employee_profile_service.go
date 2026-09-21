package service

import (
	"context"
	"fmt"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type EmployeeProfileService struct {
	profileRepo domain.EmployeeProfileRepository
	userRepo    domain.UserRepository
	deptRepo    domain.DepartmentRepository
}

func NewEmployeeProfileService(
	profileRepo domain.EmployeeProfileRepository,
	userRepo domain.UserRepository,
	deptRepo domain.DepartmentRepository,
) *EmployeeProfileService {
	return &EmployeeProfileService{
		profileRepo: profileRepo,
		userRepo:    userRepo,
		deptRepo:    deptRepo,
	}
}

func (s *EmployeeProfileService) GetProfile(ctx context.Context, userID string) (*domain.EmployeeProfile, error) {
	if userID == "" {
		return nil, domain.ErrInvalidInput
	}
	p, err := s.profileRepo.GetByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if p == nil {
		// Fallback to base user info if no profile record exists yet
		u, err := s.userRepo.GetByID(ctx, userID)
		if err != nil {
			return nil, err
		}
		p = &domain.EmployeeProfile{
			UserID:   u.ID,
			FullName: u.FullName,
			Username: u.Username,
			Email:    u.Email,
			Role:     u.Role,
			IsActive: u.IsActive,
			Gender:   domain.GenderOther,
		}
	}
	return p, nil
}

func (s *EmployeeProfileService) UpdateProfile(ctx context.Context, input domain.UpdateEmployeeProfileInput) (*domain.EmployeeProfile, error) {
	if input.UserID == "" {
		return nil, domain.ErrInvalidInput
	}

	u, err := s.userRepo.GetByID(ctx, input.UserID)
	if err != nil {
		return nil, err
	}

	// Update base user fields
	trimmedName := strings.TrimSpace(input.FullName)
	trimmedEmail := strings.TrimSpace(input.Email)
	if trimmedName != "" {
		u.FullName = trimmedName
	}
	if trimmedEmail != "" {
		u.Email = trimmedEmail
	}
	if err := s.userRepo.Update(ctx, u); err != nil {
		return nil, fmt.Errorf("failed to update user identity: %w", err)
	}

	// Get existing or new profile
	p, err := s.profileRepo.GetByUserID(ctx, input.UserID)
	if err != nil {
		return nil, err
	}
	if p == nil {
		p = &domain.EmployeeProfile{
			UserID: input.UserID,
		}
	}

	p.PhoneNumber = strings.TrimSpace(input.PhoneNumber)
	p.Address = strings.TrimSpace(input.Address)
	p.Bio = strings.TrimSpace(input.Bio)
	if input.Gender != nil {
		p.Gender = *input.Gender
	}
	if input.DateOfBirth != nil {
		p.DateOfBirth = input.DateOfBirth
	}
	if input.AvatarURL != nil {
		p.AvatarURL = *input.AvatarURL
	}

	if input.CanEditWorkInfo {
		if input.EmployeeCode != nil && strings.TrimSpace(*input.EmployeeCode) != "" {
			p.EmployeeCode = strings.TrimSpace(*input.EmployeeCode)
		}
		if input.JobTitle != nil {
			p.JobTitle = strings.TrimSpace(*input.JobTitle)
		}
		if input.JoinedDate != nil {
			p.JoinedDate = input.JoinedDate
		}
		if input.DepartmentID != nil && strings.TrimSpace(*input.DepartmentID) != "" && s.deptRepo != nil {
			deptID := strings.TrimSpace(*input.DepartmentID)
			_ = s.deptRepo.AssignUserDepartment(ctx, &domain.UserDepartment{
				UserID:       input.UserID,
				DepartmentID: deptID,
				Role:         domain.DeptRoleOperator,
				IsPrimary:    true,
			})
		}
	}

	if err := s.profileRepo.Upsert(ctx, p); err != nil {
		return nil, fmt.Errorf("failed to save employee profile: %w", err)
	}

	return s.GetProfile(ctx, input.UserID)
}

func (s *EmployeeProfileService) UpdateAvatar(ctx context.Context, userID string, avatarURL string) (*domain.EmployeeProfile, error) {
	if userID == "" || avatarURL == "" {
		return nil, domain.ErrInvalidInput
	}
	p, err := s.profileRepo.GetByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if p == nil {
		p = &domain.EmployeeProfile{UserID: userID}
	}
	p.AvatarURL = avatarURL
	if err := s.profileRepo.Upsert(ctx, p); err != nil {
		return nil, err
	}
	return s.GetProfile(ctx, userID)
}
