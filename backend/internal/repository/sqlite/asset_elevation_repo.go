package sqlite

import (
	"context"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *AssetRepo) ListByRack(ctx context.Context, rackLocationID string) ([]domain.Asset, error) {
	query := `
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id
		WHERE a.location_id = ? AND a.status = 'deployed'
		ORDER BY a.rack_unit_start ASC
	`
	rows, err := r.db.QueryContext(ctx, query, rackLocationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Asset
	for rows.Next() {
		a, err := r.scanAsset(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, *a)
	}
	return list, nil
}

func (r *AssetRepo) GetRackCollisions(ctx context.Context, rackLocationID string, excludeAssetID string, uStart, uHeight int, face string) ([]domain.Asset, error) {
	uEnd := uStart + uHeight - 1
	query := `
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id
		WHERE a.location_id = ?
		  AND a.status = 'deployed'
		  AND a.id != ?
		  AND (a.rack_face = ? OR a.rack_face = 'both' OR ? = 'both')
		  AND (a.rack_unit_start <= ?)
		  AND ((a.rack_unit_start + a.rack_unit_height - 1) >= ?)
	`
	rows, err := r.db.QueryContext(ctx, query, rackLocationID, excludeAssetID, face, face, uEnd, uStart)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Asset
	for rows.Next() {
		a, err := r.scanAsset(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, *a)
	}
	return list, nil
}
