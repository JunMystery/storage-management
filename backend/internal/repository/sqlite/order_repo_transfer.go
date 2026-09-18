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

func (r *OrderRepo) CreateTransfer(ctx context.Context, t *domain.Transfer) error {
	if t.ID == "" {
		t.ID = uuid.NewString()
	}
	if t.TransferNumber == "" {
		t.TransferNumber = fmt.Sprintf("TRF-%d", time.Now().UnixNano()/1e6)
	}
	t.CreatedAt = time.Now().UTC()
	if t.Status == "" {
		t.Status = domain.TransferStatusCompleted
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO transfers (
			id, transfer_number, source_location_id, dest_location_id,
			source_department_id, dest_department_id, transfer_type,
			status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, reason, created_at, completed_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	tt := t.TransferType
	if tt == "" {
		tt = "intra_dept"
	}
	_, err = tx.ExecContext(ctx, query,
		t.ID, t.TransferNumber, t.SourceLocationID, t.DestLocationID,
		t.SourceDepartmentID, t.DestDepartmentID, tt,
		t.Status, t.RequestedByUserID, t.TransferredByUserID, t.ApprovedByUserID,
		t.Reason, t.CreatedAt, t.CompletedAt,
	)
	if err != nil {
		return err
	}

	for i := range t.Items {
		item := &t.Items[i]
		if item.ID == "" {
			item.ID = uuid.NewString()
		}
		item.TransferID = t.ID
		item.CreatedAt = t.CreatedAt

		itemQuery := `
			INSERT INTO transfer_items (id, transfer_id, entity_type, asset_id, item_id, source_location_id, dest_location_id, quantity, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		`
		_, err = tx.ExecContext(ctx, itemQuery,
			item.ID, item.TransferID, item.EntityType, item.AssetID, item.ItemID,
			item.SourceLocationID, item.DestLocationID, item.Quantity, item.CreatedAt,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *OrderRepo) GetTransferByID(ctx context.Context, id string) (*domain.Transfer, error) {
	query := `
		SELECT id, transfer_number, source_location_id, dest_location_id,
		       source_department_id, dest_department_id, COALESCE(transfer_type, 'intra_dept'),
		       status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, COALESCE(reason, ''), created_at, completed_at
		FROM transfers
		WHERE id = ? OR transfer_number = ?
	`
	var t domain.Transfer
	var sDept, dDept sql.NullString
	err := r.db.QueryRowContext(ctx, query, id, id).Scan(
		&t.ID, &t.TransferNumber, &t.SourceLocationID, &t.DestLocationID,
		&sDept, &dDept, &t.TransferType,
		&t.Status, &t.RequestedByUserID, &t.TransferredByUserID, &t.ApprovedByUserID,
		&t.Reason, &t.CreatedAt, &t.CompletedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if sDept.Valid {
		t.SourceDepartmentID = &sDept.String
	}
	if dDept.Valid {
		t.DestDepartmentID = &dDept.String
	}

	itemsQuery := `
		SELECT ti.id, ti.transfer_id, ti.entity_type, ti.asset_id, ti.item_id, ti.source_location_id, ti.dest_location_id, ti.quantity, ti.created_at,
		       COALESCE(a.asset_tag, i.sku, '') as identifier,
		       COALESCE(a.model_name, i.name, '') as name,
		       COALESCE(sloc.name, '') as source_location_name,
		       COALESCE(dloc.name, '') as dest_location_name
		FROM transfer_items ti
		LEFT JOIN assets a ON ti.asset_id = a.id
		LEFT JOIN items i ON ti.item_id = i.id
		LEFT JOIN locations sloc ON ti.source_location_id = sloc.id
		LEFT JOIN locations dloc ON ti.dest_location_id = dloc.id
		WHERE ti.transfer_id = ?
		ORDER BY ti.created_at ASC
	`
	rows, err := r.db.QueryContext(ctx, itemsQuery, t.ID)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var it domain.TransferItem
			if err := rows.Scan(
				&it.ID, &it.TransferID, &it.EntityType, &it.AssetID, &it.ItemID,
				&it.SourceLocationID, &it.DestLocationID, &it.Quantity, &it.CreatedAt,
				&it.Identifier, &it.Name, &it.SourceLocationName, &it.DestLocationName,
			); err == nil {
				t.Items = append(t.Items, it)
			}
		}
	}

	return &t, nil
}

func (r *OrderRepo) UpdateTransferStatus(ctx context.Context, id string, status domain.TransferStatus, completedAt *time.Time) error {
	query := `UPDATE transfers SET status = ?, completed_at = ? WHERE id = ?`
	res, err := r.db.ExecContext(ctx, query, status, completedAt, id)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *OrderRepo) ListPendingDeptTransfers(ctx context.Context, destDeptID string) ([]domain.Transfer, error) {
	query := `
		SELECT id, transfer_number, source_location_id, dest_location_id,
		       source_department_id, dest_department_id, COALESCE(transfer_type, 'cross_dept'),
		       status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, COALESCE(reason, ''), created_at, completed_at
		FROM transfers
		WHERE status = 'pending_acceptance' AND (? = '' OR dest_department_id = ?)
		ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, destDeptID, destDeptID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Transfer
	for rows.Next() {
		var t domain.Transfer
		var sDept, dDept sql.NullString
		if err := rows.Scan(
			&t.ID, &t.TransferNumber, &t.SourceLocationID, &t.DestLocationID,
			&sDept, &dDept, &t.TransferType,
			&t.Status, &t.RequestedByUserID, &t.TransferredByUserID, &t.ApprovedByUserID,
			&t.Reason, &t.CreatedAt, &t.CompletedAt,
		); err != nil {
			return nil, err
		}
		if sDept.Valid {
			t.SourceDepartmentID = &sDept.String
		}
		if dDept.Valid {
			t.DestDepartmentID = &dDept.String
		}
		list = append(list, t)
	}
	return list, nil
}
