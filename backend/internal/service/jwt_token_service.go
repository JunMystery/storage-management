package service

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

type JWTClaims struct {
	UserID      string      `json:"user_id"`
	Username    string      `json:"username"`
	Role        domain.Role `json:"role"`
	Permissions []string    `json:"permissions,omitempty"`
	SessionID   string      `json:"session_id,omitempty"`
	jwt.RegisteredClaims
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

func (s *AuthService) generateTokens(ctx context.Context, user *domain.User, userAgent, ipAddress string, rememberMe bool) (*AuthTokens, error) {
	now := time.Now().UTC()
	accessExpiresAt := now.Add(s.tokenTTL)

	sessionID := uuid.New().String()

	claims := JWTClaims{
		UserID:      user.ID,
		Username:    user.Username,
		Role:        user.Role,
		Permissions: user.Permissions,
		SessionID:   sessionID,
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

	sessionTTL := 24 * time.Hour
	if rememberMe {
		sessionTTL = 30 * 24 * time.Hour
	}

	session := &domain.UserSession{
		ID:               sessionID,
		UserID:           user.ID,
		RefreshTokenHash: tokenHash,
		UserAgent:        userAgent,
		IPAddress:        ipAddress,
		ExpiresAt:        now.Add(sessionTTL),
		CreatedAt:        now,
	}

	if err := s.userRepo.CreateSession(ctx, session); err != nil {
		return nil, fmt.Errorf("failed to persist user session: %w", err)
	}

	return &AuthTokens{
		AccessToken:      accessToken,
		RefreshToken:     rawRefreshToken,
		ExpiresInSeconds: int64(s.tokenTTL.Seconds()),
		SessionID:        sessionID,
		User:             user,
	}, nil
}
