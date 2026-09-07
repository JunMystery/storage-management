package domain

import (
	"context"
	"time"
)

type Item struct {
	ID            string    `json:"id"`
	SKU           string    `json:"sku"`
	Name          string    `json:"name"`
	Category      string    `json:"category"`
	IsSerialized  bool      `json:"is_serialized"`
	UnitOfMeasure string    `json:"unit_of_measure"`
	PackageUnit   *string   `json:"package_unit,omitempty"`
	PackageSize   float64   `json:"package_size"`
	Manufacturer  *string   `json:"manufacturer,omitempty"`
	ModelName     *string   `json:"model_name,omitempty"`
	DeviceType    *string   `json:"device_type,omitempty"`
	FormFactorU   int       `json:"form_factor_u"`
	PowerWatts    int       `json:"power_watts"`
	SpecsTemplate *string   `json:"specs_template,omitempty"`
	MinStockAlert float64   `json:"min_stock_alert"`
	MaxStockLevel float64   `json:"max_stock_level"`
	TotalOnHand   float64   `json:"total_on_hand"`
	TotalReserved float64   `json:"total_reserved"`
	CreatedAt     time.Time `json:"created_at"`
}

type ConsumableBalance struct {
	ID               string    `json:"id"`
	ItemID           string    `json:"item_id"`
	LocationID       string    `json:"location_id"`
	QuantityOnHand   float64   `json:"quantity_on_hand"`
	QuantityReserved float64   `json:"quantity_reserved"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type ItemRepository interface {
	Create(ctx context.Context, item *Item) error
	GetByID(ctx context.Context, id string) (*Item, error)
	GetBySKU(ctx context.Context, sku string) (*Item, error)
	List(ctx context.Context, category *string, lowStockOnly bool) ([]Item, error)
	Update(ctx context.Context, item *Item) error
	GetBalance(ctx context.Context, itemID, locationID string) (*ConsumableBalance, error)
	GetTopStockBalance(ctx context.Context, itemID string) (*ConsumableBalance, error)
	SetBalance(ctx context.Context, itemID, locationID string, onHand, reserved float64) error
	AdjustBalance(ctx context.Context, itemID, locationID string, deltaOnHand float64) error
}
