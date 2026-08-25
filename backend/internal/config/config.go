package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port         int
	Host         string
	DBDriver     string // "sqlite" or "postgres"
	SQLitePath   string
	PostgresDSN  string
	JWTSecret    string
	TokenTTLHour int
}

func Load() *Config {
	cfg := &Config{
		Port:         11259,
		Host:         "0.0.0.0",
		DBDriver:     "sqlite",
		SQLitePath:   "./data/storage.db",
		PostgresDSN:  "",
		JWTSecret:    "super-secret-default-storage-key-change-me",
		TokenTTLHour: 72,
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
		if ttl, err := strconv.Atoi(val); err == nil {
			cfg.TokenTTLHour = ttl
		}
	}

	return cfg
}
