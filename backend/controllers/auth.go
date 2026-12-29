package controllers

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"

	"shusteve/backend/middleware"
	"shusteve/backend/models"
)

const sessionTTL = 72 * time.Hour

// noUserHash is checked when the email is unknown, so that answer takes as long
// as a wrong password does.
var noUserHash, _ = bcrypt.GenerateFromPassword(nil, bcrypt.DefaultCost)

func (a *App) Login(c *gin.Context) {
	var in struct{ Email, Password string }
	if err := c.ShouldBindJSON(&in); err != nil {
		fail(c, http.StatusBadRequest, "email and password are required")
		return
	}
	// The same answer for both mistakes, so nobody can test which emails exist.
	var user models.User
	found := a.DB.First(&user, "email = ?", strings.TrimSpace(in.Email)).Error == nil
	hash := noUserHash
	if found {
		hash = []byte(user.PasswordHash)
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(in.Password)) != nil || !found {
		fail(c, http.StatusUnauthorized, "wrong email or password")
		return
	}
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject:   strconv.Itoa(int(user.ID)),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(sessionTTL)),
	}).SignedString(a.Config.JWTSecret)
	if err != nil {
		fail(c, http.StatusInternalServerError, "could not create a session")
		return
	}
	a.setSession(c, token, int(sessionTTL.Seconds()))
	c.JSON(http.StatusOK, user)
}

func (a *App) Logout(c *gin.Context) {
	a.setSession(c, "", -1)
	c.Status(http.StatusNoContent)
}

func (a *App) Me(c *gin.Context) {
	var user models.User
	if err := a.DB.First(&user, "id = ?", c.GetString(middleware.UserIDKey)).Error; err != nil {
		fail(c, http.StatusUnauthorized, "sign in first")
		return
	}
	c.JSON(http.StatusOK, user)
}

// setSession uses an HttpOnly cookie, which scripts on the page cannot read.
func (a *App) setSession(c *gin.Context, token string, maxAge int) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(middleware.CookieName, token, maxAge, "/", "", a.Config.CookieSecure, true)
}
