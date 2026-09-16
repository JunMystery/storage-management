package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type DepartmentService struct {
	deptRepo   domain.DepartmentRepository
	userRepo   domain.UserRepository
	assetRepo  domain.AssetRepository
	ledgerRepo domain.LedgerRepository
	orderRepo  domain.OrderRepository
}

func NewDepartmentService(
	deptRepo domain.DepartmentRepository,
	userRepo domain.UserRepository,
	assetRepo domain.AssetRepository,
	ledgerRepo domain.LedgerRepository,
	orderRepo domain.OrderRepository,
) *DepartmentService {
	return &DepartmentService{
		deptRepo:   deptRepo,
		userRepo:   userRepo,
		assetRepo:  assetRepo,
		ledgerRepo: ledgerRepo,
		orderRepo:  orderRepo,
	}
}

func (s *DepartmentService) CreateDepartment(ctx context.Context, code, name, desc string) (*domain.Department, error) {
	code = strings.ToUpper(strings.TrimSpace(code))
	name = strings.TrimSpace(name)
	if code == "" || name == "" {
		return nil, errors.New("department code and name are required")
	}

	dept := &domain.Department{
		ID:          uuid.NewString(),
		Code:        code,
		Name:        name,
		Description: desc,
		IsActive:    true,
	}

	if err := s.deptRepo.Create(ctx, dept); err != nil {
		return nil, err
	}
	return dept, nil
}

func (s *DepartmentService) GetDepartment(ctx context.Context, id string) (*domain.Department, error) {
	return s.deptRepo.GetByID(ctx, id)
}

func (s *DepartmentService) ListDepartments(ctx context.Context) ([]domain.Department, error) {
	return s.deptRepo.List(ctx)
}

func (s *DepartmentService) UpdateDepartment(ctx context.Context, id, code, name, desc string, isActive bool) (*domain.Department, error) {
	dept, err := s.deptRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	dept.Code = strings.ToUpper(strings.TrimSpace(code))
	dept.Name = strings.TrimSpace(name)
	dept.Description = desc
	dept.IsActive = isActive

	if err := s.deptRepo.Update(ctx, dept); err != nil {
		return nil, err
	}
	return dept, nil
}

func (s *DepartmentService) DeleteDepartment(ctx context.Context, id string) error {
	dept, err := s.deptRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}
	if dept.AssetCount > 0 {
		return fmt.Errorf("cannot delete department with %d active assets assigned", dept.AssetCount)
	}
	return s.deptRepo.Delete(ctx, id)
}

func (s *DepartmentService) GetUserDepartments(ctx context.Context, userID string) ([]domain.UserDepartment, error) {
	return s.deptRepo.ListUserDepartments(ctx, userID)
}

func (s *DepartmentService) GetDepartmentMembers(ctx context.Context, departmentID string) ([]domain.UserDepartment, error) {
	return s.deptRepo.ListDepartmentMembers(ctx, departmentID)
}

func (s *DepartmentService) AssignMember(ctx context.Context, userID, deptID string, role domain.DepartmentRole, isPrimary bool) error {
	if role == "" {
		role = domain.DeptRoleViewer
	}
	ud := &domain.UserDepartment{
		ID:           uuid.NewString(),
		UserID:       userID,
		DepartmentID: deptID,
		Role:         role,
		IsPrimary:    isPrimary,
	}
	return s.deptRepo.AssignUserDepartment(ctx, ud)
}

func (s *DepartmentService) RemoveMember(ctx context.Context, userID, deptID string) error {
	return s.deptRepo.RemoveUserDepartment(ctx, userID, deptID)
}

// AcceptCrossDeptTransfer handles two-step acceptance by the target department manager
func (s *DepartmentService) AcceptCrossDeptTransfer(ctx context.Context, transferID string, approverUserID string) error {
	transfer, err := s.orderRepo.GetTransferByID(ctx, transferID)
	if err != nil {
		return err
	}

	if transfer.Status != "pending_acceptance" {
		return fmt.Errorf("transfer is in status '%s', expected 'pending_acceptance'", transfer.Status)
	}

	// Verify approver has manager or admin rights in destination department
	if transfer.DestDepartmentID != nil && *transfer.DestDepartmentID != "" {
		user, err := s.userRepo.GetByID(ctx, approverUserID)
		if err != nil {
			return err
		}
		if user.Role != domain.RoleAdmin {
			role, err := s.deptRepo.GetUserRoleInDepartment(ctx, approverUserID, *transfer.DestDepartmentID)
			if err != nil || role != domain.DeptRoleManager {
				return errors.New("approver must hold Manager role in destination department")
			}
		}
	}

	now := time.Now().UTC()
	transfer.Status = domain.TransferStatusCompleted
	transfer.CompletedAt = &now
	transfer.TransferredByUserID = &approverUserID

	// Finalize asset department updates
	for _, item := range transfer.Items {
		if item.EntityType == "asset" && item.AssetID != nil {
			asset, err := s.assetRepo.GetByID(ctx, *item.AssetID)
			if err == nil && asset != nil {
				asset.DepartmentID = transfer.DestDepartmentID
				asset.LocationID = &item.DestLocationID
				_ = s.assetRepo.Update(ctx, asset)
			}
		}
	}

	return s.orderRepo.UpdateTransferStatus(ctx, transferID, domain.TransferStatusCompleted, &now)
}

// RejectCrossDeptTransfer rejects incoming transfer and returns items to source
func (s *DepartmentService) RejectCrossDeptTransfer(ctx context.Context, transferID string, rejecterUserID string, reason string) error {
	transfer, err := s.orderRepo.GetTransferByID(ctx, transferID)
	if err != nil {
		return err
	}

	if transfer.Status != "pending_acceptance" {
		return fmt.Errorf("transfer is in status '%s', expected 'pending_acceptance'", transfer.Status)
	}

	now := time.Now().UTC()
	return s.orderRepo.UpdateTransferStatus(ctx, transferID, domain.TransferStatus("cancelled"), &now)
}

func (s *DepartmentService) ListPendingTransfers(ctx context.Context, destDeptID string) ([]domain.Transfer, error) {
	return s.orderRepo.ListPendingDeptTransfers(ctx, destDeptID)
}

