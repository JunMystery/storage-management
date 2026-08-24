package domain

import (
	"context"
	"time"
)

type Item struct {
	ID             string    `json:"id"`
	SKU            string    `json:"sku"`
	Name           string    `json:"name"`
	Category       string    `json:"category"`
	IsSerialized   bool      `json:"is_serialized"`
	UnitOfMeasure  string    `json:"unit_of_measure"`
	MinStockAlert  int       `json:"min_stock_alert"`
	MaxStockLevel  int       `json:"max_stock_level"`
	TotalOnHand    int       `json:"total_on_hand"`
	TotalReserved  int       `json:"total_reserved"`
	CreatedAt      time.Time `json:"created_at"`
}

type ConsumableBalance struct {
	ID               string    `json:"id"`
	ItemID           string    `json:"item_id"`
	LocationID       string    `json:"location_id"`
	QuantityOnHand   int       `json:"quantity_on_hand"`
	QuantityReserved int       `json:"quantity_reserved"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type ItemRepository interface {
	Create(ctx context.Context, item *Item) error
	GetByID(ctx context.Context, id string) (*Item, error)
	GetBySKU(ctx context.Context, sku string) (*Item, error)
	List(ctx context.Context, category *string, lowStockOnly bool) ([]Item, error)
	Update(ctx context.Context, item *Item) error
	GetBalance(ctx context.Context, itemID, locationID string) (*ConsumableBalance, error)
	SetBalance(ctx context.Context, itemID, locationID string, onHand, reserved int) error
	AdjustBalance(ctx context.Context, itemID, locationID string, deltaOnHand int) error
}
