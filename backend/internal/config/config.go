package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

// Config menyimpan seluruh konfigurasi runtime yang dibaca dari environment.
type Config struct {
	Env             string
	HTTPAddr        string
	DatabaseURL     string
	JWTSecret       string
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration
	FrontendOrigin  string
	// TrustProxy mengizinkan pembacaan X-Forwarded-For untuk rate limit.
	// Aktifkan hanya jika backend berada di balik reverse proxy tepercaya.
	TrustProxy bool

	GeminiAPIKey string
	GeminiModel  string
}

// Load membaca environment variable dan memvalidasi nilai yang wajib ada.
func Load() (*Config, error) {
	cfg := &Config{
		Env:                 env("APP_ENV", "development"),
		HTTPAddr:            env("HTTP_ADDR", ":8080"),
		DatabaseURL:         os.Getenv("DATABASE_URL"),
		JWTSecret:           os.Getenv("JWT_SECRET"),
		AccessTokenTTL:      envDuration("ACCESS_TOKEN_TTL", 15*time.Minute),
		RefreshTokenTTL:     envDuration("REFRESH_TOKEN_TTL", 30*24*time.Hour),
		FrontendOrigin:      env("FRONTEND_ORIGIN", "http://localhost:3000"),
		TrustProxy:   envBool("TRUST_PROXY", false),
		GeminiAPIKey: os.Getenv("GEMINI_API_KEY"),
		GeminiModel:  env("GEMINI_MODEL", "gemini-3-flash-preview"),
	}

	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("config: DATABASE_URL wajib diisi")
	}
	if len(cfg.JWTSecret) < 32 {
		return nil, fmt.Errorf("config: JWT_SECRET wajib diisi minimal 32 karakter")
	}
	if cfg.AccessTokenTTL <= 0 || cfg.RefreshTokenTTL <= cfg.AccessTokenTTL {
		return nil, fmt.Errorf("config: durasi token tidak valid")
	}
	return cfg, nil
}

func (c *Config) IsProduction() bool { return c.Env == "production" }

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func envBool(key string, fallback bool) bool {
	switch strings.ToLower(strings.TrimSpace(os.Getenv(key))) {
	case "1", "true", "yes", "on":
		return true
	case "0", "false", "no", "off":
		return false
	}
	return fallback
}

func envDuration(key string, fallback time.Duration) time.Duration {
	raw := os.Getenv(key)
	if raw == "" {
		return fallback
	}
	if d, err := time.ParseDuration(raw); err == nil {
		return d
	}
	if secs, err := strconv.Atoi(raw); err == nil {
		return time.Duration(secs) * time.Second
	}
	return fallback
}
