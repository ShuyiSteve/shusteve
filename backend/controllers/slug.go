package controllers

import (
	"cmp"
	"fmt"
	"regexp"
	"strings"

	"shusteve/backend/models"
)

var (
	slugSeparators = regexp.MustCompile(`[\s\-_./]+`)
	slugInvalid    = regexp.MustCompile(`[^a-z0-9-]`)
	slugDashes     = regexp.MustCompile(`-+`)
)

func slugify(s string) string {
	s = slugSeparators.ReplaceAllString(strings.ToLower(s), "-")
	s = slugInvalid.ReplaceAllString(s, "")
	return strings.Trim(slugDashes.ReplaceAllString(s, "-"), "-")
}

// chooseSlug returns the typed slug, else the one the post already has, else one
// made from the title. "post" covers titles with no Latin letters. A number is
// added when another post already uses the slug.
func (a *App) chooseSlug(typed string, post *models.Post) string {
	base := cmp.Or(slugify(typed), post.Slug, slugify(post.Title), "post")
	slug := base
	for i := 2; ; i++ {
		var taken int64
		a.DB.Model(&models.Post{}).Where("slug = ? AND id <> ?", slug, post.ID).Count(&taken)
		if taken == 0 {
			return slug
		}
		slug = fmt.Sprintf("%s-%d", base, i)
	}
}
