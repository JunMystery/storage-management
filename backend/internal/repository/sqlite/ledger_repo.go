package sqlite

import (
	"context"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type LedgerRepo struct {
	db *DB
}

func NewLedgerRepo(db *DB) *LedgerRepo {
	return &LedgerRepo{db: db}
}

func (r *LedgerRepo) Record(ctx context.Context, e *domain.MovementLedgerEntry) error {
	if e.Timestamp.IsZero() {
		e.Timestamp = time.Now().UTC()
	}

	if strings.TrimSpace(e.ReferenceTicket) == "" {
		// Calculate next sequence count for the current calendar date
		dateStr := e.Timestamp.Format("2006-01-02")
		var dayCount int64
		countQuery := `SELECT COUNT(*) FROM movement_ledger WHERE date(timestamp) = date(?)`
		if err := r.db.QueryRowContext(ctx, countQuery, dateStr).Scan(&dayCount); err != nil {
			// If error, fall back to 1
			dayCount = 0
		}
		e.ReferenceTicket = domain.GenerateTransactionCode(e.MovementType, e.Timestamp, dayCount+1)
	}

	query := `
		INSERT INTO movement_ledger (
			id, movement_type, asset_id, item_id, source_location_id, dest_location_id,
			quantity, order_id, transfer_id, invoice_id, reference_ticket,
			performed_by_user_id, notes, timestamp
		) VALUES (
			?, ?, ?, ?, ?, ?,
			?, ?, ?, ?, ?,
			?, ?, ?
		)
	`
	_, err := r.db.ExecContext(ctx, query,
		e.ID, string(e.MovementType), e.AssetID, e.ItemID, e.SourceLocationID, e.DestLocationID,
		e.Quantity, e.OrderID, e.TransferID, e.InvoiceID, e.ReferenceTicket,
		e.PerformedBy, e.Notes, e.Timestamp,
	)
	return err
}

func (r *LedgerRepo) List(ctx context.Context, filter domain.LedgerFilter) ([]domain.MovementLedgerEntry, int64, error) {
	var conditions []string
	var args []any

	if filter.AssetID != nil {
		conditions = append(conditions, "l.asset_id = ?")
		args = append(args, *filter.AssetID)
	}
	if filter.ItemID != nil {
		conditions = append(conditions, "l.item_id = ?")
		args = append(args, *filter.ItemID)
	}
	if filter.MovementType != nil {
		conditions = append(conditions, "l.movement_type = ?")
		args = append(args, string(*filter.MovementType))
	}
	if filter.UserID != nil {
		conditions = append(conditions, "l.performed_by_user_id = ?")
		args = append(args, *filter.UserID)
	}
	if filter.StartDate != nil {
		conditions = append(conditions, "l.timestamp >= ?")
		args = append(args, *filter.StartDate)
	}
	if filter.EndDate != nil {
		conditions = append(conditions, "l.timestamp <= ?")
		args = append(args, *filter.EndDate)
	}

	whereClause := ""
	if len(conditions) > 0 {
		whereClause = "WHERE " + strings.Join(conditions, " AND ")
	}

	var count int64
	countQuery := "SELECT COUNT(*) FROM movement_ledger l " + whereClause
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
		` + whereClause + `
		ORDER BY l.timestamp DESC LIMIT ? OFFSET ?
	`
	argsWithLimit := append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, dataQuery, argsWithLimit...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var list []domain.MovementLedgerEntry
	for rows.Next() {
		var e domain.MovementLedgerEntry
		var mTypeStr string
		err := rows.Scan(
			&e.ID, &mTypeStr, &e.AssetID, &e.ItemID, &e.SourceLocationID, &e.DestLocationID,
			&e.Quantity, &e.OrderID, &e.TransferID, &e.InvoiceID, &e.ReferenceTicket,
			&e.PerformedBy, &e.Notes, &e.Timestamp,
			&e.UserName, &e.AssetTag, &e.ItemSKU, &e.SourceNamePath, &e.DestNamePath,
		)
		if err != nil {
			return nil, 0, err
		}
		e.MovementType = domain.MovementType(mTypeStr)
		list = append(list, e)
	}
	return list, count, nil
}

func (r *LedgerRepo) GetRecent(ctx context.Context, limit int) ([]domain.MovementLedgerEntry, error) {
	filter := domain.LedgerFilter{Limit: limit}
	entries, _, err := r.List(ctx, filter)
	return entries, err
}
