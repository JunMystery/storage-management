package domain

import (
	"context"
	"time"
)

type MovementType string

const (
	MovementInbound    MovementType = "inbound"
	MovementOutbound   MovementType = "outbound"
	MovementRelocation MovementType = "relocation"
	MovementDeployment MovementType = "deployment"
	MovementUnmount    MovementType = "unmount"
	MovementRMAOut     MovementType = "rma_out"
	MovementRMAIn      MovementType = "rma_in"
	MovementAdjustment MovementType = "adjustment"
)

type MovementLedgerEntry struct {
	ID               string       `json:"id"`
	MovementType     MovementType `json:"movement_type"`
	AssetID          *string      `json:"asset_id,omitempty"`
	ItemID           *string      `json:"item_id,omitempty"`
	SourceLocationID *string      `json:"source_location_id,omitempty"`
	DestLocationID   *string      `json:"dest_location_id,omitempty"`
	Quantity         float64      `json:"quantity"`
	OrderID          *string      `json:"order_id,omitempty"`
	TransferID       *string      `json:"transfer_id,omitempty"`
	InvoiceID        *string      `json:"invoice_id,omitempty"`
	ReferenceTicket  string       `json:"reference_ticket,omitempty"`
	PerformedBy      string       `json:"performed_by_user_id"`
	Notes            string       `json:"notes,omitempty"`
	Timestamp        time.Time    `json:"timestamp"`

	// Joined display attributes
	UserName        string `json:"user_name,omitempty"`
	AssetTag        string `json:"asset_tag,omitempty"`
	ItemSKU         string `json:"item_sku,omitempty"`
	SourceNamePath  string `json:"source_name_path,omitempty"`
	DestNamePath    string `json:"dest_name_path,omitempty"`
}

type LedgerFilter struct {
	AssetID      *string
	ItemID       *string
	LocationID   *string
	MovementType *MovementType
	UserID       *string
	StartDate    *time.Time
	EndDate      *time.Time
	Limit        int
	Offset       int
}

type LedgerRepository interface {
	Record(ctx context.Context, entry *MovementLedgerEntry) error
	List(ctx context.Context, filter LedgerFilter) ([]MovementLedgerEntry, int64, error)
	GetRecent(ctx context.Context, limit int) ([]MovementLedgerEntry, error)
}
