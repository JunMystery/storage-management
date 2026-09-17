package service

import (
	"context"
	"errors"
	"fmt"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

// UpdateDraftOrder allows creators or managers to update draft order metadata.
func (s *ProcurementService) UpdateDraftOrder(
	ctx context.Context,
	orderID string,
	notes *string,
	referenceTicket *string,
	vendorPONumber *string,
	invoiceID *string,
	targetLocationID *string,
	currency *string,
	userID string,
	userName string,
	userRole domain.Role,
) (*domain.Order, error) {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if order.Status != domain.OrderStatusDraft {
		return nil, errors.New("cannot modify order, vendor PO number, or change currency after draft stage")
	}

	isCreator := (order.CreatedByUserID != nil && *order.CreatedByUserID == userID) || (order.AssignedUserID != nil && *order.AssignedUserID == userID)
	isAdminOrManager := userRole == domain.RoleAdmin || userRole == domain.RoleManager
	if !isCreator && !isAdminOrManager {
		return nil, domain.ErrUnauthorized
	}

	if notes != nil {
		order.Notes = *notes
	}
	if referenceTicket != nil {
		order.ReferenceTicket = *referenceTicket
	}
	if vendorPONumber != nil {
		order.VendorPONumber = vendorPONumber
	}
	if invoiceID != nil {
		if *invoiceID == "" {
			order.InvoiceID = nil
		} else {
			order.InvoiceID = invoiceID
		}
	}
	if targetLocationID != nil {
		if *targetLocationID == "" {
			order.TargetLocationID = nil
		} else {
			order.TargetLocationID = targetLocationID
		}
	}
	if currency != nil && *currency != "" {
		cur := *currency
		if cur != "USD" && cur != "VND" {
			return nil, errors.New("unsupported currency: must be USD or VND")
		}
		order.Currency = cur
	}

	if err := s.orderRepo.UpdateOrder(ctx, order); err != nil {
		return nil, fmt.Errorf("failed to update draft order: %w", err)
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "draft_updated",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       "Draft purchase order details updated and saved",
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}

// ConfirmGoodsDelivery marks an approved order as received at dock, ready for staging.
func (s *ProcurementService) ConfirmGoodsDelivery(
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

	if order.Status != domain.OrderStatusApproved {
		return nil, errors.New("only approved purchase orders can be confirmed for goods delivery")
	}

	// Transition to in_progress (indicating physical arrival / ready for intake)
	if err := s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusInProgress); err != nil {
		return nil, fmt.Errorf("failed to confirm goods delivery: %w", err)
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "delivery_confirmed",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       fmt.Sprintf("Physical shipment arrival verified by %s. Ready for staging intake.", userName),
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}

// CancelOrder performs a soft-cancel on approved or pending orders while preserving PO audit identity.
func (s *ProcurementService) CancelOrder(
	ctx context.Context,
	orderID string,
	reason string,
	userID string,
	userName string,
	userRole domain.Role,
) (*domain.Order, error) {
	if userRole != domain.RoleAdmin && userRole != domain.RoleManager {
		return nil, errors.New("only administrators and managers can cancel purchase orders")
	}

	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if order.Status == domain.OrderStatusCompleted || order.Status == domain.OrderStatusCancelled || order.Status == domain.OrderStatusRejected {
		return nil, fmt.Errorf("order cannot be cancelled in its current state (%s)", order.Status)
	}

	if err := s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusCancelled); err != nil {
		return nil, fmt.Errorf("failed to cancel order: %w", err)
	}

	if s.activityRepo != nil {
		desc := fmt.Sprintf("Order cancelled by %s.", userName)
		if reason != "" {
			desc = fmt.Sprintf("Order cancelled by %s. Reason: %s", userName, reason)
		}
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "cancelled",
			PerformedByUserID: userID,
			PerformedByName:   userName,
			Description:       desc,
		})
	}

	return s.orderRepo.GetOrderByID(ctx, orderID)
}
