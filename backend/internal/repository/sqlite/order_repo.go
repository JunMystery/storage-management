package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type OrderRepo struct {
	db *DB
}

func NewOrderRepo(db *DB) *OrderRepo {
	return &OrderRepo{db: db}
}

func (r *OrderRepo) CreateOrder(ctx context.Context, order *domain.Order) error {
	if order.ID == "" {
		order.ID = uuid.NewString()
	}
	if order.OrderNumber == "" {
		order.OrderNumber = fmt.Sprintf("ORD-%d", time.Now().UnixNano()/1e6)
	}
	now := time.Now().UTC()
	order.CreatedAt = now
	order.UpdatedAt = now

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO orders (id, order_number, order_type, status, invoice_id, assigned_user_id, approved_by_user_id, target_location_id, reference_ticket, notes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err = tx.ExecContext(ctx, query,
		order.ID, order.OrderNumber, order.OrderType, order.Status,
		order.InvoiceID, order.AssignedUserID, order.ApprovedByUserID,
		order.TargetLocationID, order.ReferenceTicket, order.Notes,
		order.CreatedAt, order.UpdatedAt,
	)
	if err != nil {
		return err
	}

	for i := range order.Items {
		item := &order.Items[i]
		if item.ID == "" {
			item.ID = uuid.NewString()
		}
		item.OrderID = order.ID
		item.CreatedAt = now
		item.Subtotal = float64(item.QuantityRequested) * item.UnitPrice
		if item.Status == "" {
			item.Status = "pending"
		}

		itemQuery := `
			INSERT INTO order_items (id, order_id, item_id, quantity_requested, quantity_fulfilled, unit_price, subtotal, status, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = tx.ExecContext(ctx, itemQuery,
			item.ID, item.OrderID, item.ItemID,
			item.QuantityRequested, item.QuantityFulfilled,
			item.UnitPrice, item.Subtotal, item.Status, item.CreatedAt,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *OrderRepo) GetOrderByID(ctx context.Context, id string) (*domain.Order, error) {
	query := `
		SELECT id, order_number, order_type, status, invoice_id, assigned_user_id, approved_by_user_id, target_location_id, COALESCE(reference_ticket, ''), COALESCE(notes, ''), created_at, updated_at
		FROM orders
		WHERE id = ? OR order_number = ?
	`
	var o domain.Order
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&o.ID, &o.OrderNumber, &o.OrderType, &o.Status,
		&o.InvoiceID, &o.AssignedUserID, &o.ApprovedByUserID,
		&o.TargetLocationID, &o.ReferenceTicket, &o.Notes,
		&o.CreatedAt, &o.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}

	itemsQuery := `
		SELECT oi.id, oi.order_id, oi.item_id, COALESCE(i.name, ''), COALESCE(i.sku, ''),
		       oi.quantity_requested, oi.quantity_fulfilled, oi.unit_price, oi.subtotal, oi.status, oi.created_at
		FROM order_items oi
		LEFT JOIN items i ON oi.item_id = i.id
		WHERE oi.order_id = ?
	`
	rows, err := r.db.QueryContext(ctx, itemsQuery, o.ID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var it domain.OrderItem
		if err := rows.Scan(
			&it.ID, &it.OrderID, &it.ItemID, &it.ItemName, &it.ItemSKU,
			&it.QuantityRequested, &it.QuantityFulfilled, &it.UnitPrice, &it.Subtotal, &it.Status, &it.CreatedAt,
		); err != nil {
			return nil, err
		}
		o.Items = append(o.Items, it)
	}

	return &o, nil
}

func (r *OrderRepo) ListOrders(ctx context.Context, orderType *domain.OrderType, status *domain.OrderStatus) ([]domain.Order, error) {
	query := `
		SELECT id, order_number, order_type, status, invoice_id, assigned_user_id, approved_by_user_id, target_location_id, COALESCE(reference_ticket, ''), COALESCE(notes, ''), created_at, updated_at
		FROM orders
		WHERE (1=1)
	`
	var args []interface{}
	if orderType != nil && *orderType != "" {
		query += ` AND order_type = ?`
		args = append(args, *orderType)
	}
	if status != nil && *status != "" {
		query += ` AND status = ?`
		args = append(args, *status)
	}
	query += ` ORDER BY created_at DESC`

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

func (r *OrderRepo) IncrementItemFulfillment(ctx context.Context, orderItemID string, quantity int) error {
	query := `
		UPDATE order_items
		SET quantity_fulfilled = quantity_fulfilled + ?,
		    status = CASE WHEN quantity_fulfilled + ? >= quantity_requested THEN 'fulfilled' ELSE 'partial' END
		WHERE id = ?
	`
	res, err := r.db.ExecContext(ctx, query, quantity, quantity, orderItemID)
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
