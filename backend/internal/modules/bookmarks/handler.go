package bookmarks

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
	items, err := h.svc.List(r.Context(), p.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, items, nil)
}

func (h *Handler) Add(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.Add(r.Context(), p.UserID, r.PathValue("opportunityId")); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusCreated, map[string]bool{"bookmarked": true}, nil)
}

func (h *Handler) Remove(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.Remove(r.Context(), p.UserID, r.PathValue("opportunityId")); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
