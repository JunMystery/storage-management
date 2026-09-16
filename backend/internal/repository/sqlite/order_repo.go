package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"math"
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
		order.OrderNumber = fmt.Sprintf("DRAFT-%s%04d", time.Now().Format("20060102"), (time.Now().UnixNano()/1e6)%10000)
	}
	if order.Status == "" {
		order.Status = domain.OrderStatusDraft
	}
	if order.Currency == "" {
		order.Currency = "USD"
	}
	now := time.Now().UTC()
	order.CreatedAt, order.UpdatedAt = now, now
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if order.CreatedByUserID != nil {
		var uid string
		if err := tx.QueryRowContext(ctx, `SELECT id FROM users WHERE id = ?`, *order.CreatedByUserID).Scan(&uid); err != nil {
			order.CreatedByUserID = nil
		}
	}
	if order.AssignedUserID != nil {
		var uid string
		if err := tx.QueryRowContext(ctx, `SELECT id FROM users WHERE id = ?`, *order.AssignedUserID).Scan(&uid); err != nil {
			order.AssignedUserID = nil
		}
	}

	query := `INSERT INTO orders (id, order_number, order_type, status, currency, invoice_id, assigned_user_id, created_by_user_id, approved_by_user_id, target_location_id, reference_ticket, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err = tx.ExecContext(ctx, query,
		order.ID, order.OrderNumber, order.OrderType, order.Status, order.Currency,
		order.InvoiceID, order.AssignedUserID, order.CreatedByUserID, order.ApprovedByUserID,
		order.TargetLocationID, order.ReferenceTicket, order.Notes, order.CreatedAt, order.UpdatedAt,
	)
	if err != nil {
		return err
	}

	for i := range order.Items {
		item := &order.Items[i]
		if item.QuantityRequested <= 0 {
			return errors.New("order item quantity must be greater than zero")
		}
		if item.UnitPrice < 0 {
			return errors.New("order item unit price cannot be negative")
		}
		if item.ID == "" {
			item.ID = uuid.NewString()
		}
		item.OrderID = order.ID
		item.CreatedAt = now
		item.Subtotal = math.Round(float64(item.QuantityRequested)*item.UnitPrice*100) / 100
		if item.Status == "" {
			item.Status = "pending"
		}
		serialsJSON := "[]"
		if len(item.SerialNumbers) > 0 {
			if b, err := json.Marshal(item.SerialNumbers); err == nil {
				serialsJSON = string(b)
			}
			item.IsSerialized = true
		}

		itemQuery := `
			INSERT INTO order_items (id, order_id, item_id, quantity_requested, quantity_fulfilled, unit_price, subtotal, status, is_serialized, serial_numbers, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = tx.ExecContext(ctx, itemQuery,
			item.ID, item.OrderID, item.ItemID,
			item.QuantityRequested, item.QuantityFulfilled,
			item.UnitPrice, item.Subtotal, item.Status,
			item.IsSerialized, serialsJSON, item.CreatedAt,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *OrderRepo) UpdateOrder(ctx context.Context, order *domain.Order) error {
	if order.Currency == "" {
		order.Currency = "USD"
	}
	query := `UPDATE orders SET notes = ?, reference_ticket = ?, invoice_id = ?, target_location_id = ?, currency = ?, updated_at = ? WHERE id = ?`
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, order.Notes, order.ReferenceTicket, order.InvoiceID, order.TargetLocationID, order.Currency, now, order.ID)
	return err
}

