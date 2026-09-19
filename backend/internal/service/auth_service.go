package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
	"golang.org/x/crypto/argon2"
)

type AuthService struct {
	userRepo  domain.UserRepository
	jwtSecret []byte
	tokenTTL  time.Duration
}

type AuthTokens struct {
	AccessToken      string       `json:"access_token"`
	RefreshToken     string       `json:"refresh_token"`
	ExpiresInSeconds int64        `json:"expires_in_seconds"`
	SessionID        string       `json:"session_id,omitempty"`
	User             *domain.User `json:"user"`
}

func NewAuthService(userRepo domain.UserRepository, jwtSecret string, tokenTTLHour int) *AuthService {
	return &AuthService{
		userRepo:  userRepo,
		jwtSecret: []byte(jwtSecret),
		tokenTTL:  time.Duration(tokenTTLHour) * time.Hour,
	}
}

func (s *AuthService) HashPassword(password string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", fmt.Errorf("failed to generate salt: %w", err)
	}

	timeCost := uint32(3)
	memoryCost := uint32(64 * 1024)
	threads := uint8(2)
	keyLen := uint32(32)

	hash := argon2.IDKey([]byte(password), salt, timeCost, memoryCost, threads, keyLen)
	b64Salt := base64.RawStdEncoding.EncodeToString(salt)
	b64Hash := base64.RawStdEncoding.EncodeToString(hash)

	encoded := fmt.Sprintf("$argon2id$v=%d$m=%d,t=%d,p=%d$%s$%s",
		argon2.Version, memoryCost, timeCost, threads, b64Salt, b64Hash)
	return encoded, nil
}

func (s *AuthService) VerifyPassword(password, encodedHash string) bool {
	parts := strings.Split(encodedHash, "$")
	if len(parts) != 6 || parts[1] != "argon2id" {
		return false
	}

	var version int
	var memory, timeCost uint32
	var threads uint8
	if _, err := fmt.Sscanf(parts[2], "v=%d", &version); err != nil {
		return false
	}
	if _, err := fmt.Sscanf(parts[3], "m=%d,t=%d,p=%d", &memory, &timeCost, &threads); err != nil {
		return false
	}

	salt, err := base64.RawStdEncoding.DecodeString(parts[4])
	if err != nil {
		return false
	}
	expectedHash, err := base64.RawStdEncoding.DecodeString(parts[5])
	if err != nil {
		return false
	}

	calculatedHash := argon2.IDKey([]byte(password), salt, timeCost, memory, threads, uint32(len(expectedHash)))
	return subtle.ConstantTimeCompare(expectedHash, calculatedHash) == 1
}

func (s *AuthService) IsSetupCompleted(ctx context.Context) (bool, error) {
	count, err := s.userRepo.Count(ctx)
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

func (s *AuthService) SetupMasterAdmin(ctx context.Context, username, email, password, fullName string) (*AuthTokens, error) {
	completed, err := s.IsSetupCompleted(ctx)
	if err != nil {
		return nil, err
	}
	if completed {
		return nil, domain.ErrSetupAlreadyDone
	}

	hash, err := s.HashPassword(password)
	if err != nil {
		return nil, err
	}

	adminViews := []string{"dashboard", "locations", "assets", "inventory", "procurement", "audits", "scanner"}
	user := &domain.User{
		ID:              uuid.New().String(),
		Username:        username,
		Email:           email,
		PasswordHash:    hash,
		FullName:        fullName,
		Role:            domain.RoleAdmin,
		IsActive:        true,
		PermissionsJSON: `["dashboard","locations","assets","inventory","procurement","audits","scanner"]`,
		AllowedViews:    adminViews,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	return s.generateTokens(ctx, user, "Setup Wizard", "127.0.0.1", true)
}

func (s *AuthService) Login(ctx context.Context, usernameOrEmail, password, userAgent, ipAddress string, rememberMe bool) (*AuthTokens, error) {
	user, err := s.userRepo.GetByUsernameOrEmail(ctx, usernameOrEmail)
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) {
			return nil, domain.ErrUnauthorized
		}
		return nil, err
	}

	if !user.IsActive {
		return nil, domain.ErrForbidden
	}

	if user.LockedUntil != nil && user.LockedUntil.After(time.Now().UTC()) {
		return nil, domain.ErrAccountLocked
	}

	if !s.VerifyPassword(password, user.PasswordHash) {
		newAttempts := user.FailedLoginAttempts + 1
		var lockedUntil *time.Time
		if newAttempts >= 5 {
			lockTime := time.Now().UTC().Add(15 * time.Minute)
			lockedUntil = &lockTime
		}
		_ = s.userRepo.RecordFailedLogin(ctx, user.ID, newAttempts, lockedUntil)
		return nil, domain.ErrUnauthorized
	}

	_ = s.userRepo.ResetFailedLogins(ctx, user.ID)
	return s.generateTokens(ctx, user, userAgent, ipAddress, rememberMe)
}

