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
