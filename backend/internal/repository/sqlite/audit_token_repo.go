package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *AuditRepo) CreateShareToken(ctx context.Context, token *domain.AuditShareToken) error {
	query := `
		INSERT INTO audit_share_tokens (
			id, cycle_count_id, token_type, token_hash, raw_token, assigned_user_id, worker_name,
			created_by_user_id, claimed_by_user_id, expires_at, revoked_at, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	token.CreatedAt = now
	token.UpdatedAt = now

	_, err := r.db.ExecContext(ctx, query,
		token.ID, token.CycleCountID, string(token.TokenType), token.TokenHash, token.RawToken,
		token.AssignedUserID, token.WorkerName, token.CreatedByUserID,
		token.ClaimedUserID, token.ExpiresAt, token.RevokedAt, token.CreatedAt, token.UpdatedAt,
	)
	return err
}

func (r *AuditRepo) GetShareTokenByHash(ctx context.Context, tokenHash string) (*domain.AuditShareToken, error) {
	query := `
		SELECT t.id, t.cycle_count_id, t.token_type, t.token_hash, COALESCE(t.raw_token, ''), t.assigned_user_id, COALESCE(u_as.full_name, u_as.username, ''),
		       t.worker_name, t.created_by_user_id, COALESCE(u_cr.full_name, u_cr.username, ''),
		       t.claimed_by_user_id, COALESCE(u_cl.full_name, u_cl.username, ''),
		       t.expires_at, t.revoked_at, t.created_at, t.updated_at
		FROM audit_share_tokens t
		LEFT JOIN users u_as ON t.assigned_user_id = u_as.id
		LEFT JOIN users u_cr ON t.created_by_user_id = u_cr.id
		LEFT JOIN users u_cl ON t.claimed_by_user_id = u_cl.id
		WHERE t.token_hash = ?
	`
	var t domain.AuditShareToken
	var typeStr, rawToken string
	var assignedUID, workerName, claimedUID sql.NullString
	var revokedAt sql.NullTime

	err := r.db.QueryRowContext(ctx, query, tokenHash).Scan(
		&t.ID, &t.CycleCountID, &typeStr, &t.TokenHash, &rawToken,
		&assignedUID, &t.AssignedUserName,
		&workerName, &t.CreatedByUserID, &t.CreatedByName,
		&claimedUID, &t.ClaimedByName,
		&t.ExpiresAt, &revokedAt, &t.CreatedAt, &t.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, err
	}

	t.TokenType = domain.AuditTokenType(typeStr)
	t.RawToken = rawToken
	if assignedUID.Valid {
		t.AssignedUserID = &assignedUID.String
	}
	if workerName.Valid {
		t.WorkerName = &workerName.String
	}
	if claimedUID.Valid {
		t.ClaimedUserID = &claimedUID.String
	}
	if revokedAt.Valid {
		t.RevokedAt = &revokedAt.Time
	}

	return &t, nil
}

func (r *AuditRepo) ListShareTokens(ctx context.Context, cycleCountID string) ([]domain.AuditShareToken, error) {
	query := `
		SELECT t.id, t.cycle_count_id, t.token_type, t.token_hash, COALESCE(t.raw_token, ''), t.assigned_user_id, COALESCE(u_as.full_name, u_as.username, ''),
		       t.worker_name, t.created_by_user_id, COALESCE(u_cr.full_name, u_cr.username, ''),
		       t.claimed_by_user_id, COALESCE(u_cl.full_name, u_cl.username, ''),
		       t.expires_at, t.revoked_at, t.created_at, t.updated_at
		FROM audit_share_tokens t
		LEFT JOIN users u_as ON t.assigned_user_id = u_as.id
		LEFT JOIN users u_cr ON t.created_by_user_id = u_cr.id
		LEFT JOIN users u_cl ON t.claimed_by_user_id = u_cl.id
		WHERE t.cycle_count_id = ?
		ORDER BY t.created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, cycleCountID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tokens []domain.AuditShareToken
	for rows.Next() {
		var t domain.AuditShareToken
		var typeStr, rawToken string
		var assignedUID, workerName, claimedUID sql.NullString
		var revokedAt sql.NullTime

		if err := rows.Scan(
			&t.ID, &t.CycleCountID, &typeStr, &t.TokenHash, &rawToken,
			&assignedUID, &t.AssignedUserName,
			&workerName, &t.CreatedByUserID, &t.CreatedByName,
			&claimedUID, &t.ClaimedByName,
			&t.ExpiresAt, &revokedAt, &t.CreatedAt, &t.UpdatedAt,
		); err != nil {
			return nil, err
		}

		t.TokenType = domain.AuditTokenType(typeStr)
		t.RawToken = rawToken
		if assignedUID.Valid {
			t.AssignedUserID = &assignedUID.String
		}
		if workerName.Valid {
			t.WorkerName = &workerName.String
		}
		if claimedUID.Valid {
			t.ClaimedUserID = &claimedUID.String
		}
		if revokedAt.Valid {
			t.RevokedAt = &revokedAt.Time
		}
		tokens = append(tokens, t)
	}
	return tokens, nil
}

