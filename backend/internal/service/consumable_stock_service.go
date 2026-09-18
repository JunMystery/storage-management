package service

import (
	"context"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (s *ConsumableService) AdjustStock(ctx context.Context, itemID, locationID string, deltaQty float64, performedBy, reason string) error {
	bal, err := s.itemRepo.GetBalance(ctx, itemID, locationID)
	if err != nil {
		return err
	}

	newOnHand := bal.QuantityOnHand + deltaQty
	if newOnHand < -0.0001 {
		return domain.ErrInsufficientBalance
	}

	if err := s.itemRepo.AdjustBalanceDept(ctx, itemID, locationID, bal.DepartmentID, deltaQty); err != nil {
		return err
	}

	mType := domain.MovementInbound
	if deltaQty < 0 {
		mType = domain.MovementOutbound
	}

	entry := &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   mType,
		ItemID:         &itemID,
		DestLocationID: &locationID,
		Quantity:       deltaQty,
		PerformedBy:    performedBy,
		Notes:          fmt.Sprintf("Stock adjustment: %s (%+.2f)", reason, deltaQty),
		Timestamp:      time.Now().UTC(),
	}
	if mType == domain.MovementInbound {
		entry.DestDepartmentID = bal.DepartmentID
	} else {
		entry.SourceDepartmentID = bal.DepartmentID
	}
	_ = s.ledgerRepo.Record(ctx, entry)

	return nil
}

func (s *ConsumableService) IssueStock(ctx context.Context, itemID, locationID string, qty float64, performedBy, reason, refTicket, assetTag string) error {
	if qty <= 0 {
		return domain.ErrInvalidInput
	}

	bal, err := s.itemRepo.GetBalance(ctx, itemID, locationID)
	if err != nil {
		return err
	}

	if bal.QuantityOnHand < qty {
		return domain.ErrInsufficientBalance
	}

	if err := s.itemRepo.AdjustBalance(ctx, itemID, locationID, -qty); err != nil {
		return err
	}

	note := fmt.Sprintf("Issued: %s", reason)
	if assetTag != "" {
		note = fmt.Sprintf("Issued to asset %s: %s", assetTag, reason)
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementOutbound,
		ItemID:           &itemID,
		SourceLocationID: &locationID,
		Quantity:         qty,
		ReferenceTicket:  refTicket,
		AssetTag:         assetTag,
		PerformedBy:      performedBy,
		Notes:            note,
		Timestamp:        time.Now().UTC(),
	})

	return nil
}

func (s *ConsumableService) IntakeStock(ctx context.Context, itemID, locationID string, qty float64, performedBy, reason, poNumber string) error {
	if qty <= 0 {
		return domain.ErrInvalidInput
	}

	if err := s.itemRepo.AdjustBalance(ctx, itemID, locationID, qty); err != nil {
		return err
	}

	note := fmt.Sprintf("Intake received: %s", reason)
	if poNumber != "" {
		note = fmt.Sprintf("PO #%s Intake: %s", poNumber, reason)
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   domain.MovementInbound,
		ItemID:         &itemID,
		DestLocationID: &locationID,
		Quantity:       qty,
		PerformedBy:    performedBy,
		Notes:          note,
		Timestamp:      time.Now().UTC(),
	})

	return nil
}
