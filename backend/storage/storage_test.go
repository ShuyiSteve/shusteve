package storage

import (
	"bytes"
	"errors"
	"image"
	"image/png"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSaveListDelete(t *testing.T) {
	store, err := NewLocal(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	if _, err := store.Save(strings.NewReader("<script>")); !errors.Is(err, ErrNotImage) {
		t.Errorf("saving text: got %v, want ErrNotImage", err)
	}

	var img bytes.Buffer
	png.Encode(&img, image.NewRGBA(image.Rect(0, 0, 4, 4)))
	url, err := store.Save(bytes.NewReader(img.Bytes()))
	if err != nil || filepath.Ext(url) != ".png" {
		t.Fatalf("saving a PNG: got %q, %v", url, err)
	}
	if files, _ := store.List(); len(files) != 1 || files[0].URL != url || files[0].Size != int64(img.Len()) {
		t.Errorf("list: got %+v", files)
	}
	if err := store.Delete(url); err != nil {
		t.Error(err)
	}
	if files, _ := store.List(); len(files) != 0 {
		t.Error("the image is still there")
	}
}

func TestDeleteStaysInsideTheFolder(t *testing.T) {
	parent := t.TempDir()
	store, err := NewLocal(filepath.Join(parent, "uploads"))
	if err != nil {
		t.Fatal(err)
	}
	secret := filepath.Join(parent, "secret.txt")
	os.WriteFile(secret, nil, 0o644)
	if store.Delete("/uploads/../secret.txt") == nil {
		t.Error("want an error for a path outside the folder")
	}
	if _, err := os.Stat(secret); err != nil {
		t.Error("deleted a file outside the folder")
	}
}
