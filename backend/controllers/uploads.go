package controllers

import (
	"errors"
	"log"
	"net/http"
	"regexp"

	"github.com/gin-gonic/gin"

	"shusteve/backend/models"
	"shusteve/backend/storage"
)

const maxUploadBytes = 10 << 20 // Nginx allows 12 MB to leave room for the rest of the form

var (
	errTooLarge = errors.New("the image is larger than 10 MB")
	uploadURL   = regexp.MustCompile(`/uploads/[A-Za-z0-9._-]+`)
)

func (a *App) AdminCreateUpload(c *gin.Context) {
	url, err := a.saveUpload(c)
	if err != nil {
		failUpload(c, err)
		return
	}
	c.JSON(http.StatusCreated, gin.H{"url": url})
}

// AdminListUploads also says whether a post or photo uses each image.
func (a *App) AdminListUploads(c *gin.Context) {
	used, err := a.usedUploads()
	if err != nil {
		failDB(c, err)
		return
	}
	files, err := a.Storage.List()
	if err != nil {
		log.Println(err)
		fail(c, http.StatusInternalServerError, "could not read the upload folder")
		return
	}
	type row struct {
		storage.File
		Used bool `json:"used"`
	}
	rows := []row{}
	for _, f := range files {
		rows = append(rows, row{f, used[f.URL]})
	}
	c.JSON(http.StatusOK, rows)
}

// AdminDeleteUpload refuses to break a live page unless ?force=true.
func (a *App) AdminDeleteUpload(c *gin.Context) {
	url := storage.URLPrefix + c.Param("name")
	if c.Query("force") != "true" {
		used, err := a.usedUploads()
		if err != nil {
			failDB(c, err)
			return
		}
		if used[url] {
			fail(c, http.StatusConflict, "a post or photo still uses this image")
			return
		}
	}
	if err := a.Storage.Delete(url); err != nil {
		log.Println(err)
		fail(c, http.StatusInternalServerError, "could not delete the image")
		return
	}
	c.Status(http.StatusNoContent)
}

// saveUpload stores the "file" form field and returns its public URL.
func (a *App) saveUpload(c *gin.Context) (string, error) {
	file, header, err := c.Request.FormFile("file")
	if err != nil {
		return "", err
	}
	defer file.Close()
	if header.Size > maxUploadBytes {
		return "", errTooLarge
	}
	return a.Storage.Save(file)
}

// failUpload tells the user about a bad file, and logs our own failures.
func failUpload(c *gin.Context, err error) {
	switch {
	case errors.Is(err, http.ErrMissingFile):
		fail(c, http.StatusBadRequest, "choose an image")
	case errors.Is(err, errTooLarge), errors.Is(err, storage.ErrNotImage), errors.Is(err, storage.ErrDamaged):
		fail(c, http.StatusBadRequest, err.Error())
	default:
		log.Println(err)
		fail(c, http.StatusInternalServerError, "could not save the image")
	}
}

// usedUploads finds every stored image that a cover, a post body or a photo points at.
func (a *App) usedUploads() (map[string]bool, error) {
	var posts []models.Post
	var photos []models.Photo
	if err := errors.Join(a.DB.Find(&posts).Error, a.DB.Find(&photos).Error); err != nil {
		return nil, err
	}
	used := map[string]bool{}
	for _, p := range posts {
		for _, url := range uploadURL.FindAllString(p.CoverImageURL+" "+p.Content, -1) {
			used[url] = true
		}
	}
	for _, p := range photos {
		used[p.ImageURL] = true
	}
	return used, nil
}
