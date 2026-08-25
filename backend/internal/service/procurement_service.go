package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type ProcurementService struct {
	orderRepo  domain.OrderRepository
	itemRepo   domain.ItemRepository
	ledgerRepo domain.LedgerRepository
}

func NewProcurementService(
	orderRepo domain.OrderRepository,
	itemRepo domain.ItemRepository,
	ledgerRepo domain.LedgerRepository,
) *ProcurementService {
	return &ProcurementService{
		orderRepo:  orderRepo,
		itemRepo:   itemRepo,
		ledgerRepo: ledgerRepo,
	}
}

func (s *ProcurementService) CreateOrder(ctx context.Context, order *domain.Order) (*domain.Order, error) {
	if order.OrderType == "" {
		order.OrderType = domain.OrderTypeInboundPO
	}
	// Security: Enforce initial pending approval status server-side; client cannot self-approve
	order.Status = domain.OrderStatusPendingApproval
	order.ApprovedByUserID = nil

	if err := s.orderRepo.CreateOrder(ctx, order); err != nil {
		return nil, fmt.Errorf("failed to create order: %w", err)
	}
	return s.orderRepo.GetOrderByID(ctx, order.ID)
}

func (s *ProcurementService) GetOrderByID(ctx context.Context, id string) (*domain.Order, error) {
	return s.orderRepo.GetOrderByID(ctx, id)
}

func (s *ProcurementService) ListOrders(ctx context.Context, orderType *domain.OrderType, status *domain.OrderStatus) ([]domain.Order, error) {
	return s.orderRepo.ListOrders(ctx, orderType, status)
}

func (s *ProcurementService) ApproveOrder(ctx context.Context, orderID string, approverUserID string) error {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return err
	}
	if order.Status != domain.OrderStatusPendingApproval && order.Status != domain.OrderStatusDraft {
		return errors.New("order cannot be approved in its current status")
	}
	return s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusApproved)
}

func (s *ProcurementService) ReceiveOrderItem(
	ctx context.Context,
	orderID string,
	orderItemID string,
	quantity int,
	targetLocationID string,
	userID string,
) error {
	if quantity <= 0 {
		return errors.New("received quantity must be greater than zero")
	}

	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return err
	}

	var targetItem *domain.OrderItem
	for i := range order.Items {
		if order.Items[i].ID == orderItemID {
			targetItem = &order.Items[i]
			break
		}
	}

	if targetItem == nil {
		return domain.ErrNotFound
	}

	remaining := targetItem.QuantityRequested - targetItem.QuantityFulfilled
	if quantity > remaining {
		return fmt.Errorf("quantity exceeds remaining unfulfilled count of %d", remaining)
	}

	// Determine destination location
	locID := targetLocationID
	if locID == "" && order.TargetLocationID != nil {
		locID = *order.TargetLocationID
	}
	if locID == "" {
		return errors.New("target receiving location must be specified")
	}

	// 1. Build immutable movement ledger entry
	entry := &domain.MovementLedgerEntry{
		ID:             uuid.NewString(),
		MovementType:   domain.MovementInbound,
		ItemID:         &targetItem.ItemID,
		DestLocationID: &locID,
		Quantity:       quantity,
		OrderID:        &order.ID,
		PerformedBy:    userID,
		Notes:          fmt.Sprintf("PO Receipt for %s (SKU: %s)", targetItem.ItemName, targetItem.ItemSKU),
		Timestamp:      time.Now().UTC(),
	}

	// 2. Execute atomic receipt transaction (fulfillment + balance + ledger log in 1 TX)
	if txRepo, ok := s.orderRepo.(interface {
		ReceiveOrderItemTx(ctx context.Context, orderID, orderItemID, itemID, targetLocationID string, quantity int, ledgerEntry *domain.MovementLedgerEntry) error
	}); ok {
		if err := txRepo.ReceiveOrderItemTx(ctx, orderID, orderItemID, targetItem.ItemID, locID, quantity, entry); err != nil {
			return fmt.Errorf("atomic receive failed: %w", err)
		}
	} else {
		// Fallback for standalone repo mocks
		if err := s.orderRepo.IncrementItemFulfillment(ctx, orderItemID, quantity); err != nil {
			return fmt.Errorf("failed to increment fulfillment: %w", err)
		}
		if s.itemRepo != nil {
			if err := s.itemRepo.AdjustBalance(ctx, targetItem.ItemID, locID, quantity); err != nil {
				return fmt.Errorf("failed to adjust inventory balance: %w", err)
			}
		}
		if s.ledgerRepo != nil {
			if err := s.ledgerRepo.Record(ctx, entry); err != nil {
				return fmt.Errorf("failed to record movement ledger: %w", err)
			}
		}
	}

	// 3. Check if whole order is fulfilled
	refreshed, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err == nil {
		allFulfilled := true
		for _, it := range refreshed.Items {
			if it.QuantityFulfilled < it.QuantityRequested {
				allFulfilled = false
				break
			}
		}
		if allFulfilled {
			_ = s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusCompleted)
		} else if refreshed.Status == domain.OrderStatusApproved {
			_ = s.orderRepo.UpdateOrderStatus(ctx, orderID, domain.OrderStatusInProgress)
		}
	}

	return nil
}

func (s *ProcurementService) CreateInvoice(ctx context.Context, inv *domain.Invoice) (*domain.Invoice, error) {
	if err := s.orderRepo.CreateInvoice(ctx, inv); err != nil {
		return nil, err
	}
	return s.orderRepo.GetInvoiceByID(ctx, inv.ID)
}

func (s *ProcurementService) GetInvoiceByID(ctx context.Context, id string) (*domain.Invoice, error) {
	return s.orderRepo.GetInvoiceByID(ctx, id)
}

func (s *ProcurementService) ListInvoices(ctx context.Context) ([]domain.Invoice, error) {
	return s.orderRepo.ListInvoices(ctx)
}
