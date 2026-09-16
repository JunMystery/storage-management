package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
)

const DefaultJWTSecret = "super-secret-default-storage-key-change-me"

type Config struct {
	AppEnv         string
	Port           int
	Host           string
	DBDriver       string // "sqlite" or "postgres"
	SQLitePath     string
	PostgresDSN    string
	JWTSecret      string
	TokenTTLHour   int
	AllowedOrigins []string
}

func Load() *Config {
	cfg := &Config{
		AppEnv:       "development",
		Port:         11259,
		Host:         "0.0.0.0",
		DBDriver:     "sqlite",
		SQLitePath:   "./data/storage.db",
		PostgresDSN:  "",
		JWTSecret:    DefaultJWTSecret,
		TokenTTLHour: 1, // 1-hour access token TTL for defense-in-depth
		AllowedOrigins: []string{
			"http://localhost:5173",
			"http://localhost:11259",
			"http://127.0.0.1:5173",
			"http://127.0.0.1:11259",
		},
	}

	if val := os.Getenv("APP_ENV"); val != "" {
		cfg.AppEnv = strings.ToLower(val)
	} else if val := os.Getenv("ENV"); val != "" {
		cfg.AppEnv = strings.ToLower(val)
	}

	if val := os.Getenv("PORT"); val != "" {
		if p, err := strconv.Atoi(val); err == nil {
			cfg.Port = p
		}
	}
	if val := os.Getenv("HOST"); val != "" {
		cfg.Host = val
	}
	if val := os.Getenv("DB_DRIVER"); val != "" {
		cfg.DBDriver = val
	}
	if val := os.Getenv("DB_SQLITE_PATH"); val != "" {
		cfg.SQLitePath = val
	}
	if val := os.Getenv("DB_POSTGRES_DSN"); val != "" {
		cfg.PostgresDSN = val
	}
	if val := os.Getenv("JWT_SECRET"); val != "" {
		cfg.JWTSecret = val
	}
	if val := os.Getenv("TOKEN_TTL_HOURS"); val != "" {
		if ttl, err := strconv.Atoi(val); err == nil && ttl > 0 {
			cfg.TokenTTLHour = ttl
		}
	}
	if val := os.Getenv("CORS_ALLOWED_ORIGINS"); val != "" {
		parts := strings.Split(val, ",")
		var origins []string
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				origins = append(origins, trimmed)
			}
		}
		if len(origins) > 0 {
			cfg.AllowedOrigins = origins
		}
	}

	return cfg
}

func (c *Config) Validate() error {
	if c.AppEnv == "production" {
		if c.JWTSecret == DefaultJWTSecret || len(c.JWTSecret) < 32 {
			return errors.New("JWT_SECRET must be set to a secure key with at least 32 characters in production mode")
		}
	}
	if c.Port <= 0 || c.Port > 65535 {
		return fmt.Errorf("invalid port: %d", c.Port)
	}
	return nil
}
