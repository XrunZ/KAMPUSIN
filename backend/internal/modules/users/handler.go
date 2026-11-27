package users

import (
	"net/http"

	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler { return &Handler{svc: svc} }

type interestsInput struct {
	Interests []string `json:"interests"`
}

type roleInput struct {
	Role Role `json:"role"`
}

type changePasswordInput struct {
	OldPassword string `json:"old_password"`
	NewPassword string `json:"new_password"`
}

// resetPasswordInput dipakai admin untuk mengganti password akun lain.
type resetPasswordInput struct {
	NewPassword string `json:"new_password"`
}

func (h *Handler) Profile(w http.ResponseWriter, r *http.Request) {
	p, _ := httpserver.PrincipalFrom(r.Context())
	profile, err := h.svc.Profile(r.Context(), p.UserID)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, profile, nil)
}

func (h *Handler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[ProfileInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	p, _ := httpserver.PrincipalFrom(r.Context())
	profile, err := h.svc.UpdateProfile(r.Context(), p.UserID, in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, profile, nil)
}

func (h *Handler) SetInterests(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[interestsInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	p, _ := httpserver.PrincipalFrom(r.Context())
	profile, err := h.svc.SetInterests(r.Context(), p.UserID, in.Interests)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, profile, nil)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	page := atoiDefault(r.URL.Query().Get("page"), 1)
	limit := atoiDefault(r.URL.Query().Get("limit"), 20)
	list, total, err := h.svc.List(r.Context(), page, limit, r.URL.Query().Get("q"))
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, list, map[string]int{"page": page, "limit": limit, "total": total})
}

func (h *Handler) UpdateRole(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[roleInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	actor, _ := httpserver.PrincipalFrom(r.Context())
	user, err := h.svc.SetRole(r.Context(), r.PathValue("id"), actor.UserID, in.Role)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, user, nil)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	user, err := h.svc.Get(r.Context(), r.PathValue("id"))
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, user, nil)
}

func (h *Handler) UpdateIdentity(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[AdminIdentityInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	user, err := h.svc.UpdateIdentity(r.Context(), r.PathValue("id"), in)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, user, nil)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	actor, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.Delete(r.Context(), r.PathValue("id"), actor.UserID); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) ResetPassword(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[resetPasswordInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	actor, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.ResetPassword(r.Context(), r.PathValue("id"), actor.UserID, in.NewPassword); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, map[string]string{"message": "Password berhasil direset"}, nil)
}

func (h *Handler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.DecodeJSON[changePasswordInput](r)
	if err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	p, _ := httpserver.PrincipalFrom(r.Context())
	if err := h.svc.ChangePassword(r.Context(), p.UserID, in.OldPassword, in.NewPassword); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	httpx.WriteData(w, http.StatusOK, map[string]string{"message": "Password berhasil diperbarui"}, nil)
}

func atoiDefault(v string, fallback int) int {
	n := 0
	for _, c := range v {
		if c < '0' || c > '9' {
			return fallback
		}
		n = n*10 + int(c-'0')
	}
	if n == 0 {
		return fallback
	}
	return n
}
