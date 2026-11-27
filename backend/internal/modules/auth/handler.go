package auth

import (
	"net/http"

	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler { return &Handler{svc: svc} }

type refreshInput struct {
	RefreshToken string `json:"refresh_token"`
}

type authResponse struct {
	User   any        `json:"user"`
	Tokens *TokenPair `json:"tokens,omitempty"`
}

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[RegisterInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	user, err := h.svc.Register(r.Context(), in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusCreated, authResponse{User: user}, nil)
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[LoginInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	user, pair, err := h.svc.Login(r.Context(), in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, authResponse{User: user, Tokens: pair}, nil)
}

func (h *Handler) Refresh(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[refreshInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	pair, err := h.svc.Refresh(r.Context(), in.RefreshToken)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, pair, nil)
}

func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[refreshInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	if err := h.svc.Logout(r.Context(), in.RefreshToken); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	p, ok := httpserver.PrincipalFrom(r.Context())
	if !ok {
		httpx.WriteError(w, r, httpx.Unauthorized("Belum terautentikasi"))
		return
	}
	profile, err := h.svc.Me(r.Context(), p.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, profile, nil)
}
