package chat

import (
	"errors"
	"net/http"
	"testing"

	"kampusin/backend/internal/shared/httpx"
)

func TestGeminiErrorQuota(t *testing.T) {
	err := geminiError(http.StatusTooManyRequests, "quota exceeded")
	var appErr *httpx.AppError
	if !errors.As(err, &appErr) {
		t.Fatalf("429 harus dipetakan ke AppError, dapat %T", err)
	}
	if appErr.Status != http.StatusTooManyRequests || appErr.Code != "AI_QUOTA_EXCEEDED" {
		t.Errorf("pemetaan salah: status %d code %q", appErr.Status, appErr.Code)
	}
}

func TestGeminiErrorOther(t *testing.T) {
	err := geminiError(http.StatusBadRequest, "bad request")
	var appErr *httpx.AppError
	if errors.As(err, &appErr) {
		t.Fatalf("error non-429 tidak boleh menjadi AppError, dapat %v", appErr)
	}
}

func TestDetectCategory(t *testing.T) {
	cases := []struct {
		text string
		want string
	}{
		{"Ada beasiswa apa yang cocok untuk saya?", "scholarship"},
		{"Info lomba hackathon terdekat", "competition"},
		{"Saya cari magang di industri", "internship"},
		{"Rekomendasi pelatihan sertifikasi", "course"},
		{"UKM mana yang masih buka rekrutmen?", "organization"},
		{"Ada seminar webinar minggu ini?", "seminar"},
		{"Halo, kamu bisa apa?", ""},
		{"", ""},
	}
	for _, c := range cases {
		if got := detectCategory(c.text); got != c.want {
			t.Errorf("detectCategory(%q) = %q, want %q", c.text, got, c.want)
		}
	}
}

func TestMaxTokens(t *testing.T) {
	// Token "thinking" Gemini ikut memakan jatah output, jadi anggaran harus
	// cukup longgar agar jawaban substantif tidak terpotong di tengah kalimat.
	if maxTokens(true) < 1024 {
		t.Errorf("pertanyaan pendek minimal 1024 token, dapat %d", maxTokens(true))
	}
	if maxTokens(false) < 8192 {
		t.Errorf("pertanyaan substantif minimal 8192 token, dapat %d", maxTokens(false))
	}
}
