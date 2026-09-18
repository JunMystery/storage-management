package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *OrderRepo) ListOrders(ctx context.Context, orderType *domain.OrderType, status *domain.OrderStatus, departmentID *string) ([]domain.Order, error) {
	query := `
		SELECT o.id, o.order_number, o.order_type, o.status, COALESCE(o.currency, 'USD'), o.department_id, o.invoice_id, o.assigned_user_id,
		       o.created_by_user_id, COALESCE(u_cr.full_name, ''),
		       o.approved_by_user_id, COALESCE(u_ap.full_name, ''),
		       o.target_location_id, COALESCE(o.reference_ticket, ''), o.vendor_po_number, COALESCE(o.notes, ''), o.created_at, o.updated_at
		FROM orders o
		LEFT JOIN users u_cr ON o.created_by_user_id = u_cr.id
		LEFT JOIN users u_ap ON o.approved_by_user_id = u_ap.id
	`
	var conditions []string
	var args []any

	if orderType != nil {
		conditions = append(conditions, "o.order_type = ?")
		args = append(args, string(*orderType))
	}
	if status != nil {
		conditions = append(conditions, "o.status = ?")
		args = append(args, string(*status))
	}
	if departmentID != nil && *departmentID != "" {
		conditions = append(conditions, "o.department_id = ?")
		args = append(args, *departmentID)
	}

	if len(conditions) > 0 {
		query += " WHERE " + conditions[0]
		for i := 1; i < len(conditions); i++ {
			query += " AND " + conditions[i]
		}
	}

	query += " ORDER BY o.created_at DESC"

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var orders []domain.Order
	for rows.Next() {
		var o domain.Order
		var deptID sql.NullString
		if err := rows.Scan(
			&o.ID, &o.OrderNumber, &o.OrderType, &o.Status, &o.Currency,
			&deptID, &o.InvoiceID, &o.AssignedUserID,
			&o.CreatedByUserID, &o.CreatedByName,
			&o.ApprovedByUserID, &o.ApprovedByName,
			&o.TargetLocationID, &o.ReferenceTicket, &o.VendorPONumber, &o.Notes,
			&o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if deptID.Valid {
			o.DepartmentID = &deptID.String
		}
		o.Items = []domain.OrderItem{}
		orders = append(orders, o)
	}

	if len(orders) == 0 {
		return orders, nil
	}

	// ponytail: batch load order items in single SQL IN query; add cursor pagination when PO count > 10k
	orderMap := make(map[string]int, len(orders))
	placeholders := make([]string, len(orders))
	orderIDs := make([]any, len(orders))
	for i := range orders {
		orderMap[orders[i].ID] = i
		placeholders[i] = "?"
		orderIDs[i] = orders[i].ID
	}

	itemsQuery := fmt.Sprintf(`
		SELECT oi.id, oi.order_id, oi.item_id, COALESCE(i.name, ''), COALESCE(i.sku, ''),
		       COALESCE(oi.is_serialized, i.is_serialized, 0), COALESCE(oi.serial_numbers, '[]'),
		       oi.quantity_requested, oi.quantity_fulfilled, oi.unit_price, oi.subtotal, oi.status, oi.created_at
		FROM order_items oi
		LEFT JOIN items i ON oi.item_id = i.id
		WHERE oi.order_id IN (%s)
		ORDER BY oi.created_at ASC
	`, strings.Join(placeholders, ","))

	itemRows, err := r.db.QueryContext(ctx, itemsQuery, orderIDs...)
	if err != nil {
		return nil, err
	}
	defer itemRows.Close()

	for itemRows.Next() {
		var it domain.OrderItem
		var serialsJSON string
		if err := itemRows.Scan(
			&it.ID, &it.OrderID, &it.ItemID, &it.ItemName, &it.ItemSKU, &it.IsSerialized, &serialsJSON,
			&it.QuantityRequested, &it.QuantityFulfilled, &it.UnitPrice, &it.Subtotal, &it.Status, &it.CreatedAt,
		); err != nil {
			return nil, err
		}
		if serialsJSON != "" && serialsJSON != "[]" {
			_ = json.Unmarshal([]byte(serialsJSON), &it.SerialNumbers)
		}
		if idx, ok := orderMap[it.OrderID]; ok {
			orders[idx].Items = append(orders[idx].Items, it)
		}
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
