package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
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
			id, item_id, category_id, department_id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type,
			form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id,
			rack_unit_start, rack_unit_height, rack_face, is_full_depth, specs_json, power_watts,
			status, condition, purchase_date, purchase_cost, warranty_expiry,
			assigned_project, assigned_owner, notes, image_url, created_at, updated_at
		) VALUES (
			?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?,
			?, ?, ?, ?, ?, ?
		)
	`
	now := time.Now().UTC()
	a.CreatedAt = now
	a.UpdatedAt = now
	var barcodeVal any = nil
	if a.Barcode != "" {
		barcodeVal = a.Barcode
	}
	_, err := r.db.ExecContext(ctx, query,
		a.ID, a.ItemID, a.CategoryID, a.DepartmentID, a.AssetTag, a.SerialNumber, barcodeVal, a.Manufacturer, a.ModelName, a.DeviceType,
		a.FormFactorU, a.PrimaryIP, a.PrimaryMAC, a.MgmtIP, a.MgmtMAC, a.LocationID,
		a.RackUnitStart, a.RackUnitHeight, a.RackFace, a.IsFullDepth, a.SpecsJSON, a.PowerWatts,
		string(a.Status), a.Condition, a.PurchaseDate, a.PurchaseCost, a.WarrantyExpiry,
		a.AssignedProject, a.AssignedOwner, a.Notes, a.ImageURL, a.CreatedAt, a.UpdatedAt,
	)
	return err
}

func (r *AssetRepo) scanAsset(row interface{ Scan(...any) error }) (*domain.Asset, error) {
	var a domain.Asset
	var catID, deptID, imageURL sql.NullString
	var statusStr string
	err := row.Scan(
		&a.ID, &a.ItemID, &catID, &a.CategoryPath, &deptID, &a.DepartmentCode, &a.DepartmentName,
		&a.AssetTag, &a.SerialNumber, &a.Barcode, &a.Manufacturer, &a.ModelName, &a.DeviceType,
		&a.FormFactorU, &a.PrimaryIP, &a.PrimaryMAC, &a.MgmtIP, &a.MgmtMAC, &a.LocationID,
		&a.RackUnitStart, &a.RackUnitHeight, &a.RackFace, &a.IsFullDepth, &a.SpecsJSON, &a.PowerWatts,
		&statusStr, &a.Condition, &a.PurchaseDate, &a.PurchaseCost, &a.WarrantyExpiry,
		&a.AssignedProject, &a.AssignedOwner, &a.Notes, &imageURL, &a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}
	if catID.Valid {
		a.CategoryID = &catID.String
	}
	if deptID.Valid {
		a.DepartmentID = &deptID.String
	}
	if imageURL.Valid {
		a.ImageURL = &imageURL.String
	}
	a.Status = domain.AssetStatus(statusStr)
	return &a, nil
}

const assetSelectFields = `a.id, a.item_id, a.category_id, COALESCE(c.name_path, ''), a.department_id, COALESCE(dept.code, ''), COALESCE(dept.name, ''), a.asset_tag, a.serial_number, COALESCE(a.barcode, ''), a.manufacturer, a.model_name, a.device_type, a.form_factor_u, COALESCE(a.primary_ip, ''), COALESCE(a.primary_mac, ''), COALESCE(a.mgmt_ip, ''), COALESCE(a.mgmt_mac, ''), a.location_id, a.rack_unit_start, a.rack_unit_height, COALESCE(a.rack_face, 'front'), COALESCE(a.is_full_depth, 1), COALESCE(a.specs_json, ''), a.power_watts, a.status, COALESCE(a.condition, 'good'), a.purchase_date, a.purchase_cost, a.warranty_expiry, COALESCE(a.assigned_project, ''), COALESCE(a.assigned_owner, ''), COALESCE(a.notes, ''), a.image_url, a.created_at, a.updated_at`

func (r *AssetRepo) GetByID(ctx context.Context, id string) (*domain.Asset, error) {
	query := `SELECT ` + assetSelectFields + ` FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id WHERE a.id = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, id))
}

func (r *AssetRepo) GetByAssetTag(ctx context.Context, tag string) (*domain.Asset, error) {
	query := `SELECT ` + assetSelectFields + ` FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id WHERE a.asset_tag = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, tag))
}

func (r *AssetRepo) GetBySerialNumber(ctx context.Context, serial string) (*domain.Asset, error) {
	query := `SELECT ` + assetSelectFields + ` FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id WHERE a.serial_number = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, serial))
}

func (r *AssetRepo) GetByBarcode(ctx context.Context, barcode string) (*domain.Asset, error) {
	query := `SELECT ` + assetSelectFields + ` FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id WHERE a.barcode = ? OR a.asset_tag = ? OR a.serial_number = ?`
	return r.scanAsset(r.db.QueryRowContext(ctx, query, barcode, barcode, barcode))
}

