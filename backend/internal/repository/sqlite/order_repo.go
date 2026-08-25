package sqlite

import (
	"context"
	"database/sql"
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
		order.OrderNumber = fmt.Sprintf("ORD-%d", time.Now().UnixNano()/1e6)
	}
	if order.Status == "" {
		order.Status = domain.OrderStatusPendingApproval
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
		// Monetary precision: Round to 2 decimal places (cents)
		item.Subtotal = math.Round(float64(item.QuantityRequested)*item.UnitPrice*100) / 100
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

func (r *OrderRepo) ReceiveOrderItemTx(
	ctx context.Context,
	orderID string,
	orderItemID string,
	itemID string,
	targetLocationID string,
	quantity int,
	ledgerEntry *domain.MovementLedgerEntry,
) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	now := time.Now().UTC()

	// 1. Increment line item fulfillment
	itemQuery := `
		UPDATE order_items
		SET quantity_fulfilled = quantity_fulfilled + ?,
		    status = CASE WHEN quantity_fulfilled + ? >= quantity_requested THEN 'fulfilled' ELSE 'partial' END
		WHERE id = ? AND order_id = ?
	`
	res, err := tx.ExecContext(ctx, itemQuery, quantity, quantity, orderItemID, orderID)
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

	// 2. Adjust consumable balance at destination location
	balanceQuery := `
		INSERT INTO consumable_balances (id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at)
		VALUES (?, ?, ?, ?, 0, ?)
		ON CONFLICT(item_id, location_id) DO UPDATE SET
			quantity_on_hand = quantity_on_hand + excluded.quantity_on_hand,
			updated_at = excluded.updated_at
	`
	if _, err := tx.ExecContext(ctx, balanceQuery, uuid.NewString(), itemID, targetLocationID, quantity, now); err != nil {
		return err
	}

	// 3. Write immutable movement ledger entry
	if ledgerEntry != nil {
		if ledgerEntry.ID == "" {
			ledgerEntry.ID = uuid.NewString()
		}
		if ledgerEntry.Timestamp.IsZero() {
			ledgerEntry.Timestamp = now
		}
		ledgerQuery := `
			INSERT INTO movement_ledger (
				id, movement_type, asset_id, item_id, source_location_id, dest_location_id,
				quantity, order_id, transfer_id, invoice_id, reference_ticket,
				performed_by_user_id, notes, timestamp
			) VALUES (
				?, ?, ?, ?, ?, ?,
				?, ?, ?, ?, ?,
				?, ?, ?
			)
		`
		if _, err := tx.ExecContext(ctx, ledgerQuery,
			ledgerEntry.ID, string(ledgerEntry.MovementType), ledgerEntry.AssetID, ledgerEntry.ItemID,
			ledgerEntry.SourceLocationID, ledgerEntry.DestLocationID, ledgerEntry.Quantity,
			ledgerEntry.OrderID, ledgerEntry.TransferID, ledgerEntry.InvoiceID,
			ledgerEntry.ReferenceTicket, ledgerEntry.PerformedBy, ledgerEntry.Notes, ledgerEntry.Timestamp,
		); err != nil {
			return err
		}
	}

	return tx.Commit()
}
