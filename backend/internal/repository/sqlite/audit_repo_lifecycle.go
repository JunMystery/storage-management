package sqlite

import (
	"context"
	"database/sql"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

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
