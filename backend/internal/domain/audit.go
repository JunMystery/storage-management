package domain

import (
	"context"
	"time"
)

type CycleCountStatus string

const (
	CycleCountStatusInProgress CycleCountStatus = "in_progress"
	CycleCountStatusCompleted  CycleCountStatus = "completed"
	CycleCountStatusApproved   CycleCountStatus = "approved"
	CycleCountStatusRejected   CycleCountStatus = "rejected"
)

type CycleCountItemStatus string

const (
	CycleCountItemStatusPending    CycleCountItemStatus = "pending"
	CycleCountItemStatusMatched    CycleCountItemStatus = "matched"
	CycleCountItemStatusDiscrepant CycleCountItemStatus = "discrepancy"
	CycleCountItemStatusResolved   CycleCountItemStatus = "resolved"
)

type CycleCountItem struct {
	ID               string               `json:"id"`
	CycleCountID     string               `json:"cycle_count_id"`
	AssetID          *string              `json:"asset_id,omitempty"`
	AssetTag         string               `json:"asset_tag,omitempty"`
	AssetModel       string               `json:"asset_model,omitempty"`
	ItemID           *string              `json:"item_id,omitempty"`
	ItemName         string               `json:"item_name,omitempty"`
	ItemSKU          string               `json:"item_sku,omitempty"`
	ExpectedQty      int                  `json:"expected_qty"`
	CountedQty       int                  `json:"counted_qty"`
	Discrepancy      int                  `json:"discrepancy"`
	ResolutionStatus CycleCountItemStatus `json:"resolution_status"`
	AdjustmentNotes  string               `json:"adjustment_notes,omitempty"`
}

type CycleCount struct {
	ID               string           `json:"id"`
	CountNumber      string           `json:"count_number"`
	TargetLocationID string           `json:"target_location_id"`
	LocationName     string           `json:"location_name,omitempty"`
	Status           CycleCountStatus `json:"status"`
	AuditedByUserID  string           `json:"audited_by_user_id"`
	AuditorName      string           `json:"auditor_name,omitempty"`
	ApprovedByUserID *string          `json:"approved_by_user_id,omitempty"`
	StartedAt        time.Time        `json:"started_at"`
	CompletedAt      *time.Time       `json:"completed_at,omitempty"`
	Notes            string           `json:"notes,omitempty"`
	Items            []CycleCountItem `json:"items,omitempty"`
}

type AuditRepository interface {
	CreateCycleCount(ctx context.Context, cc *CycleCount) error
	GetCycleCountByID(ctx context.Context, id string) (*CycleCount, error)
	ListCycleCounts(ctx context.Context, status *CycleCountStatus) ([]CycleCount, error)
	UpdateCycleCountStatus(ctx context.Context, id string, status CycleCountStatus, approvedByUserID *string, completedAt *time.Time) error
	RecordScan(ctx context.Context, cycleCountID string, assetID *string, itemID *string, countedQty int, notes string) error
	UpsertCycleCountItem(ctx context.Context, item *CycleCountItem) error
}
