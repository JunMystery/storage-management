package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (s *ProcurementService) CreateDraftOrder(ctx context.Context, order *domain.Order, userID string, userName string) (*domain.Order, error) {
	if order.OrderType == "" {
		order.OrderType = domain.OrderTypeInboundPO
	}
	if order.Currency == "" {
		order.Currency = "USD"
	}
	if order.Currency != "USD" && order.Currency != "VND" {
		return nil, errors.New("unsupported currency: must be USD or VND")
	}
	order.Status = domain.OrderStatusDraft
	order.CreatedByUserID = &userID
	order.ApprovedByUserID = nil

	if err := s.orderRepo.CreateOrder(ctx, order); err != nil {
		return nil, fmt.Errorf("failed to create order draft: %w", err)
	}

	createdOrder, err := s.orderRepo.GetOrderByID(ctx, order.ID)
	if err != nil {
		return nil, err
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           createdOrder.ID,
			Action:            "created",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       fmt.Sprintf("Draft PO created with temporary identifier %s", createdOrder.OrderNumber),
		})
	}

	return createdOrder, nil
}

func (s *ProcurementService) AddOrderItemWithAudit(
	ctx context.Context,
	orderID string,
	item *domain.OrderItem,
	userID string,
	userName string,
	userRole domain.Role,
) (*domain.Order, error) {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	isCreator := (order.CreatedByUserID != nil && *order.CreatedByUserID == userID) || (order.AssignedUserID != nil && *order.AssignedUserID == userID)
	isAdminOrManager := userRole == domain.RoleAdmin || userRole == domain.RoleManager
	if !isCreator && !isAdminOrManager {
		return nil, domain.ErrUnauthorized
	}

	if order.Status != domain.OrderStatusDraft && order.Status != domain.OrderStatusPendingApproval {
		return nil, errors.New("cannot add items to non-draft order")
	}

	if len(item.SerialNumbers) > 0 {
		item.SerialNumbers = CleanAndParseSerials(item.SerialNumbers)
		if len(item.SerialNumbers) > 0 {
			item.QuantityRequested = len(item.SerialNumbers)
			item.IsSerialized = true
			res, valErr := ValidateBatchSerials(ctx, s.assetRepo, item.ItemID, item.SerialNumbers)
			if valErr != nil {
				return nil, valErr
			}
			if !res.Valid {
				return nil, fmt.Errorf("lỗi kiểm tra Serial Number: %s", res.ErrorMessage)
			}
		}
	}

	if err := s.orderRepo.AddOrderItem(ctx, orderID, item); err != nil {
		return nil, fmt.Errorf("failed to add order item: %w", err)
	}

	updated, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if s.activityRepo != nil {
		desc := fmt.Sprintf("Added line item (%d pcs @ $%.2f)", item.QuantityRequested, item.UnitPrice)
		if item.ItemName != "" {
			desc = fmt.Sprintf("Added %d pcs of %s @ $%.2f", item.QuantityRequested, item.ItemName, item.UnitPrice)
		}
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "item_added",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       desc,
		})
	}

	return updated, nil
}

func (s *ProcurementService) DeleteDraftOrder(ctx context.Context, orderID string, userID string, userRole domain.Role) error {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return err
	}

	if order.Status != domain.OrderStatusDraft {
		return errors.New("only draft orders that have not been submitted for approval can be discarded/deleted")
	}

	isCreator := (order.CreatedByUserID != nil && *order.CreatedByUserID == userID) || (order.AssignedUserID != nil && *order.AssignedUserID == userID)
	isAdminOrManager := userRole == domain.RoleAdmin || userRole == domain.RoleManager
	if !isCreator && !isAdminOrManager {
		return domain.ErrUnauthorized
	}

	return s.orderRepo.DeleteOrder(ctx, orderID)
}

