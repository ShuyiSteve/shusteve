// Package controllers holds the HTTP handlers.
package controllers

import (
	"errors"
	"log"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"shusteve/backend/config"
	"shusteve/backend/storage"
)

// App holds what the handlers share.
type App struct {
	DB      *gorm.DB
	Storage *storage.Local
	Config  *config.Config
}

func fail(c *gin.Context, status int, message string) {
	c.JSON(status, gin.H{"error": message})
}

// failDB answers 404 for a missing row, and logs anything else as a 500.
func failDB(c *gin.Context, err error) {
	if errors.Is(err, gorm.ErrRecordNotFound) {
		fail(c, http.StatusNotFound, "not found")
		return
	}
	log.Println(err)
	fail(c, http.StatusInternalServerError, "database error")
}

// paramID returns 0, which matches no row, unless :id is a plain number.
// MySQL itself would read "1abc" as 1.
func paramID(c *gin.Context) uint64 {
	id, _ := strconv.ParseUint(c.Param("id"), 10, 64)
	return id
}
