package service

import (
	"context"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type ReserveRackSlotInput struct {
	RackLocationID  string `json:"rack_location_id"`
	RackUnitStart   int    `json:"rack_unit_start"`
	RackUnitHeight  int    `json:"rack_unit_height"`
	RackFace        string `json:"rack_face"`
	IsFullDepth     bool   `json:"is_full_depth"`
	AssignedProject string `json:"assigned_project"`
	Notes           string `json:"notes"`
	PerformedBy     string `json:"performed_by_user_id"`
}

func (s *AssetService) ReserveRackSlot(ctx context.Context, input ReserveRackSlotInput) (*domain.Asset, error) {
	rack, err := s.locRepo.GetByID(ctx, input.RackLocationID)
	if err != nil {
		return nil, fmt.Errorf("target rack location not found: %w", err)
	}

	height := input.RackUnitHeight
	if height <= 0 {
		height = 1
	}

	face := input.RackFace
	if face == "" {
		face = "front"
	}

	isZeroU := face == domain.RackFaceZeroULeft || face == domain.RackFaceZeroURight
	if !isZeroU {
		if input.RackUnitStart < 1 || (input.RackUnitStart+height-1) > rack.CapacityTotal {
			return nil, domain.ErrOutOfBounds
		}
	}

	collisions, err := s.assetRepo.GetRackCollisions(ctx, input.RackLocationID, "", input.RackUnitStart, height, face, input.IsFullDepth)
	if err != nil {
		return nil, err
	}
	if len(collisions) > 0 {
		return nil, domain.ErrRackUnitOccupied
	}

	resID := uuid.New().String()
	faceSuffix := ""
	if face == domain.RackFaceRear {
		faceSuffix = "-R"
	} else if face == domain.RackFaceZeroULeft {
		faceSuffix = "-ZL"
	} else if face == domain.RackFaceZeroURight {
		faceSuffix = "-ZR"
	}

	rackIdent := rack.Code
	if rackIdent == "" {
		rackIdent = rack.ID[:6]
	}
	tag := fmt.Sprintf("RSV-%s-U%d%s-%s", rackIdent, input.RackUnitStart, faceSuffix, resID[:4])

	asset := &domain.Asset{
		ID:              resID,
		AssetTag:        tag,
		SerialNumber:    "RSV-" + resID[:8],
		Manufacturer:    "Planning",
		ModelName:       "Reserved Slot",
		DeviceType:      "reserved",
		FormFactorU:     height,
		RackUnitHeight:  height,
		LocationID:      &input.RackLocationID,
		RackUnitStart:   &input.RackUnitStart,
		RackFace:        face,
		IsFullDepth:     input.IsFullDepth,
		Status:          domain.AssetStatusReserved,
		AssignedProject: input.AssignedProject,
		Notes:           input.Notes,
		CreatedAt:       time.Now().UTC(),
		UpdatedAt:       time.Now().UTC(),
	}

	if err := s.assetRepo.Create(ctx, asset); err != nil {
		return nil, err
	}

	_ = s.ledgerRepo.Record(ctx, &domain.MovementLedgerEntry{
		ID:             uuid.New().String(),
		MovementType:   domain.MovementAdjustment,
		AssetID:        &resID,
		DestLocationID: &input.RackLocationID,
		Quantity:       1,
		PerformedBy:    input.PerformedBy,
		Notes:          fmt.Sprintf("Reserved U%d in %s for project: %s", input.RackUnitStart, rack.Name, input.AssignedProject),
		Timestamp:      time.Now().UTC(),
	})

	return asset, nil
}
