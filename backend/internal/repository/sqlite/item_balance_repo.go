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
