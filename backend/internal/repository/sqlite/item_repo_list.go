package sqlite

import (
	"context"
	"database/sql"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *ItemRepo) List(ctx context.Context, filter domain.ItemListFilter) ([]domain.Item, error) {
	balanceJoin := "LEFT JOIN consumable_balances b ON i.id = b.item_id"
	var args []interface{}
	if filter.DepartmentID != nil && *filter.DepartmentID != "" {
		balanceJoin = "LEFT JOIN consumable_balances b ON i.id = b.item_id AND b.department_id = ?"
		args = append(args, *filter.DepartmentID)
	}

	query := `
		SELECT i.id, i.category_id, COALESCE(c.name_path, i.category), i.sku, i.name, i.description,
		       i.category, i.is_serialized, i.unit_of_measure, i.package_unit, COALESCE(i.package_size, 0),
		       i.manufacturer, i.model_name, i.device_type, COALESCE(i.form_factor_u, 1),
		       COALESCE(i.power_watts, 0), COALESCE(i.is_full_depth, 1), i.specs_template, i.custom_attributes_json,
		       i.min_stock_alert, i.max_stock_level,
		       COALESCE(SUM(b.quantity_on_hand), 0) as total_on_hand,
		       COALESCE(SUM(b.quantity_reserved), 0) as total_reserved,
		       i.image_url,
		       i.created_at
		FROM items i
		LEFT JOIN categories c ON i.category_id = c.id
		` + balanceJoin + `
		WHERE 1=1
	`

	if filter.CategoryID != nil && *filter.CategoryID != "" {
		if filter.IncludeSubcategories {
			query += ` AND (i.category_id = ? OR i.category_id IN (
				SELECT id FROM categories WHERE id_path LIKE (
					SELECT id_path || '/%' FROM categories WHERE id = ?
				)
			))`
			args = append(args, *filter.CategoryID, *filter.CategoryID)
		} else {
			query += " AND i.category_id = ?"
			args = append(args, *filter.CategoryID)
		}
	} else if filter.Category != nil && *filter.Category != "" {
		query += " AND (i.category = ? OR c.name_path LIKE ?)"
		args = append(args, *filter.Category, *filter.Category+"%")
	}

	query += " GROUP BY i.id"

	var havingClauses []string
	if filter.DepartmentID != nil && *filter.DepartmentID != "" {
		havingClauses = append(havingClauses, "(COALESCE(SUM(b.quantity_on_hand), 0) > 0 OR COALESCE(SUM(b.quantity_reserved), 0) > 0)")
	}
	if filter.LowStockOnly {
		havingClauses = append(havingClauses, "COALESCE(SUM(b.quantity_on_hand), 0) <= i.min_stock_alert")
	}
	if len(havingClauses) > 0 {
		query += " HAVING " + havingClauses[0]
		for i := 1; i < len(havingClauses); i++ {
			query += " AND " + havingClauses[i]
		}
	}

	query += " ORDER BY i.name ASC"

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Item
	for rows.Next() {
		var item domain.Item
		var catID, desc, customAttrs, imageURL sql.NullString
		if err := rows.Scan(
			&item.ID, &catID, &item.CategoryPath, &item.SKU, &item.Name, &desc,
			&item.Category, &item.IsSerialized, &item.UnitOfMeasure,
			&item.PackageUnit, &item.PackageSize,
			&item.Manufacturer, &item.ModelName, &item.DeviceType, &item.FormFactorU,
			&item.PowerWatts, &item.IsFullDepth, &item.SpecsTemplate, &customAttrs,
			&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &imageURL, &item.CreatedAt,
		); err != nil {
			return nil, err
		}
		if catID.Valid {
			item.CategoryID = &catID.String
		}
		if desc.Valid {
			item.Description = &desc.String
		}
		if customAttrs.Valid {
			item.CustomAttributesJSON = &customAttrs.String
		}
		if imageURL.Valid {
			item.ImageURL = &imageURL.String
		}
		list = append(list, item)
	}
	return list, nil
}
