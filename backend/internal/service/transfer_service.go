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
	numberingRepo domain.NumberingRepository
}

func (s *TransferService) SetNumberingRepo(repo domain.NumberingRepository) { s.numberingRepo = repo }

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
	txCode := ""
	if s.numberingRepo != nil {
		if num, err := s.numberingRepo.GenerateNextNumber(ctx, domain.EntityTransfer, "", ""); err == nil && num != "" {
			txCode = num
		}
	}
	if txCode == "" {
		txCode = domain.GenerateTransactionCode(domain.MovementRelocation, now, (time.Now().UnixNano()/1000)%1000000)
	}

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

	// Validate single-source-department consistency across all batch items
	var commonSourceDept *string
	hasCommonSourceDept := false
	if input.SourceDepartmentID != nil && *input.SourceDepartmentID != "" {
		commonSourceDept = input.SourceDepartmentID
		hasCommonSourceDept = true
	}

	for _, it := range input.Items {
		var itemDept *string
		if it.EntityType == "asset" {
			ast, err := s.assetRepo.GetByID(ctx, it.EntityID)
			if err != nil {
				return nil, fmt.Errorf("asset %s not found: %w", it.EntityID, err)
			}
			itemDept = ast.DepartmentID
		} else {
			// Consumable item
			if input.SourceDepartmentID != nil && *input.SourceDepartmentID != "" {
				itemDept = input.SourceDepartmentID
			} else if it.SourceLocationID != nil && *it.SourceLocationID != "" {
				bal, err := s.itemRepo.GetBalanceDept(ctx, it.EntityID, *it.SourceLocationID, nil)
				if err == nil && bal != nil {
					itemDept = bal.DepartmentID
				}
			}
			if itemDept == nil {
				topBal, err := s.itemRepo.GetTopStockBalance(ctx, it.EntityID)
				if err == nil && topBal != nil {
					itemDept = topBal.DepartmentID
				}
			}
		}

		if itemDept != nil && *itemDept == "" {
			itemDept = nil
		}

		if !hasCommonSourceDept {
			commonSourceDept = itemDept
			hasCommonSourceDept = true
		} else {
			dept1 := ""
			if commonSourceDept != nil {
				dept1 = *commonSourceDept
			}
			dept2 := ""
			if itemDept != nil {
				dept2 = *itemDept
			}
			if dept1 != dept2 {
				return nil, fmt.Errorf("không thể điều chuyển hàng loạt các mặt hàng thuộc nhiều phòng ban khác nhau trong cùng một lô (CONFLICT_DEPARTMENT): %w", domain.ErrInvalidInput)
			}
		}
	}

	if transfer.SourceDepartmentID == nil {
		transfer.SourceDepartmentID = commonSourceDept
	}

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
			if input.DestDepartmentID != nil && *input.DestDepartmentID != "" {
				asset.DepartmentID = input.DestDepartmentID
			}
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
				ID:                 uuid.NewString(),
				MovementType:       domain.MovementRelocation,
				AssetID:            &asset.ID,
				SourceLocationID:   oldLoc,
				DestLocationID:     &destLoc,
				SourceDepartmentID: transfer.SourceDepartmentID,
				DestDepartmentID:   input.DestDepartmentID,
				Quantity:           1,
				TransferID:         &transferID,
				ReferenceTicket:    txCode,
				PerformedBy:        performedBy,
				Notes:              input.Reason,
				Timestamp:          now,
			})
		} else {
			// Consumable item
			consumableCount++
			if err := s.relocateConsumable(ctx, it, transferID, txCode, performedBy, input.Reason, now, transfer, &ledgerEntries); err != nil {
				return nil, err
			}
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
	sourceDeptID := transfer.SourceDepartmentID
	destDeptID := input.DestDepartmentID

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