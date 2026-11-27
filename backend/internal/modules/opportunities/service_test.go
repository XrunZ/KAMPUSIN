package opportunities

import (
	"context"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"kampusin/backend/internal/shared/httpx"
)

func strPtr(s string) *string { return &s }

func TestSlugifyProducesUniqueSafeSlug(t *testing.T) {
	a := slugify("Kompetisi Business Plan Nasional 2026!")
	if !strings.HasPrefix(a, "kompetisi-business-plan-nasional-2026-") {
		t.Fatalf("slug tidak sesuai: %s", a)
	}
	if strings.ContainsAny(a, " !") {
		t.Fatalf("slug mengandung karakter tidak aman: %s", a)
	}
	if slugify("Kompetisi Business Plan Nasional 2026!") == a {
		t.Fatal("slug harus memiliki sufiks unik")
	}
}

func TestSlugifyHandlesEmptyTitle(t *testing.T) {
	if got := slugify("!!!"); !strings.HasPrefix(got, "peluang-") {
		t.Fatalf("slug fallback tidak sesuai: %s", got)
	}
}

func TestValidateInputRequiresCoreFields(t *testing.T) {
	err := validateInput(Input{}, true)
	if err == nil {
		t.Fatal("input kosong seharusnya ditolak")
	}
	var appErr *httpx.AppError
	if !asAppError(err, &appErr) || appErr.Status != 422 {
		t.Fatalf("harus mengembalikan 422, dapat: %v", err)
	}
	if len(appErr.Details) != 5 {
		t.Fatalf("harus ada 5 field wajib, dapat %d", len(appErr.Details))
	}
}

func TestValidateInputAcceptsCompletePayload(t *testing.T) {
	in := Input{
		CategoryCode:  strPtr("competition"),
		Title:         strPtr("Lomba Karya Tulis"),
		Summary:       strPtr("Ringkasan"),
		Description:   strPtr("Deskripsi"),
		OrganizerName: strPtr("BEM"),
	}
	if err := validateInput(in, true); err != nil {
		t.Fatalf("payload lengkap seharusnya valid: %v", err)
	}
}

func TestValidateInputRejectsUnknownStatus(t *testing.T) {
	in := Input{
		CategoryCode:  strPtr("competition"),
		Title:         strPtr("Lomba Karya Tulis"),
		Summary:       strPtr("Ringkasan"),
		Description:   strPtr("Deskripsi"),
		OrganizerName: strPtr("BEM"),
		Status:        strPtr("hacked"),
	}
	err := validateInput(in, true)
	var appErr *httpx.AppError
	if !asAppError(err, &appErr) || appErr.Status != 422 {
		t.Fatalf("status tak dikenal harus 422, dapat: %v", err)
	}
	if len(appErr.Details) != 1 || appErr.Details[0].Field != "status" {
		t.Fatalf("error harus menunjuk field status, dapat: %+v", appErr.Details)
	}
}

func TestValidateInputRejectsUnsafeRegistrationURL(t *testing.T) {
	base := Input{
		CategoryCode:  strPtr("competition"),
		Title:         strPtr("Lomba Karya Tulis"),
		Summary:       strPtr("Ringkasan"),
		Description:   strPtr("Deskripsi"),
		OrganizerName: strPtr("BEM"),
	}
	for _, bad := range []string{"javascript:alert(1)", "data:text/html,x", "/relatif"} {
		in := base
		in.RegistrationURL = strPtr(bad)
		if err := validateInput(in, true); err == nil {
			t.Fatalf("URL %q seharusnya ditolak", bad)
		}
	}
	in := base
	in.RegistrationURL = strPtr("https://kampusin.id/daftar")
	if err := validateInput(in, true); err != nil {
		t.Fatalf("URL https seharusnya valid: %v", err)
	}
}

func TestUpdateRejectsDeadlineBeforeStart(t *testing.T) {
	start := time.Now()
	deadline := start.Add(-time.Hour)
	svc := &Service{}
	_, err := svc.Create(context.Background(), Input{
		CategoryCode:  strPtr("competition"),
		Title:         strPtr("Lomba Karya Tulis"),
		Summary:       strPtr("Ringkasan"),
		Description:   strPtr("Deskripsi"),
		OrganizerName: strPtr("BEM"),
		StartAt:       &start,
		DeadlineAt:    &deadline,
	}, "admin")
	if err == nil || !strings.Contains(err.Error(), "VALIDATION_ERROR") {
		t.Fatalf("deadline sebelum mulai harus ditolak, dapat: %v", err)
	}
}

func TestNormalizeListAppliesBounds(t *testing.T) {
	got := normalizeList(ListParams{Page: 0, Limit: 500, Sort: "aneh"})
	if got.Page != 1 || got.Limit != 50 || got.Sort != "newest" {
		t.Fatalf("normalisasi tidak sesuai: %+v", got)
	}
}

func TestBuildMeta(t *testing.T) {
	meta := buildMeta(2, 10, 25)
	if meta.TotalPages != 3 {
		t.Fatalf("total pages salah: %d", meta.TotalPages)
	}
	if buildMeta(1, 10, 0).TotalPages != 0 {
		t.Fatal("data kosong seharusnya 0 halaman")
	}
}

func TestParseListParamsDefaultsToPublished(t *testing.T) {
	req := httptest.NewRequest("GET", "/opportunities?q=lomba&page=2&limit=abc", nil)
	p := ParseListParams(req, StatusPublished)
	if p.Query != "lomba" || p.Page != 2 || p.Limit != 12 || p.Status != StatusPublished {
		t.Fatalf("parsing query tidak sesuai: %+v", p)
	}
}

func asAppError(err error, target **httpx.AppError) bool {
	e, ok := err.(*httpx.AppError)
	if ok {
		*target = e
	}
	return ok
}
