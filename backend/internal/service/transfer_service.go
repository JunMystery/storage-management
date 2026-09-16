package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type TransferService struct {
	orderRepo  domain.OrderRepository
	assetRepo  domain.AssetRepository
	itemRepo   domain.ItemRepository
	locRepo    domain.LocationRepository
	ledgerRepo domain.LedgerRepository
}

func NewTransferService(
	orderRepo domain.OrderRepository,
	assetRepo domain.AssetRepository,
	itemRepo domain.ItemRepository,
	locRepo domain.LocationRepository,
	ledgerRepo domain.LedgerRepository,
) *TransferService {
	return &TransferService{
		orderRepo:  orderRepo,
		assetRepo:  assetRepo,
		itemRepo:   itemRepo,
		locRepo:    locRepo,
		ledgerRepo: ledgerRepo,
	}
}

// ExecuteBatchTransfer runs an atomic multi-item, multi-destination relocation session.
func (s *TransferService) ExecuteBatchTransfer(ctx context.Context, input domain.BatchTransferRequest, performedBy string) (*domain.BatchTransferResponse, error) {
	if len(input.Items) == 0 {
		return nil, errors.New("no items specified for relocation")
	}

	transferID := uuid.NewString()
	now := time.Now().UTC()

	// 1. Resolve authoritative sequential Transaction ID (e.g. RELOC-070920260001)
	txCode := domain.GenerateTransactionCode(domain.MovementRelocation, now, time.Now().Unix()%1000000)

	transfer := &domain.Transfer{
		ID:                  transferID,
		TransferNumber:      txCode,
		Status:              domain.TransferStatusCompleted,
		RequestedByUserID:   performedBy,
		TransferredByUserID: &performedBy,
		Reason:              input.Reason,
		CreatedAt:           now,
		CompletedAt:         &now,
		Items:               make([]domain.TransferItem, 0, len(input.Items)),
	}

	targetLocationsSet := make(map[string]bool)
	ledgerEntries := make([]domain.MovementLedgerEntry, 0, len(input.Items))
	assetCount := 0
	consumableCount := 0

	for _, it := range input.Items {
		if it.DestLocationID == "" {
			return nil, fmt.Errorf("destination location required for item %s", it.EntityID)
		}
		targetLocationsSet[it.DestLocationID] = true

		if it.EntityType == "asset" {
			assetCount++
			asset, err := s.assetRepo.GetByID(ctx, it.EntityID)
			if err != nil {
				return nil, fmt.Errorf("asset %s not found: %w", it.EntityID, err)
			}

			oldLoc := asset.LocationID
			destLoc := it.DestLocationID

			asset.LocationID = &destLoc
			asset.RackUnitStart = nil // Reset U coordinate upon relocation
			if err := s.assetRepo.Update(ctx, asset); err != nil {
				return nil, fmt.Errorf("failed to relocate asset %s: %w", asset.AssetTag, err)
			}

			// Add to transfer items
			transfer.Items = append(transfer.Items, domain.TransferItem{
				ID:               uuid.NewString(),
				TransferID:       transferID,
				EntityType:       "asset",
				AssetID:          &asset.ID,
				SourceLocationID: oldLoc,
				DestLocationID:   destLoc,
				Quantity:         1,
				CreatedAt:        now,
			})

			// Record in Ledger with the unified Transaction ID (reference_ticket)
			ledgerEntries = append(ledgerEntries, domain.MovementLedgerEntry{
				ID:               uuid.NewString(),
				MovementType:     domain.MovementRelocation,
				AssetID:          &asset.ID,
				SourceLocationID: oldLoc,
				DestLocationID:   &destLoc,
				Quantity:         1,
				TransferID:       &transferID,
				ReferenceTicket:  txCode,
				PerformedBy:      performedBy,
				Notes:            input.Reason,
				Timestamp:        now,
			})
		} else {
			// Consumable item
			consumableCount++
			if it.Quantity <= 0 {
				return nil, fmt.Errorf("invalid quantity for item %s: must be > 0", it.EntityID)
			}

			sourceLoc := it.SourceLocationID
			if sourceLoc == nil || *sourceLoc == "" {
				// Auto-resolve source location with highest stock balance (Option A)
				topBal, err := s.itemRepo.GetTopStockBalance(ctx, it.EntityID)
				if err != nil {
					return nil, fmt.Errorf("no stock available for consumable item %s: %w", it.EntityID, err)
				}
				sourceLoc = &topBal.LocationID
			}

			// Decrease source balance
			if err := s.itemRepo.AdjustBalance(ctx, it.EntityID, *sourceLoc, -it.Quantity); err != nil {
				return nil, fmt.Errorf("failed to deduct stock from source location: %w", err)
			}

			// Increase destination balance
			if err := s.itemRepo.AdjustBalance(ctx, it.EntityID, it.DestLocationID, it.Quantity); err != nil {
				return nil, fmt.Errorf("failed to add stock to destination location: %w", err)
			}

			transfer.Items = append(transfer.Items, domain.TransferItem{
				ID:               uuid.NewString(),
				TransferID:       transferID,
				EntityType:       "consumable",
				ItemID:           &it.EntityID,
				SourceLocationID: sourceLoc,
				DestLocationID:   it.DestLocationID,
				Quantity:         it.Quantity,
				CreatedAt:        now,
			})

			// Record in Ledger with the unified Transaction ID
			ledgerEntries = append(ledgerEntries, domain.MovementLedgerEntry{
				ID:               uuid.NewString(),
				MovementType:     domain.MovementRelocation,
				ItemID:           &it.EntityID,
				SourceLocationID: sourceLoc,
				DestLocationID:   &it.DestLocationID,
				Quantity:         it.Quantity,
				TransferID:       &transferID,
				ReferenceTicket:  txCode,
				PerformedBy:      performedBy,
				Notes:            input.Reason,
				Timestamp:        now,
			})
		}
	}

	if err := s.orderRepo.CreateTransfer(ctx, transfer); err != nil {
		return nil, fmt.Errorf("failed to save transfer record: %w", err)
	}

	for i := range ledgerEntries {
		_ = s.ledgerRepo.Record(ctx, &ledgerEntries[i])
	}

	targetLocs := make([]string, 0, len(targetLocationsSet))
	for locID := range targetLocationsSet {
		targetLocs = append(targetLocs, locID)
	}

	return &domain.BatchTransferResponse{
		TransferID:      transferID,
		ReferenceTicket: txCode,
		TotalItems:      len(input.Items),
		AssetCount:      assetCount,
		ConsumableCount: consumableCount,
		TargetLocations: targetLocs,
		PerformedBy:     performedBy,
	}, nil
}

func (s *TransferService) GetTransfer(ctx context.Context, id string) (*domain.Transfer, error) {
	return s.orderRepo.GetTransferByID(ctx, id)
}
