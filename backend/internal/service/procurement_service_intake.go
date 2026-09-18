package service

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

const SystemStagingLocationID = "loc-system-staging"

// BatchIntakePO handles receiving staged line items for an approved PO.
func (s *ProcurementService) BatchIntakePO(
	ctx context.Context,
	req domain.BatchPOIntakeRequest,
	performedBy string,
) (*domain.BatchPOIntakeResponse, error) {
	if strings.TrimSpace(req.OrderID) == "" {
		return nil, fmt.Errorf("%w: order_id is required", domain.ErrInvalidInput)
	}
	if len(req.Lines) == 0 {
		return nil, fmt.Errorf("%w: lines cannot be empty", domain.ErrInvalidInput)
	}

	order, err := s.orderRepo.GetOrderByID(ctx, req.OrderID)
	if err != nil {
		return nil, err
	}
	if order.Status != domain.OrderStatusApproved && order.Status != domain.OrderStatusInProgress {
		return nil, fmt.Errorf("%w: order status '%s' is not eligible for intake (must be approved or in_progress)", domain.ErrInvalidInput, order.Status)
	}

	orderItemMap := make(map[string]*domain.OrderItem)
	for i := range order.Items {
		orderItemMap[order.Items[i].ID] = &order.Items[i]
	}

	createdAssetIDs := make([]string, 0)
	totalReceivedCount := 0

	for i := range req.Lines {
		line := &req.Lines[i]
		if strings.TrimSpace(line.TargetLocationID) == "" || line.TargetLocationID == "SYSTEM_STAGING" {
			line.TargetLocationID = SystemStagingLocationID
		}
		if line.Quantity <= 0 {
			return nil, fmt.Errorf("%w: line quantity must be greater than zero", domain.ErrInvalidInput)
		}

		item, ok := orderItemMap[line.OrderItemID]
		if !ok {
			return nil, domain.ErrNotFound
		}

		remaining := item.QuantityRequested - item.QuantityFulfilled
		if line.Quantity > remaining {
			return nil, fmt.Errorf("%w: requested quantity %d exceeds remaining %d for item %s", domain.ErrInvalidInput, line.Quantity, remaining, item.ItemSKU)
		}

		if item.IsSerialized {
			if len(line.SerialNumbers) != line.Quantity {
				return nil, fmt.Errorf("%w: item %s is serialized and requires %d serials, got %d", domain.ErrInvalidInput, item.ItemSKU, line.Quantity, len(line.SerialNumbers))
			}
			prefix := strings.TrimSpace(line.AssetTagPrefix)
			if prefix == "" {
				prefix = "AST"
			}

			for idx, sn := range line.SerialNumbers {
				cleanSN := strings.TrimSpace(sn)
				if cleanSN == "" {
					return nil, fmt.Errorf("%w: empty serial number at index %d for item %s", domain.ErrInvalidInput, idx+1, item.ItemSKU)
				}
				existingDupes, _ := s.assetRepo.FindExistingItemSerials(ctx, item.ItemID, []string{cleanSN})
				if len(existingDupes) > 0 {
					return nil, fmt.Errorf("serial number %s already exists in inventory for this item", cleanSN)
				}

				assetID := uuid.New().String()
				assetTag := fmt.Sprintf("%s-%d-%s", prefix, time.Now().Unix()%100000, assetID[:4])
				now := time.Now()
				asset := &domain.Asset{
					ID:           assetID,
					ItemID:       &item.ItemID,
					DepartmentID: order.DepartmentID,
					AssetTag:     assetTag,
					SerialNumber: cleanSN,
					Barcode:      assetTag,
					ModelName:    item.ItemName,
					DeviceType:   "hardware",
					RackFace:     "front",
					Status:       domain.AssetStatusInStock,
					LocationID:   &line.TargetLocationID,
					Notes:        line.Notes,
					CreatedAt:    now,
					UpdatedAt:    now,
				}

				if err := s.assetRepo.Create(ctx, asset); err != nil {
					return nil, err
				}
				createdAssetIDs = append(createdAssetIDs, assetID)

				ledger := &domain.MovementLedgerEntry{
					ID:               uuid.New().String(),
					MovementType:     domain.MovementInbound,
					AssetID:          &assetID,
					DestLocationID:   &line.TargetLocationID,
					DestDepartmentID: order.DepartmentID,
					Quantity:         1,
					OrderID:          &req.OrderID,
					PerformedBy:      performedBy,
					Notes:            fmt.Sprintf("PO Intake Asset #%d (%s, SN: %s)", idx+1, order.OrderNumber, cleanSN),
					Timestamp:        time.Now(),
				}
				_ = s.ledgerRepo.Record(ctx, ledger)
			}
		} else {
			// Consumable / Software item: Dual tracking (Quantity primary, Serials optional)
			if len(line.SerialNumbers) > line.Quantity {
				return nil, fmt.Errorf("%w: serial numbers count (%d) cannot exceed receiving quantity (%d) for %s", domain.ErrInvalidInput, len(line.SerialNumbers), line.Quantity, item.ItemSKU)
			}

			if err := s.itemRepo.AdjustBalanceDept(ctx, item.ItemID, line.TargetLocationID, order.DepartmentID, float64(line.Quantity)); err != nil {
				return nil, err
			}

			// Register any provided optional serial numbers as consumable units
			for _, sn := range line.SerialNumbers {
				cleanSN := strings.TrimSpace(sn)
				if cleanSN == "" {
					continue
				}
				existingDupes, _ := s.assetRepo.FindExistingItemSerials(ctx, item.ItemID, []string{cleanSN})
				if len(existingDupes) > 0 {
					return nil, fmt.Errorf("serial number %s already exists in inventory for item %s", cleanSN, item.ItemSKU)
				}

				assetID := uuid.New().String()
				assetTag := fmt.Sprintf("CSN-%d-%s", time.Now().Unix()%100000, assetID[:4])
				now := time.Now()
				asset := &domain.Asset{
					ID:           assetID,
					ItemID:       &item.ItemID,
					DepartmentID: order.DepartmentID,
					AssetTag:     assetTag,
					SerialNumber: cleanSN,
					Barcode:      assetTag,
					ModelName:    item.ItemName,
					DeviceType:   "consumable_unit",
					RackFace:     "front",
					Status:       domain.AssetStatusInStock,
					LocationID:   &line.TargetLocationID,
					Notes:        line.Notes,
					CreatedAt:    now,
					UpdatedAt:    now,
				}
				if err := s.assetRepo.Create(ctx, asset); err != nil {
					return nil, err
				}
				createdAssetIDs = append(createdAssetIDs, assetID)
			}

			qtyFloat := float64(line.Quantity)
			ledger := &domain.MovementLedgerEntry{
				ID:               uuid.New().String(),
				MovementType:     domain.MovementInbound,
				ItemID:           &item.ItemID,
				DestLocationID:   &line.TargetLocationID,
				DestDepartmentID: order.DepartmentID,
				Quantity:         qtyFloat,
				OrderID:          &req.OrderID,
				PerformedBy:      performedBy,
				Notes:            fmt.Sprintf("PO Intake Stock (%s, SKU: %s, Serials: %d)", order.OrderNumber, item.ItemSKU, len(line.SerialNumbers)),
				Timestamp:        time.Now(),
			}
			_ = s.ledgerRepo.Record(ctx, ledger)
		}

		if err := s.orderRepo.IncrementItemFulfillment(ctx, line.OrderItemID, line.Quantity); err != nil {
			return nil, err
		}
		item.QuantityFulfilled += line.Quantity
		totalReceivedCount += line.Quantity
	}

	allDone := true
	for _, itm := range order.Items {
		if itm.QuantityFulfilled < itm.QuantityRequested {
			allDone = false
			break
		}
	}

	newStatus := domain.OrderStatusInProgress
	if allDone {
		newStatus = domain.OrderStatusCompleted
	}
	_ = s.orderRepo.UpdateOrderStatus(ctx, req.OrderID, newStatus)

	return &domain.BatchPOIntakeResponse{
		OrderID:            req.OrderID,
		OrderStatus:        string(newStatus),
		ReceivedItemsCount: totalReceivedCount,
		CreatedAssetsCount: len(createdAssetIDs),
		AssetIDs:           createdAssetIDs,
		Message:            "Batch intake confirmed and inventory recorded successfully",
	}, nil
}
