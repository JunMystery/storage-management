package domain

import (
	"context"
	"time"
)

type DeletedRecord struct {
	ID         string    `json:"id"`
	EntityType string    `json:"entity_type"`
	EntityID   string    `json:"entity_id"`
	DeletedAt  time.Time `json:"deleted_at"`
}

type DeltaSyncRequest struct {
	Since    time.Time `json:"since"`
	Entities []string  `json:"entities"`
	Limit    int       `json:"limit"`
}

type DeltaSyncResponse struct {
	ServerTime time.Time             `json:"server_time"`
	Assets     []Asset               `json:"assets"`
	Locations  []Location            `json:"locations"`
	Items      []Item                `json:"items"`
	Movements  []MovementLedgerEntry `json:"movements"`
	Deleted    []DeletedRecord       `json:"deleted"`
	HasMore    bool                  `json:"has_more"`
}

type SyncRepository interface {
	GetDeltaAssets(ctx context.Context, since time.Time, limit int) ([]Asset, error)
	GetDeltaLocations(ctx context.Context, since time.Time, limit int) ([]Location, error)
	GetDeltaItems(ctx context.Context, since time.Time, limit int) ([]Item, error)
	GetDeltaMovements(ctx context.Context, since time.Time, limit int) ([]MovementLedgerEntry, error)
	GetDeletedRecords(ctx context.Context, since time.Time, limit int) ([]DeletedRecord, error)
	RecordDeletion(ctx context.Context, entityType string, entityID string) error
}
