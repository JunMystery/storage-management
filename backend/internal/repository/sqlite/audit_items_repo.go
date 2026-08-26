package sqlite

import (
	"context"
	"database/sql"
	"errors"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (r *AuditRepo) RecordScan(ctx context.Context, cycleCountID string, assetID *string, itemID *string, countedQty int, notes string) error {
	var itemIDStr sql.NullString
	if itemID != nil && *itemID != "" {
		itemIDStr.String = *itemID
		itemIDStr.Valid = true
	}
	var assetIDStr sql.NullString
	if assetID != nil && *assetID != "" {
		assetIDStr.String = *assetID
		assetIDStr.Valid = true
	}

	query := `
		SELECT id, expected_qty, counted_qty FROM cycle_count_items
		WHERE cycle_count_id = ? AND (
			(asset_id IS NOT NULL AND asset_id = ?) OR
			(item_id IS NOT NULL AND item_id = ?)
		)
	`
	var id string
	var expectedQty, currentCounted int
	err := r.db.QueryRowContext(ctx, query, cycleCountID, assetIDStr, itemIDStr).Scan(&id, &expectedQty, &currentCounted)

	if errors.Is(err, sql.ErrNoRows) {
		newID := uuid.NewString()
		discrepancy := countedQty
		resStatus := domain.CycleCountItemStatusDiscrepant
		insertQuery := `
			INSERT INTO cycle_count_items (id, cycle_count_id, asset_id, item_id, expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = r.db.ExecContext(ctx, insertQuery, newID, cycleCountID, assetIDStr, itemIDStr, 0, countedQty, discrepancy, resStatus, notes)
		return err
	} else if err != nil {
		return err
	}

	newCounted := currentCounted + countedQty
	discrepancy := newCounted - expectedQty
	resStatus := domain.CycleCountItemStatusMatched
	if discrepancy != 0 {
		resStatus = domain.CycleCountItemStatusDiscrepant
	}

	updateQuery := `
		UPDATE cycle_count_items
		SET counted_qty = ?, discrepancy = ?, resolution_status = ?, adjustment_notes = ?
		WHERE id = ?
	`
	_, err = r.db.ExecContext(ctx, updateQuery, newCounted, discrepancy, resStatus, notes, id)
	return err
}

func (r *AuditRepo) UpsertCycleCountItem(ctx context.Context, item *domain.CycleCountItem) error {
	if item.ID == "" {
		item.ID = uuid.NewString()
	}
	query := `
		INSERT INTO cycle_count_items (id, cycle_count_id, asset_id, item_id, expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(id) DO UPDATE SET
			counted_qty = excluded.counted_qty,
			discrepancy = excluded.discrepancy,
			resolution_status = excluded.resolution_status,
			adjustment_notes = excluded.adjustment_notes
	`
	_, err := r.db.ExecContext(ctx, query,
		item.ID, item.CycleCountID, item.AssetID, item.ItemID,
		item.ExpectedQty, item.CountedQty, item.Discrepancy,
		item.ResolutionStatus, item.AdjustmentNotes,
	)
	return err
}
