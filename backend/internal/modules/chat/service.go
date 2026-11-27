package chat

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"

	"kampusin/backend/internal/modules/opportunities"
	"kampusin/backend/internal/modules/users"
	"kampusin/backend/internal/shared/httpx"
)

type ChatRequest struct {
	Messages []Message `json:"messages"`
}

type ChatResponse struct {
	Reply string `json:"reply"`
}

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type Service struct {
	apiKey   string
	model    string
	oppsSvc  *opportunities.Service
	usersSvc *users.Service
	client   *http.Client
}

func NewService(apiKey, model string, oppsSvc *opportunities.Service, usersSvc *users.Service) *Service {
	if model == "" {
		model = "gemini-3-flash-preview"
	}
	return &Service{
		apiKey:   apiKey,
		model:    model,
		oppsSvc:  oppsSvc,
		usersSvc: usersSvc,
		// Gemini dengan output panjang bisa melewati 30 detik; beri ruang agar
		// request tidak gagal di tengah generasi.
		client: &http.Client{Timeout: 60 * time.Second},
	}
}

type geminiPart struct {
	Text string `json:"text"`
}

type geminiContent struct {
	Role  string       `json:"role,omitempty"`
	Parts []geminiPart `json:"parts"`
}

type geminiReq struct {
	SystemInstruction *geminiContent  `json:"systemInstruction,omitempty"`
	Contents          []geminiContent `json:"contents"`
	GenerationConfig  map[string]any  `json:"generationConfig,omitempty"`
}

type geminiResp struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
		FinishReason string `json:"finishReason"`
	} `json:"candidates"`
	Error *struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

