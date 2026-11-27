package chat

import (
	"net/http"
	"unicode/utf8"

	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
)

// maxChatRunes membatasi total panjang riwayat yang dikirim ke Gemini agar
// satu request tidak membengkakkan biaya token.
const maxChatRunes = 12000

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler { return &Handler{svc: svc} }

func (h *Handler) Chat(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())

	req, err := httpx.DecodeJSON[ChatRequest](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	if len(req.Messages) == 0 {
		httpx.WriteError(w, r, httpx.NewError(http.StatusBadRequest, "BAD_REQUEST", "messages tidak boleh kosong"))
		return
	}
	// Batasi riwayat percakapan (maks 20 pesan terakhir)
	if len(req.Messages) > 20 {
		req.Messages = req.Messages[len(req.Messages)-20:]
	}
	total := 0
	for _, m := range req.Messages {
		total += utf8.RuneCountInString(m.Content)
	}
	if total > maxChatRunes {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "messages", Message: "Total pesan terlalu panjang"}))
		return
	}

	reply, err := h.svc.Chat(r.Context(), p.UserID, req.Messages)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}

	httpx.WriteData(w, http.StatusOK, ChatResponse{Reply: reply}, nil)
}
