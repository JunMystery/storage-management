package service

import (
	"context"
	"fmt"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type LocationService struct {
	locRepo domain.LocationRepository
}

func NewLocationService(locRepo domain.LocationRepository) *LocationService {
	return &LocationService{locRepo: locRepo}
}

type CreateLocationInput struct {
	ParentID      *string `json:"parent_id,omitempty"`
	Name          string  `json:"name"`
	LocationType  string  `json:"location_type"`
	Code          string  `json:"code,omitempty"`
	Barcode       string  `json:"barcode,omitempty"`
	SortOrder     int     `json:"sort_order"`
	CapacityTotal int     `json:"capacity_total"`
	MetadataJSON  string  `json:"metadata_json,omitempty"`
}

func (s *LocationService) CreateLocation(ctx context.Context, input CreateLocationInput) (*domain.Location, error) {
	locID := uuid.New().String()
	barcode := input.Barcode
	if barcode == "" {
		barcode = "LOC-" + locID[:8]
	}

	loc := &domain.Location{
		ID:            locID,
		ParentID:      input.ParentID,
		Name:          input.Name,
		LocationType:  input.LocationType,
		Code:          input.Code,
		Barcode:       barcode,
		SortOrder:     input.SortOrder,
		CapacityTotal: input.CapacityTotal,
		MetadataJSON:  input.MetadataJSON,
		IsActive:      true,
	}

	if input.ParentID == nil || *input.ParentID == "" {
		loc.LevelDepth = 0
		loc.IDPath = "/" + locID
		loc.NamePath = "/" + input.Name
	} else {
		parent, err := s.locRepo.GetByID(ctx, *input.ParentID)
		if err != nil {
			return nil, fmt.Errorf("parent location not found: %w", err)
		}
		loc.LevelDepth = parent.LevelDepth + 1
		loc.IDPath = parent.IDPath + "/" + locID
		loc.NamePath = parent.NamePath + "/" + input.Name
	}

	if err := s.locRepo.Create(ctx, loc); err != nil {
		return nil, err
	}

	return loc, nil
}

func (s *LocationService) GetLocation(ctx context.Context, id string) (*domain.Location, error) {
	return s.locRepo.GetByID(ctx, id)
}

func (s *LocationService) GetByBarcode(ctx context.Context, barcode string) (*domain.Location, error) {
	return s.locRepo.GetByBarcode(ctx, barcode)
}

func (s *LocationService) ListChildren(ctx context.Context, parentID *string) ([]domain.Location, error) {
	return s.locRepo.ListChildren(ctx, parentID)
}

func (s *LocationService) ListTree(ctx context.Context) ([]domain.Location, error) {
	return s.locRepo.ListAll(ctx)
}

func (s *LocationService) SearchLocations(ctx context.Context, query string) ([]domain.Location, error) {
	return s.locRepo.Search(ctx, query)
}

func (s *LocationService) UpdateLocation(ctx context.Context, id string, name, locationType string, capacityTotal int, metadataJSON string) (*domain.Location, error) {
	loc, err := s.locRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	loc.Name = name
	loc.LocationType = locationType
	loc.CapacityTotal = capacityTotal
	loc.MetadataJSON = metadataJSON

	if err := s.locRepo.Update(ctx, loc); err != nil {
		return nil, err
	}

	_ = s.locRepo.RecalculatePath(ctx, id)
	return s.locRepo.GetByID(ctx, id)
}

func (s *LocationService) DeleteLocation(ctx context.Context, id string) error {
	return s.locRepo.Delete(ctx, id)
}
