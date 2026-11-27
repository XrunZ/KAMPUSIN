package recommendations

import (
	"net/http"

	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler { return &Handler{svc: svc} }

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	items, err := h.svc.List(r.Context(), p.UserID, 6)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, items, nil)
}
