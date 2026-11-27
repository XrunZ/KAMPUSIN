package tasks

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

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	t, err := h.svc.Get(r.Context(), p.UserID, r.PathValue("id"))
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, t, nil)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[CreateInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	p, _ := httpserver.PrincipalFrom(r.Context())
	t, err := h.svc.Create(r.Context(), p.UserID, in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusCreated, t, nil)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[UpdateInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	p, _ := httpserver.PrincipalFrom(r.Context())
	t, err := h.svc.Update(r.Context(), p.UserID, r.PathValue("id"), in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, t, nil)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.Delete(r.Context(), p.UserID, r.PathValue("id")); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
