package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type AssetRepo struct {
	db *DB
}

func NewAssetRepo(db *DB) *AssetRepo {
	return &AssetRepo{db: db}
}

func (r *AssetRepo) Create(ctx context.Context, a *domain.Asset) error {
	query := `
		INSERT INTO assets (
			id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type,
			form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id,
			rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts,
			status, condition, purchase_date, purchase_cost, warranty_expiry,
			assigned_project, assigned_owner, notes, created_at, updated_at
		) VALUES (
			?, ?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?,
			?, ?, ?, ?, ?,
			?, ?, ?, ?, ?
		)
	`
	now := time.Now().UTC()
	a.CreatedAt = now
	a.UpdatedAt = now
	_, err := r.db.ExecContext(ctx, query,
		a.ID, a.AssetTag, a.SerialNumber, a.Barcode, a.Manufacturer, a.ModelName, a.DeviceType,
		a.FormFactorU, a.PrimaryIP, a.PrimaryMAC, a.MgmtIP, a.MgmtMAC, a.LocationID,
		a.RackUnitStart, a.RackUnitHeight, a.RackFace, a.SpecsJSON, a.PowerWatts,
		string(a.Status), a.Condition, a.PurchaseDate, a.PurchaseCost, a.WarrantyExpiry,
		a.AssignedProject, a.AssignedOwner, a.Notes, a.CreatedAt, a.UpdatedAt,
	)
	return err
}

func (r *AssetRepo) scanAsset(row interface{ Scan(...any) error }) (*domain.Asset, error) {
	var a domain.Asset
	var statusStr string
	err := row.Scan(
		&a.ID, &a.AssetTag, &a.SerialNumber, &a.Barcode, &a.Manufacturer, &a.ModelName, &a.DeviceType,
		&a.FormFactorU, &a.PrimaryIP, &a.PrimaryMAC, &a.MgmtIP, &a.MgmtMAC, &a.LocationID,
		&a.RackUnitStart, &a.RackUnitHeight, &a.RackFace, &a.SpecsJSON, &a.PowerWatts,
		&statusStr, &a.Condition, &a.PurchaseDate, &a.PurchaseCost, &a.WarrantyExpiry,
		&a.AssignedProject, &a.AssignedOwner, &a.Notes, &a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}
	a.Status = domain.AssetStatus(statusStr)
	return &a, nil
}

func (r *AssetRepo) GetByID(ctx context.Context, id string) (*domain.Asset, error) {
	query := `SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at FROM assets WHERE id = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, id))
}

func (r *AssetRepo) GetByAssetTag(ctx context.Context, tag string) (*domain.Asset, error) {
	query := `SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at FROM assets WHERE asset_tag = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, tag))
}

func (r *AssetRepo) GetBySerialNumber(ctx context.Context, serial string) (*domain.Asset, error) {
	query := `SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at FROM assets WHERE serial_number = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, serial))
}

func (r *AssetRepo) GetByBarcode(ctx context.Context, barcode string) (*domain.Asset, error) {
	query := `SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at FROM assets WHERE barcode = ? OR asset_tag = ? OR serial_number = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, barcode, barcode, barcode))
}

func (r *AssetRepo) ListByRack(ctx context.Context, rackLocationID string) ([]domain.Asset, error) {
	query := `
		SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at
		FROM assets
		WHERE location_id = ? AND status = 'deployed'
		ORDER BY rack_unit_start ASC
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
		SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at
		FROM assets
		WHERE location_id = ?
		  AND status = 'deployed'
		  AND id != ?
		  AND (rack_face = ? OR rack_face = 'both' OR ? = 'both')
		  AND (rack_unit_start <= ?)
		  AND ((rack_unit_start + rack_unit_height - 1) >= ?)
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

func (r *AssetRepo) List(ctx context.Context, filter domain.AssetFilter) ([]domain.Asset, int64, error) {
	var conditions []string
	var args []any

	if filter.Status != nil {
		conditions = append(conditions, "status = ?")
		args = append(args, string(*filter.Status))
	}
	if filter.LocationID != nil {
		conditions = append(conditions, "location_id = ?")
		args = append(args, *filter.LocationID)
	}
	if filter.Manufacturer != nil {
		conditions = append(conditions, "manufacturer = ?")
		args = append(args, *filter.Manufacturer)
	}
	if filter.DeviceType != nil {
		conditions = append(conditions, "device_type = ?")
		args = append(args, *filter.DeviceType)
	}
	if filter.SearchQuery != nil && *filter.SearchQuery != "" {
		like := "%" + *filter.SearchQuery + "%"
		conditions = append(conditions, "(asset_tag LIKE ? OR serial_number LIKE ? OR model_name LIKE ? OR primary_ip LIKE ? OR barcode LIKE ?)")
		args = append(args, like, like, like, like, like)
	}

	whereClause := ""
	if len(conditions) > 0 {
		whereClause = "WHERE " + strings.Join(conditions, " AND ")
	}

	var count int64
	countQuery := "SELECT COUNT(*) FROM assets " + whereClause
	if err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&count); err != nil {
		return nil, 0, err
	}

	limit := 50
	if filter.Limit > 0 {
		limit = filter.Limit
	}
	offset := 0
	if filter.Offset > 0 {
		offset = filter.Offset
	}

	dataQuery := `
		SELECT id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes, created_at, updated_at
		FROM assets ` + whereClause + ` ORDER BY created_at DESC LIMIT ? OFFSET ?
	`
	argsWithLimit := append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, dataQuery, argsWithLimit...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var list []domain.Asset
	for rows.Next() {
		a, err := r.scanAsset(rows)
		if err != nil {
			return nil, 0, err
		}
		list = append(list, *a)
	}
	return list, count, nil
}

func (r *AssetRepo) Update(ctx context.Context, a *domain.Asset) error {
	query := `
		UPDATE assets SET
			asset_tag = ?, serial_number = ?, barcode = ?, manufacturer = ?, model_name = ?, device_type = ?,
			form_factor_u = ?, primary_ip = ?, primary_mac = ?, mgmt_ip = ?, mgmt_mac = ?, location_id = ?,
			rack_unit_start = ?, rack_unit_height = ?, rack_face = ?, specs_json = ?, power_watts = ?,
			status = ?, condition = ?, purchase_date = ?, purchase_cost = ?, warranty_expiry = ?,
			assigned_project = ?, assigned_owner = ?, notes = ?, updated_at = ?
		WHERE id = ?
	`
	a.UpdatedAt = time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query,
		a.AssetTag, a.SerialNumber, a.Barcode, a.Manufacturer, a.ModelName, a.DeviceType,
		a.FormFactorU, a.PrimaryIP, a.PrimaryMAC, a.MgmtIP, a.MgmtMAC, a.LocationID,
		a.RackUnitStart, a.RackUnitHeight, a.RackFace, a.SpecsJSON, a.PowerWatts,
		string(a.Status), a.Condition, a.PurchaseDate, a.PurchaseCost, a.WarrantyExpiry,
		a.AssignedProject, a.AssignedOwner, a.Notes, a.UpdatedAt, a.ID,
	)
	return err
}

func (r *AssetRepo) Delete(ctx context.Context, id string) error {
	_, err := r.db.ExecContext(ctx, "DELETE FROM assets WHERE id = ?", id)
	return err
}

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
