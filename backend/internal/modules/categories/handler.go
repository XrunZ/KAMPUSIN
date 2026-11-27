package categories

import (
	"errors"
	"net/http"
	"strings"

	"kampusin/backend/internal/shared/httpx"
)

type Handler struct {
	repo *Repository
}

func NewHandler(repo *Repository) *Handler { return &Handler{repo: repo} }

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.repo.List(r.Context())
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, list, nil)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	cat, err := h.repo.GetByID(r.Context(), id)
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, httpx.NotFound("kategori tidak ditemukan"))
		return
	}
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, cat, nil)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	body, err := httpx.DecodeJSON[struct {
		Code string `json:"code"`
		Name string `json:"name"`
	}](r)
	if err != nil {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "body", Message: err.Error()}))
		return
	}
	body.Code = strings.TrimSpace(strings.ToLower(body.Code))
	body.Name = strings.TrimSpace(body.Name)
	if body.Code == "" {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "code", Message: "kode kategori wajib diisi"}))
		return
	}
	if body.Name == "" {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "name", Message: "nama kategori wajib diisi"}))
		return
	}

	cat, err := h.repo.Create(r.Context(), body.Code, body.Name)
	if errors.Is(err, ErrDuplicate) {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "code", Message: "kode kategori sudah dipakai"}))
		return
	}
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusCreated, cat, nil)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	body, err := httpx.DecodeJSON[struct {
		Code string `json:"code"`
		Name string `json:"name"`
	}](r)
	if err != nil {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "body", Message: err.Error()}))
		return
	}
	body.Code = strings.TrimSpace(strings.ToLower(body.Code))
	body.Name = strings.TrimSpace(body.Name)
	if body.Code == "" {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "code", Message: "kode kategori wajib diisi"}))
		return
	}
	if body.Name == "" {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "name", Message: "nama kategori wajib diisi"}))
		return
	}

	cat, err := h.repo.Update(r.Context(), id, body.Code, body.Name)
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, httpx.NotFound("kategori tidak ditemukan"))
		return
	}
	if errors.Is(err, ErrDuplicate) {
		httpx.WriteError(w, r, httpx.ValidationError(httpx.Detail{Field: "code", Message: "kode kategori sudah dipakai"}))
		return
	}
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, cat, nil)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	err := h.repo.Delete(r.Context(), id)
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, httpx.NotFound("kategori tidak ditemukan"))
		return
	}
	if errors.Is(err, ErrInUse) {
		httpx.WriteError(w, r, httpx.Conflict("Kategori masih dipakai peluang atau minat pengguna. Arsipkan/ubah peluangnya dulu, atau pilih kategori lain."))
		return
	}
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
