package sqlite

import (
	"context"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *OrderRepo) ListOrders(ctx context.Context, orderType *domain.OrderType, status *domain.OrderStatus) ([]domain.Order, error) {
	query := `
		SELECT id, order_number, order_type, status, invoice_id, assigned_user_id, approved_by_user_id, target_location_id, COALESCE(reference_ticket, ''), COALESCE(notes, ''), created_at, updated_at
		FROM orders
	`
	var conditions []string
	var args []any

	if orderType != nil {
		conditions = append(conditions, "order_type = ?")
		args = append(args, string(*orderType))
	}
	if status != nil {
		conditions = append(conditions, "status = ?")
		args = append(args, string(*status))
	}

	if len(conditions) > 0 {
		query += " WHERE " + conditions[0]
		for i := 1; i < len(conditions); i++ {
			query += " AND " + conditions[i]
		}
	}

	query += " ORDER BY created_at DESC"

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var orders []domain.Order
	for rows.Next() {
		var o domain.Order
		if err := rows.Scan(
			&o.ID, &o.OrderNumber, &o.OrderType, &o.Status,
			&o.InvoiceID, &o.AssignedUserID, &o.ApprovedByUserID,
			&o.TargetLocationID, &o.ReferenceTicket, &o.Notes,
			&o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			return nil, err
		}
		orders = append(orders, o)
	}
	return orders, nil
}

func (r *OrderRepo) UpdateOrderStatus(ctx context.Context, id string, status domain.OrderStatus) error {
	query := `UPDATE orders SET status = ?, updated_at = ? WHERE id = ?`
	res, err := r.db.ExecContext(ctx, query, status, time.Now().UTC(), id)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}
