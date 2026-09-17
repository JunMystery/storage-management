package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type ItemRepo struct {
	db *DB
}

func NewItemRepo(db *DB) *ItemRepo {
	return &ItemRepo{db: db}
}

func (r *ItemRepo) Create(ctx context.Context, item *domain.Item) error {
	query := `
		INSERT INTO items (
			id, category_id, sku, name, description, category, is_serialized, unit_of_measure,
			package_unit, package_size, manufacturer, model_name, device_type, form_factor_u,
			power_watts, is_full_depth, specs_template, custom_attributes_json, min_stock_alert, max_stock_level, image_url, created_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	item.CreatedAt = time.Now().UTC()
	if item.FormFactorU <= 0 {
		item.FormFactorU = 1
	}

	// Auto-populate category string from category_id if available and category is empty
	if item.CategoryID != nil && *item.CategoryID != "" && item.Category == "" {
		var namePath string
		if err := r.db.QueryRowContext(ctx, `SELECT name_path FROM categories WHERE id = ?`, *item.CategoryID).Scan(&namePath); err == nil {
			item.Category = namePath
		}
	}

	_, err := r.db.ExecContext(ctx, query,
		item.ID, item.CategoryID, item.SKU, item.Name, item.Description, item.Category,
		item.IsSerialized, item.UnitOfMeasure, item.PackageUnit, item.PackageSize,
		item.Manufacturer, item.ModelName, item.DeviceType, item.FormFactorU,
		item.PowerWatts, item.IsFullDepth, item.SpecsTemplate, item.CustomAttributesJSON,
		item.MinStockAlert, item.MaxStockLevel, item.ImageURL, item.CreatedAt,
	)
	return err
}

func (r *ItemRepo) GetByID(ctx context.Context, id string) (*domain.Item, error) {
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
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE i.id = ?
		GROUP BY i.id
	`
	return r.scanSingle(r.db.QueryRowContext(ctx, query, id))
}

func (r *ItemRepo) GetBySKU(ctx context.Context, sku string) (*domain.Item, error) {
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
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE i.sku = ?
		GROUP BY i.id
	`
	return r.scanSingle(r.db.QueryRowContext(ctx, query, sku))
}

func (r *ItemRepo) scanSingle(row *sql.Row) (*domain.Item, error) {
	var item domain.Item
	var catID, desc, customAttrs, imageURL sql.NullString
	err := row.Scan(
		&item.ID, &catID, &item.CategoryPath, &item.SKU, &item.Name, &desc,
		&item.Category, &item.IsSerialized, &item.UnitOfMeasure,
		&item.PackageUnit, &item.PackageSize,
		&item.Manufacturer, &item.ModelName, &item.DeviceType, &item.FormFactorU,
		&item.PowerWatts, &item.IsFullDepth, &item.SpecsTemplate, &customAttrs,
		&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &imageURL, &item.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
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
	return &item, nil
}

func (r *ItemRepo) List(ctx context.Context, filter domain.ItemListFilter) ([]domain.Item, error) {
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
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE 1=1
	`
	var args []interface{}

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

	if filter.LowStockOnly {
		query += " HAVING COALESCE(SUM(b.quantity_on_hand), 0) <= i.min_stock_alert"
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

func (r *ItemRepo) Update(ctx context.Context, item *domain.Item) error {
	query := `
		UPDATE items SET
			name = ?,
			category_id = ?,
			description = ?,
			category = ?,
			unit_of_measure = ?,
			package_unit = ?,
			package_size = ?,
			manufacturer = ?,
			model_name = ?,
			device_type = ?,
			form_factor_u = ?,
			power_watts = ?,
			is_full_depth = ?,
			specs_template = ?,
			custom_attributes_json = ?,
			min_stock_alert = ?,
			max_stock_level = ?,
			image_url = ?
		WHERE id = ?
	`
	_, err := r.db.ExecContext(ctx, query,
		item.Name,
		item.CategoryID,
		item.Description,
		item.Category,
		item.UnitOfMeasure,
		item.PackageUnit,
		item.PackageSize,
		item.Manufacturer,
		item.ModelName,
		item.DeviceType,
		item.FormFactorU,
		item.PowerWatts,
		item.IsFullDepth,
		item.SpecsTemplate,
		item.CustomAttributesJSON,
		item.MinStockAlert,
		item.MaxStockLevel,
		item.ImageURL,
		item.ID,
	)
	return err
}

func (r *ItemRepo) UpdatePhoto(ctx context.Context, id string, imageURL *string) error {
	_, err := r.db.ExecContext(ctx, "UPDATE items SET image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", imageURL, id)
	return err
}
