package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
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
			id, sku, name, category, is_serialized, unit_of_measure, package_unit, package_size,
			manufacturer, model_name, device_type, form_factor_u, power_watts, specs_template,
			min_stock_alert, max_stock_level, created_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	item.CreatedAt = time.Now().UTC()
	if item.FormFactorU <= 0 {
		item.FormFactorU = 1
	}
	_, err := r.db.ExecContext(ctx, query,
		item.ID, item.SKU, item.Name, item.Category, item.IsSerialized, item.UnitOfMeasure, item.PackageUnit, item.PackageSize,
		item.Manufacturer, item.ModelName, item.DeviceType, item.FormFactorU, item.PowerWatts, item.SpecsTemplate,
		item.MinStockAlert, item.MaxStockLevel, item.CreatedAt,
	)
	return err
}

func (r *ItemRepo) GetByID(ctx context.Context, id string) (*domain.Item, error) {
	query := `
		SELECT i.id, i.sku, i.name, i.category, i.is_serialized, i.unit_of_measure, i.package_unit, COALESCE(i.package_size, 0),
		       i.manufacturer, i.model_name, i.device_type, COALESCE(i.form_factor_u, 1), COALESCE(i.power_watts, 0), i.specs_template,
		       i.min_stock_alert, i.max_stock_level,
		       COALESCE(SUM(b.quantity_on_hand), 0) as total_on_hand,
		       COALESCE(SUM(b.quantity_reserved), 0) as total_reserved,
		       i.created_at
		FROM items i
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE i.id = ?
		GROUP BY i.id
	`
	var item domain.Item
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&item.ID, &item.SKU, &item.Name, &item.Category, &item.IsSerialized, &item.UnitOfMeasure,
		&item.PackageUnit, &item.PackageSize,
		&item.Manufacturer, &item.ModelName, &item.DeviceType, &item.FormFactorU, &item.PowerWatts, &item.SpecsTemplate,
		&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &item.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &item, err
}

