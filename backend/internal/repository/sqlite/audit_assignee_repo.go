package sqlite

import (
	"context"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (r *AuditRepo) AssignUsers(
	ctx context.Context,
	cycleCountID string,
	userIDs []string,
	assignedByUserID string,
) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Remove old assignees
	if _, err := tx.ExecContext(ctx, `DELETE FROM cycle_count_assignees WHERE cycle_count_id = ?`, cycleCountID); err != nil {
		return err
	}

	insertQuery := `
		INSERT INTO cycle_count_assignees (id, cycle_count_id, user_id, assigned_at, assigned_by_user_id)
		VALUES (?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	for _, uid := range userIDs {
		uid = strings.TrimSpace(uid)
		if uid == "" {
			continue
		}
		id := uuid.NewString()
		if _, err := tx.ExecContext(ctx, insertQuery, id, cycleCountID, uid, now, assignedByUserID); err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *AuditRepo) GetAssignees(ctx context.Context, cycleCountID string) ([]domain.AuditAssignee, error) {
	query := `
		SELECT cca.id, cca.cycle_count_id, cca.user_id,
		       COALESCE(u.username, ''), COALESCE(u.full_name, u.username, ''),
		       COALESCE(u.role, 'operator'), cca.assigned_at
		FROM cycle_count_assignees cca
		LEFT JOIN users u ON cca.user_id = u.id
		WHERE cca.cycle_count_id = ?
		ORDER BY u.full_name ASC
	`
	rows, err := r.db.QueryContext(ctx, query, cycleCountID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var assignees []domain.AuditAssignee
	for rows.Next() {
		var a domain.AuditAssignee
		if err := rows.Scan(
			&a.ID, &a.CycleCountID, &a.UserID,
			&a.Username, &a.FullName, &a.Role, &a.AssignedAt,
		); err != nil {
			return nil, err
		}
		assignees = append(assignees, a)
	}
	return assignees, nil
}

func (r *AuditRepo) GetAssigneesByCycleCountIDs(
	ctx context.Context,
	cycleCountIDs []string,
) (map[string][]domain.AuditAssignee, error) {
	result := make(map[string][]domain.AuditAssignee)
	if len(cycleCountIDs) == 0 {
		return result, nil
	}

	placeholders := make([]string, len(cycleCountIDs))
	args := make([]interface{}, len(cycleCountIDs))
	for i, id := range cycleCountIDs {
		placeholders[i] = "?"
		args[i] = id
	}

	query := `
		SELECT cca.id, cca.cycle_count_id, cca.user_id,
		       COALESCE(u.username, ''), COALESCE(u.full_name, u.username, ''),
		       COALESCE(u.role, 'operator'), cca.assigned_at
		FROM cycle_count_assignees cca
		LEFT JOIN users u ON cca.user_id = u.id
		WHERE cca.cycle_count_id IN (` + strings.Join(placeholders, ",") + `)
		ORDER BY u.full_name ASC
	`
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var a domain.AuditAssignee
		if err := rows.Scan(
			&a.ID, &a.CycleCountID, &a.UserID,
			&a.Username, &a.FullName, &a.Role, &a.AssignedAt,
		); err != nil {
			return nil, err
		}
		result[a.CycleCountID] = append(result[a.CycleCountID], a)
	}
	return result, nil
}
