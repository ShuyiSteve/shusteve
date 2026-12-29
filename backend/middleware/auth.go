package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

const (
	CookieName = "shusteve_token"
	UserIDKey  = "userID"
)

// RequireAdmin rejects a request without a valid session cookie, and passes the
// signed-in user's ID on to the handler.
func RequireAdmin(secret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		cookie, _ := c.Cookie(CookieName)
		var claims jwt.RegisteredClaims
		_, err := jwt.ParseWithClaims(cookie, &claims,
			func(*jwt.Token) (any, error) { return secret, nil },
			jwt.WithValidMethods([]string{"HS256"}), jwt.WithExpirationRequired())
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "sign in first"})
			return
		}
		c.Set(UserIDKey, claims.Subject)
		c.Next()
	}
}
