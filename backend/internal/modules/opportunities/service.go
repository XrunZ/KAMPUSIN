package opportunities

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"unicode/utf8"

	"kampusin/backend/internal/shared/httpx"
)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service { return &Service{repo: repo} }

type ListParams struct {
	Query    string
	Category string
	Status   string
	Sort     string
	Page     int
	Limit    int
}

type Meta struct {
	Page       int `json:"page"`
	Limit      int `json:"limit"`
	Total      int `json:"total"`
	TotalPages int `json:"total_pages"`
}

func (s *Service) List(ctx context.Context, p ListParams, viewerID string) ([]Opportunity, Meta, error) {
	p = normalizeList(p)
	items, total, err := s.repo.List(ctx, Filter{
		Query:    p.Query,
		Category: p.Category,
		Status:   p.Status,
		Sort:     p.Sort,
		Page:     p.Page,
		Limit:    p.Limit,
		ViewerID: viewerID,
	})
	if err != nil {
		return nil, Meta{}, err
	}
	return items, buildMeta(p.Page, p.Limit, total), nil
}

func (s *Service) Get(ctx context.Context, id, viewerID string) (*Opportunity, error) {
	o, err := s.repo.GetByID(ctx, id, viewerID)
	if errors.Is(err, ErrNotFound) {
		return nil, httpx.NotFound("Peluang tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return o, nil
}

func (s *Service) Create(ctx context.Context, in Input, adminID string) (*Opportunity, error) {
	if err := validateInput(in, true); err != nil {
		return nil, err
	}
	status := StatusDraft
	if in.Status != nil {
		status = *in.Status
	}
	p := CreateParams{
		CategoryCode:    strings.TrimSpace(*in.CategoryCode),
		Title:           strings.TrimSpace(*in.Title),
		Slug:            slugify(*in.Title),
		Summary:         strings.TrimSpace(*in.Summary),
		Description:     strings.TrimSpace(*in.Description),
		OrganizerName:   strings.TrimSpace(*in.OrganizerName),
		RegistrationURL: trimPtr(in.RegistrationURL),
		Location:        trimPtr(in.Location),
		StartAt:         in.StartAt,
		DeadlineAt:      in.DeadlineAt,
		Status:          status,
		CreatedBy:       adminID,
	}
	if in.StartAt != nil && in.DeadlineAt != nil && in.DeadlineAt.Before(*in.StartAt) {
		return nil, httpx.ValidationError(httpx.Detail{Field: "deadline_at", Message: "Deadline tidak boleh sebelum tanggal mulai"})
	}
	o, err := s.repo.Create(ctx, p)
	if errors.Is(err, ErrCategoryAbsent) {
		return nil, httpx.ValidationError(httpx.Detail{Field: "category", Message: "Kategori tidak dikenal"})
	}
	if err != nil {
		return nil, err
	}
	return o, nil
}

func (s *Service) Update(ctx context.Context, id string, in Input, adminID string) (*Opportunity, error) {
	if err := validateInput(in, false); err != nil {
		return nil, err
	}
	if in.CategoryCode != nil {
		code := strings.TrimSpace(*in.CategoryCode)
		in.CategoryCode = &code
	}
	if in.Title != nil {
		title := strings.TrimSpace(*in.Title)
		in.Title = &title
	}
	if in.StartAt != nil && in.DeadlineAt != nil && in.DeadlineAt.Before(*in.StartAt) {
		return nil, httpx.ValidationError(httpx.Detail{Field: "deadline_at", Message: "Deadline tidak boleh sebelum tanggal mulai"})
	}
	o, err := s.repo.Update(ctx, id, in, adminID)
	if errors.Is(err, ErrNotFound) {
		return nil, httpx.NotFound("Peluang tidak ditemukan")
	}
	if errors.Is(err, ErrCategoryAbsent) {
		return nil, httpx.ValidationError(httpx.Detail{Field: "category", Message: "Kategori tidak dikenal"})
	}
	if err != nil {
		return nil, err
	}
	return o, nil
}

func (s *Service) Archive(ctx context.Context, id string) error {
	err := s.repo.Archive(ctx, id)
	if errors.Is(err, ErrNotFound) {
		return httpx.NotFound("Peluang tidak ditemukan")
	}
	return err
}

// Delete menghapus permanen peluang. Bookmark yang menunjuk ke ikut terhapus (cascade).
// Tersedia untuk semua status; UI meminta konfirmasi eksplisit sebelum eksekusi.
func (s *Service) Delete(ctx context.Context, id string) error {
	if _, err := s.repo.GetByID(ctx, id, ""); errors.Is(err, ErrNotFound) {
		return httpx.NotFound("Peluang tidak ditemukan")
	} else if err != nil {
		return err
	}
	if err := s.repo.Delete(ctx, id); err != nil {
		return err
	}
	return nil
}

func (s *Service) Recommended(ctx context.Context, userID string, limit int) ([]Opportunity, error) {
	if limit <= 0 || limit > 12 {
		limit = 6
	}
	return s.repo.Recommended(ctx, userID, limit)
}

func validateInput(in Input, creating bool) error {
	details := []httpx.Detail{}
	if creating {
		if in.CategoryCode == nil || strings.TrimSpace(*in.CategoryCode) == "" {
			details = append(details, httpx.Detail{Field: "category", Message: "Kategori wajib diisi"})
		}
		if in.Title == nil || utf8.RuneCountInString(strings.TrimSpace(*in.Title)) < 5 {
			details = append(details, httpx.Detail{Field: "title", Message: "Judul minimal 5 karakter"})
		}
		if in.Summary == nil || strings.TrimSpace(*in.Summary) == "" {
			details = append(details, httpx.Detail{Field: "summary", Message: "Ringkasan wajib diisi"})
		}
		if in.Description == nil || strings.TrimSpace(*in.Description) == "" {
			details = append(details, httpx.Detail{Field: "description", Message: "Deskripsi wajib diisi"})
		}
		if in.OrganizerName == nil || strings.TrimSpace(*in.OrganizerName) == "" {
			details = append(details, httpx.Detail{Field: "organizer_name", Message: "Penyelenggara wajib diisi"})
		}
	} else {
		if in.Title != nil && utf8.RuneCountInString(strings.TrimSpace(*in.Title)) < 5 {
			details = append(details, httpx.Detail{Field: "title", Message: "Judul minimal 5 karakter"})
		}
		if in.CategoryCode != nil && strings.TrimSpace(*in.CategoryCode) == "" {
			details = append(details, httpx.Detail{Field: "category", Message: "Kategori tidak boleh kosong"})
		}
		if in.Summary != nil && strings.TrimSpace(*in.Summary) == "" {
			details = append(details, httpx.Detail{Field: "summary", Message: "Ringkasan tidak boleh kosong"})
		}
		if in.Description != nil && strings.TrimSpace(*in.Description) == "" {
			details = append(details, httpx.Detail{Field: "description", Message: "Deskripsi tidak boleh kosong"})
		}
		if in.OrganizerName != nil && strings.TrimSpace(*in.OrganizerName) == "" {
			details = append(details, httpx.Detail{Field: "organizer_name", Message: "Penyelenggara tidak boleh kosong"})
		}
	}
	// Tautan pendaftaran dirender sebagai href, jadi wajib http/https agar
	// tidak bisa diisi javascript: atau data: (stored XSS/redirect).
	if in.RegistrationURL != nil {
		v := strings.TrimSpace(*in.RegistrationURL)
		if v != "" && !validHTTPURL(v) {
			details = append(details, httpx.Detail{Field: "registration_url", Message: "URL harus diawali http:// atau https://"})
		}
	}
	if in.Status != nil && !ValidStatus(*in.Status) {
		details = append(details, httpx.Detail{Field: "status", Message: "Status harus draft, published, atau archived"})
	}
	if len(details) > 0 {
		return httpx.ValidationError(details...)
	}
	return nil
}

func validHTTPURL(raw string) bool {
	u, err := url.Parse(raw)
	if err != nil {
		return false
	}
	return (u.Scheme == "http" || u.Scheme == "https") && u.Host != ""
}

func normalizeList(p ListParams) ListParams {
	if p.Page < 1 {
		p.Page = 1
	}
	if p.Limit < 1 {
		p.Limit = 12
	}
	if p.Limit > 50 {
		p.Limit = 50
	}
	if p.Sort != "deadline_asc" {
		p.Sort = "newest"
	}
	p.Query = strings.TrimSpace(p.Query)
	p.Category = strings.TrimSpace(p.Category)
	return p
}

func buildMeta(page, limit, total int) Meta {
	pages := 0
	if limit > 0 {
		pages = (total + limit - 1) / limit
	}
	return Meta{Page: page, Limit: limit, Total: total, TotalPages: pages}
}

func slugify(title string) string {
	var b strings.Builder
	lastDash := false
	for _, r := range strings.ToLower(strings.TrimSpace(title)) {
		switch {
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			b.WriteRune(r)
			lastDash = false
		default:
			if !lastDash && b.Len() > 0 {
				b.WriteByte('-')
				lastDash = true
			}
		}
	}
	slug := strings.Trim(b.String(), "-")
	if len(slug) > 80 {
		slug = strings.Trim(slug[:80], "-")
	}
	if slug == "" {
		slug = "peluang"
	}
	buf := make([]byte, 3)
	if _, err := rand.Read(buf); err != nil {
		return slug
	}
	return slug + "-" + hex.EncodeToString(buf)
}

func trimPtr(s *string) *string {
	if s == nil {
		return nil
	}
	v := strings.TrimSpace(*s)
	if v == "" {
		return nil
	}
	return &v
}

// ParseListParams membaca query string daftar peluang.
func ParseListParams(r *http.Request, defaultStatus string) ListParams {
	q := r.URL.Query()
	page, limit := 1, 12
	if v := q.Get("page"); v != "" {
		page = atoiOr(v, 1)
	}
	if v := q.Get("limit"); v != "" {
		limit = atoiOr(v, 12)
	}
	status := q.Get("status")
	if status == "" {
		status = defaultStatus
	}
	return ListParams{
		Query:    q.Get("q"),
		Category: q.Get("category"),
		Status:   status,
		Sort:     q.Get("sort"),
		Page:     page,
		Limit:    limit,
	}
}

func atoiOr(v string, fallback int) int {
	n := 0
	for _, c := range v {
		if c < '0' || c > '9' {
			return fallback
		}
		n = n*10 + int(c-'0')
		if n > 10000 {
			return fallback
		}
	}
	if n == 0 {
		return fallback
	}
	return n
}
