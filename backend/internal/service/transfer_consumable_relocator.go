package service

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (s *TransferService) relocateConsumable(
	ctx context.Context,
	it domain.BatchTransferItemInput,
	transferID, txCode, performedBy, reason string,
	now time.Time,
	transfer *domain.Transfer,
	ledgerEntries *[]domain.MovementLedgerEntry,
) error {
	if it.Quantity <= 0 {
		return fmt.Errorf("invalid quantity for item %s: must be > 0", it.EntityID)
	}

	sourceLoc := it.SourceLocationID
	sourceDeptID := transfer.SourceDepartmentID
	if sourceLoc == nil || *sourceLoc == "" {
		topBal, err := s.itemRepo.GetTopStockBalance(ctx, it.EntityID)
		if err != nil {
			return fmt.Errorf("no stock available for consumable item %s: %w", it.EntityID, err)
		}
		sourceLoc = &topBal.LocationID
		if sourceDeptID == nil {
			sourceDeptID = topBal.DepartmentID
		}
	}

	bal, err := s.itemRepo.GetBalanceDept(ctx, it.EntityID, *sourceLoc, sourceDeptID)
	if err != nil || bal == nil || bal.QuantityOnHand < it.Quantity {
		currQty := 0.0
		if bal != nil {
			currQty = bal.QuantityOnHand
		}
		return fmt.Errorf("insufficient stock for item %s at source location (requested %.0f, available %.0f)", it.EntityID, it.Quantity, currQty)
	}
	if sourceDeptID == nil && bal.DepartmentID != nil {
		sourceDeptID = bal.DepartmentID
	}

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

	providedSNsCount := len(it.SerialNumbers)
	if providedSNsCount > int(it.Quantity) {
		return fmt.Errorf("số lượng Serial (%d) không được vượt quá số lượng điều chuyển (%.0f)", providedSNsCount, it.Quantity)
	}

	assetsToRelocate := make([]*domain.Asset, 0, providedSNsCount)
	for _, sn := range it.SerialNumbers {
		cleanSN := strings.TrimSpace(sn)
		ast, exists := serialAssetMap[cleanSN]
		if !exists {
			return fmt.Errorf("mã Serial '%s' không tồn tại tại vị trí nguồn", cleanSN)
		}
		assetsToRelocate = append(assetsToRelocate, ast)
	}

	neededUnserialized := int(it.Quantity) - providedSNsCount
	if neededUnserialized > unserializedCount {
		deficit := neededUnserialized - unserializedCount
		return fmt.Errorf("tồn kho không có Serial chỉ còn %d đơn vị (thiếu %d). Bắt buộc phải chỉ định hoặc quét thêm %d mã Serial để điều chuyển %.0f đơn vị", unserializedCount, deficit, deficit, it.Quantity)
	}

	destLocID := it.DestLocationID
	destDeptID := transfer.DestDepartmentID
	if destDeptID == nil {
		destDeptID = sourceDeptID
	}

	for _, ast := range assetsToRelocate {
		ast.LocationID = &destLocID
		if destDeptID != nil && *destDeptID != "" {
			ast.DepartmentID = destDeptID
		}
		ast.UpdatedAt = now
		if err := s.assetRepo.Update(ctx, ast); err != nil {
			return fmt.Errorf("failed to relocate serialized unit %s: %w", ast.SerialNumber, err)
		}
	}

	if err := s.itemRepo.AdjustBalanceDept(ctx, it.EntityID, *sourceLoc, sourceDeptID, -it.Quantity); err != nil {
		return fmt.Errorf("failed to deduct stock from source location: %w", err)
	}

	if err := s.itemRepo.AdjustBalanceDept(ctx, it.EntityID, it.DestLocationID, destDeptID, it.Quantity); err != nil {
		return fmt.Errorf("failed to add stock to destination location: %w", err)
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

	*ledgerEntries = append(*ledgerEntries, domain.MovementLedgerEntry{
		ID:                 uuid.NewString(),
		MovementType:       domain.MovementRelocation,
		ItemID:             &it.EntityID,
		SourceLocationID:   sourceLoc,
		DestLocationID:     &it.DestLocationID,
		SourceDepartmentID: sourceDeptID,
		DestDepartmentID:   destDeptID,
		Quantity:           it.Quantity,
		TransferID:         &transferID,
		ReferenceTicket:    txCode,
		PerformedBy:        performedBy,
		Notes:              reason,
		Timestamp:          now,
	})

	return nil
}
