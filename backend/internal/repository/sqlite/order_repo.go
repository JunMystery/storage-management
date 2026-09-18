package sqlite

import (
	"context"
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

	query := `INSERT INTO orders (id, order_number, order_type, status, currency, department_id, invoice_id, assigned_user_id, created_by_user_id, approved_by_user_id, target_location_id, reference_ticket, vendor_po_number, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err = tx.ExecContext(ctx, query,
		order.ID, order.OrderNumber, order.OrderType, order.Status, order.Currency, order.DepartmentID,
		order.InvoiceID, order.AssignedUserID, order.CreatedByUserID, order.ApprovedByUserID,
		order.TargetLocationID, order.ReferenceTicket, order.VendorPONumber, order.Notes, order.CreatedAt, order.UpdatedAt,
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
	if order.InvoiceID != nil && *order.InvoiceID == "" {
		order.InvoiceID = nil
	}
	if order.TargetLocationID != nil && *order.TargetLocationID == "" {
		order.TargetLocationID = nil
	}
	query := `UPDATE orders SET notes = ?, reference_ticket = ?, vendor_po_number = ?, invoice_id = ?, target_location_id = ?, currency = ?, updated_at = ? WHERE id = ?`
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, order.Notes, order.ReferenceTicket, order.VendorPONumber, order.InvoiceID, order.TargetLocationID, order.Currency, now, order.ID)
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


