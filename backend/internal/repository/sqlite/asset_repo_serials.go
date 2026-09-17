package sqlite

import (
	"context"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

// GetItemSerials returns all active in-stock serial records for a specific item (optionally filtered by location).
func (r *AssetRepo) GetItemSerials(ctx context.Context, itemID string, locationID *string) ([]domain.Asset, error) {
	if strings.TrimSpace(itemID) == "" {
		return nil, nil
	}

	query := `
		SELECT id, item_id, category_id, asset_tag, serial_number, manufacturer, model_name,
		       device_type, location_id, status, notes, created_at, updated_at
		FROM assets
		WHERE item_id = ? AND status = 'in_stock'
	`
	args := []any{itemID}

	if locationID != nil && strings.TrimSpace(*locationID) != "" {
		query += " AND location_id = ?"
		args = append(args, *locationID)
	}

	query += " ORDER BY created_at ASC"

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []domain.Asset
	for rows.Next() {
		var a domain.Asset
		var statusStr string
		err := rows.Scan(
			&a.ID, &a.ItemID, &a.CategoryID, &a.AssetTag, &a.SerialNumber, &a.Manufacturer,
			&a.ModelName, &a.DeviceType, &a.LocationID, &statusStr, &a.Notes, &a.CreatedAt, &a.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		a.Status = domain.AssetStatus(statusStr)
		result = append(result, a)
	}

	return result, nil
}
