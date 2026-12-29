package controllers

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"shusteve/backend/models"
)

func (a *App) ListPosts(c *gin.Context) {
	posts := []models.Post{}
	if err := a.DB.Order("created_at DESC").Find(&posts, "published").Error; err != nil {
		failDB(c, err)
		return
	}
	c.JSON(http.StatusOK, posts)
}

func (a *App) GetPost(c *gin.Context) {
	var post models.Post
	if err := a.DB.First(&post, "slug = ? AND published", c.Param("slug")).Error; err != nil {
		failDB(c, err)
		return
	}
	c.JSON(http.StatusOK, post)
}

// AdminListPosts includes drafts.
func (a *App) AdminListPosts(c *gin.Context) {
	posts := []models.Post{}
	if err := a.DB.Order("created_at DESC").Find(&posts).Error; err != nil {
		failDB(c, err)
		return
	}
	c.JSON(http.StatusOK, posts)
}

func (a *App) AdminCreatePost(c *gin.Context) {
	a.savePost(c, &models.Post{}, http.StatusCreated)
}

func (a *App) AdminUpdatePost(c *gin.Context) {
	var post models.Post
	if err := a.DB.First(&post, "id = ?", paramID(c)).Error; err != nil {
		failDB(c, err)
		return
	}
	a.savePost(c, &post, http.StatusOK)
}

func (a *App) AdminDeletePost(c *gin.Context) {
	if err := a.DB.Delete(&models.Post{}, "id = ?", paramID(c)).Error; err != nil {
		failDB(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

// savePost copies the request into post and stores it, for create and update alike.
func (a *App) savePost(c *gin.Context, post *models.Post, status int) {
	var in struct {
		Title         string
		Slug          string
		Description   string
		Content       string
		CoverImageURL string
		Category      string
		Published     bool
	}
	if err := c.ShouldBindJSON(&in); err != nil || strings.TrimSpace(in.Title) == "" {
		fail(c, http.StatusBadRequest, "title is required")
		return
	}
	post.Title = strings.TrimSpace(in.Title)
	post.Slug = a.chooseSlug(in.Slug, post)
	post.Description = strings.TrimSpace(in.Description)
	post.Content = in.Content
	post.CoverImageURL = strings.TrimSpace(in.CoverImageURL)
	post.Category = strings.TrimSpace(in.Category)
	post.Published = in.Published

	if err := a.DB.Save(post).Error; err != nil {
		failDB(c, err)
		return
	}
	c.JSON(status, post)
}
