package sqlite

import (
	"context"
	"database/sql"
	"errors"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (r *AuditRepo) RecordScan(
	ctx context.Context,
	cycleCountID string,
	assetID *string,
	itemID *string,
	scannedLocationID *string,
	countedQty int,
	notes string,
) error {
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

	var scannedLocStr sql.NullString
	if scannedLocationID != nil && *scannedLocationID != "" {
		scannedLocStr.String = *scannedLocationID
		scannedLocStr.Valid = true
	}

	// 1. Fetch expected location for the asset (if it is an asset)
	var expectedLocStr sql.NullString
	if assetIDStr.Valid {
		var locID sql.NullString
		_ = r.db.QueryRowContext(ctx, `SELECT location_id FROM assets WHERE id = ?`, assetIDStr.String).Scan(&locID)
		if locID.Valid {
			expectedLocStr = locID
		}
	}

	isMisplaced := false
	if scannedLocStr.Valid && expectedLocStr.Valid && scannedLocStr.String != expectedLocStr.String {
		isMisplaced = true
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
		if isMisplaced {
			resStatus = domain.CycleCountItemStatusMisplaced
		}
		insertQuery := `
			INSERT INTO cycle_count_items (
				id, cycle_count_id, asset_id, item_id,
				scanned_location_id, expected_location_id, is_misplaced,
				expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes
			)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = r.db.ExecContext(ctx, insertQuery,
			newID, cycleCountID, assetIDStr, itemIDStr,
			scannedLocStr, expectedLocStr, isMisplaced,
			0, countedQty, discrepancy, resStatus, notes,
		)
		return err
	} else if err != nil {
		return err
	}

	newCounted := currentCounted + countedQty
	discrepancy := newCounted - expectedQty
	resStatus := domain.CycleCountItemStatusMatched
	if isMisplaced {
		resStatus = domain.CycleCountItemStatusMisplaced
	} else if discrepancy != 0 {
		resStatus = domain.CycleCountItemStatusDiscrepant
	}

	updateQuery := `
		UPDATE cycle_count_items
		SET counted_qty = ?, discrepancy = ?, resolution_status = ?, adjustment_notes = ?,
		    scanned_location_id = COALESCE(?, scanned_location_id),
		    is_misplaced = ?
		WHERE id = ?
	`
	_, err = r.db.ExecContext(ctx, updateQuery, newCounted, discrepancy, resStatus, notes, scannedLocStr, isMisplaced, id)
	return err
}

func (r *AuditRepo) UpdateItemCountedQty(ctx context.Context, itemID string, countedQty int, notes string) error {
	var expectedQty int
	var isMisplaced bool
	err := r.db.QueryRowContext(ctx, `SELECT expected_qty, is_misplaced FROM cycle_count_items WHERE id = ?`, itemID).Scan(&expectedQty, &isMisplaced)
	if err != nil {
		return err
	}

	discrepancy := countedQty - expectedQty
	resStatus := domain.CycleCountItemStatusMatched
	if isMisplaced {
		resStatus = domain.CycleCountItemStatusMisplaced
	} else if discrepancy != 0 {
		resStatus = domain.CycleCountItemStatusDiscrepant
	}

	query := `
		UPDATE cycle_count_items
		SET counted_qty = ?, discrepancy = ?, resolution_status = ?, adjustment_notes = ?
		WHERE id = ?
	`
	_, err = r.db.ExecContext(ctx, query, countedQty, discrepancy, resStatus, notes, itemID)
	return err
}

func (r *AuditRepo) DeleteItem(ctx context.Context, itemID string) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM cycle_count_items WHERE id = ?`, itemID)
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

func (r *AuditRepo) UpsertCycleCountItem(ctx context.Context, item *domain.CycleCountItem) error {
	if item.ID == "" {
		item.ID = uuid.NewString()
	}
	query := `
		INSERT INTO cycle_count_items (
			id, cycle_count_id, asset_id, item_id,
			scanned_location_id, expected_location_id, is_misplaced,
			expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes
		)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(id) DO UPDATE SET
			counted_qty = excluded.counted_qty,
			discrepancy = excluded.discrepancy,
			resolution_status = excluded.resolution_status,
			adjustment_notes = excluded.adjustment_notes,
			scanned_location_id = excluded.scanned_location_id,
			is_misplaced = excluded.is_misplaced
	`
	_, err := r.db.ExecContext(ctx, query,
		item.ID, item.CycleCountID, item.AssetID, item.ItemID,
		item.ScannedLocationID, item.ExpectedLocationID, item.IsMisplaced,
		item.ExpectedQty, item.CountedQty, item.Discrepancy,
		item.ResolutionStatus, item.AdjustmentNotes,
	)
	return err
}
