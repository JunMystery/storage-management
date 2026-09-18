package sqlite

import (
	"context"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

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

	// 2. Resolve department_id from order
	var deptVal any = nil
	var deptID string
	if err := tx.QueryRowContext(ctx, `SELECT department_id FROM orders WHERE id = ?`, orderID).Scan(&deptVal); err == nil && deptVal != nil {
		if s, ok := deptVal.(string); ok && s != "" {
			deptID = s
		}
	}

	// 3. Adjust consumable balance at destination location with department
	var existingBalID string
	var balErr error
	if deptID != "" {
		balErr = tx.QueryRowContext(ctx, `SELECT id FROM consumable_balances WHERE item_id = ? AND location_id = ? AND department_id = ?`, itemID, targetLocationID, deptID).Scan(&existingBalID)
	} else {
		balErr = tx.QueryRowContext(ctx, `SELECT id FROM consumable_balances WHERE item_id = ? AND location_id = ? AND department_id IS NULL`, itemID, targetLocationID).Scan(&existingBalID)
	}
	if balErr == nil {
		if _, err := tx.ExecContext(ctx, `UPDATE consumable_balances SET quantity_on_hand = quantity_on_hand + ?, updated_at = ? WHERE id = ?`, quantity, now, existingBalID); err != nil {
			return err
		}
	} else {
		if _, err := tx.ExecContext(ctx, `INSERT INTO consumable_balances (id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?)`, uuid.NewString(), itemID, targetLocationID, deptVal, quantity, now); err != nil {
			return err
		}
	}

	// 4. Write immutable movement ledger entry
	if ledgerEntry != nil {
		if ledgerEntry.ID == "" {
			ledgerEntry.ID = uuid.NewString()
		}
		if ledgerEntry.Timestamp.IsZero() {
			ledgerEntry.Timestamp = now
		}
		if deptID != "" && ledgerEntry.DestDepartmentID == nil {
			ledgerEntry.DestDepartmentID = &deptID
		}
		ledgerQuery := `
			INSERT INTO movement_ledger (
				id, movement_type, asset_id, item_id, source_location_id, dest_location_id,
				source_department_id, dest_department_id,
				quantity, order_id, transfer_id, invoice_id, reference_ticket,
				performed_by_user_id, notes, timestamp
			) VALUES (
				?, ?, ?, ?, ?, ?,
				?, ?,
				?, ?, ?, ?, ?,
				?, ?, ?
			)
		`
		if _, err := tx.ExecContext(ctx, ledgerQuery,
			ledgerEntry.ID, string(ledgerEntry.MovementType), ledgerEntry.AssetID, ledgerEntry.ItemID,
			ledgerEntry.SourceLocationID, ledgerEntry.DestLocationID,
			ledgerEntry.SourceDepartmentID, ledgerEntry.DestDepartmentID,
			ledgerEntry.Quantity,
			ledgerEntry.OrderID, ledgerEntry.TransferID, ledgerEntry.InvoiceID,
			ledgerEntry.ReferenceTicket, ledgerEntry.PerformedBy, ledgerEntry.Notes, ledgerEntry.Timestamp,
		); err != nil {
			return err
		}
	}

	return tx.Commit()
}
