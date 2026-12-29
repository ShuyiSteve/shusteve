// Package config reads the settings from environment variables.
package config

import (
	"cmp"
	"errors"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Port          string
	GinMode       string
	DBHost        string
	DBPort        string
	DBUser        string
	DBPassword    string
	DBName        string
	JWTSecret     []byte
	AdminEmail    string
	AdminPassword string
	CookieSecure  bool
	UploadDir     string
}

func Load() (*Config, error) {
	godotenv.Load() // optional: Docker passes real environment variables
	cfg := &Config{
		Port:          env("PORT", "8080"),
		GinMode:       env("GIN_MODE", "debug"),
		DBHost:        env("DB_HOST", "127.0.0.1"),
		DBPort:        env("DB_PORT", "3306"),
		DBUser:        env("DB_USER", "shusteve"),
		DBPassword:    env("DB_PASSWORD", ""),
		DBName:        env("DB_NAME", "shusteve"),
		JWTSecret:     []byte(env("JWT_SECRET", "")),
		AdminEmail:    env("ADMIN_EMAIL", ""),
		AdminPassword: env("ADMIN_PASSWORD", ""),
		CookieSecure:  env("COOKIE_SECURE", "") == "true",
		UploadDir:     env("UPLOAD_DIR", "uploads"),
	}
	// Anyone who guesses this can sign in as the admin.
	if len(cfg.JWTSecret) < 32 {
		return nil, errors.New("JWT_SECRET must be at least 32 characters: openssl rand -base64 48")
	}
	return cfg, nil
}

func env(key, fallback string) string {
	return cmp.Or(os.Getenv(key), fallback)
}