func (s *ProcurementService) SubmitForApproval(
	ctx context.Context,
	orderID string,
	userID string,
	userName string,
	userRole domain.Role,
) (*domain.Order, error) {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if order.Status != domain.OrderStatusDraft {
		return nil, errors.New("only draft purchase orders can be submitted for approval")
	}

	isCreator := (order.CreatedByUserID != nil && *order.CreatedByUserID == userID) || (order.AssignedUserID != nil && *order.AssignedUserID == userID)
	isAdminOrManager := userRole == domain.RoleAdmin || userRole == domain.RoleManager
	if !isCreator && !isAdminOrManager {
		return nil, domain.ErrUnauthorized
	}

	if err := s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusPendingApproval); err != nil {
		return nil, err
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "submitted_approval",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       "Draft purchase order submitted for manager/admin approval",
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}

func (s *ProcurementService) ApproveOrderWithNumber(
	ctx context.Context,
	orderID string,
	approverUserID string,
	approverName string,
	userRole domain.Role,
) (*domain.Order, error) {
	if userRole != domain.RoleAdmin && userRole != domain.RoleManager {
		return nil, errors.New("only administrators and managers can approve purchase orders")
	}

	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if order.Status != domain.OrderStatusPendingApproval && order.Status != domain.OrderStatusDraft {
		return nil, errors.New("order cannot be approved in its current status")
	}

	// Flush temporary DRAFT ID and issue official unique PO-YYYYMMDDXXXX
	officialNumber := order.OrderNumber
	oldTempNumber := order.OrderNumber
	if strings.HasPrefix(order.OrderNumber, "DRAFT-") || order.Status == domain.OrderStatusDraft {
		officialNumber = fmt.Sprintf("PO-%s%04d", time.Now().Format("20060102"), (time.Now().UnixNano()/1e6)%10000)
	}

	if err := s.orderRepo.ApproveOrderAndAssignNumber(ctx, orderID, officialNumber, approverUserID); err != nil {
		return nil, err
	}

	if s.activityRepo != nil {
		desc := fmt.Sprintf("Order approved by %s.", approverName)
		if strings.HasPrefix(oldTempNumber, "DRAFT-") {
			desc = fmt.Sprintf("Order approved by %s. Issued official identifier %s (flushed temporary %s).", approverName, officialNumber, oldTempNumber)
		}
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "approved",
			PerformedByUserID: approverUserID,
			PerformedByName:   approverName,
			Description:       desc,
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}

func (s *ProcurementService) RejectOrder(
	ctx context.Context,
	orderID string,
	reason string,
	rejecterUserID string,
	rejecterName string,
	userRole domain.Role,
) (*domain.Order, error) {
	if userRole != domain.RoleAdmin && userRole != domain.RoleManager {
		return nil, errors.New("only administrators and managers can reject purchase orders")
	}

	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if order.Status != domain.OrderStatusPendingApproval && order.Status != domain.OrderStatusDraft {
		return nil, errors.New("order cannot be rejected in its current status")
	}

	if err := s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusRejected); err != nil {
		return nil, err
	}

	if s.activityRepo != nil {
		desc := fmt.Sprintf("Order rejected by %s.", rejecterName)
		if reason != "" {
			desc = fmt.Sprintf("Order rejected by %s. Reason: %s", rejecterName, reason)
		}
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "rejected",
			PerformedByUserID: rejecterUserID,
			PerformedByName:   rejecterName,
			Description:       desc,
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}

func (s *ProcurementService) ListOrderActivities(ctx context.Context, orderID string) ([]domain.OrderActivity, error) {
	if s.activityRepo == nil {
		return []domain.OrderActivity{}, nil
	}
	return s.activityRepo.ListActivitiesByOrderID(ctx, orderID)
}

func (s *ProcurementService) ValidateItemSerials(ctx context.Context, itemID string, serials []string) (*SerialValidationResult, error) {
	return ValidateBatchSerials(ctx, s.assetRepo, itemID, serials)
}
