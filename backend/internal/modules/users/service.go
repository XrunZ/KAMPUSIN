package users

import (
	"context"
	"errors"
	"net/mail"
	"strings"
	"unicode/utf8"

	"kampusin/backend/internal/shared/authx"
	"kampusin/backend/internal/shared/httpx"
)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service { return &Service{repo: repo} }

func (s *Service) Profile(ctx context.Context, userID string) (*Profile, error) {
	p, err := s.repo.Profile(ctx, userID)
	if errors.Is(err, ErrNotFound) {
		return nil, httpx.NotFound("Profil tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return p, nil
}

func (s *Service) UpdateProfile(ctx context.Context, userID string, in ProfileInput) (*Profile, error) {
	in.FullName = strings.TrimSpace(in.FullName)
	in.StudyProgram = strings.TrimSpace(in.StudyProgram)
	in.Interests = dedupe(in.Interests)

	details := []httpx.Detail{}
	if utf8.RuneCountInString(in.FullName) < 3 {
		details = append(details, httpx.Detail{Field: "full_name", Message: "Nama minimal 3 karakter"})
	}
	if in.Semester < 0 || in.Semester > 14 {
		details = append(details, httpx.Detail{Field: "semester", Message: "Semester harus antara 1 dan 14"})
	}
	if utf8.RuneCountInString(in.StudyProgram) > 100 {
		details = append(details, httpx.Detail{Field: "study_program", Message: "Program studi maksimal 100 karakter"})
	}
	if len(in.Interests) > 4 {
		details = append(details, httpx.Detail{Field: "interests", Message: "Maksimal 4 kategori minat"})
	}
	if in.Bio != nil {
		bio := strings.TrimSpace(*in.Bio)
		if utf8.RuneCountInString(bio) > 500 {
			details = append(details, httpx.Detail{Field: "bio", Message: "Bio maksimal 500 karakter"})
		}
		if bio == "" {
			in.Bio = nil
		} else {
			in.Bio = &bio
		}
	}
	if len(details) > 0 {
		return nil, httpx.ValidationError(details...)
	}

	if err := s.repo.UpdateProfile(ctx, userID, in); err != nil {
		if errors.Is(err, ErrUnknownInterest) {
			return nil, httpx.ValidationError(httpx.Detail{Field: "interests", Message: "Kategori minat tidak dikenal"})
		}
		return nil, err
	}
	return s.Profile(ctx, userID)
}

func (s *Service) SetInterests(ctx context.Context, userID string, codes []string) (*Profile, error) {
	codes = dedupe(codes)
	if len(codes) > 4 {
		return nil, httpx.ValidationError(httpx.Detail{Field: "interests", Message: "Maksimal 4 kategori minat"})
	}
	if err := s.repo.SetInterests(ctx, userID, codes); err != nil {
		if errors.Is(err, ErrUnknownInterest) {
			return nil, httpx.ValidationError(httpx.Detail{Field: "interests", Message: "Kategori minat tidak dikenal"})
		}
		return nil, err
	}
	return s.Profile(ctx, userID)
}

func (s *Service) List(ctx context.Context, page, limit int, query string) ([]User, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}
	return s.repo.List(ctx, limit, (page-1)*limit, strings.TrimSpace(query))
}

func (s *Service) SetRole(ctx context.Context, targetID, actorID string, role Role) (*User, error) {
	if !role.Valid() {
		return nil, httpx.ValidationError(httpx.Detail{Field: "role", Message: "Role harus student atau admin"})
	}
	if targetID == actorID {
		return nil, httpx.Forbidden("Tidak dapat mengubah role akun sendiri")
	}
	if err := s.repo.UpdateRole(ctx, targetID, role); err != nil {
		if errors.Is(err, ErrNotFound) {
			return nil, httpx.NotFound("User tidak ditemukan")
		}
		return nil, err
	}
	return s.repo.FindByID(ctx, targetID)
}

// UpdateIdentity mengubah nama dan email akun dari dashboard admin.
func (s *Service) Get(ctx context.Context, id string) (*User, error) {
	u, err := s.repo.FindByID(ctx, id)
	if errors.Is(err, ErrNotFound) {
		return nil, httpx.NotFound("User tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return u, nil
}

func (s *Service) UpdateIdentity(ctx context.Context, targetID string, in AdminIdentityInput) (*User, error) {
	in.FullName = strings.TrimSpace(in.FullName)
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))

	details := []httpx.Detail{}
	if utf8.RuneCountInString(in.FullName) < 3 {
		details = append(details, httpx.Detail{Field: "full_name", Message: "Nama minimal 3 karakter"})
	}
	if !isValidEmail(in.Email) {
		details = append(details, httpx.Detail{Field: "email", Message: "Format email tidak valid"})
	}
	if len(details) > 0 {
		return nil, httpx.ValidationError(details...)
	}

	user, err := s.repo.UpdateIdentity(ctx, targetID, in.Email, in.FullName)
	if errors.Is(err, ErrEmailTaken) {
		return nil, httpx.Conflict("Email sudah dipakai akun lain")
	}
	if errors.Is(err, ErrNotFound) {
		return nil, httpx.NotFound("User tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return user, nil
}

// Delete menghapus akun bersama data turunannya (bookmark, profil, minat, sesi
// terhapus otomatis via ON DELETE CASCADE). Admin tidak dapat menghapus dirinya sendiri.
func (s *Service) Delete(ctx context.Context, targetID, actorID string) error {
	if targetID == actorID {
		return httpx.Forbidden("Tidak dapat menghapus akun sendiri")
	}
	if err := s.repo.Delete(ctx, targetID); err != nil {
		if errors.Is(err, ErrNotFound) {
			return httpx.NotFound("User tidak ditemukan")
		}
		return err
	}
	return nil
}

// ResetPassword mengganti password akun lain dari dashboard admin tanpa
// password lama, lalu mencabut semua sesi login target agar token lama mati.
func (s *Service) ResetPassword(ctx context.Context, targetID, actorID, newPassword string) error {
	if targetID == actorID {
		return httpx.Forbidden("Gunakan halaman profil untuk mengubah password akun sendiri")
	}
	if utf8.RuneCountInString(newPassword) < 8 {
		return httpx.ValidationError(httpx.Detail{Field: "new_password", Message: "Password baru minimal 8 karakter"})
	}

	newHash, err := authx.HashPassword(newPassword)
	if err != nil {
		return err
	}
	if err := s.repo.UpdatePassword(ctx, targetID, newHash); err != nil {
		if errors.Is(err, ErrNotFound) {
			return httpx.NotFound("User tidak ditemukan")
		}
		return err
	}
	return s.repo.RevokeSessions(ctx, targetID)
}

func isValidEmail(email string) bool {
	addr, err := mail.ParseAddress(email)
	return err == nil && strings.EqualFold(addr.Address, email) && strings.Contains(email, ".")
}

func (s *Service) ChangePassword(ctx context.Context, userID, oldPassword, newPassword string) error {
	details := []httpx.Detail{}
	if oldPassword == "" {
		details = append(details, httpx.Detail{Field: "old_password", Message: "Password saat ini wajib diisi"})
	}
	if utf8.RuneCountInString(newPassword) < 8 {
		details = append(details, httpx.Detail{Field: "new_password", Message: "Password baru minimal 8 karakter"})
	}
	if len(details) > 0 {
		return httpx.ValidationError(details...)
	}

	u, err := s.repo.FindByID(ctx, userID)
	if errors.Is(err, ErrNotFound) {
		return httpx.NotFound("User tidak ditemukan")
	}
	if err != nil {
		return err
	}

	if !authx.CheckPassword(u.PasswordHash, oldPassword) {
		return httpx.ValidationError(httpx.Detail{Field: "old_password", Message: "Password saat ini salah"})
	}

	newHash, err := authx.HashPassword(newPassword)
	if err != nil {
		return err
	}

	return s.repo.UpdatePassword(ctx, userID, newHash)
}

func dedupe(values []string) []string {
	seen := map[string]bool{}
	out := []string{}
	for _, v := range values {
		v = strings.TrimSpace(v)
		if v == "" || seen[v] {
			continue
		}
		seen[v] = true
		out = append(out, v)
	}
	return out
}
