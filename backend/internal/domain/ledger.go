package domain

import (
	"context"
	"fmt"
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

// MovementTypePrefix maps a domain.MovementType to its standardized 2-5 letter code prefix.
func MovementTypePrefix(mt MovementType) string {
	switch mt {
	case MovementInbound:
		return "IN"
	case MovementOutbound:
		return "OUT"
	case MovementRelocation:
		return "RELOC"
	case MovementDeployment:
		return "RACK"
	case MovementUnmount:
		return "UMNT"
	case MovementRMAOut:
		return "RMAO"
	case MovementRMAIn:
		return "RMAI"
	case MovementAdjustment:
		return "ADJ"
	default:
		return "TX"
	}
}

// GenerateTransactionCode formats an authoritative, human-readable Transaction ID:
// e.g. IN-070920260001, RACK-070920260002, DISP-070920260015
func GenerateTransactionCode(mt MovementType, t time.Time, seq int64) string {
	prefix := MovementTypePrefix(mt)
	datePart := t.Format("02012006") // DDMMYYYY
	seqPart := fmt.Sprintf("%04d", seq%1000000)
	return fmt.Sprintf("%s-%s%s", prefix, datePart, seqPart)
}

type MovementLedgerEntry struct {
	ID               string       `json:"id"`
	MovementType     MovementType `json:"movement_type"`
	AssetID          *string      `json:"asset_id,omitempty"`
	ItemID           *string      `json:"item_id,omitempty"`
	SourceLocationID *string      `json:"source_location_id,omitempty"`
	DestLocationID   *string      `json:"dest_location_id,omitempty"`
	SourceDepartmentID *string    `json:"source_department_id,omitempty"`
	DestDepartmentID   *string    `json:"dest_department_id,omitempty"`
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
