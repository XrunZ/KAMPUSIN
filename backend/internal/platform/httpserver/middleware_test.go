package httpserver

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestProtectRejectsMissingToken(t *testing.T) {
	auth := NewAuth(strings.Repeat("s", 32), time.Minute)
	handler := auth.Protect(nil, func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	handler(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("harus 401, dapat %d", rec.Code)
	}
}

func TestProtectAcceptsValidToken(t *testing.T) {
	auth := NewAuth(strings.Repeat("s", 32), time.Minute)
	token, err := auth.Issuer().Issue("user-1", "student")
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	var got Principal
	handler := auth.Protect(nil, func(w http.ResponseWriter, r *http.Request) {
		got, _ = PrincipalFrom(r.Context())
		w.WriteHeader(http.StatusOK)
	})
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	handler(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("harus 200, dapat %d", rec.Code)
	}
	if got.UserID != "user-1" || got.Role != "student" {
		t.Fatalf("principal tidak sesuai: %+v", got)
	}
}

func TestProtectEnforcesRole(t *testing.T) {
	auth := NewAuth(strings.Repeat("s", 32), time.Minute)
	token, err := auth.Issuer().Issue("user-1", "student")
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	handler := auth.Protect([]string{"admin"}, func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	handler(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("harus 403, dapat %d", rec.Code)
	}
}

func TestProtectOptionalAllowsAnonymous(t *testing.T) {
	auth := NewAuth(strings.Repeat("s", 32), time.Minute)
	var principal Principal
	handler := auth.ProtectOptional(func(w http.ResponseWriter, r *http.Request) {
		principal, _ = PrincipalFrom(r.Context())
		w.WriteHeader(http.StatusOK)
	})
	rec := httptest.NewRecorder()
	handler(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("harus 200, dapat %d", rec.Code)
	}
	if principal.UserID != "" {
		t.Fatal("request anonim tidak boleh punya principal")
	}
}

func TestRateLimitBlocksAfterLimit(t *testing.T) {
	mw := RateLimit(2, time.Minute, false)
	handler := mw(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	codes := []int{}
	for i := 0; i < 3; i++ {
		req := httptest.NewRequest(http.MethodPost, "/login", nil)
		req.RemoteAddr = "10.0.0.1:1234"
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		codes = append(codes, rec.Code)
	}
	if codes[0] != 200 || codes[1] != 200 || codes[2] != http.StatusTooManyRequests {
		t.Fatalf("rate limit tidak sesuai: %v", codes)
	}
}

func TestClientIPUsesForwardedForWhenTrusted(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.RemoteAddr = "10.0.0.1:1234"
	req.Header.Set("X-Forwarded-For", "203.0.113.7, 10.0.0.1")

	if got := clientIP(req, true); got != "203.0.113.7" {
		t.Fatalf("ip dengan trust proxy = %q", got)
	}
	if got := clientIP(req, false); got != "10.0.0.1" {
		t.Fatalf("ip tanpa trust proxy = %q", got)
	}
}

func TestCORSRejectsUnknownOrigin(t *testing.T) {
	mw := CORS("http://localhost:3000")
	handler := mw(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Origin", "http://evil.example")
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("origin asing tidak boleh diizinkan")
	}
}
