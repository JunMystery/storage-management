package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *OrderRepo) GetOrderByID(ctx context.Context, id string) (*domain.Order, error) {
	query := `
		SELECT o.id, o.order_number, o.order_type, o.status, COALESCE(o.currency, 'USD'), o.invoice_id, o.assigned_user_id,
		       o.created_by_user_id, COALESCE(u_cr.full_name, ''),
		       o.approved_by_user_id, COALESCE(u_ap.full_name, ''),
		       o.target_location_id, COALESCE(o.reference_ticket, ''), o.vendor_po_number, COALESCE(o.notes, ''), o.created_at, o.updated_at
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
		&o.TargetLocationID, &o.ReferenceTicket, &o.VendorPONumber, &o.Notes,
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
