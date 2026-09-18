package sqlite

import (
	"context"
	"database/sql"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *AssetRepo) FindCandidatesByCode(ctx context.Context, code string) ([]domain.AuditSkuCandidate, error) {
	code = strings.TrimSpace(code)
	if code == "" {
		return nil, nil
	}

	query := `
		SELECT 
			a.id, 
			a.item_id, 
			COALESCE(i.sku, ''), 
			COALESCE(i.name, a.model_name), 
			a.asset_tag, 
			a.serial_number, 
			a.location_id, 
			COALESCE(l.name, '')
		FROM assets a
		LEFT JOIN items i ON a.item_id = i.id
		LEFT JOIN locations l ON a.location_id = l.id
		WHERE a.barcode = ? COLLATE NOCASE OR a.asset_tag = ? COLLATE NOCASE OR a.serial_number = ? COLLATE NOCASE
		ORDER BY a.created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, code, code, code)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var candidates []domain.AuditSkuCandidate
	for rows.Next() {
		var cand domain.AuditSkuCandidate
		var itemID, locID sql.NullString
		if err := rows.Scan(
			&cand.AssetID,
			&itemID,
			&cand.SKU,
			&cand.ItemName,
			&cand.AssetTag,
			&cand.SerialNumber,
			&locID,
			&cand.LocationName,
		); err != nil {
			return nil, err
		}
		if itemID.Valid && itemID.String != "" {
			cand.ItemID = &itemID.String
		}
		if locID.Valid && locID.String != "" {
			cand.LocationID = &locID.String
		}
		candidates = append(candidates, cand)
	}
	return candidates, nil
}
