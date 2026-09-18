package domain

import (
	"context"
	"time"
)

type AssetStatus string

const (
	AssetStatusInStock        AssetStatus = "in_stock"
	AssetStatusAvailable      AssetStatus = "available"
	AssetStatusDeployed       AssetStatus = "deployed"
	AssetStatusInRepair       AssetStatus = "in_repair"
	AssetStatusOnMaintenance  AssetStatus = "on_maintenance"
	AssetStatusUnderWarranty  AssetStatus = "under_warranty"
	AssetStatusBroken         AssetStatus = "broken"
	AssetStatusReserved       AssetStatus = "reserved"
	AssetStatusDecommissioned AssetStatus = "decommissioned"
	AssetStatusDisposed       AssetStatus = "disposed"
)

const (
	RackFaceFront      = "front"
	RackFaceRear       = "rear"
	RackFaceBoth       = "both"
	RackFaceZeroULeft  = "zero_u_left"
	RackFaceZeroURight = "zero_u_right"
)

type Asset struct {
	ID              string      `json:"id"`
	ItemID          *string     `json:"item_id,omitempty"`
	CategoryID      *string     `json:"category_id,omitempty"`
	CategoryPath    string      `json:"category_path,omitempty"`
	AssetTag        string      `json:"asset_tag"`
	SerialNumber    string      `json:"serial_number"`
	Barcode         string      `json:"barcode,omitempty"`
	Manufacturer    string      `json:"manufacturer"`
	ModelName       string      `json:"model_name"`
	DeviceType      string      `json:"device_type"`
	FormFactorU     int         `json:"form_factor_u"`
	PrimaryIP       string      `json:"primary_ip,omitempty"`
	PrimaryMAC      string      `json:"primary_mac,omitempty"`
	MgmtIP          string      `json:"mgmt_ip,omitempty"`
	MgmtMAC         string      `json:"mgmt_mac,omitempty"`
	LocationID      *string     `json:"location_id,omitempty"`
	DepartmentID    *string     `json:"department_id,omitempty"`
	DepartmentCode  string      `json:"department_code,omitempty"`
	DepartmentName  string      `json:"department_name,omitempty"`
	RackUnitStart   *int        `json:"rack_unit_start,omitempty"`
	RackUnitHeight  int         `json:"rack_unit_height"`
	RackFace        string      `json:"rack_face"`
	IsFullDepth     bool        `json:"is_full_depth"`
	SpecsJSON       string      `json:"specs_json,omitempty"`
	PowerWatts      int         `json:"power_watts"`
	Status          AssetStatus `json:"status"`
	Condition       string      `json:"condition"`
	PurchaseDate    *time.Time  `json:"purchase_date,omitempty"`
	PurchaseCost    *float64    `json:"purchase_cost,omitempty"`
	WarrantyExpiry  *time.Time  `json:"warranty_expiry,omitempty"`
	AssignedProject string      `json:"assigned_project,omitempty"`
	AssignedOwner   string      `json:"assigned_owner,omitempty"`
	Notes           string      `json:"notes,omitempty"`
	ImageURL        *string     `json:"image_url,omitempty"`
	CreatedAt       time.Time   `json:"created_at"`
	UpdatedAt       time.Time   `json:"updated_at"`
}

type AssetFilter struct {
	Status       *AssetStatus
	ItemID       *string
	LocationID   *string
	DepartmentID *string
	Manufacturer *string
	DeviceType   *string
	CategoryID   *string
	SearchQuery  *string
	Limit        int
	Offset       int
}

type AuditSkuCandidate struct {
	AssetID      string  `json:"asset_id"`
	ItemID       *string `json:"item_id,omitempty"`
	SKU          string  `json:"sku"`
	ItemName     string  `json:"item_name"`
	AssetTag     string  `json:"asset_tag"`
	SerialNumber string  `json:"serial_number"`
	LocationID   *string `json:"location_id,omitempty"`
	LocationName string  `json:"location_name,omitempty"`
}

type AssetRepository interface {
	Create(ctx context.Context, asset *Asset) error
	GetByID(ctx context.Context, id string) (*Asset, error)
	GetByAssetTag(ctx context.Context, tag string) (*Asset, error)
	GetBySerialNumber(ctx context.Context, serial string) (*Asset, error)
	FindExistingItemSerials(ctx context.Context, itemID string, serials []string) ([]string, error)
	GetItemSerials(ctx context.Context, itemID string, locationID *string) ([]Asset, error)
	GetByBarcode(ctx context.Context, barcode string) (*Asset, error)
	FindCandidatesByCode(ctx context.Context, code string) ([]AuditSkuCandidate, error)
	List(ctx context.Context, filter AssetFilter) ([]Asset, int64, error)
	ListByRack(ctx context.Context, rackLocationID string) ([]Asset, error)
	GetRackCollisions(ctx context.Context, rackLocationID string, excludeAssetID string, uStart, uHeight int, face string, isFullDepth bool) ([]Asset, error)
	Update(ctx context.Context, asset *Asset) error
	Delete(ctx context.Context, id string) error
	CountByStatus(ctx context.Context) (map[AssetStatus]int64, error)
	CascadeModelSpecs(ctx context.Context, itemID string, manufacturer, modelName, deviceType *string, formFactorU, powerWatts int, isFullDepth bool) error
	UpdatePhoto(ctx context.Context, id string, imageURL *string) error
}
