package domain

import (
	"context"
	"time"
)

type CycleCountStatus string

const (
	CycleCountStatusDraft       CycleCountStatus = "draft"
	CycleCountStatusInProgress  CycleCountStatus = "in_progress"
	CycleCountStatusReconciling CycleCountStatus = "reconciling"
	CycleCountStatusCompleted   CycleCountStatus = "completed"
	CycleCountStatusCancelled   CycleCountStatus = "cancelled"
	CycleCountStatusApproved    CycleCountStatus = "approved"
	CycleCountStatusRejected    CycleCountStatus = "rejected"
)

type CycleCountItemStatus string

const (
	CycleCountItemStatusPending    CycleCountItemStatus = "pending"
	CycleCountItemStatusMatched    CycleCountItemStatus = "matched"
	CycleCountItemStatusDiscrepant CycleCountItemStatus = "discrepancy"
	CycleCountItemStatusResolved   CycleCountItemStatus = "resolved"
	CycleCountItemStatusMisplaced  CycleCountItemStatus = "misplaced"
)

type CycleCountItem struct {
	ID                   string               `json:"id"`
	CycleCountID         string               `json:"cycle_count_id"`
	AssetID              *string              `json:"asset_id,omitempty"`
	AssetTag             string               `json:"asset_tag,omitempty"`
	AssetModel           string               `json:"asset_model,omitempty"`
	ItemID               *string              `json:"item_id,omitempty"`
	ItemName             string               `json:"item_name,omitempty"`
	ItemSKU              string               `json:"item_sku,omitempty"`
	ScannedLocationID    *string              `json:"scanned_location_id,omitempty"`
	ScannedLocationName  string               `json:"scanned_location_name,omitempty"`
	ExpectedLocationID   *string              `json:"expected_location_id,omitempty"`
	ExpectedLocationName string               `json:"expected_location_name,omitempty"`
	IsMisplaced          bool                 `json:"is_misplaced"`
	ExpectedQty          int                  `json:"expected_qty"`
	CountedQty           int                  `json:"counted_qty"`
	Discrepancy          int                  `json:"discrepancy"`
	ResolutionStatus     CycleCountItemStatus `json:"resolution_status"`
	AdjustmentNotes      string               `json:"adjustment_notes,omitempty"`
}

type AuditAssignee struct {
	ID           string    `json:"id"`
	CycleCountID string    `json:"cycle_count_id"`
	UserID       string    `json:"user_id"`
	Username     string    `json:"username"`
	FullName     string    `json:"full_name"`
	Role         string    `json:"role"`
	AssignedAt   time.Time `json:"assigned_at"`
}

type CycleCount struct {
	ID               string           `json:"id"`
	CountNumber      string           `json:"count_number"`
	TargetLocationID *string          `json:"target_location_id,omitempty"`
	LocationName     string           `json:"location_name,omitempty"`
	ScopeType        string           `json:"scope_type"`
	ScopeCategoryID  *string          `json:"scope_category_id,omitempty"`
	CategoryName     string           `json:"category_name,omitempty"`
	IsBlind          bool             `json:"is_blind"`
	Status           CycleCountStatus `json:"status"`
	AuditedByUserID  string           `json:"audited_by_user_id"`
	AuditorName      string           `json:"auditor_name,omitempty"`
	ApprovedByUserID *string          `json:"approved_by_user_id,omitempty"`
	StartedAt        time.Time        `json:"started_at"`
	CompletedAt      *time.Time       `json:"completed_at,omitempty"`
	Notes            string           `json:"notes,omitempty"`
	Items            []CycleCountItem `json:"items,omitempty"`
	Assignees        []AuditAssignee  `json:"assignees,omitempty"`
}

type AuditRepository interface {
	CreateCycleCount(ctx context.Context, cc *CycleCount) error
	GetCycleCountByID(ctx context.Context, id string) (*CycleCount, error)
	ListCycleCounts(ctx context.Context, status *CycleCountStatus) ([]CycleCount, error)
	UpdateCycleCountStatus(ctx context.Context, id string, status CycleCountStatus, approvedByUserID *string, completedAt *time.Time) error
	DeleteCycleCount(ctx context.Context, id string) error
	RecordScan(ctx context.Context, cycleCountID string, assetID *string, itemID *string, scannedLocationID *string, countedQty int, notes string) error
	UpdateItemCountedQty(ctx context.Context, itemID string, countedQty int, notes string) error
	DeleteItem(ctx context.Context, itemID string) error
	UpsertCycleCountItem(ctx context.Context, item *CycleCountItem) error
	AssignUsers(ctx context.Context, cycleCountID string, userIDs []string, assignedByUserID string) error
	GetAssignees(ctx context.Context, cycleCountID string) ([]AuditAssignee, error)
	GetAssigneesByCycleCountIDs(ctx context.Context, cycleCountIDs []string) (map[string][]AuditAssignee, error)
}