func (r *ItemRepo) GetBySKU(ctx context.Context, sku string) (*domain.Item, error) {
	query := `
		SELECT i.id, i.sku, i.name, i.category, i.is_serialized, i.unit_of_measure, i.package_unit, COALESCE(i.package_size, 0),
		       i.manufacturer, i.model_name, i.device_type, COALESCE(i.form_factor_u, 1), COALESCE(i.power_watts, 0), i.specs_template,
		       i.min_stock_alert, i.max_stock_level,
		       COALESCE(SUM(b.quantity_on_hand), 0) as total_on_hand,
		       COALESCE(SUM(b.quantity_reserved), 0) as total_reserved,
		       i.created_at
		FROM items i
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE i.sku = ?
		GROUP BY i.id
	`
	var item domain.Item
	err := r.db.QueryRowContext(ctx, query, sku).Scan(
		&item.ID, &item.SKU, &item.Name, &item.Category, &item.IsSerialized, &item.UnitOfMeasure,
		&item.PackageUnit, &item.PackageSize,
		&item.Manufacturer, &item.ModelName, &item.DeviceType, &item.FormFactorU, &item.PowerWatts, &item.SpecsTemplate,
		&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &item.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &item, err
}

func (r *ItemRepo) List(ctx context.Context, category *string, lowStockOnly bool) ([]domain.Item, error) {
	query := `
		SELECT i.id, i.sku, i.name, i.category, i.is_serialized, i.unit_of_measure, i.package_unit, COALESCE(i.package_size, 0),
		       i.manufacturer, i.model_name, i.device_type, COALESCE(i.form_factor_u, 1), COALESCE(i.power_watts, 0), i.specs_template,
		       i.min_stock_alert, i.max_stock_level,
		       COALESCE(SUM(b.quantity_on_hand), 0) as total_on_hand,
		       COALESCE(SUM(b.quantity_reserved), 0) as total_reserved,
		       i.created_at
		FROM items i
		LEFT JOIN consumable_balances b ON i.id = b.item_id
	`
	var conditions []string
	var args []any

	if category != nil && *category != "" {
		conditions = append(conditions, "i.category = ?")
		args = append(args, *category)
	}

	if len(conditions) > 0 {
		query += " WHERE " + conditions[0]
	}

	query += " GROUP BY i.id"

	if lowStockOnly {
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
		if err := rows.Scan(
			&item.ID, &item.SKU, &item.Name, &item.Category, &item.IsSerialized, &item.UnitOfMeasure,
			&item.PackageUnit, &item.PackageSize,
			&item.Manufacturer, &item.ModelName, &item.DeviceType, &item.FormFactorU, &item.PowerWatts, &item.SpecsTemplate,
			&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &item.CreatedAt,
		); err != nil {
			return nil, err
		}
		list = append(list, item)
	}
	return list, nil
}

func (r *ItemRepo) Update(ctx context.Context, item *domain.Item) error {
	query := `
		UPDATE items SET
			name = ?,
			category = ?,
			unit_of_measure = ?,
			package_unit = ?,
			package_size = ?,
			manufacturer = ?,
			model_name = ?,
			device_type = ?,
			form_factor_u = ?,
			power_watts = ?,
			specs_template = ?,
			min_stock_alert = ?,
			max_stock_level = ?
		WHERE id = ?
	`
	_, err := r.db.ExecContext(ctx, query,
		item.Name, item.Category, item.UnitOfMeasure,
		item.PackageUnit, item.PackageSize,
		item.Manufacturer, item.ModelName, item.DeviceType,
		item.FormFactorU, item.PowerWatts, item.SpecsTemplate,
		item.MinStockAlert, item.MaxStockLevel,
		item.ID,
	)
	return err
}

func (r *ItemRepo) GetBalance(ctx context.Context, itemID, locationID string) (*domain.ConsumableBalance, error) {
	query := `SELECT id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at FROM consumable_balances WHERE item_id = ? AND location_id = ?`
	var b domain.ConsumableBalance
	err := r.db.QueryRowContext(ctx, query, itemID, locationID).Scan(&b.ID, &b.ItemID, &b.LocationID, &b.QuantityOnHand, &b.QuantityReserved, &b.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return &domain.ConsumableBalance{
			ID:               "",
			ItemID:           itemID,
			LocationID:       locationID,
			QuantityOnHand:   0,
			QuantityReserved: 0,
		}, nil
	}
	return &b, err
}

func (r *ItemRepo) GetTopStockBalance(ctx context.Context, itemID string) (*domain.ConsumableBalance, error) {
	query := `
		SELECT id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at
		FROM consumable_balances
		WHERE item_id = ? AND quantity_on_hand > 0
		ORDER BY quantity_on_hand DESC
		LIMIT 1
	`
	var b domain.ConsumableBalance
	err := r.db.QueryRowContext(ctx, query, itemID).Scan(&b.ID, &b.ItemID, &b.LocationID, &b.QuantityOnHand, &b.QuantityReserved, &b.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &b, err
}

func (r *ItemRepo) SetBalance(ctx context.Context, itemID, locationID string, onHand, reserved float64) error {
	query := `
		INSERT INTO consumable_balances (id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at)
		VALUES (?, ?, ?, ?, ?, ?)
		ON CONFLICT(item_id, location_id) DO UPDATE SET
			quantity_on_hand = excluded.quantity_on_hand,
			quantity_reserved = excluded.quantity_reserved,
			updated_at = excluded.updated_at
	`
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, uuid.New().String(), itemID, locationID, onHand, reserved, now)
	return err
}

func (r *ItemRepo) AdjustBalance(ctx context.Context, itemID, locationID string, deltaOnHand float64) error {
	now := time.Now().UTC()
	if deltaOnHand < 0 {
		query := `
			UPDATE consumable_balances
			SET quantity_on_hand = quantity_on_hand + ?, updated_at = ?
			WHERE item_id = ? AND location_id = ? AND (quantity_on_hand + ?) >= -0.0001
		`
		res, err := r.db.ExecContext(ctx, query, deltaOnHand, now, itemID, locationID, deltaOnHand)
		if err != nil {
			return err
		}
		rows, err := res.RowsAffected()
		if err != nil {
			return err
		}
		if rows == 0 {
			return domain.ErrInsufficientBalance
		}
		return nil
	}

	query := `
		INSERT INTO consumable_balances (id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at)
		VALUES (?, ?, ?, ?, 0, ?)
		ON CONFLICT(item_id, location_id) DO UPDATE SET
			quantity_on_hand = quantity_on_hand + excluded.quantity_on_hand,
			updated_at = excluded.updated_at
	`
	_, err := r.db.ExecContext(ctx, query, uuid.New().String(), itemID, locationID, deltaOnHand, now)
	return err
}