func (s *AuthService) RefreshTokens(ctx context.Context, refreshToken, userAgent, ipAddress string) (*AuthTokens, error) {
	hashBytes := sha256.Sum256([]byte(refreshToken))
	tokenHash := hex.EncodeToString(hashBytes[:])

	session, err := s.userRepo.GetSessionByTokenHash(ctx, tokenHash)
	if err != nil {
		return nil, domain.ErrUnauthorized
	}

	if session.RevokedAt != nil || session.ExpiresAt.Before(time.Now().UTC()) {
		_ = s.userRepo.RevokeAllUserSessions(ctx, session.UserID)
		return nil, domain.ErrUnauthorized
	}

	_ = s.userRepo.RevokeSession(ctx, session.ID)

	user, err := s.userRepo.GetByID(ctx, session.UserID)
	if err != nil || !user.IsActive {
		return nil, domain.ErrUnauthorized
	}

	rememberMe := session.ExpiresAt.Sub(session.CreatedAt) > 48*time.Hour
	return s.generateTokens(ctx, user, userAgent, ipAddress, rememberMe)
}

func (s *AuthService) Logout(ctx context.Context, refreshToken string) error {
	hashBytes := sha256.Sum256([]byte(refreshToken))
	tokenHash := hex.EncodeToString(hashBytes[:])
	session, err := s.userRepo.GetSessionByTokenHash(ctx, tokenHash)
	if err != nil {
		return nil
	}
	return s.userRepo.RevokeSession(ctx, session.ID)
}

func (s *AuthService) ChangePassword(ctx context.Context, userID, currentPassword, newPassword string, revokeOtherSessions bool, currentSessionID, userAgent, ipAddress string) (*AuthTokens, error) {
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if !s.VerifyPassword(currentPassword, user.PasswordHash) {
		return nil, errors.New("current password is incorrect")
	}
	if len(newPassword) < 8 {
		return nil, errors.New("password must be at least 8 characters")
	}
	hasUpper, hasLower, hasDigit, hasSymbol := false, false, false, false
	for _, ch := range newPassword {
		switch {
		case ch >= 'A' && ch <= 'Z':
			hasUpper = true
		case ch >= 'a' && ch <= 'z':
			hasLower = true
		case ch >= '0' && ch <= '9':
			hasDigit = true
		default:
			hasSymbol = true
		}
	}
	if !hasUpper || !hasLower || !hasDigit || !hasSymbol {
		return nil, errors.New("password must include uppercase, lowercase, number, and symbol")
	}

	newHash, err := s.HashPassword(newPassword)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}
	if err := s.userRepo.UpdatePassword(ctx, userID, newHash); err != nil {
		return nil, err
	}
	_ = s.userRepo.SetMustChangePassword(ctx, userID, false)

	tokens, err := s.generateTokens(ctx, user, userAgent, ipAddress, true)
	if err != nil {
		return nil, err
	}

	if revokeOtherSessions {
		_ = s.userRepo.RevokeOtherUserSessions(ctx, userID, tokens.SessionID)
	}
	if currentSessionID != "" && currentSessionID != tokens.SessionID {
		_ = s.userRepo.RevokeSession(ctx, currentSessionID)
	}

	user.MustChangePassword = false
	tokens.User = user
	return tokens, nil
}
