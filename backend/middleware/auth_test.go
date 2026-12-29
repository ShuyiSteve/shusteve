package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func sign(secret string, expires time.Duration) string {
	token, _ := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject: "1", ExpiresAt: jwt.NewNumericDate(time.Now().Add(expires)),
	}).SignedString([]byte(secret))
	return token
}

func TestRequireAdmin(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.GET("/", RequireAdmin([]byte("secret")), func(c *gin.Context) { c.String(200, c.GetString(UserIDKey)) })

	for name, tt := range map[string]struct {
		token string
		want  int
	}{
		"valid":        {sign("secret", time.Hour), 200},
		"none":         {"", 401},
		"wrong secret": {sign("other", time.Hour), 401},
		"expired":      {sign("secret", -time.Hour), 401},
	} {
		req := httptest.NewRequest("GET", "/", nil)
		req.AddCookie(&http.Cookie{Name: CookieName, Value: tt.token})
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		if rec.Code != tt.want {
			t.Errorf("%s: got %d, want %d", name, rec.Code, tt.want)
		}
		if tt.want == 200 && rec.Body.String() != "1" {
			t.Errorf("%s: user ID %q, want 1", name, rec.Body)
		}
	}
}
