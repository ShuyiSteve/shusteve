package controllers

import (
	"bytes"
	"mime/multipart"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"shusteve/backend/storage"
)

func TestCreateUploadRejectsBadFiles(t *testing.T) {
	gin.SetMode(gin.TestMode)
	store, err := storage.NewLocal(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	r := gin.New()
	r.POST("/", (&App{Storage: store}).AdminCreateUpload)

	gif := []byte("GIF89a")
	for name, tt := range map[string]struct {
		field   string
		content []byte
		want    int
	}{
		"image":      {"file", gif, 201},
		"not image":  {"file", []byte("text"), 400},
		"too large":  {"file", append(gif, make([]byte, maxUploadBytes)...), 400},
		"wrong name": {"photo", gif, 400},
	} {
		body := &bytes.Buffer{}
		w := multipart.NewWriter(body)
		part, _ := w.CreateFormFile(tt.field, "a.png")
		part.Write(tt.content)
		w.Close()
		req := httptest.NewRequest("POST", "/", body)
		req.Header.Set("Content-Type", w.FormDataContentType())
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		if rec.Code != tt.want {
			t.Errorf("%s: got %d %s, want %d", name, rec.Code, rec.Body, tt.want)
		}
	}
}

func TestSlugify(t *testing.T) {
	for in, want := range map[string]string{
		"  Hello, World!  ": "hello-world", "a - b": "a-b", "C++ / Go_1.24": "c-go-1-24", "你好": "", "你好 Go": "go",
	} {
		if got := slugify(in); got != want {
			t.Errorf("slugify(%q) = %q, want %q", in, got, want)
		}
	}
}
