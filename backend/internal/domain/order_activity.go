package domain

import (
	"context"
	"time"
)

type OrderActivity struct {
	ID                string    `json:"id"`
	OrderID           string    `json:"order_id"`
	Action            string    `json:"action"` // 'created', 'item_added', 'item_deleted', 'submitted_approval', 'approved', 'received', 'cancelled'
	PerformedByUserID string    `json:"performed_by_user_id"`
	PerformedByName   string    `json:"performed_by_name,omitempty"`
	Description       string    `json:"description"`
	CreatedAt         time.Time `json:"created_at"`
}

type OrderActivityRepository interface {
	RecordActivity(ctx context.Context, act *OrderActivity) error
	ListActivitiesByOrderID(ctx context.Context, orderID string) ([]OrderActivity, error)
}
