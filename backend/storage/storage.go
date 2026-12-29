// Package storage keeps the uploaded images in one folder on disk.
package storage

import (
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"slices"
	"strings"
	"time"
)

const URLPrefix = "/uploads/"

var ErrNotImage = errors.New("use a JPG, PNG, WebP or GIF image")

var imageTypes = map[string]string{
	"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif",
}

type File struct {
	Name       string    `json:"name"`
	URL        string    `json:"url"`
	Size       int64     `json:"size"`
	ModifiedAt time.Time `json:"modifiedAt"`
}

// Local uses os.Root, so no file name can reach outside its folder.
type Local struct{ root *os.Root }

func NewLocal(dir string) (*Local, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	root, err := os.OpenRoot(dir)
	return &Local{root}, err
}

// Save stores an image and returns its public URL. The type and extension come
// from the bytes, never from the name the browser sent.
func (s *Local) Save(image io.Reader) (string, error) {
	data, err := io.ReadAll(image)
	if err != nil {
		return "", err
	}
	ext, ok := imageTypes[http.DetectContentType(data)]
	if !ok {
		return "", ErrNotImage
	}
	if data, err = stripMetadata(data, ext); err != nil {
		return "", err
	}
	name := fmt.Sprint(time.Now().UnixNano(), ext)
	dst, err := s.root.Create(name)
	if err != nil {
		return "", err
	}
	_, err = dst.Write(data)
	if err = errors.Join(err, dst.Close()); err != nil {
		s.root.Remove(name)
		return "", err
	}
	return URLPrefix + name, nil
}

// Delete removes the file behind a URL. Images hosted elsewhere and files that
// are already gone are not errors.
func (s *Local) Delete(url string) error {
	name, ours := strings.CutPrefix(url, URLPrefix)
	if !ours {
		return nil
	}
	if err := s.root.Remove(name); !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	return nil
}

// List returns every stored image, newest first.
func (s *Local) List() ([]File, error) {
	entries, err := fs.ReadDir(s.root.FS(), ".")
	if err != nil {
		return nil, err
	}
	files := []File{}
	for _, e := range slices.Backward(entries) { // names are timestamps
		info, err := e.Info()
		if err != nil || e.IsDir() || strings.HasPrefix(e.Name(), ".") {
			continue
		}
		files = append(files, File{e.Name(), URLPrefix + e.Name(), info.Size(), info.ModTime()})
	}
	return files, nil
}
