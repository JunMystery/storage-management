package sqlite

import (
	"context"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type OrderActivityRepo struct {
	db *DB
}

func NewOrderActivityRepo(db *DB) *OrderActivityRepo {
	return &OrderActivityRepo{db: db}
}

func (r *OrderActivityRepo) RecordActivity(ctx context.Context, act *domain.OrderActivity) error {
	if act.ID == "" {
		act.ID = uuid.NewString()
	}
	if act.CreatedAt.IsZero() {
		act.CreatedAt = time.Now().UTC()
	}

	query := `
		INSERT INTO order_activities (id, order_id, action, performed_by_user_id, performed_by_name, description, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		act.ID, act.OrderID, act.Action,
		act.PerformedByUserID, act.PerformedByName, act.Description, act.CreatedAt,
	)
	return err
}

func (r *OrderActivityRepo) ListActivitiesByOrderID(ctx context.Context, orderID string) ([]domain.OrderActivity, error) {
	query := `
		SELECT oa.id, oa.order_id, oa.action, oa.performed_by_user_id,
		       COALESCE(u.full_name, oa.performed_by_name, 'System') as performed_by_name,
		       oa.description, oa.created_at
		FROM order_activities oa
		LEFT JOIN users u ON oa.performed_by_user_id = u.id
		WHERE oa.order_id = ?
		ORDER BY oa.created_at ASC
	`
	rows, err := r.db.QueryContext(ctx, query, orderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var activities []domain.OrderActivity
	for rows.Next() {
		var act domain.OrderActivity
		if err := rows.Scan(
			&act.ID, &act.OrderID, &act.Action, &act.PerformedByUserID,
			&act.PerformedByName, &act.Description, &act.CreatedAt,
		); err != nil {
			return nil, err
		}
		activities = append(activities, act)
	}
	return activities, nil
}
