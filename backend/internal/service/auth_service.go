package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/golang-jwt/jwt/v5"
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
	User             *domain.User `json:"user"`
}

type JWTClaims struct {
	UserID   string      `json:"sub"`
	Username string      `json:"username"`
	Role     domain.Role `json:"role"`
	jwt.RegisteredClaims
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

	return s.generateTokens(ctx, user, "Setup Wizard", "127.0.0.1")
}

func (s *AuthService) Login(ctx context.Context, usernameOrEmail, password, userAgent, ipAddress string) (*AuthTokens, error) {
	user, err := s.userRepo.GetByUsernameOrEmail(ctx, usernameOrEmail)
	if err != nil {
		return nil, domain.ErrUnauthorized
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
	return s.generateTokens(ctx, user, userAgent, ipAddress)
}

func (s *AuthService) RefreshTokens(ctx context.Context, refreshToken, userAgent, ipAddress string) (*AuthTokens, error) {
	hashBytes := sha256.Sum256([]byte(refreshToken))
	tokenHash := hex.EncodeToString(hashBytes[:])

	session, err := s.userRepo.GetSessionByTokenHash(ctx, tokenHash)
	if err != nil {
		return nil, domain.ErrUnauthorized
	}

	if session.RevokedAt != nil || session.ExpiresAt.Before(time.Now().UTC()) {
		// Token reuse / theft detected: revoke all user sessions
		_ = s.userRepo.RevokeAllUserSessions(ctx, session.UserID)
		return nil, domain.ErrUnauthorized
	}

	_ = s.userRepo.RevokeSession(ctx, session.ID)

	user, err := s.userRepo.GetByID(ctx, session.UserID)
	if err != nil || !user.IsActive {
		return nil, domain.ErrUnauthorized
	}

	return s.generateTokens(ctx, user, userAgent, ipAddress)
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

func (s *AuthService) ValidateAccessToken(tokenString string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return s.jwtSecret, nil
	})
	if err != nil {
		return nil, domain.ErrUnauthorized
	}

	claims, ok := token.Claims.(*JWTClaims)
	if !ok || !token.Valid {
		return nil, domain.ErrUnauthorized
	}
	return claims, nil
}

func (s *AuthService) generateTokens(ctx context.Context, user *domain.User, userAgent, ipAddress string) (*AuthTokens, error) {
	now := time.Now().UTC()
	accessExpiresAt := now.Add(s.tokenTTL)

	claims := JWTClaims{
		UserID:   user.ID,
		Username: user.Username,
		Role:     user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(accessExpiresAt),
			IssuedAt:  jwt.NewNumericDate(now),
			Issuer:    "storage-management-app",
			Subject:   user.ID,
			ID:        uuid.New().String(),
		},
	}

	jwtToken := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	accessToken, err := jwtToken.SignedString(s.jwtSecret)
	if err != nil {
		return nil, fmt.Errorf("failed to sign access token: %w", err)
	}

	rawRefreshToken := uuid.New().String() + "-" + uuid.New().String()
	hashBytes := sha256.Sum256([]byte(rawRefreshToken))
	tokenHash := hex.EncodeToString(hashBytes[:])

	session := &domain.UserSession{
		ID:               uuid.New().String(),
		UserID:           user.ID,
		RefreshTokenHash: tokenHash,
		UserAgent:        userAgent,
		IPAddress:        ipAddress,
		ExpiresAt:        now.Add(7 * 24 * time.Hour),
		CreatedAt:        now,
	}

	if err := s.userRepo.CreateSession(ctx, session); err != nil {
		return nil, fmt.Errorf("failed to persist user session: %w", err)
	}

	return &AuthTokens{
		AccessToken:      accessToken,
		RefreshToken:     rawRefreshToken,
		ExpiresInSeconds: int64(s.tokenTTL.Seconds()),
		User:             user,
	}, nil
}
