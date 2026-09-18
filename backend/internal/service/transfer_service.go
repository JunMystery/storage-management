package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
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
	txCode := domain.GenerateTransactionCode(domain.MovementRelocation, now, (time.Now().UnixNano()/1000)%1000000)

	transfer := &domain.Transfer{
		ID:                  transferID,
		TransferNumber:      txCode,
		Status:              domain.TransferStatusCompleted,
		SourceDepartmentID:  input.SourceDepartmentID,
		DestDepartmentID:    input.DestDepartmentID,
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
				// Auto-resolve source location with highest stock balance
				topBal, err := s.itemRepo.GetTopStockBalance(ctx, it.EntityID)
				if err != nil {
					return nil, fmt.Errorf("no stock available for consumable item %s: %w", it.EntityID, err)
				}
				sourceLoc = &topBal.LocationID
			}

			// Fetch current balance at source
			bal, err := s.itemRepo.GetBalance(ctx, it.EntityID, *sourceLoc)
			if err != nil || bal == nil || bal.QuantityOnHand < it.Quantity {
				currQty := 0.0
				if bal != nil {
					currQty = bal.QuantityOnHand
				}
				return nil, fmt.Errorf("insufficient stock for item %s at source location (requested %.0f, available %.0f)", it.EntityID, it.Quantity, currQty)
			}

			// Query existing serialized assets for this item at sourceLoc
			existingSerials, _ := s.assetRepo.GetItemSerials(ctx, it.EntityID, sourceLoc)
			serializedCount := len(existingSerials)
			unserializedCount := int(bal.QuantityOnHand) - serializedCount
			if unserializedCount < 0 {
				unserializedCount = 0
			}

			serialAssetMap := make(map[string]*domain.Asset)
			for idx := range existingSerials {
				serialAssetMap[existingSerials[idx].SerialNumber] = &existingSerials[idx]
			}

			// Validate provided serial numbers
			providedSNsCount := len(it.SerialNumbers)
			if providedSNsCount > int(it.Quantity) {
				return nil, fmt.Errorf("số lượng Serial (%d) không được vượt quá số lượng điều chuyển (%.0f)", providedSNsCount, it.Quantity)
			}

			assetsToRelocate := make([]*domain.Asset, 0, providedSNsCount)
			for _, sn := range it.SerialNumbers {
				cleanSN := strings.TrimSpace(sn)
				ast, exists := serialAssetMap[cleanSN]
				if !exists {
					return nil, fmt.Errorf("mã Serial '%s' không tồn tại tại vị trí nguồn", cleanSN)
				}
				assetsToRelocate = append(assetsToRelocate, ast)
			}

			// Enforce rule: prioritize non-SN stock; if non-SN insufficient, require SNs
			neededUnserialized := int(it.Quantity) - providedSNsCount
			if neededUnserialized > unserializedCount {
				deficit := neededUnserialized - unserializedCount
				return nil, fmt.Errorf("tồn kho không có Serial chỉ còn %d đơn vị (thiếu %d). Bắt buộc phải chỉ định hoặc quét thêm %d mã Serial để điều chuyển %.0f đơn vị", unserializedCount, deficit, deficit, it.Quantity)
			}

			// Relocate the specified serialized units
			destLocID := it.DestLocationID
			for _, ast := range assetsToRelocate {
				ast.LocationID = &destLocID
				ast.UpdatedAt = now
				if err := s.assetRepo.Update(ctx, ast); err != nil {
					return nil, fmt.Errorf("failed to relocate serialized unit %s: %w", ast.SerialNumber, err)
				}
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

	// Intra-department relocation exemption check
	sourceDeptID := input.SourceDepartmentID
	destDeptID := input.DestDepartmentID
	if sourceDeptID == nil && len(input.Items) > 0 {
		for _, it := range input.Items {
			if it.EntityType == "asset" {
				if a, err := s.assetRepo.GetByID(ctx, it.EntityID); err == nil && a != nil && a.DepartmentID != nil {
					sourceDeptID = a.DepartmentID
					break
				}
			}
		}
	}

	isIntraDept := false
	if sourceDeptID != nil && destDeptID != nil &&
		*sourceDeptID != "" && *destDeptID != "" &&
		*sourceDeptID == *destDeptID {
		isIntraDept = true
	}
	requiresDispatchNote := !isIntraDept

	return &domain.BatchTransferResponse{
		TransferID:           transferID,
		ReferenceTicket:      txCode,
		TotalItems:           len(input.Items),
		AssetCount:           assetCount,
		ConsumableCount:      consumableCount,
		TargetLocations:      targetLocs,
		PerformedBy:          performedBy,
		RequiresDispatchNote: requiresDispatchNote,
		PrintURL:             fmt.Sprintf("/api/v1/transfers/%s/print", transferID),
		XMLURL:               fmt.Sprintf("/api/v1/transfers/%s/document?format=xml", transferID),
	}, nil
}

func (s *TransferService) GetTransfer(ctx context.Context, id string) (*domain.Transfer, error) {
	return s.orderRepo.GetTransferByID(ctx, id)
}
