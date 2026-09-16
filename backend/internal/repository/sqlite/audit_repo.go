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
		cc.Status = domain.CycleCountStatusDraft
	}
	if cc.ScopeType == "" {
		cc.ScopeType = "all"
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO cycle_counts (
			id, count_number, target_location_id, scope_type, scope_category_id,
			is_blind, status, audited_by_user_id, approved_by_user_id,
			started_at, completed_at, notes
		)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err = tx.ExecContext(ctx, query,
		cc.ID, cc.CountNumber, cc.TargetLocationID, cc.ScopeType, cc.ScopeCategoryID,
		cc.IsBlind, cc.Status, cc.AuditedByUserID, cc.ApprovedByUserID,
		cc.StartedAt, cc.CompletedAt, cc.Notes,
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
			INSERT INTO cycle_count_items (
				id, cycle_count_id, asset_id, item_id,
				scanned_location_id, expected_location_id, is_misplaced,
				expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes
			)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = tx.ExecContext(ctx, itemQuery,
			item.ID, item.CycleCountID, item.AssetID, item.ItemID,
			item.ScannedLocationID, item.ExpectedLocationID, item.IsMisplaced,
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
		SELECT c.id, c.count_number, c.target_location_id, COALESCE(l.name, ''),
		       c.scope_type, c.scope_category_id, COALESCE(cat.name, ''), c.is_blind,
		       c.status, c.audited_by_user_id, COALESCE(u.full_name, u.username, ''),
		       c.approved_by_user_id, c.started_at, c.completed_at, COALESCE(c.notes, '')
		FROM cycle_counts c
		LEFT JOIN locations l ON c.target_location_id = l.id
		LEFT JOIN categories cat ON c.scope_category_id = cat.id
		LEFT JOIN users u ON c.audited_by_user_id = u.id
		WHERE c.id = ? OR c.count_number = ?
	`
	var cc domain.CycleCount
	var targetLocID, scopeCatID sql.NullString
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&cc.ID, &cc.CountNumber, &targetLocID, &cc.LocationName,
		&cc.ScopeType, &scopeCatID, &cc.CategoryName, &cc.IsBlind,
		&cc.Status, &cc.AuditedByUserID, &cc.AuditorName,
		&cc.ApprovedByUserID, &cc.StartedAt, &cc.CompletedAt, &cc.Notes,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if targetLocID.Valid {
		cc.TargetLocationID = &targetLocID.String
	}
	if scopeCatID.Valid {
		cc.ScopeCategoryID = &scopeCatID.String
	}

	itemsQuery := `
		SELECT ci.id, ci.cycle_count_id, ci.asset_id, COALESCE(a.asset_tag, ''), COALESCE(a.model_name, ''),
		       ci.item_id, COALESCE(i.name, ''), COALESCE(i.sku, ''),
		       ci.scanned_location_id, COALESCE(sl.name, ''),
		       ci.expected_location_id, COALESCE(el.name, ''),
		       ci.is_misplaced,
		       ci.expected_qty, ci.counted_qty, ci.discrepancy, ci.resolution_status, COALESCE(ci.adjustment_notes, '')
		FROM cycle_count_items ci
		LEFT JOIN assets a ON ci.asset_id = a.id
		LEFT JOIN items i ON ci.item_id = i.id
		LEFT JOIN locations sl ON ci.scanned_location_id = sl.id
		LEFT JOIN locations el ON ci.expected_location_id = el.id
		WHERE ci.cycle_count_id = ?
	`
	rows, err := r.db.QueryContext(ctx, itemsQuery, cc.ID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var it domain.CycleCountItem
		var scannedLocID, expectedLocID sql.NullString
		if err := rows.Scan(
			&it.ID, &it.CycleCountID, &it.AssetID, &it.AssetTag, &it.AssetModel,
			&it.ItemID, &it.ItemName, &it.ItemSKU,
			&scannedLocID, &it.ScannedLocationName,
			&expectedLocID, &it.ExpectedLocationName,
			&it.IsMisplaced,
			&it.ExpectedQty, &it.CountedQty, &it.Discrepancy, &it.ResolutionStatus, &it.AdjustmentNotes,
		); err != nil {
			return nil, err
		}
		if scannedLocID.Valid {
			it.ScannedLocationID = &scannedLocID.String
		}
		if expectedLocID.Valid {
			it.ExpectedLocationID = &expectedLocID.String
		}
		cc.Items = append(cc.Items, it)
	}

	assignees, err := r.GetAssignees(ctx, cc.ID)
	if err == nil {
		cc.Assignees = assignees
	}

	return &cc, nil
}


func (r *AuditRepo) ListCycleCounts(ctx context.Context, status *domain.CycleCountStatus) ([]domain.CycleCount, error) {
	query := `
		SELECT c.id, c.count_number, c.target_location_id, COALESCE(l.name, ''),
		       c.scope_type, c.scope_category_id, COALESCE(cat.name, ''), c.is_blind,
		       c.status, c.audited_by_user_id, COALESCE(u.full_name, u.username, ''),
		       c.approved_by_user_id, c.started_at, c.completed_at, COALESCE(c.notes, '')
		FROM cycle_counts c
		LEFT JOIN locations l ON c.target_location_id = l.id
		LEFT JOIN categories cat ON c.scope_category_id = cat.id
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
		var targetLocID, scopeCatID sql.NullString
		if err := rows.Scan(
			&cc.ID, &cc.CountNumber, &targetLocID, &cc.LocationName,
			&cc.ScopeType, &scopeCatID, &cc.CategoryName, &cc.IsBlind,
			&cc.Status, &cc.AuditedByUserID, &cc.AuditorName,
			&cc.ApprovedByUserID, &cc.StartedAt, &cc.CompletedAt, &cc.Notes,
		); err != nil {
			return nil, err
		}
		if targetLocID.Valid {
			cc.TargetLocationID = &targetLocID.String
		}
		if scopeCatID.Valid {
			cc.ScopeCategoryID = &scopeCatID.String
		}
		list = append(list, cc)
	}

	if len(list) > 0 {
		ids := make([]string, len(list))
		for i := range list {
			ids[i] = list[i].ID
		}
		assigneeMap, err := r.GetAssigneesByCycleCountIDs(ctx, ids)
		if err == nil {
			for i := range list {
				list[i].Assignees = assigneeMap[list[i].ID]
			}
		}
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

func (r *AuditRepo) DeleteCycleCount(ctx context.Context, id string) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.ExecContext(ctx, `DELETE FROM cycle_count_items WHERE cycle_count_id = ?`, id); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM cycle_count_assignees WHERE cycle_count_id = ?`, id); err != nil {
		return err
	}
	res, err := tx.ExecContext(ctx, `DELETE FROM cycle_counts WHERE id = ?`, id)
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
	return tx.Commit()
}
