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

type AuditRepo struct {
	db *DB
}

func NewAuditRepo(db *DB) *AuditRepo {
	return &AuditRepo{db: db}
}

func (r *AuditRepo) CreateCycleCount(ctx context.Context, cc *domain.CycleCount) error {
	if cc.ID == "" {
		cc.ID = uuid.NewString()
	}
	if cc.CountNumber == "" {
		cc.CountNumber = fmt.Sprintf("AUD-%d", time.Now().UnixNano()/1e6)
	}
	cc.StartedAt = time.Now().UTC()
	if cc.Status == "" {
		cc.Status = domain.CycleCountStatusInProgress
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO cycle_counts (id, count_number, target_location_id, status, audited_by_user_id, approved_by_user_id, started_at, completed_at, notes)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err = tx.ExecContext(ctx, query,
		cc.ID, cc.CountNumber, cc.TargetLocationID, cc.Status,
		cc.AuditedByUserID, cc.ApprovedByUserID, cc.StartedAt,
		cc.CompletedAt, cc.Notes,
	)
	if err != nil {
		return err
	}

	for i := range cc.Items {
		item := &cc.Items[i]
		if item.ID == "" {
			item.ID = uuid.NewString()
		}
		item.CycleCountID = cc.ID
		if item.ResolutionStatus == "" {
			item.ResolutionStatus = domain.CycleCountItemStatusPending
		}

		itemQuery := `
			INSERT INTO cycle_count_items (id, cycle_count_id, asset_id, item_id, expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = tx.ExecContext(ctx, itemQuery,
			item.ID, item.CycleCountID, item.AssetID, item.ItemID,
			item.ExpectedQty, item.CountedQty, item.Discrepancy,
			item.ResolutionStatus, item.AdjustmentNotes,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *AuditRepo) GetCycleCountByID(ctx context.Context, id string) (*domain.CycleCount, error) {
	query := `
		SELECT c.id, c.count_number, c.target_location_id, COALESCE(l.name, ''), c.status,
		       c.audited_by_user_id, COALESCE(u.full_name, u.username, ''), c.approved_by_user_id,
		       c.started_at, c.completed_at, COALESCE(c.notes, '')
		FROM cycle_counts c
		LEFT JOIN locations l ON c.target_location_id = l.id
		LEFT JOIN users u ON c.audited_by_user_id = u.id
		WHERE c.id = ? OR c.count_number = ?
	`
	var cc domain.CycleCount
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&cc.ID, &cc.CountNumber, &cc.TargetLocationID, &cc.LocationName, &cc.Status,
		&cc.AuditedByUserID, &cc.AuditorName, &cc.ApprovedByUserID,
		&cc.StartedAt, &cc.CompletedAt, &cc.Notes,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}

	itemsQuery := `
		SELECT ci.id, ci.cycle_count_id, ci.asset_id, COALESCE(a.asset_tag, ''), COALESCE(a.model_name, ''),
		       ci.item_id, COALESCE(i.name, ''), COALESCE(i.sku, ''),
		       ci.expected_qty, ci.counted_qty, ci.discrepancy, ci.resolution_status, COALESCE(ci.adjustment_notes, '')
		FROM cycle_count_items ci
		LEFT JOIN assets a ON ci.asset_id = a.id
		LEFT JOIN items i ON ci.item_id = i.id
		WHERE ci.cycle_count_id = ?
	`
	rows, err := r.db.QueryContext(ctx, itemsQuery, cc.ID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var it domain.CycleCountItem
		if err := rows.Scan(
			&it.ID, &it.CycleCountID, &it.AssetID, &it.AssetTag, &it.AssetModel,
			&it.ItemID, &it.ItemName, &it.ItemSKU,
			&it.ExpectedQty, &it.CountedQty, &it.Discrepancy, &it.ResolutionStatus, &it.AdjustmentNotes,
		); err != nil {
			return nil, err
		}
		cc.Items = append(cc.Items, it)
	}

	return &cc, nil
}

func (r *AuditRepo) ListCycleCounts(ctx context.Context, status *domain.CycleCountStatus) ([]domain.CycleCount, error) {
	query := `
		SELECT c.id, c.count_number, c.target_location_id, COALESCE(l.name, ''), c.status,
		       c.audited_by_user_id, COALESCE(u.full_name, u.username, ''), c.approved_by_user_id,
		       c.started_at, c.completed_at, COALESCE(c.notes, '')
		FROM cycle_counts c
		LEFT JOIN locations l ON c.target_location_id = l.id
		LEFT JOIN users u ON c.audited_by_user_id = u.id
		WHERE (1=1)
	`
	var args []interface{}
	if status != nil && *status != "" {
		query += ` AND c.status = ?`
		args = append(args, *status)
	}
	query += ` ORDER BY c.started_at DESC`

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.CycleCount
	for rows.Next() {
		var cc domain.CycleCount
		if err := rows.Scan(
			&cc.ID, &cc.CountNumber, &cc.TargetLocationID, &cc.LocationName, &cc.Status,
			&cc.AuditedByUserID, &cc.AuditorName, &cc.ApprovedByUserID,
			&cc.StartedAt, &cc.CompletedAt, &cc.Notes,
		); err != nil {
			return nil, err
		}
		list = append(list, cc)
	}
	return list, nil
}

func (r *AuditRepo) UpdateCycleCountStatus(ctx context.Context, id string, status domain.CycleCountStatus, approvedByUserID *string, completedAt *time.Time) error {
	query := `UPDATE cycle_counts SET status = ?, approved_by_user_id = ?, completed_at = ? WHERE id = ?`
	res, err := r.db.ExecContext(ctx, query, status, approvedByUserID, completedAt, id)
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