func (s *Service) Chat(ctx context.Context, userID string, msgs []Message) (string, error) {
	if len(msgs) == 0 {
		return "Ada yang bisa saya bantu?", nil
	}

	// 0. Cari pesan user terakhir untuk menentukan gaya jawaban
	last := msgs[len(msgs)-1]
	if last.Role != "user" {
		for i := len(msgs) - 2; i >= 0; i-- {
			if msgs[i].Role == "user" {
				last = msgs[i]
				break
			}
		}
	}
	shortQuery := len([]rune(last.Content)) <= 80

	// 1. Ambil profil user (hanya untuk pertanyaan substantif)
	var profile *users.Profile
	if !shortQuery {
		p, err := s.usersSvc.Profile(ctx, userID)
		if err != nil {
			p = &users.Profile{}
		}
		profile = p
	}

	// 2. Ambil peluang dari database, difilter berdasarkan topik pertanyaan.
	// Hanya peluang terbit: draf/arsip tidak boleh bocor lewat jawaban AI.
	var opps []opportunities.Opportunity
	if !shortQuery {
		params := opportunities.ListParams{Page: 1, Limit: 10, Status: opportunities.StatusPublished}
		if cat := detectCategory(last.Content); cat != "" {
			params.Category = cat
			params.Limit = 6
		}
		opps, _, _ = s.oppsSvc.List(ctx, params, userID)
	}

	// 3. Konteks dinamis: prompt ringkas untuk pertanyaan pendek, prompt lengkap untuk pertanyaan substantif
	systemPrompt := basePersonaPrompt
	if !shortQuery {
		systemPrompt += detailRulesPrompt + buildContext(profile, opps)
	}

	// 4. Siapkan format pesan untuk Gemini
	var geminiContents []geminiContent
	for _, m := range msgs {
		role := "user"
		if m.Role == "assistant" {
			role = "model"
		}
		geminiContents = append(geminiContents, geminiContent{
			Role:  role,
			Parts: []geminiPart{{Text: m.Content}},
		})
	}

	payload := geminiReq{
		SystemInstruction: &geminiContent{
			Parts: []geminiPart{{Text: systemPrompt}},
		},
		Contents: geminiContents,
		GenerationConfig: map[string]any{
			"temperature":     0.5,
			"maxOutputTokens": maxTokens(shortQuery),
		},
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		return "", fmt.Errorf("marshal request: %w", err)
	}

	// 5. Panggil Google Gemini API v1beta langsung!
	// API key dikirim lewat header, bukan query string, agar tidak ikut tercatat
	// di log bila request gagal (url.Error memuat URL lengkap).
	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent", s.model)
	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return "", fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-goog-api-key", s.apiKey)

	resp, err := s.client.Do(req)
	if err != nil {
		return "", fmt.Errorf("gemini http error: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return "", fmt.Errorf("read response: %w", err)
	}

	var gResp geminiResp
	if err := json.Unmarshal(body, &gResp); err != nil {
		return "", fmt.Errorf("parse gemini response: %w", err)
	}

	if gResp.Error != nil {
		return "", geminiError(gResp.Error.Code, gResp.Error.Message)
	}

	if len(gResp.Candidates) == 0 || len(gResp.Candidates[0].Content.Parts) == 0 {
		return "Maaf, sistem belum dapat merumuskan jawaban saat ini. Silakan tanyakan hal lain.", nil
	}

	rawText := gResp.Candidates[0].Content.Parts[0].Text
	reply := sanitizeAiResponse(rawText)
	// Gemini 3 memakai sebagian jatah output untuk token "thinking". Bila jatah
	// tetap habis, beri tahu pengguna alih-alih menampilkan kalimat terpotong.
	if gResp.Candidates[0].FinishReason == "MAX_TOKENS" {
		reply += "\n\nJawaban terpotong karena batas panjang. Kirim \"lanjutkan\" untuk sisa jawabannya."
	}
	return reply, nil
}

const basePersonaPrompt = `Kamu adalah Pandu, asisten pemandu resmi KAMPUSIN yang mendampingi mahasiswa seputar peluang kampus: lomba, beasiswa, course (pelatihan keahlian/sertifikasi), magang (internship kerja industri), organisasi/UKM, seminar, dan persiapan karir akademik mahasiswa.

ATURAN JAWABAN:
1. Sesuaikan panjang jawaban dengan panjang dan sifat pertanyaan. Pertanyaan pendek, sapaan, ucapan terima kasih, atau pertanyaan umum (contoh: "halo", "makasih", "kamu bisa apa") dijawab singkat: 1-3 kalimat atau daftar pendek.
2. Pertanyaan spesifik yang meminta rekomendasi, syarat, tips, atau info peluang dijawab lengkap dan terperinci.
3. DILARANG menggunakan tanda bintang (* atau **) sama sekali dalam respons. Tuliskan dalam teks biasa yang bersih dan terstruktur.
4. Untuk daftar atau tahapan, gunakan penomoran angka biasa (1., 2., 3., dst.) dengan pemisah baris baru.
5. Hindari kosakata klise AI slop (seperti "membuka potensi", "revolusioner", "mutakhir", "lanskap", "perjalanan Anda", "solusi terbaik").
6. Hindari basa-basi pembuka ("Tentu saja!", "Pertanyaan yang sangat bagus!", "Halo kak!") maupun penutup klise chatbot ("Semoga membantu!", "Jangan ragu bertanya!", "Ada yang bisa dibantu lagi?"). Langsung sajikan poin utama dan informasi yang dibutuhkan.
7. Jangan mengarang data atau tautan palsu.
`

const detailRulesPrompt = `
PANDUAN JAWABAN LENGKAP:
1. Berikan jawaban yang lengkap, jelas, dan mendalam. Jelaskan rincian syarat berkas, tips persiapan, serta langkah konkret yang dapat langsung dijalankan mahasiswa.
2. Rujuk data peluang resmi KAMPUSIN di bawah bila relevan dengan pertanyaan.
3. Jika data peluang di bawah tidak relevan dengan pertanyaan, jawab secara umum tanpa mengarang data KAMPUSIN.
`

var categoryKeywords = map[string][]string{
	"scholarship":  {"beasiswa", "scholarship", "biaya kuliah", "ukt"},
	"competition":  {"lomba", "kompetisi", "competition", "kontes", "hackathon", "debate"},
	"internship":   {"magang", "internship", "intern", "kerja industri", "msib"},
	"course":       {"course", "kursus", "pelatihan", "sertifikasi", "bootcamp"},
	"organization": {"organisasi", "ukm", "unit kegiatan", "himpunan"},
	"seminar":      {"seminar", "webinar", "workshop", "talkshow", "conference"},
}

// detectCategory memetakan kata kunci pertanyaan ke kode kategori di database.
func detectCategory(text string) string {
	lower := strings.ToLower(text)
	for _, code := range []string{"scholarship", "competition", "internship", "course", "organization", "seminar"} {
		for _, kw := range categoryKeywords[code] {
			if strings.Contains(lower, kw) {
				return code
			}
		}
	}
	return ""
}

// maxTokens membatasi panjang jawaban. Token thinking Gemini ikut dihitung,
// jadi anggaran dibuat longgar agar jawaban tidak berhenti di tengah kalimat.
func maxTokens(shortQuery bool) int {
	if shortQuery {
		return 1024
	}
	return 8192
}

// geminiError memetakan error API Gemini. Kuota habis bukan kesalahan server,
// jadi dikembalikan sebagai 429 dengan pesan yang bisa ditindaklanjuti pengguna.
func geminiError(code int, message string) error {
	if code == http.StatusTooManyRequests {
		return httpx.NewError(http.StatusTooManyRequests, "AI_QUOTA_EXCEEDED",
			"Kuota AI sedang habis. Coba lagi nanti atau gunakan API key Gemini lain.")
	}
	return fmt.Errorf("gemini api error %d: %s", code, message)
}

var asteriskRe = regexp.MustCompile(`\*+`)

func sanitizeAiResponse(text string) string {
	cleaned := asteriskRe.ReplaceAllString(text, "")
	lines := strings.Split(cleaned, "\n")
	for i, line := range lines {
		lines[i] = strings.TrimRight(line, " \t")
	}
	return strings.TrimSpace(strings.Join(lines, "\n"))
}

func buildContext(profile *users.Profile, opps []opportunities.Opportunity) string {
	var sb strings.Builder

	sb.WriteString("\n=== DATA PENGGUNA ===\n")
	if profile.FullName != "" {
		sb.WriteString(fmt.Sprintf("Nama: %s\n", profile.FullName))
	}
	if profile.StudyProgram != "" {
		sb.WriteString(fmt.Sprintf("Program Studi: %s\n", profile.StudyProgram))
	}
	if len(profile.Interests) > 0 {
		sb.WriteString(fmt.Sprintf("Minat: %s\n", strings.Join(profile.Interests, ", ")))
	}

	sb.WriteString("\n=== PELUANG TERSEDIA SAAT INI (KAMPUSIN DATABASE) ===\n")
	for _, o := range opps {
		deadline := "Tidak ada deadline spesifik"
		if o.DeadlineAt != nil {
			deadline = o.DeadlineAt.Format("02 Jan 2006")
		}
		sb.WriteString(fmt.Sprintf("- [%s] %s | Penyelenggara: %s | Deadline: %s | Info: %s\n",
			o.CategoryName, o.Title, o.OrganizerName, deadline, o.Summary))
	}

	return sb.String()
}
