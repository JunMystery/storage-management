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

func (r *OrderRepo) CreateInvoice(ctx context.Context, inv *domain.Invoice) error {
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

	query := `
		INSERT INTO invoices (id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, attachment_file_path, file_name, file_size, file_type, vendor_id, notes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		inv.ID, inv.InvoiceNumber, inv.InvoiceType, inv.EntityName,
		inv.TotalAmount, inv.TaxAmount, inv.Currency, inv.PaymentStatus,
		inv.IssueDate, inv.DueDate, inv.PaidDate, inv.AttachmentFilePath,
		inv.FileName, inv.FileSize, inv.FileType, inv.VendorID,
		inv.Notes, inv.CreatedAt, inv.UpdatedAt,
	)
	return err
}

func (r *OrderRepo) GetInvoiceByID(ctx context.Context, id string) (*domain.Invoice, error) {
	query := `
		SELECT id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status,
		       issue_date, due_date, paid_date, COALESCE(attachment_file_path, ''),
		       COALESCE(file_name, ''), COALESCE(file_size, 0), COALESCE(file_type, ''), vendor_id,
		       COALESCE(notes, ''), created_at, updated_at
		FROM invoices
		WHERE id = ? OR invoice_number = ?
	`
	var inv domain.Invoice
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&inv.ID, &inv.InvoiceNumber, &inv.InvoiceType, &inv.EntityName,
		&inv.TotalAmount, &inv.TaxAmount, &inv.Currency, &inv.PaymentStatus,
		&inv.IssueDate, &inv.DueDate, &inv.PaidDate, &inv.AttachmentFilePath,
		&inv.FileName, &inv.FileSize, &inv.FileType, &inv.VendorID,
		&inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &inv, err
}

func (r *OrderRepo) ListInvoices(ctx context.Context) ([]domain.Invoice, error) {
	query := `
		SELECT id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status,
		       issue_date, due_date, paid_date, COALESCE(attachment_file_path, ''),
		       COALESCE(file_name, ''), COALESCE(file_size, 0), COALESCE(file_type, ''), vendor_id,
		       COALESCE(notes, ''), created_at, updated_at
		FROM invoices
		ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var invoices []domain.Invoice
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


