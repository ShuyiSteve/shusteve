// Package database opens MySQL, creates the tables and the first admin account.
package database

import (
	"errors"
	"fmt"
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"

	"shusteve/backend/config"
	"shusteve/backend/models"
)

// Connect retries because Docker can start the API before MySQL is ready.
func Connect(cfg *config.Config) (db *gorm.DB, err error) {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		cfg.DBUser, cfg.DBPassword, cfg.DBHost, cfg.DBPort, cfg.DBName)
	for range 20 {
		if db, err = gorm.Open(mysql.Open(dsn)); err == nil {
			return db, nil
		}
		log.Println("waiting for MySQL:", err)
		time.Sleep(2 * time.Second)
	}
	return nil, err
}

func Migrate(db *gorm.DB) error {
	return db.AutoMigrate(&models.User{}, &models.Post{}, &models.Photo{})
}

// SeedAdmin creates the admin account on first boot and never touches it again.
func SeedAdmin(db *gorm.DB, cfg *config.Config) error {
	err := db.First(&models.User{}).Error
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}
	if cfg.AdminEmail == "" || cfg.AdminPassword == "" {
		return errors.New("set ADMIN_EMAIL and ADMIN_PASSWORD to create the admin account")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(cfg.AdminPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	return db.Create(&models.User{Email: cfg.AdminEmail, PasswordHash: string(hash)}).Error
}
