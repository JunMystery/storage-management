package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

func (r *UserRepo) ListSessions(ctx context.Context, userID string) ([]domain.UserSession, error) {
	query := `
		SELECT id, user_id, user_agent, ip_address, expires_at, revoked_at, created_at
		FROM user_sessions
		WHERE user_id = ? AND (revoked_at IS NULL AND expires_at > datetime('now'))
		ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var sessions []domain.UserSession
	for rows.Next() {
		var s domain.UserSession
		if err := rows.Scan(&s.ID, &s.UserID, &s.UserAgent, &s.IPAddress, &s.ExpiresAt, &s.RevokedAt, &s.CreatedAt); err != nil {
			return nil, err
		}
		sessions = append(sessions, s)
	}
	return sessions, rows.Err()
}

func (r *UserRepo) UpdatePassword(ctx context.Context, userID string, passwordHash string) error {
	_, err := r.db.ExecContext(ctx, "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", passwordHash, time.Now().UTC(), userID)
	return err
}

func (r *UserRepo) RecordFailedLogin(ctx context.Context, userID string, attempts int, lockedUntil *time.Time) error {
	query := `UPDATE users SET failed_login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?`
	_, err := r.db.ExecContext(ctx, query, attempts, lockedUntil, time.Now().UTC(), userID)
	return err
}

func (r *UserRepo) ResetFailedLogins(ctx context.Context, userID string) error {
	now := time.Now().UTC()
	query := `UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE id = ?`
	_, err := r.db.ExecContext(ctx, query, now, now, userID)
	return err
}

func (r *UserRepo) CreateSession(ctx context.Context, s *domain.UserSession) error {
	query := `
		INSERT INTO user_sessions (id, user_id, refresh_token_hash, user_agent, ip_address, expires_at, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	s.CreatedAt = time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, s.ID, s.UserID, s.RefreshTokenHash, s.UserAgent, s.IPAddress, s.ExpiresAt, s.CreatedAt)
	return err
}

func (r *UserRepo) GetSessionByTokenHash(ctx context.Context, hash string) (*domain.UserSession, error) {
	query := `
		SELECT id, user_id, refresh_token_hash, user_agent, ip_address, expires_at, revoked_at, created_at
		FROM user_sessions WHERE refresh_token_hash = ?
	`
	var s domain.UserSession
	err := r.db.QueryRowContext(ctx, query, hash).Scan(&s.ID, &s.UserID, &s.RefreshTokenHash, &s.UserAgent, &s.IPAddress, &s.ExpiresAt, &s.RevokedAt, &s.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	return &s, err
}

func (r *UserRepo) RevokeSession(ctx context.Context, sessionID string) error {
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, "UPDATE user_sessions SET revoked_at = ? WHERE id = ?", now, sessionID)
	return err
}

func (r *UserRepo) RevokeAllUserSessions(ctx context.Context, userID string) error {
	now := time.Now().UTC()
	_, err := r.db.ExecContext(ctx, "UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL", now, userID)
	return err
}

func (r *UserRepo) RevokeOtherUserSessions(ctx context.Context, userID string, currentSessionID string) error {
	now := time.Now().UTC()
	query := "UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL"
	_, err := r.db.ExecContext(ctx, query, now, userID, currentSessionID)
	return err
}

func (r *UserRepo) SetMustChangePassword(ctx context.Context, userID string, mustChange bool) error {
	query := "UPDATE users SET must_change_password = ?, updated_at = ? WHERE id = ?"
	_, err := r.db.ExecContext(ctx, query, mustChange, time.Now().UTC(), userID)
	return err
}
