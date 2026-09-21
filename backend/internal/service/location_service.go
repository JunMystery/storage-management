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
	DepartmentID  string  `json:"department_id"`
	ParentID      *string `json:"parent_id,omitempty"`
	Name          string  `json:"name"`
	LocationType  string  `json:"location_type"`
	Aisle         string  `json:"aisle,omitempty"`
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

	deptID := input.DepartmentID

	loc := &domain.Location{
		ID:            locID,
		DepartmentID:  deptID,
		ParentID:      input.ParentID,
		Name:          input.Name,
		LocationType:  input.LocationType,
		Aisle:         input.Aisle,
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
		if parent.DepartmentID != "" {
			loc.DepartmentID = parent.DepartmentID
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

func (s *LocationService) ListTree(ctx context.Context, departmentID string) ([]domain.Location, error) {
	if departmentID != "" {
		return s.locRepo.ListByDepartment(ctx, departmentID)
	}
	return s.locRepo.ListAll(ctx)
}

func (s *LocationService) SearchLocations(ctx context.Context, query string, departmentID string) ([]domain.Location, error) {
	if departmentID != "" {
		return s.locRepo.SearchByDepartment(ctx, departmentID, query)
	}
	return s.locRepo.Search(ctx, query)
}

func (s *LocationService) UpdateLocation(ctx context.Context, id string, name, locationType, aisle string, capacityTotal int, metadataJSON string, departmentID string) (*domain.Location, error) {
	loc, err := s.locRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if departmentID != "" {
		loc.DepartmentID = departmentID
	}
	loc.Name = name
	loc.LocationType = locationType
	loc.Aisle = aisle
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

type GeneratePartitionsInput struct {
	ParentID            string                `json:"parent_id"`
	PartitionType       string                `json:"partition_type"` // "tier", "grid", "custom"
	TiersCount          int                   `json:"tiers_count,omitempty"`
	CompartmentsPerTier int                   `json:"compartments_per_tier,omitempty"`
	Rows                int                   `json:"rows,omitempty"`
	Cols                int                   `json:"cols,omitempty"`
	NamingPrefix        string                `json:"naming_prefix,omitempty"`
	CodePrefix          string                `json:"code_prefix,omitempty"`
	DefaultCapacity     int                   `json:"default_capacity,omitempty"`
	CustomPartitions    []CreateLocationInput `json:"custom_partitions,omitempty"`
}

func (s *LocationService) GeneratePartitions(ctx context.Context, input GeneratePartitionsInput) ([]*domain.Location, error) {
	parent, err := s.locRepo.GetByID(ctx, input.ParentID)
	if err != nil {
		return nil, fmt.Errorf("parent location not found: %w", err)
	}

	created := make([]*domain.Location, 0)

	switch input.PartitionType {
	case "tier":
		if input.TiersCount <= 0 {
			return nil, fmt.Errorf("tiers_count must be greater than 0")
		}
		namingPrefix := input.NamingPrefix
		if namingPrefix == "" {
			namingPrefix = "Tầng "
		}
		codePrefix := input.CodePrefix
		if codePrefix == "" {
			codePrefix = "T-"
		}

		for i := 1; i <= input.TiersCount; i++ {
			tierInput := CreateLocationInput{
				ParentID:      &parent.ID,
				Name:          fmt.Sprintf("%s%d", namingPrefix, i),
				LocationType:  domain.LocationTypeShelfTier,
				Code:          fmt.Sprintf("%s%02d", codePrefix, i),
				SortOrder:     i,
				CapacityTotal: input.DefaultCapacity,
			}
			tier, err := s.CreateLocation(ctx, tierInput)
			if err != nil {
				return nil, err
			}
			created = append(created, tier)

			if input.CompartmentsPerTier > 0 {
				for j := 1; j <= input.CompartmentsPerTier; j++ {
					compInput := CreateLocationInput{
						ParentID:      &tier.ID,
						Name:          fmt.Sprintf("Khoang %d", j),
						LocationType:  domain.LocationTypeCompartment,
						Code:          fmt.Sprintf("%s%02d-C%02d", codePrefix, i, j),
						SortOrder:     j,
						CapacityTotal: input.DefaultCapacity,
					}
					comp, err := s.CreateLocation(ctx, compInput)
					if err != nil {
						return nil, err
					}
					created = append(created, comp)
				}
			}
		}

	case "grid":
		if input.Rows <= 0 || input.Cols <= 0 {
			return nil, fmt.Errorf("rows and cols must be greater than 0")
		}
		namingPrefix := input.NamingPrefix
		if namingPrefix == "" {
			namingPrefix = "Ngăn "
		}
		codePrefix := input.CodePrefix
		if codePrefix == "" {
			codePrefix = "SLOT-"
		}

		for r := 0; r < input.Rows; r++ {
			rowLetter := string(rune('A' + r))
			for c := 1; c <= input.Cols; c++ {
				slotInput := CreateLocationInput{
					ParentID:      &parent.ID,
					Name:          fmt.Sprintf("%s%s%d", namingPrefix, rowLetter, c),
					LocationType:  domain.LocationTypeBinSlot,
					Code:          fmt.Sprintf("%s%s%d", codePrefix, rowLetter, c),
					SortOrder:     r*input.Cols + c,
					CapacityTotal: input.DefaultCapacity,
				}
				slot, err := s.CreateLocation(ctx, slotInput)
				if err != nil {
					return nil, err
				}
				created = append(created, slot)
			}
		}

	case "custom":
		for _, part := range input.CustomPartitions {
			part.ParentID = &parent.ID
			loc, err := s.CreateLocation(ctx, part)
			if err != nil {
				return nil, err
			}
			created = append(created, loc)
		}

	default:
		return nil, fmt.Errorf("unsupported partition_type: %s", input.PartitionType)
	}

	return created, nil
}
