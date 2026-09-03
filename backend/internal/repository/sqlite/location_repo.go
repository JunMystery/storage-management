package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type LocationRepo struct {
	db *DB
}

func NewLocationRepo(db *DB) *LocationRepo {
	return &LocationRepo{db: db}
}

func (r *LocationRepo) Create(ctx context.Context, l *domain.Location) error {
	query := `
		INSERT INTO locations (id, parent_id, name, location_type, code, barcode, level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, metadata_json, is_active, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	l.CreatedAt = now
	l.UpdatedAt = now
	_, err := r.db.ExecContext(ctx, query,
		l.ID, l.ParentID, l.Name, l.LocationType, l.Code, l.Barcode,
		l.LevelDepth, l.SortOrder, l.IDPath, l.NamePath,
		l.CapacityTotal, l.CapacityUsed, l.MetadataJSON, l.IsActive, l.CreatedAt, l.UpdatedAt,
	)
	return err
}

func (r *LocationRepo) GetByID(ctx context.Context, id string) (*domain.Location, error) {
	query := `
		SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at
		FROM locations WHERE id = ?
	`
	var l domain.Location
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode,
		&l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath,
		&l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &l, err
}

func (r *LocationRepo) GetByBarcode(ctx context.Context, barcode string) (*domain.Location, error) {
	query := `
		SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at
		FROM locations WHERE barcode = ? OR id = ?
	`
	var l domain.Location
	err := r.db.QueryRowContext(ctx, query, barcode, barcode).Scan(
		&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode,
		&l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath,
		&l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &l, err
}

func (r *LocationRepo) ListChildren(ctx context.Context, parentID *string) ([]domain.Location, error) {
	var rows *sql.Rows
	var err error
	if parentID == nil {
		query := `SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at FROM locations WHERE parent_id IS NULL AND is_active = 1 ORDER BY sort_order ASC, name ASC`
		rows, err = r.db.QueryContext(ctx, query)
	} else {
		query := `SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at FROM locations WHERE parent_id = ? AND is_active = 1 ORDER BY sort_order ASC, name ASC`
		rows, err = r.db.QueryContext(ctx, query, *parentID)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Location
	for rows.Next() {
		var l domain.Location
		if err := rows.Scan(&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode, &l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath, &l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, err
		}
		list = append(list, l)
	}
	return list, nil
}

func (r *LocationRepo) ListAll(ctx context.Context) ([]domain.Location, error) {
	query := `SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at FROM locations WHERE is_active = 1 ORDER BY id_path ASC`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Location
	for rows.Next() {
		var l domain.Location
		if err := rows.Scan(&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode, &l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath, &l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, err
		}
		list = append(list, l)
	}
	return list, nil
}

func (r *LocationRepo) Search(ctx context.Context, queryStr string) ([]domain.Location, error) {
	likePattern := "%" + queryStr + "%"
	query := `
		SELECT id, parent_id, name, location_type, COALESCE(code, ''), COALESCE(barcode, ''), level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, COALESCE(metadata_json, ''), is_active, created_at, updated_at
		FROM locations
		WHERE name LIKE ? OR name_path LIKE ? OR barcode LIKE ? OR code LIKE ?
		ORDER BY level_depth ASC, sort_order ASC LIMIT 50
	`
	rows, err := r.db.QueryContext(ctx, query, likePattern, likePattern, likePattern, likePattern)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Location
	for rows.Next() {
		var l domain.Location
		if err := rows.Scan(&l.ID, &l.ParentID, &l.Name, &l.LocationType, &l.Code, &l.Barcode, &l.LevelDepth, &l.SortOrder, &l.IDPath, &l.NamePath, &l.CapacityTotal, &l.CapacityUsed, &l.MetadataJSON, &l.IsActive, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, err
		}
		list = append(list, l)
	}
	return list, nil
}

func (r *LocationRepo) Update(ctx context.Context, l *domain.Location) error {
	query := `
		UPDATE locations
		SET parent_id = ?, name = ?, location_type = ?, code = ?, barcode = ?, level_depth = ?, sort_order = ?, id_path = ?, name_path = ?, capacity_total = ?, capacity_used = ?, metadata_json = ?, is_active = ?, updated_at = ?
		WHERE id = ?
	`
	l.UpdatedAt = time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query,
		l.ParentID, l.Name, l.LocationType, l.Code, l.Barcode,
		l.LevelDepth, l.SortOrder, l.IDPath, l.NamePath,
		l.CapacityTotal, l.CapacityUsed, l.MetadataJSON, l.IsActive, l.UpdatedAt, l.ID,
	)
	return err
}

func (r *LocationRepo) Delete(ctx context.Context, id string) error {
	// 1. Read location hierarchy before acquiring transaction connection
	loc, err := r.GetByID(ctx, id)
	if err != nil && !errors.Is(err, domain.ErrNotFound) {
		return err
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Data Integrity: Reset any assets residing in this location or child locations to in_stock
	if loc != nil {
		resetQuery := `
			UPDATE assets
			SET status = 'in_stock', rack_unit_start = NULL, location_id = NULL
			WHERE location_id IN (
				SELECT id FROM locations WHERE id_path LIKE ? OR id = ?
			)
		`
		pattern := loc.IDPath + "/%"
		if _, err := tx.ExecContext(ctx, resetQuery, pattern, id); err != nil {
			return err
		}
	}

	if _, err := tx.ExecContext(ctx, "INSERT INTO deleted_records (id, entity_type, entity_id, deleted_at) VALUES (?, 'location', ?, ?)", uuid.New().String(), id, time.Now().UTC()); err != nil {
		return err
	}

	if _, err := tx.ExecContext(ctx, "DELETE FROM locations WHERE id = ?", id); err != nil {
		return err
	}

	return tx.Commit()
}

func (r *LocationRepo) RecalculatePath(ctx context.Context, id string) error {
	loc, err := r.GetByID(ctx, id)
	if err != nil {
		return err
	}

	if loc.ParentID == nil {
		loc.IDPath = "/" + loc.ID
		loc.NamePath = "/" + loc.Name
		loc.LevelDepth = 0
		return r.Update(ctx, loc)
	}

	parent, err := r.GetByID(ctx, *loc.ParentID)
	if err != nil {
		return fmt.Errorf("parent not found: %w", err)
	}

	loc.IDPath = parent.IDPath + "/" + loc.ID
	loc.NamePath = parent.NamePath + "/" + loc.Name
	loc.LevelDepth = parent.LevelDepth + 1
	return r.Update(ctx, loc)
}