func (r *AssetRepo) List(ctx context.Context, filter domain.AssetFilter) ([]domain.Asset, int64, error) {
	var conditions []string
	var args []any

	if filter.Status != nil {
		conditions = append(conditions, "a.status = ?")
		args = append(args, string(*filter.Status))
	}
	if filter.LocationID != nil {
		conditions = append(conditions, "a.location_id = ?")
		args = append(args, *filter.LocationID)
	}
	if filter.DepartmentID != nil && *filter.DepartmentID != "" {
		conditions = append(conditions, "a.department_id = ?")
		args = append(args, *filter.DepartmentID)
	}
	if filter.Manufacturer != nil {
		conditions = append(conditions, "a.manufacturer = ?")
		args = append(args, *filter.Manufacturer)
	}
	if filter.DeviceType != nil {
		conditions = append(conditions, "a.device_type = ?")
		args = append(args, *filter.DeviceType)
	}
	if filter.CategoryID != nil && *filter.CategoryID != "" {
		conditions = append(conditions, "(a.category_id = ? OR a.category_id IN (SELECT id FROM categories WHERE id_path LIKE (SELECT id_path || '%' FROM categories WHERE id = ?)))")
		args = append(args, *filter.CategoryID, *filter.CategoryID)
	}
	if filter.SearchQuery != nil && *filter.SearchQuery != "" {
		like := "%" + *filter.SearchQuery + "%"
		conditions = append(conditions, "(a.asset_tag LIKE ? OR a.serial_number LIKE ? OR a.model_name LIKE ? OR a.primary_ip LIKE ? OR a.barcode LIKE ?)")
		args = append(args, like, like, like, like, like)
	}

	whereClause := ""
	if len(conditions) > 0 {
		whereClause = "WHERE " + strings.Join(conditions, " AND ")
	}

	var count int64
	countQuery := "SELECT COUNT(*) FROM assets a " + whereClause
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
		SELECT ` + assetSelectFields + `
		FROM assets a LEFT JOIN categories c ON a.category_id = c.id LEFT JOIN departments dept ON a.department_id = dept.id ` + whereClause + ` ORDER BY a.created_at DESC LIMIT ? OFFSET ?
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
			category_id = ?, department_id = ?, asset_tag = ?, serial_number = ?, barcode = ?, manufacturer = ?, model_name = ?, device_type = ?,
			form_factor_u = ?, primary_ip = ?, primary_mac = ?, mgmt_ip = ?, mgmt_mac = ?, location_id = ?,
			rack_unit_start = ?, rack_unit_height = ?, rack_face = ?, is_full_depth = ?, specs_json = ?, power_watts = ?,
			status = ?, condition = ?, purchase_date = ?, purchase_cost = ?, warranty_expiry = ?,
			assigned_project = ?, assigned_owner = ?, notes = ?, image_url = ?, updated_at = ?
		WHERE id = ?
	`
	a.UpdatedAt = time.Now().UTC()
	var barcodeVal any = nil
	if a.Barcode != "" {
		barcodeVal = a.Barcode
	}
	_, err := r.db.ExecContext(ctx, query,
		a.CategoryID, a.DepartmentID, a.AssetTag, a.SerialNumber, barcodeVal, a.Manufacturer, a.ModelName, a.DeviceType,
		a.FormFactorU, a.PrimaryIP, a.PrimaryMAC, a.MgmtIP, a.MgmtMAC, a.LocationID,
		a.RackUnitStart, a.RackUnitHeight, a.RackFace, a.IsFullDepth, a.SpecsJSON, a.PowerWatts,
		string(a.Status), a.Condition, a.PurchaseDate, a.PurchaseCost, a.WarrantyExpiry,
		a.AssignedProject, a.AssignedOwner, a.Notes, a.ImageURL, a.UpdatedAt, a.ID,
	)
	return err
}

func (r *AssetRepo) UpdatePhoto(ctx context.Context, id string, imageURL *string) error {
	_, err := r.db.ExecContext(ctx, "UPDATE assets SET image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", imageURL, id)
	return err
}

func (r *AssetRepo) Delete(ctx context.Context, id string) error {
	_, _ = r.db.ExecContext(ctx, "INSERT INTO deleted_records (id, entity_type, entity_id, deleted_at) VALUES (?, 'asset', ?, ?)", uuid.New().String(), id, time.Now().UTC())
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

func (r *AssetRepo) FindExistingItemSerials(ctx context.Context, itemID string, serials []string) ([]string, error) {
	if len(serials) == 0 {
		return nil, nil
	}
	placeholders := make([]string, len(serials))
	args := make([]any, len(serials)+1)
	args[0] = itemID
	for i, s := range serials {
		placeholders[i] = "?"
		args[i+1] = s
	}
	query := "SELECT serial_number FROM assets WHERE item_id = ? AND serial_number IN (" + strings.Join(placeholders, ",") + ")"
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var existing []string
	for rows.Next() {
		var sn string
		if err := rows.Scan(&sn); err == nil {
			existing = append(existing, sn)
		}
	}
	return existing, nil
}

func (r *AssetRepo) CascadeModelSpecs(ctx context.Context, itemID string, manufacturer, modelName, deviceType *string, formFactorU, powerWatts int, isFullDepth bool) error {
	m := ""
	if manufacturer != nil {
		m = *manufacturer
	}
	mn := ""
	if modelName != nil {
		mn = *modelName
	}
	dt := ""
	if deviceType != nil {
		dt = *deviceType
	}
	ffU := formFactorU
	if ffU <= 0 {
		ffU = 1
	}
	query := `
		UPDATE assets SET
			manufacturer = CASE WHEN ? != '' THEN ? ELSE manufacturer END,
			model_name = CASE WHEN ? != '' THEN ? ELSE model_name END,
			device_type = CASE WHEN ? != '' THEN ? ELSE device_type END,
			form_factor_u = ?,
			rack_unit_height = ?,
			power_watts = ?,
			is_full_depth = ?,
			updated_at = CURRENT_TIMESTAMP
		WHERE item_id = ?
	`
	_, err := r.db.ExecContext(ctx, query, m, m, mn, mn, dt, dt, ffU, ffU, powerWatts, isFullDepth, itemID)
	return err
}
