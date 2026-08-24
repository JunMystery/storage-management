package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type UserRepo struct {
	db *DB
}

func NewUserRepo(db *DB) *UserRepo {
	return &UserRepo{db: db}
}

func (r *UserRepo) Create(ctx context.Context, u *domain.User) error {
	query := `
		INSERT INTO users (id, username, email, password_hash, full_name, role, is_active, failed_login_attempts, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	now := time.Now().UTC()
	u.CreatedAt = now
	u.UpdatedAt = now
	_, err := r.db.ExecContext(ctx, query, u.ID, u.Username, u.Email, u.PasswordHash, u.FullName, string(u.Role), u.IsActive, u.FailedLoginAttempts, u.CreatedAt, u.UpdatedAt)
	return err
}

func (r *UserRepo) GetByID(ctx context.Context, id string) (*domain.User, error) {
	query := `
		SELECT id, username, email, password_hash, full_name, role, is_active, failed_login_attempts, locked_until, last_login_at, created_at, updated_at
		FROM users WHERE id = ?
	`
	var u domain.User
	var roleStr string
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&u.ID, &u.Username, &u.Email, &u.PasswordHash, &u.FullName, &roleStr,
		&u.IsActive, &u.FailedLoginAttempts, &u.LockedUntil, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	u.Role = domain.Role(roleStr)
	return &u, err
}

func (r *UserRepo) GetByUsernameOrEmail(ctx context.Context, identifier string) (*domain.User, error) {
	query := `
		SELECT id, username, email, password_hash, full_name, role, is_active, failed_login_attempts, locked_until, last_login_at, created_at, updated_at
		FROM users WHERE username = ? OR email = ?
	`
	var u domain.User
	var roleStr string
	err := r.db.QueryRowContext(ctx, query, identifier, identifier).Scan(
		&u.ID, &u.Username, &u.Email, &u.PasswordHash, &u.FullName, &roleStr,
		&u.IsActive, &u.FailedLoginAttempts, &u.LockedUntil, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	u.Role = domain.Role(roleStr)
	return &u, err
}

func (r *UserRepo) Count(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM users").Scan(&count)
	return count, err
}

func (r *UserRepo) Update(ctx context.Context, u *domain.User) error {
	query := `
		UPDATE users
		SET username = ?, email = ?, full_name = ?, role = ?, is_active = ?, updated_at = ?
		WHERE id = ?
	`
	u.UpdatedAt = time.Now().UTC()
	_, err := r.db.ExecContext(ctx, query, u.Username, u.Email, u.FullName, string(u.Role), u.IsActive, u.UpdatedAt, u.ID)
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
