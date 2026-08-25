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
		INSERT INTO invoices (id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, attachment_file_path, notes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		inv.ID, inv.InvoiceNumber, inv.InvoiceType, inv.EntityName,
		inv.TotalAmount, inv.TaxAmount, inv.Currency, inv.PaymentStatus,
		inv.IssueDate, inv.DueDate, inv.PaidDate, inv.AttachmentFilePath,
		inv.Notes, inv.CreatedAt, inv.UpdatedAt,
	)
	return err
}

func (r *OrderRepo) GetInvoiceByID(ctx context.Context, id string) (*domain.Invoice, error) {
	query := `
		SELECT id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, COALESCE(attachment_file_path, ''), COALESCE(notes, ''), created_at, updated_at
		FROM invoices
		WHERE id = ? OR invoice_number = ?
	`
	var inv domain.Invoice
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&inv.ID, &inv.InvoiceNumber, &inv.InvoiceType, &inv.EntityName,
		&inv.TotalAmount, &inv.TaxAmount, &inv.Currency, &inv.PaymentStatus,
		&inv.IssueDate, &inv.DueDate, &inv.PaidDate, &inv.AttachmentFilePath,
		&inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &inv, err
}

func (r *OrderRepo) ListInvoices(ctx context.Context) ([]domain.Invoice, error) {
	query := `
		SELECT id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, COALESCE(attachment_file_path, ''), COALESCE(notes, ''), created_at, updated_at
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
			&inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
		); err != nil {
			return nil, err
		}
		invoices = append(invoices, inv)
	}
	return invoices, nil
}

func (r *OrderRepo) CreateTransfer(ctx context.Context, t *domain.Transfer) error {
	if t.ID == "" {
		t.ID = uuid.NewString()
	}
	if t.TransferNumber == "" {
		t.TransferNumber = fmt.Sprintf("TRF-%d", time.Now().UnixNano()/1e6)
	}
	t.CreatedAt = time.Now().UTC()
	if t.Status == "" {
		t.Status = domain.TransferStatusPending
	}

	query := `
		INSERT INTO transfers (id, transfer_number, source_location_id, dest_location_id, status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, reason, created_at, completed_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		t.ID, t.TransferNumber, t.SourceLocationID, t.DestLocationID,
		t.Status, t.RequestedByUserID, t.TransferredByUserID, t.ApprovedByUserID,
		t.Reason, t.CreatedAt, t.CompletedAt,
	)
	return err
}

func (r *OrderRepo) GetTransferByID(ctx context.Context, id string) (*domain.Transfer, error) {
	query := `
		SELECT id, transfer_number, source_location_id, dest_location_id, status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, COALESCE(reason, ''), created_at, completed_at
		FROM transfers
		WHERE id = ? OR transfer_number = ?
	`
	var t domain.Transfer
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&t.ID, &t.TransferNumber, &t.SourceLocationID, &t.DestLocationID,
		&t.Status, &t.RequestedByUserID, &t.TransferredByUserID, &t.ApprovedByUserID,
		&t.Reason, &t.CreatedAt, &t.CompletedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &t, err
}

func (r *OrderRepo) UpdateTransferStatus(ctx context.Context, id string, status domain.TransferStatus, completedAt *time.Time) error {
	query := `UPDATE transfers SET status = ?, completed_at = ? WHERE id = ?`
	res, err := r.db.ExecContext(ctx, query, status, completedAt, id)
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
