package service

import (
	"context"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type AssetService struct {
	assetRepo  domain.AssetRepository
	locRepo    domain.LocationRepository
	ledgerRepo domain.LedgerRepository
}

func NewAssetService(assetRepo domain.AssetRepository, locRepo domain.LocationRepository, ledgerRepo domain.LedgerRepository) *AssetService {
	return &AssetService{
		assetRepo:  assetRepo,
		locRepo:    locRepo,
		ledgerRepo: ledgerRepo,
	}
}

type RegisterAssetInput struct {
	AssetTag        string     `json:"asset_tag"`
	SerialNumber    string     `json:"serial_number"`
	Barcode         string     `json:"barcode,omitempty"`
	Manufacturer    string     `json:"manufacturer"`
	ModelName       string     `json:"model_name"`
	DeviceType      string     `json:"device_type"`
	FormFactorU     int        `json:"form_factor_u"`
	PrimaryIP       string     `json:"primary_ip,omitempty"`
	PrimaryMAC      string     `json:"primary_mac,omitempty"`
	MgmtIP          string     `json:"mgmt_ip,omitempty"`
	MgmtMAC         string     `json:"mgmt_mac,omitempty"`
	LocationID      *string    `json:"location_id,omitempty"`
	SpecsJSON       string     `json:"specs_json,omitempty"`
	PowerWatts      int        `json:"power_watts"`
	Condition       string     `json:"condition"`
	PurchaseDate    *time.Time `json:"purchase_date,omitempty"`
	PurchaseCost    *float64   `json:"purchase_cost,omitempty"`
	WarrantyExpiry  *time.Time `json:"warranty_expiry,omitempty"`
	AssignedProject string     `json:"assigned_project,omitempty"`
	AssignedOwner   string     `json:"assigned_owner,omitempty"`
	Notes           string     `json:"notes,omitempty"`
	PerformedBy     string     `json:"performed_by_user_id"`
}

func (s *AssetService) RegisterAsset(ctx context.Context, input RegisterAssetInput) (*domain.Asset, error) {
	if input.AssetTag == "" || input.SerialNumber == "" || input.Manufacturer == "" || input.ModelName == "" {
		return nil, domain.ErrInvalidInput
	}

	formFactor := input.FormFactorU
	if formFactor <= 0 {
		formFactor = 1
	}

	barcode := input.Barcode
	if barcode == "" {
		barcode = input.AssetTag
	}

	assetID := uuid.New().String()
	asset := &domain.Asset{
		ID:              assetID,
		AssetTag:        input.AssetTag,
		SerialNumber:    input.SerialNumber,
		Barcode:         barcode,
		Manufacturer:    input.Manufacturer,
		ModelName:       input.ModelName,
		DeviceType:      input.DeviceType,
		FormFactorU:     formFactor,
		PrimaryIP:       input.PrimaryIP,
		PrimaryMAC:      input.PrimaryMAC,
		MgmtIP:          input.MgmtIP,
		MgmtMAC:         input.MgmtMAC,
		LocationID:      input.LocationID,
		RackUnitHeight:  formFactor,
		RackFace:        "front",
		SpecsJSON:       input.SpecsJSON,
		PowerWatts:      input.PowerWatts,
		Status:          domain.AssetStatusInStock,
		Condition:       input.Condition,
		PurchaseDate:    input.PurchaseDate,
		PurchaseCost:    input.PurchaseCost,
		WarrantyExpiry:  input.WarrantyExpiry,
		AssignedProject: input.AssignedProject,
		AssignedOwner:   input.AssignedOwner,
		Notes:           input.Notes,
	}

	if err := s.assetRepo.Create(ctx, asset); err != nil {
		return nil, err
	}

	// Record Inbound Intake to Ledger
	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   domain.MovementInbound,
		AssetID:        &assetID,
		DestLocationID: input.LocationID,
		Quantity:       1,
		PerformedBy:    input.PerformedBy,
		Notes:          fmt.Sprintf("Registered new %s %s (Tag: %s)", input.Manufacturer, input.ModelName, input.AssetTag),
		Timestamp:      time.Now().UTC(),
	})

	return asset, nil
}

func (s *AssetService) MountAssetIntoRack(ctx context.Context, assetID string, rackLocationID string, uStart int, rackFace string, performedBy string) (*domain.Asset, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return nil, err
	}

	rack, err := s.locRepo.GetByID(ctx, rackLocationID)
	if err != nil {
		return nil, fmt.Errorf("target rack location not found: %w", err)
	}

	if uStart < 1 || (uStart+asset.RackUnitHeight-1) > rack.CapacityTotal {
		return nil, domain.ErrOutOfBounds
	}

	face := rackFace
	if face == "" {
		face = "front"
	}

	collisions, err := s.assetRepo.GetRackCollisions(ctx, rackLocationID, assetID, uStart, asset.RackUnitHeight, face)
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
	asset.Status = domain.AssetStatusDeployed

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}

	if err := s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:               uuid.New().String(),
		MovementType:     domain.MovementDeployment,
		AssetID:          &assetID,
		SourceLocationID: oldLocationID,
		DestLocationID:   &rackLocationID,
		Quantity:         1,
		PerformedBy:      performedBy,
		Notes:            fmt.Sprintf("Mounted into %s at U%d (%s face)", rack.Name, uStart, face),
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
	asset.RackUnitStart = nil // Reset U coordinate if relocated between rooms/shelves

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

func (s *AssetService) GetAsset(ctx context.Context, id string) (*domain.Asset, error) {
	return s.assetRepo.GetByID(ctx, id)
}

func (s *AssetService) GetByBarcodeOrTag(ctx context.Context, query string) (*domain.Asset, error) {
	return s.assetRepo.GetByBarcode(ctx, query)
}

func (s *AssetService) ListAssets(ctx context.Context, filter domain.AssetFilter) ([]domain.Asset, int64, error) {
	return s.assetRepo.List(ctx, filter)
}

func (s *AssetService) GetRackElevation(ctx context.Context, rackLocationID string) ([]domain.Asset, error) {
	return s.assetRepo.ListByRack(ctx, rackLocationID)
}

func (s *AssetService) UpdateAsset(ctx context.Context, asset *domain.Asset, performedBy string) (*domain.Asset, error) {
	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, err
	}
	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:           uuid.New().String(),
		MovementType: domain.MovementAdjustment,
		AssetID:      &asset.ID,
		Quantity:     1,
		PerformedBy:  performedBy,
		Notes:        "Updated asset metadata specifications",
		Timestamp:    time.Now().UTC(),
	})
	return s.assetRepo.GetByID(ctx, asset.ID)
}

func (s *AssetService) DeleteAsset(ctx context.Context, id string, performedBy string) error {
	asset, err := s.assetRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}
	if err := s.assetRepo.Delete(ctx, id); err != nil {
		return err
	}
	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:           uuid.New().String(),
		MovementType: domain.MovementAdjustment,
		Quantity:     1,
		PerformedBy:  performedBy,
		Notes:        "Deleted asset tag " + asset.AssetTag + " (SN: " + asset.SerialNumber + ")",
		Timestamp:    time.Now().UTC(),
	})
	return nil
}

func (s *AssetService) BulkRegisterAssets(ctx context.Context, inputs []RegisterAssetInput) ([]domain.Asset, error) {
	var created []domain.Asset
	for _, input := range inputs {
		a, err := s.RegisterAsset(ctx, input)
		if err != nil {
			return created, err
		}
		created = append(created, *a)
	}
	return created, nil
}