func (r *AuditRepo) RevokeShareToken(ctx context.Context, tokenID string) error {
	query := `UPDATE audit_share_tokens SET revoked_at = ?, updated_at = ? WHERE id = ? AND revoked_at IS NULL`
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, now, now, tokenID)
	return err
}

func (r *AuditRepo) ClaimShareToken(ctx context.Context, tokenID string, claimedByUserID string) error {
	query := `UPDATE audit_share_tokens SET claimed_by_user_id = ?, updated_at = ? WHERE id = ?`
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, claimedByUserID, now, tokenID)
	return err
}

func (r *AuditRepo) RecordScanLog(ctx context.Context, record *domain.AuditScanRecord) error {
	query := `
		INSERT INTO audit_scan_records (
			id, cycle_count_id, cycle_count_item_id, asset_id, item_id,
			scanned_by_type, scanned_by_name, scanned_location_id, counted_qty, barcode, created_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	if record.CreatedAt.IsZero() {
		record.CreatedAt = time.Now().UTC()
	}
	_, err := r.db.ExecContext(ctx, query,
		record.ID, record.CycleCountID, record.CycleCountItemID, record.AssetID, record.ItemID,
		record.ScannedByType, record.ScannedByName, record.ScannedLocationID, record.CountedQty, record.Barcode, record.CreatedAt,
	)
	return err
}

func (r *AuditRepo) ListScanRecords(ctx context.Context, cycleCountID string, limit int) ([]domain.AuditScanRecord, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	query := `
		SELECT id, cycle_count_id, cycle_count_item_id, asset_id, item_id,
		       scanned_by_type, scanned_by_name, scanned_location_id, counted_qty, barcode, created_at
		FROM audit_scan_records
		WHERE cycle_count_id = ?
		ORDER BY created_at DESC
		LIMIT ?
	`
	rows, err := r.db.QueryContext(ctx, query, cycleCountID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var records []domain.AuditScanRecord
	for rows.Next() {
		var rec domain.AuditScanRecord
		var itemID, assetID, cItemID, locID sql.NullString
		if err := rows.Scan(
			&rec.ID, &rec.CycleCountID, &cItemID, &assetID, &itemID,
			&rec.ScannedByType, &rec.ScannedByName, &locID, &rec.CountedQty, &rec.Barcode, &rec.CreatedAt,
		); err != nil {
			return nil, err
		}
		if cItemID.Valid {
			rec.CycleCountItemID = &cItemID.String
		}
		if assetID.Valid {
			rec.AssetID = &assetID.String
		}
		if itemID.Valid {
			rec.ItemID = &itemID.String
		}
		if locID.Valid {
			rec.ScannedLocationID = &locID.String
		}
		records = append(records, rec)
	}
	return records, nil
}
