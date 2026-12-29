package routes

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"shusteve/backend/controllers"
	"shusteve/backend/middleware"
)

func Setup(r *gin.Engine, app *controllers.App) {
	requireAdmin := middleware.RequireAdmin(app.Config.JWTSecret)

	r.Static("/uploads", app.Config.UploadDir)

	api := r.Group("/api")
	api.GET("/health", func(c *gin.Context) { c.JSON(http.StatusOK, gin.H{"status": "ok"}) })
	api.GET("/posts", app.ListPosts)
	api.GET("/posts/:slug", app.GetPost)
	api.GET("/photos", app.ListPhotos)

	auth := api.Group("/auth")
	auth.POST("/login", app.Login)
	auth.POST("/logout", app.Logout)
	auth.GET("/me", requireAdmin, app.Me)

	admin := api.Group("/admin", requireAdmin)
	admin.GET("/posts", app.AdminListPosts)
	admin.POST("/posts", app.AdminCreatePost)
	admin.PUT("/posts/:id", app.AdminUpdatePost)
	admin.DELETE("/posts/:id", app.AdminDeletePost)

	admin.POST("/photos", app.AdminCreatePhoto)
	admin.PUT("/photos/:id", app.AdminUpdatePhoto)
	admin.DELETE("/photos/:id", app.AdminDeletePhoto)

	admin.GET("/uploads", app.AdminListUploads)
	admin.POST("/uploads", app.AdminCreateUpload)
	admin.DELETE("/uploads/:name", app.AdminDeleteUpload)
}
