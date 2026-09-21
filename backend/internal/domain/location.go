package domain

import (
	"context"
	"time"
)

const (
	LocationTypeSite        = "site"
	LocationTypeBuilding    = "building"
	LocationTypeRoom        = "room"
	LocationTypeRack        = "rack"
	LocationTypeShelf       = "shelf"
	LocationTypeShelfTier   = "shelf_tier"
	LocationTypeCompartment = "compartment"
	LocationTypeBin         = "bin"
	LocationTypeBinSlot     = "bin_slot"
	LocationTypeCustom      = "custom"
)

type Location struct {
	ID            string    `json:"id"`
	DepartmentID  string    `json:"department_id"`
	ParentID      *string   `json:"parent_id,omitempty"`
	Name          string    `json:"name"`
	LocationType  string    `json:"location_type"`
	Aisle         string    `json:"aisle,omitempty"`
	Code          string    `json:"code,omitempty"`
	Barcode       string    `json:"barcode,omitempty"`
	LevelDepth    int       `json:"level_depth"`
	SortOrder     int       `json:"sort_order"`
	IDPath        string    `json:"id_path"`
	NamePath      string    `json:"name_path"`
	CapacityTotal int       `json:"capacity_total"`
	CapacityUsed  int       `json:"capacity_used"`
	MetadataJSON  string    `json:"metadata_json,omitempty"`
	IsActive      bool      `json:"is_active"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type LocationRepository interface {
	Create(ctx context.Context, loc *Location) error
	GetByID(ctx context.Context, id string) (*Location, error)
	GetByBarcode(ctx context.Context, barcode string) (*Location, error)
	ListChildren(ctx context.Context, parentID *string) ([]Location, error)
	ListAll(ctx context.Context) ([]Location, error)
	ListByDepartment(ctx context.Context, departmentID string) ([]Location, error)
	Search(ctx context.Context, query string) ([]Location, error)
	SearchByDepartment(ctx context.Context, departmentID string, query string) ([]Location, error)
	Update(ctx context.Context, loc *Location) error
	Delete(ctx context.Context, id string) error
	RecalculatePath(ctx context.Context, id string) error
}
