package config_test

import (
	"os"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/config"
)

func TestConfig_Defaults(t *testing.T) {
	_ = os.Unsetenv("APP_ENV")
	_ = os.Unsetenv("JWT_SECRET")
	_ = os.Unsetenv("TOKEN_TTL_HOURS")

	cfg := config.Load()
	if cfg.AppEnv != "development" {
		t.Errorf("expected default AppEnv to be development, got %s", cfg.AppEnv)
	}
	if cfg.TokenTTLHour != 1 {
		t.Errorf("expected default TokenTTLHour to be 1, got %d", cfg.TokenTTLHour)
	}
	if cfg.JWTSecret != config.DefaultJWTSecret {
		t.Errorf("expected default JWTSecret to match DefaultJWTSecret")
	}
	if err := cfg.Validate(); err != nil {
		t.Errorf("expected default dev config to pass validation, got err: %v", err)
	}
}

func TestConfig_ProductionValidation(t *testing.T) {
	// 1. Production with default secret must fail
	cfg := &config.Config{
		AppEnv:    "production",
		Port:      8080,
		JWTSecret: config.DefaultJWTSecret,
	}
	if err := cfg.Validate(); err == nil {
		t.Error("expected error when validating production config with default JWT secret, got nil")
	}

	// 2. Production with short secret (< 32 chars) must fail
	cfg.JWTSecret = "short-secret"
	if err := cfg.Validate(); err == nil {
		t.Error("expected error when validating production config with short JWT secret, got nil")
	}

	// 3. Production with strong secret (>= 32 chars) must succeed
	cfg.JWTSecret = "a-very-strong-and-secure-production-secret-key-12345"
	if err := cfg.Validate(); err != nil {
		t.Errorf("expected strong production secret to pass validation, got err: %v", err)
	}
}
