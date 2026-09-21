package service

import (
	"context"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)


func (s *AssetService) MountAssetIntoRack(ctx context.Context, assetID string, rackLocationID string, uStart int, rackFace string, isFullDepth bool, performedBy string) (*domain.Asset, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return nil, err
	}

	rack, err := s.locRepo.GetByID(ctx, rackLocationID)
	if err != nil {
		return nil, fmt.Errorf("target rack location not found: %w", err)
	}

	if asset.DepartmentID != nil && *asset.DepartmentID != "" && rack.DepartmentID != "" && *asset.DepartmentID != rack.DepartmentID {
		return nil, fmt.Errorf("thiết bị thuộc phòng ban khác với phòng ban sở hữu tủ rack: %w", domain.ErrForbidden)
	}

	face := rackFace
	if face == "" {
		face = "front"
	}

	isZeroU := face == domain.RackFaceZeroULeft || face == domain.RackFaceZeroURight
	if !isZeroU {
		if uStart < 1 || (uStart+asset.RackUnitHeight-1) > rack.CapacityTotal {
			return nil, domain.ErrOutOfBounds
		}
	}

	collisions, err := s.assetRepo.GetRackCollisions(ctx, rackLocationID, assetID, uStart, asset.RackUnitHeight, face, isFullDepth)
	if err != nil {
		return nil, err
	}
	if len(collisions) > 0 {
		return nil, domain.ErrRackUnitOccupied
	}

	oldLocationID := asset.LocationID
	asset.LocationID = &rackLocationID
	asset.RackUnitStart = &uStart
	asset.RackFace = face
	asset.IsFullDepth = isFullDepth
	asset.Status = domain.AssetStatusDeployed

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}

	depthDesc := "half-depth"
	if isFullDepth {
		depthDesc = "full-depth"
	}

	if err := s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementDeployment,
		AssetID:          &assetID,
		SourceLocationID: oldLocationID,
		DestLocationID:   &rackLocationID,
		Quantity:         1,
		PerformedBy:      performedBy,
		Notes:            fmt.Sprintf("Mounted into %s at U%d (%s face, %s)", rack.Name, uStart, face, depthDesc),
		Timestamp:        time.Now().UTC(),
	}); err != nil {
		return nil, fmt.Errorf("failed to record movement ledger: %w", err)
	}

	return asset, nil
}


func (s *AssetService) UnmountAsset(ctx context.Context, assetID string, targetStagingLocationID *string, performedBy string) (*domain.Asset, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return nil, err
	}

	oldLocationID := asset.LocationID
	asset.LocationID = targetStagingLocationID
	asset.RackUnitStart = nil
	if asset.Status == domain.AssetStatusReserved {
		if err := s.assetRepo.Delete(ctx, assetID); err != nil {
			return nil, err
		}
		return asset, nil
	}

	asset.Status = domain.AssetStatusInStock

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}

	if err := s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementUnmount,
		AssetID:          &assetID,
		SourceLocationID: oldLocationID,
		DestLocationID:   targetStagingLocationID,
		Quantity:         1,
		PerformedBy:      performedBy,
		Notes:            "Unmounted asset to staging storage",
		Timestamp:        time.Now().UTC(),
	}); err != nil {
		return nil, fmt.Errorf("failed to record movement ledger: %w", err)
	}

	return asset, nil
}

func (s *AssetService) RelocateAsset(ctx context.Context, assetID string, destLocationID string, performedBy, reason string) (*domain.Asset, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return nil, err
	}

	oldLocationID := asset.LocationID
	asset.LocationID = &destLocationID
	asset.RackUnitStart = nil

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}

	if err := s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementRelocation,
		AssetID:          &assetID,
		SourceLocationID: oldLocationID,
		DestLocationID:   &destLocationID,
		Quantity:         1,
		PerformedBy:      performedBy,
		Notes:            reason,
		Timestamp:        time.Now().UTC(),
	}); err != nil {
		return nil, fmt.Errorf("failed to record movement ledger: %w", err)
	}

	return asset, nil
}

func (s *AssetService) ShiftAssetInRack(ctx context.Context, assetID string, uStart int, uHeight int, rackFace string, isFullDepth *bool, performedBy string) (*domain.Asset, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return nil, err
	}

	if asset.LocationID == nil {
		return nil, fmt.Errorf("asset is not currently mounted in any rack")
	}

	rackLocationID := *asset.LocationID
	rack, err := s.locRepo.GetByID(ctx, rackLocationID)
	if err != nil {
		return nil, fmt.Errorf("current rack location not found: %w", err)
	}

	height := asset.RackUnitHeight
	if uHeight > 0 {
		height = uHeight
	}

	face := rackFace
	if face == "" {
		face = asset.RackFace
	}
	if face == "" {
		face = "front"
	}

	fullDepth := asset.IsFullDepth
	if isFullDepth != nil {
		fullDepth = *isFullDepth
	}

	isZeroU := face == domain.RackFaceZeroULeft || face == domain.RackFaceZeroURight
	if !isZeroU {
		if uStart < 1 || (uStart+height-1) > rack.CapacityTotal {
			return nil, domain.ErrOutOfBounds
		}
	}

	collisions, err := s.assetRepo.GetRackCollisions(ctx, rackLocationID, assetID, uStart, height, face, fullDepth)
	if err != nil {
		return nil, err
	}
	if len(collisions) > 0 {
		return nil, domain.ErrRackUnitOccupied
	}

	oldStartU := 0
	if asset.RackUnitStart != nil {
		oldStartU = *asset.RackUnitStart
	}

	asset.RackUnitStart = &uStart
	asset.RackUnitHeight = height
	asset.RackFace = face
	asset.IsFullDepth = fullDepth
	if asset.Status != domain.AssetStatusReserved {
		asset.Status = domain.AssetStatusDeployed
	}

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}

	if err := s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementRelocation,
		AssetID:          &assetID,
		SourceLocationID: &rackLocationID,
		DestLocationID:   &rackLocationID,
		Quantity:         1,
		PerformedBy:      performedBy,
		Notes:            fmt.Sprintf("Shifted U position in %s from U%d to U%d (%s face, %dU)", rack.Name, oldStartU, uStart, face, height),
		Timestamp:        time.Now().UTC(),
	}); err != nil {
		return nil, fmt.Errorf("failed to record movement ledger: %w", err)
	}

	return asset, nil
}
