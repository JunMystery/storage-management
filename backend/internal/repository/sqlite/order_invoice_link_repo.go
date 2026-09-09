package sqlite

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/JunMystery/storage-management/backend/internal/domain"
)

// CreateInvoiceAndLinkToOrder creates an invoice and links it to an order in a single transaction
func (r *OrderRepo) CreateInvoiceAndLinkToOrder(ctx context.Context, inv *domain.Invoice, orderID string, notes string) error {
	if inv.ID == "" {
		inv.ID = uuid.NewString()
	}
	if inv.InvoiceNumber == "" {
		inv.InvoiceNumber = fmt.Sprintf("INV-%d", time.Now().UnixNano()/1e6)
	}
	now := time.Now().UTC()
	inv.CreatedAt = now
	inv.UpdatedAt = now
	if inv.PaymentStatus == "" {
		inv.PaymentStatus = domain.PaymentStatusUnpaid
	}
	if inv.Currency == "" {
		inv.Currency = "USD"
	}
	if inv.IssueDate.IsZero() {
		inv.IssueDate = now
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() {
		_ = tx.Rollback()
	}()

	invQuery := `
		INSERT INTO invoices (id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, attachment_file_path, file_name, file_size, file_type, vendor_id, notes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	if _, err := tx.ExecContext(ctx, invQuery,
		inv.ID, inv.InvoiceNumber, inv.InvoiceType, inv.EntityName,
		inv.TotalAmount, inv.TaxAmount, inv.Currency, inv.PaymentStatus,
		inv.IssueDate, inv.DueDate, inv.PaidDate, inv.AttachmentFilePath,
		inv.FileName, inv.FileSize, inv.FileType, inv.VendorID,
		inv.Notes, inv.CreatedAt, inv.UpdatedAt,
	); err != nil {
		return err
	}

	linkQuery := `
		INSERT INTO order_invoices (order_id, invoice_id, linked_at, notes)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(order_id, invoice_id) DO UPDATE SET
			notes = excluded.notes,
			linked_at = excluded.linked_at
	`
	if _, err := tx.ExecContext(ctx, linkQuery, orderID, inv.ID, now, notes); err != nil {
		return err
	}

	return tx.Commit()
}

// LinkInvoiceToOrder associates an invoice with an order (N-N join)
func (r *OrderRepo) LinkInvoiceToOrder(ctx context.Context, orderID string, invoiceID string, notes string) error {
	query := `
		INSERT INTO order_invoices (order_id, invoice_id, linked_at, notes)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(order_id, invoice_id) DO UPDATE SET
			notes = excluded.notes,
			linked_at = excluded.linked_at
	`
	_, err := r.db.ExecContext(ctx, query, orderID, invoiceID, time.Now().UTC(), notes)
	return err
}

// UnlinkInvoiceFromOrder removes association between an order and invoice
func (r *OrderRepo) UnlinkInvoiceFromOrder(ctx context.Context, orderID string, invoiceID string) error {
	query := `DELETE FROM order_invoices WHERE order_id = ? AND invoice_id = ?`
	res, err := r.db.ExecContext(ctx, query, orderID, invoiceID)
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

// GetInvoicesByOrderID returns all vendor invoices linked to a purchase order
func (r *OrderRepo) GetInvoicesByOrderID(ctx context.Context, orderID string) ([]domain.Invoice, error) {
	query := `
		SELECT i.id, i.invoice_number, i.invoice_type, i.entity_name, i.total_amount, i.tax_amount, i.currency, i.payment_status,
		       i.issue_date, i.due_date, i.paid_date, COALESCE(i.attachment_file_path, ''),
		       COALESCE(i.file_name, ''), COALESCE(i.file_size, 0), COALESCE(i.file_type, ''), i.vendor_id,
		       COALESCE(oi.notes, i.notes, ''), i.created_at, i.updated_at
		FROM invoices i
		JOIN order_invoices oi ON i.id = oi.invoice_id
		WHERE oi.order_id = ?
		ORDER BY i.issue_date DESC, oi.linked_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, orderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	invoices := make([]domain.Invoice, 0)
	for rows.Next() {
		var inv domain.Invoice
		if err := rows.Scan(
			&inv.ID, &inv.InvoiceNumber, &inv.InvoiceType, &inv.EntityName,
			&inv.TotalAmount, &inv.TaxAmount, &inv.Currency, &inv.PaymentStatus,
			&inv.IssueDate, &inv.DueDate, &inv.PaidDate, &inv.AttachmentFilePath,
			&inv.FileName, &inv.FileSize, &inv.FileType, &inv.VendorID,
			&inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
		); err != nil {
			return nil, err
		}
		invoices = append(invoices, inv)
	}
	return invoices, nil
}

// GetOrdersByInvoiceID returns all orders linked to a specific vendor invoice
func (r *OrderRepo) GetOrdersByInvoiceID(ctx context.Context, invoiceID string) ([]domain.Order, error) {
	query := `
		SELECT o.id, o.order_number, o.order_type, o.status, COALESCE(o.currency, 'USD'),
		       o.created_by_user_id, COALESCE(u.full_name, ''),
		       o.created_at, o.updated_at
		FROM orders o
		JOIN order_invoices oi ON o.id = oi.order_id
		LEFT JOIN users u ON o.created_by_user_id = u.id
		WHERE oi.invoice_id = ?
		ORDER BY o.created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, invoiceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := make([]domain.Order, 0)
	for rows.Next() {
		var o domain.Order
		if err := rows.Scan(
			&o.ID, &o.OrderNumber, &o.OrderType, &o.Status, &o.Currency,
			&o.CreatedByUserID, &o.CreatedByName,
			&o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			return nil, err
		}
		orders = append(orders, o)
	}
	return orders, nil
}
