package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

func (r *ItemRepo) GetBalance(ctx context.Context, itemID, locationID string) (*domain.ConsumableBalance, error) {
	return r.GetBalanceDept(ctx, itemID, locationID, nil)
}

func (r *ItemRepo) GetBalanceDept(ctx context.Context, itemID, locationID string, departmentID *string) (*domain.ConsumableBalance, error) {
	var query string
	var row *sql.Row
	if departmentID != nil && *departmentID != "" {
		query = `SELECT id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved, updated_at FROM consumable_balances WHERE item_id = ? AND location_id = ? AND department_id = ?`
		row = r.db.QueryRowContext(ctx, query, itemID, locationID, *departmentID)
	} else {
		query = `SELECT id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved, updated_at FROM consumable_balances WHERE item_id = ? AND location_id = ? LIMIT 1`
		row = r.db.QueryRowContext(ctx, query, itemID, locationID)
	}

	var b domain.ConsumableBalance
	var deptID sql.NullString
	err := row.Scan(&b.ID, &b.ItemID, &b.LocationID, &deptID, &b.QuantityOnHand, &b.QuantityReserved, &b.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return &domain.ConsumableBalance{
			ID:               "",
			ItemID:           itemID,
			LocationID:       locationID,
			DepartmentID:     departmentID,
			QuantityOnHand:   0,
			QuantityReserved: 0,
		}, nil
	}
	if err != nil {
		return nil, err
	}
	if deptID.Valid {
		b.DepartmentID = &deptID.String
	}
	return &b, nil
}

func (r *ItemRepo) GetTopStockBalance(ctx context.Context, itemID string) (*domain.ConsumableBalance, error) {
	query := `
		SELECT id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved, updated_at
		FROM consumable_balances
		WHERE item_id = ? AND quantity_on_hand > 0
		ORDER BY quantity_on_hand DESC
		LIMIT 1
	`
	var b domain.ConsumableBalance
	var deptID sql.NullString
	err := r.db.QueryRowContext(ctx, query, itemID).Scan(&b.ID, &b.ItemID, &b.LocationID, &deptID, &b.QuantityOnHand, &b.QuantityReserved, &b.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if deptID.Valid {
		b.DepartmentID = &deptID.String
	}
	return &b, nil
}

func (r *ItemRepo) SetBalance(ctx context.Context, itemID, locationID string, onHand, reserved float64) error {
	now := time.Now().UTC()
	var existingID string
	err := r.db.QueryRowContext(ctx, `SELECT id FROM consumable_balances WHERE item_id = ? AND location_id = ? LIMIT 1`, itemID, locationID).Scan(&existingID)
	if err == nil {
		_, err = r.db.ExecContext(ctx, `UPDATE consumable_balances SET quantity_on_hand = ?, quantity_reserved = ?, updated_at = ? WHERE id = ?`, onHand, reserved, now, existingID)
		return err
	}
	if errors.Is(err, sql.ErrNoRows) {
		_, err = r.db.ExecContext(ctx, `INSERT INTO consumable_balances (id, item_id, location_id, quantity_on_hand, quantity_reserved, updated_at) VALUES (?, ?, ?, ?, ?, ?)`, uuid.New().String(), itemID, locationID, onHand, reserved, now)
		return err
	}
	return err
}

func (r *ItemRepo) AdjustBalance(ctx context.Context, itemID, locationID string, deltaOnHand float64) error {
	return r.AdjustBalanceDept(ctx, itemID, locationID, nil, deltaOnHand)
}

func (r *ItemRepo) AdjustBalanceDept(ctx context.Context, itemID, locationID string, departmentID *string, deltaOnHand float64) error {
	now := time.Now().UTC()
	var existingID string
	var err error

	if departmentID != nil && *departmentID != "" {
		err = r.db.QueryRowContext(ctx, `SELECT id FROM consumable_balances WHERE item_id = ? AND location_id = ? AND department_id = ?`, itemID, locationID, *departmentID).Scan(&existingID)
	} else {
		err = r.db.QueryRowContext(ctx, `SELECT id FROM consumable_balances WHERE item_id = ? AND location_id = ? LIMIT 1`, itemID, locationID).Scan(&existingID)
	}

	if err == nil {
		// Row exists
		if deltaOnHand < 0 {
			res, updateErr := r.db.ExecContext(ctx, `UPDATE consumable_balances SET quantity_on_hand = quantity_on_hand + ?, updated_at = ? WHERE id = ? AND (quantity_on_hand + ?) >= -0.0001`, deltaOnHand, now, existingID, deltaOnHand)
			if updateErr != nil {
				return updateErr
			}
			rows, _ := res.RowsAffected()
			if rows == 0 {
				return domain.ErrInsufficientBalance
			}
			return nil
		}
		_, updateErr := r.db.ExecContext(ctx, `UPDATE consumable_balances SET quantity_on_hand = quantity_on_hand + ?, updated_at = ? WHERE id = ?`, deltaOnHand, now, existingID)
		return updateErr
	}

	if errors.Is(err, sql.ErrNoRows) {
		if deltaOnHand < 0 {
			return domain.ErrInsufficientBalance
		}
		_, insertErr := r.db.ExecContext(ctx, `INSERT INTO consumable_balances (id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?)`, uuid.New().String(), itemID, locationID, departmentID, deltaOnHand, now)
		return insertErr
	}

	return err
}
