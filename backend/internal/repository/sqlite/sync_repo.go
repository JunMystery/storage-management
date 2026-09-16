package sqlite

import (
	"context"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type SyncRepo struct {
	db *DB
}

func NewSyncRepo(db *DB) *SyncRepo {
	return &SyncRepo{db: db}
}

func (r *SyncRepo) GetDeltaAssets(ctx context.Context, since time.Time, limit int) ([]domain.Asset, error) {
	if limit <= 0 || limit > 1000 {
		limit = 500
	}
	query := `
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id
		WHERE a.updated_at > ?
		ORDER BY a.updated_at ASC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	assetRepo := &AssetRepo{db: r.db}
	var assets []domain.Asset
	for rows.Next() {
		a, err := assetRepo.scanAsset(rows)
		if err != nil {
			return nil, err
		}
		assets = append(assets, *a)
	}
	return assets, nil
}

func (r *SyncRepo) GetDeltaLocations(ctx context.Context, since time.Time, limit int) ([]domain.Location, error) {
	if limit <= 0 || limit > 1000 {
		limit = 500
	}
	query := `
		SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''),
		       level_depth, sort_order, id_path, name_path, capacity_total, capacity_used,
		       COALESCE(metadata_json, ''), is_active, created_at, updated_at
		FROM locations
		WHERE updated_at > ?
		ORDER BY updated_at ASC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var locs []domain.Location
	for rows.Next() {
		var l domain.Location
		if err := rows.Scan(
			&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode,
			&l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath,
			&l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt,
		); err != nil {
			return nil, err
		}
		locs = append(locs, l)
	}
	return locs, nil
}

func (r *SyncRepo) GetDeltaItems(ctx context.Context, since time.Time, limit int) ([]domain.Item, error) {
	if limit <= 0 || limit > 1000 {
		limit = 500
	}
	query := `
		SELECT i.id, i.sku, i.name, i.category, i.is_serialized, i.unit_of_measure,
		       i.package_unit, COALESCE(i.package_size, 0), i.min_stock_alert, i.max_stock_level,
		       COALESCE(SUM(b.quantity_on_hand), 0) as total_on_hand,
		       COALESCE(SUM(b.quantity_reserved), 0) as total_reserved,
		       i.created_at
		FROM items i
		LEFT JOIN consumable_balances b ON i.id = b.item_id
		WHERE COALESCE(i.updated_at, i.created_at) > ? OR EXISTS (
			SELECT 1 FROM consumable_balances cb WHERE cb.item_id = i.id AND cb.updated_at > ?
		)
		GROUP BY i.id
		ORDER BY i.created_at ASC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, since, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []domain.Item
	for rows.Next() {
		var item domain.Item
		if err := rows.Scan(
			&item.ID, &item.SKU, &item.Name, &item.Category, &item.IsSerialized, &item.UnitOfMeasure,
			&item.PackageUnit, &item.PackageSize,
			&item.MinStockAlert, &item.MaxStockLevel, &item.TotalOnHand, &item.TotalReserved, &item.CreatedAt,
		); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, nil
}

func (r *SyncRepo) GetDeltaMovements(ctx context.Context, since time.Time, limit int) ([]domain.MovementLedgerEntry, error) {
	if limit <= 0 || limit > 1000 {
		limit = 500
	}
	query := `
		SELECT l.id, l.movement_type, l.asset_id, l.item_id, l.source_location_id, l.dest_location_id,
		       l.quantity, l.order_id, l.transfer_id, l.invoice_id, COALESCE(l.reference_ticket, ''),
		       l.performed_by_user_id, COALESCE(l.notes, ''), l.timestamp,
		       COALESCE(u.full_name, '') as user_name,
		       COALESCE(a.asset_tag, '') as asset_tag,
		       COALESCE(i.sku, '') as item_sku,
		       COALESCE(loc1.name_path, '') as source_name_path,
		       COALESCE(loc2.name_path, '') as dest_name_path
		FROM movement_ledger l
		LEFT JOIN users u ON l.performed_by_user_id = u.id
		LEFT JOIN assets a ON l.asset_id = a.id
		LEFT JOIN items i ON l.item_id = i.id
		LEFT JOIN locations loc1 ON l.source_location_id = loc1.id
		LEFT JOIN locations loc2 ON l.dest_location_id = loc2.id
		WHERE l.timestamp > ?
		ORDER BY l.timestamp ASC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.MovementLedgerEntry
	for rows.Next() {
		var e domain.MovementLedgerEntry
		var mType string
		if err := rows.Scan(
			&e.ID, &mType, &e.AssetID, &e.ItemID, &e.SourceLocationID, &e.DestLocationID,
			&e.Quantity, &e.OrderID, &e.TransferID, &e.InvoiceID, &e.ReferenceTicket,
			&e.PerformedBy, &e.Notes, &e.Timestamp,
			&e.UserName, &e.AssetTag, &e.ItemSKU, &e.SourceNamePath, &e.DestNamePath,
		); err != nil {
			return nil, err
		}
		e.MovementType = domain.MovementType(mType)
		list = append(list, e)
	}
	return list, nil
}

func (r *SyncRepo) GetDeletedRecords(ctx context.Context, since time.Time, limit int) ([]domain.DeletedRecord, error) {
	if limit <= 0 || limit > 1000 {
		limit = 500
	}
	query := `
		SELECT id, entity_type, entity_id, deleted_at
		FROM deleted_records
		WHERE deleted_at > ?
		ORDER BY deleted_at ASC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var records []domain.DeletedRecord
	for rows.Next() {
		var rec domain.DeletedRecord
		if err := rows.Scan(&rec.ID, &rec.EntityType, &rec.EntityID, &rec.DeletedAt); err != nil {
			return nil, err
		}
		records = append(records, rec)
	}
	return records, nil
}

func (r *SyncRepo) RecordDeletion(ctx context.Context, entityType string, entityID string) error {
	query := `INSERT INTO deleted_records (id, entity_type, entity_id, deleted_at) VALUES (?, ?, ?, ?)`
	_, err := r.db.ExecContext(ctx, query, uuid.New().String(), entityType, entityID, time.Now().UTC())
	return err
}