func (r *OrderRepo) AddOrderItem(ctx context.Context, orderID string, item *domain.OrderItem) error {
	if item.ID == "" {
		item.ID = uuid.NewString()
	}
	item.OrderID = orderID
	now := time.Now().UTC()
	item.CreatedAt = now
	if item.QuantityRequested <= 0 {
		return errors.New("quantity requested must be greater than zero")
	}
	item.Subtotal = math.Round(float64(item.QuantityRequested)*item.UnitPrice*100) / 100
	if item.Status == "" {
		item.Status = "pending"
	}
	serialsJSON := "[]"
	if len(item.SerialNumbers) > 0 {
		if b, err := json.Marshal(item.SerialNumbers); err == nil {
			serialsJSON = string(b)
		}
		item.IsSerialized = true
	}
	query := `
		INSERT INTO order_items (id, order_id, item_id, quantity_requested, quantity_fulfilled, unit_price, subtotal, status, is_serialized, serial_numbers, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		item.ID, item.OrderID, item.ItemID,
		item.QuantityRequested, item.QuantityFulfilled,
		item.UnitPrice, item.Subtotal, item.Status,
		item.IsSerialized, serialsJSON, item.CreatedAt,
	)
	return err
}

func (r *OrderRepo) GetOrderByID(ctx context.Context, id string) (*domain.Order, error) {
	query := `
		SELECT o.id, o.order_number, o.order_type, o.status, COALESCE(o.currency, 'USD'), o.invoice_id, o.assigned_user_id,
		       o.created_by_user_id, COALESCE(u_cr.full_name, ''),
		       o.approved_by_user_id, COALESCE(u_ap.full_name, ''),
		       o.target_location_id, COALESCE(o.reference_ticket, ''), COALESCE(o.notes, ''), o.created_at, o.updated_at
		FROM orders o
		LEFT JOIN users u_cr ON o.created_by_user_id = u_cr.id
		LEFT JOIN users u_ap ON o.approved_by_user_id = u_ap.id
		WHERE o.id = ? OR o.order_number = ?
	`
	var o domain.Order
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&o.ID, &o.OrderNumber, &o.OrderType, &o.Status, &o.Currency,
		&o.InvoiceID, &o.AssignedUserID,
		&o.CreatedByUserID, &o.CreatedByName,
		&o.ApprovedByUserID, &o.ApprovedByName,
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
		       COALESCE(oi.is_serialized, i.is_serialized, 0), COALESCE(oi.serial_numbers, '[]'),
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
		var serialsJSON string
		if err := rows.Scan(
			&it.ID, &it.OrderID, &it.ItemID, &it.ItemName, &it.ItemSKU, &it.IsSerialized, &serialsJSON,
			&it.QuantityRequested, &it.QuantityFulfilled, &it.UnitPrice, &it.Subtotal, &it.Status, &it.CreatedAt,
		); err != nil {
			return nil, err
		}
		if serialsJSON != "" && serialsJSON != "[]" {
			_ = json.Unmarshal([]byte(serialsJSON), &it.SerialNumbers)
		}
		o.Items = append(o.Items, it)
	}

	// Load activities audit history
	actQuery := `
		SELECT oa.id, oa.order_id, oa.action, oa.performed_by_user_id,
		       COALESCE(u.full_name, oa.performed_by_name, 'System') as performed_by_name,
		       oa.description, oa.created_at
		FROM order_activities oa
		LEFT JOIN users u ON oa.performed_by_user_id = u.id
		WHERE oa.order_id = ?
		ORDER BY oa.created_at ASC
	`
	actRows, err := r.db.QueryContext(ctx, actQuery, o.ID)
	if err == nil {
		defer actRows.Close()
		for actRows.Next() {
			var act domain.OrderActivity
			if err := actRows.Scan(&act.ID, &act.OrderID, &act.Action, &act.PerformedByUserID, &act.PerformedByName, &act.Description, &act.CreatedAt); err == nil {
				o.Activities = append(o.Activities, act)
			}
		}
	}

	if invs, err := r.GetInvoicesByOrderID(ctx, o.ID); err == nil {
		o.Invoices = invs
	}

	return &o, nil
}

func (r *OrderRepo) DeleteOrder(ctx context.Context, id string) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.ExecContext(ctx, "DELETE FROM order_items WHERE order_id = ?", id); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, "DELETE FROM order_activities WHERE order_id = ?", id); err != nil {
		return err
	}
	res, err := tx.ExecContext(ctx, "DELETE FROM orders WHERE id = ?", id)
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
	return tx.Commit()
}

func (r *OrderRepo) ApproveOrderAndAssignNumber(ctx context.Context, id string, orderNumber string, approvedByUserID string) error {
	query := `
		UPDATE orders
		SET order_number = ?, status = ?, approved_by_user_id = ?, updated_at = ?
		WHERE id = ?
	`
	res, err := r.db.ExecContext(ctx, query, orderNumber, domain.OrderStatusApproved, approvedByUserID, time.Now().UTC(), id)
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
