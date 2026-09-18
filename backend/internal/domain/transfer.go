package domain

import (
	"time"
)

type TransferStatus string

const (
	TransferStatusPending   TransferStatus = "pending"
	TransferStatusInTransit TransferStatus = "in_transit"
	TransferStatusCompleted TransferStatus = "completed"
	TransferStatusCancelled TransferStatus = "cancelled"
)

type Transfer struct {
	ID                  string         `json:"id"`
	TransferNumber      string         `json:"transfer_number"`
	SourceLocationID    *string        `json:"source_location_id,omitempty"`
	DestLocationID      *string        `json:"dest_location_id,omitempty"`
	SourceDepartmentID  *string        `json:"source_department_id,omitempty"`
	DestDepartmentID    *string        `json:"dest_department_id,omitempty"`
	TransferType        string         `json:"transfer_type,omitempty"`
	Status              TransferStatus `json:"status"`
	RequestedByUserID   string         `json:"requested_by_user_id"`
	TransferredByUserID *string        `json:"transferred_by_user_id,omitempty"`
	ApprovedByUserID    *string        `json:"approved_by_user_id,omitempty"`
	Reason              string         `json:"reason,omitempty"`
	Items               []TransferItem `json:"items,omitempty"`
	CreatedAt           time.Time      `json:"created_at"`
	CompletedAt         *time.Time     `json:"completed_at,omitempty"`
}

type TransferItem struct {
	ID               string    `json:"id"`
	TransferID       string    `json:"transfer_id"`
	EntityType       string    `json:"entity_type"` // "asset" | "consumable"
	AssetID          *string   `json:"asset_id,omitempty"`
	ItemID           *string   `json:"item_id,omitempty"`
	SourceLocationID *string   `json:"source_location_id,omitempty"`
	DestLocationID   string    `json:"dest_location_id"`
	Quantity         float64   `json:"quantity"`
	CreatedAt        time.Time `json:"created_at"`

	// Joined display fields
	Identifier         string `json:"identifier,omitempty"`
	Name               string `json:"name,omitempty"`
	SourceLocationName string `json:"source_location_name,omitempty"`
	DestLocationName   string `json:"dest_location_name,omitempty"`
}

type BatchTransferItemInput struct {
	EntityType       string   `json:"entity_type"` // "asset" or "consumable"
	EntityID         string   `json:"entity_id"`   // Asset ID or Item ID
	SourceLocationID *string  `json:"source_location_id,omitempty"`
	DestLocationID   string   `json:"dest_location_id"`
	Quantity         float64  `json:"quantity"`
	SerialNumbers    []string `json:"serial_numbers,omitempty"`
}

type BatchTransferRequest struct {
	Items              []BatchTransferItemInput `json:"items"`
	Reason             string                   `json:"reason,omitempty"`
	PerformedBy        string                   `json:"performed_by,omitempty"`
	SourceDepartmentID *string                  `json:"source_department_id,omitempty"`
	DestDepartmentID   *string                  `json:"dest_department_id,omitempty"`
}

type BatchTransferResponse struct {
	TransferID           string   `json:"transfer_id"`
	ReferenceTicket      string   `json:"reference_ticket"`
	TotalItems           int      `json:"total_items"`
	AssetCount           int      `json:"asset_count"`
	ConsumableCount      int      `json:"consumable_count"`
	TargetLocations      []string `json:"target_locations"`
	PerformedBy          string   `json:"performed_by,omitempty"`
	RequiresDispatchNote bool     `json:"requires_dispatch_note"`
	PrintURL             string   `json:"print_url,omitempty"`
	XMLURL               string   `json:"xml_url,omitempty"`
}
