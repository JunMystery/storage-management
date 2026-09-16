package sqlite

import (
	"context"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *AssetRepo) ListByRack(ctx context.Context, rackLocationID string) ([]domain.Asset, error) {
	query := `
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id
		WHERE a.location_id = ? AND a.status IN ('deployed', 'reserved')
		ORDER BY COALESCE(a.rack_unit_start, 0) ASC, a.created_at ASC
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

func (r *AssetRepo) GetRackCollisions(ctx context.Context, rackLocationID string, excludeAssetID string, uStart, uHeight int, face string, isFullDepth bool) ([]domain.Asset, error) {
	if face == domain.RackFaceZeroULeft || face == domain.RackFaceZeroURight {
		query := `
			SELECT ` + assetSelectFields + `
			FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id
			WHERE a.location_id = ?
			  AND a.status IN ('deployed', 'reserved')
			  AND a.id != ?
			  AND a.rack_face = ?
			  AND COALESCE(a.rack_unit_start, 0) = ?
		`
		rows, err := r.db.QueryContext(ctx, query, rackLocationID, excludeAssetID, face, uStart)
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

	uEnd := uStart + uHeight - 1
	fullDepthInt := 0
	if isFullDepth {
		fullDepthInt = 1
	}

	query := `
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id
		WHERE a.location_id = ?
		  AND a.status IN ('deployed', 'reserved')
		  AND a.id != ?
		  AND a.rack_face NOT IN ('zero_u_left', 'zero_u_right')
		  AND (? = 1 OR a.is_full_depth = 1 OR a.rack_face = 'both' OR ? = 'both' OR a.rack_face = ?)
		  AND (a.rack_unit_start <= ?)
		  AND ((a.rack_unit_start + a.rack_unit_height - 1) >= ?)
	`
	rows, err := r.db.QueryContext(ctx, query, rackLocationID, excludeAssetID, fullDepthInt, face, face, uEnd, uStart)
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
