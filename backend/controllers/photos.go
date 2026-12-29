package controllers

import (
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"shusteve/backend/models"
)

func (a *App) ListPhotos(c *gin.Context) {
	photos := []models.Photo{}
	if err := a.DB.Order("taken_at DESC, created_at DESC").Find(&photos).Error; err != nil {
		failDB(c, err)
		return
	}
	c.JSON(http.StatusOK, photos)
}

func (a *App) AdminCreatePhoto(c *gin.Context) {
	url, err := a.saveUpload(c)
	if err != nil {
		failUpload(c, err)
		return
	}
	a.savePhoto(c, &models.Photo{ImageURL: url}, http.StatusCreated)
}

// AdminUpdatePhoto keeps the current image when no new one is sent.
func (a *App) AdminUpdatePhoto(c *gin.Context) {
	var photo models.Photo
	if err := a.DB.First(&photo, "id = ?", paramID(c)).Error; err != nil {
		failDB(c, err)
		return
	}
	oldURL := photo.ImageURL
	url, err := a.saveUpload(c)
	if err == nil {
		photo.ImageURL = url
	} else if !errors.Is(err, http.ErrMissingFile) {
		failUpload(c, err)
		return
	}
	// Delete the old image only once the row is safe, so a failed save cannot lose it.
	if a.savePhoto(c, &photo, http.StatusOK) && photo.ImageURL != oldURL {
		a.deleteUpload(oldURL)
	}
}

func (a *App) AdminDeletePhoto(c *gin.Context) {
	var photo models.Photo
	if err := a.DB.First(&photo, "id = ?", paramID(c)).Error; err != nil {
		failDB(c, err)
		return
	}
	if err := a.DB.Delete(&photo).Error; err != nil {
		failDB(c, err)
		return
	}
	a.deleteUpload(photo.ImageURL)
	c.Status(http.StatusNoContent)
}

// savePhoto fills in the form fields, stores the photo and reports whether it worked.
func (a *App) savePhoto(c *gin.Context, photo *models.Photo, status int) bool {
	photo.Title = strings.TrimSpace(c.PostForm("title"))
	photo.Description = strings.TrimSpace(c.PostForm("description"))
	photo.Location = strings.TrimSpace(c.PostForm("location"))
	photo.TakenAt = nil
	if t, err := time.Parse(time.DateOnly, c.PostForm("takenAt")); err == nil {
		photo.TakenAt = &t
	}
	if err := a.DB.Save(photo).Error; err != nil {
		failDB(c, err)
		return false
	}
	c.JSON(status, photo)
	return true
}

// deleteUpload only logs a failure: the row is already gone, and the Images page
// still lists the leftover file.
func (a *App) deleteUpload(url string) {
	if err := a.Storage.Delete(url); err != nil {
		log.Println(err)
	}
}
