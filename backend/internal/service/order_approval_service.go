package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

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
		generated := ""
		if s.numberingRepo != nil {
			if num, err := s.numberingRepo.GenerateNextNumber(ctx, domain.EntityOrderPO, "", ""); err == nil && num != "" {
				generated = num
			}
		}
		if generated != "" {
			officialNumber = generated
		} else {
		officialNumber = fmt.Sprintf("PO-%s%04d", time.Now().Format("20060102"), (time.Now().UnixNano()/1e6)%10000)
		}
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