package main

import (
	"log"

	"github.com/gin-gonic/gin"

	"shusteve/backend/config"
	"shusteve/backend/controllers"
	"shusteve/backend/database"
	"shusteve/backend/routes"
	"shusteve/backend/storage"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

// run builds each part and hands it to the ones that need it.
func run() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	db, err := database.Connect(cfg)
	if err != nil {
		return err
	}
	if err := database.Migrate(db); err != nil {
		return err
	}
	if err := database.SeedAdmin(db, cfg); err != nil {
		return err
	}
	store, err := storage.NewLocal(cfg.UploadDir)
	if err != nil {
		return err
	}

	gin.SetMode(cfg.GinMode)
	r := gin.Default() // includes the logger and panic recovery middleware
	routes.Setup(r, &controllers.App{DB: db, Storage: store, Config: cfg})
	return r.Run(":" + cfg.Port)
}
