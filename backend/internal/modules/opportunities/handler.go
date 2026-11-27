package opportunities

import (
	"net/http"

	"kampusin/backend/internal/modules/users"
	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler { return &Handler{svc: svc} }

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	params := ParseListParams(r, StatusPublished)
	viewer, _ := httpserver.PrincipalFrom(r.Context())
	// Hanya admin yang boleh melihat draf/arsip; pengguna lain selalu melihat
	// peluang terbit, apa pun query string yang dikirim.
	if viewer.Role == string(users.RoleAdmin) {
		if r.URL.Query().Get("status") == "all" {
			params.Status = ""
		}
	} else {
		params.Status = StatusPublished
	}
	items, meta, err := h.svc.List(r.Context(), params, viewer.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, items, meta)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	viewer, _ := httpserver.PrincipalFrom(r.Context())
	item, err := h.svc.Get(r.Context(), r.PathValue("id"), viewer.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	if item.Status != StatusPublished && viewer.Role != string(users.RoleAdmin) {
		httpx.WriteError(w, r, httpx.NotFound("Peluang tidak ditemukan"))
		return
	}
	httpx.WriteData(w, http.StatusOK, item, nil)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[Input](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	admin, _ := httpserver.PrincipalFrom(r.Context())
	item, err := h.svc.Create(r.Context(), in, admin.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusCreated, item, nil)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[Input](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	admin, _ := httpserver.PrincipalFrom(r.Context())
	item, err := h.svc.Update(r.Context(), r.PathValue("id"), in, admin.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, item, nil)
}

func (h *Handler) Archive(w http.ResponseWriter, r *http.Request) {
	if err := h.svc.Archive(r.Context(), r.PathValue("id")); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Destroy menghapus permanen peluang dari database.
func (h *Handler) Destroy(w http.ResponseWriter, r *http.Request) {
	if err := h.svc.Delete(r.Context(), r.PathValue("id")); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
