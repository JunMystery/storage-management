package sqlite

import (
	"context"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *AssetRepo) CountByStatus(ctx context.Context) (map[domain.AssetStatus]int64, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT status, COUNT(*) FROM assets GROUP BY status")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	counts := make(map[domain.AssetStatus]int64)
	for rows.Next() {
		var s string
		var c int64
		if err := rows.Scan(&s, &c); err != nil {
			return nil, err
		}
		counts[domain.AssetStatus(s)] = c
	}
	return counts, nil
}

func (r *AssetRepo) FindExistingItemSerials(ctx context.Context, itemID string, serials []string) ([]string, error) {
	if len(serials) == 0 {
		return nil, nil
	}
	placeholders := make([]string, len(serials))
	args := make([]any, len(serials)+1)
	args[0] = itemID
	for i, s := range serials {
		placeholders[i] = "?"
		args[i+1] = s
	}
	query := "SELECT serial_number FROM assets WHERE item_id = ? AND serial_number IN (" + strings.Join(placeholders, ",") + ")"
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var existing []string
	for rows.Next() {
		var sn string
		if err := rows.Scan(&sn); err == nil {
			existing = append(existing, sn)
		}
	}
	return existing, nil
}

func (r *AssetRepo) CascadeModelSpecs(ctx context.Context, itemID string, manufacturer, modelName, deviceType *string, formFactorU, powerWatts int, isFullDepth bool) error {
	m := ""
	if manufacturer != nil {
		m = *manufacturer
	}
	mn := ""
	if modelName != nil {
		mn = *modelName
	}
	dt := ""
	if deviceType != nil {
		dt = *deviceType
	}
	ffU := formFactorU
	if ffU <= 0 {
		ffU = 1
	}
	query := `
		UPDATE assets SET
			manufacturer = CASE WHEN ? != '' THEN ? ELSE manufacturer END,
			model_name = CASE WHEN ? != '' THEN ? ELSE model_name END,
			device_type = CASE WHEN ? != '' THEN ? ELSE device_type END,
			form_factor_u = ?,
			rack_unit_height = ?,
			power_watts = ?,
			is_full_depth = ?,
			updated_at = CURRENT_TIMESTAMP
		WHERE item_id = ?
	`
	_, err := r.db.ExecContext(ctx, query, m, m, mn, mn, dt, dt, ffU, ffU, powerWatts, isFullDepth, itemID)
	return err
}
