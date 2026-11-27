package tasks

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"kampusin/backend/internal/shared/httpx"
)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service { return &Service{repo: repo} }

func (s *Service) List(ctx context.Context, userID string) ([]Task, error) {
	return s.repo.list(ctx, userID)
}

func (s *Service) Get(ctx context.Context, userID, id string) (Task, error) {
	t, err := s.repo.get(ctx, userID, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return Task{}, httpx.NotFound("Tugas tidak ditemukan")
	}
	return t, err
}

func (s *Service) Create(ctx context.Context, userID string, in CreateInput) (Task, error) {
	in, err := validateCreate(in)
	if err != nil {
		return Task{}, err
	}

	// Saran dari peluang tersimpan boleh dikirim berulang; kembalikan yang sudah ada.
	if in.SourceOpportunityID != nil {
		existing, err := s.repo.findBySource(ctx, userID, *in.SourceOpportunityID)
		if err == nil {
			return existing, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return Task{}, err
		}
	}

	t, err := s.repo.create(ctx, userID, in)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && (pgErr.Code == "23503" || pgErr.Code == "22P02") {
			return Task{}, httpx.ValidationError(httpx.Detail{
				Field: "source_opportunity_id", Message: "Peluang sumber tidak valid",
			})
		}
		return Task{}, err
	}
	return t, nil
}

func (s *Service) Update(ctx context.Context, userID, id string, in UpdateInput) (Task, error) {
	current, err := s.repo.get(ctx, userID, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return Task{}, httpx.NotFound("Tugas tidak ditemukan")
	}
	if err != nil {
		return Task{}, err
	}

	next, err := applyUpdate(current, in)
	if err != nil {
		return Task{}, err
	}

	updated, err := s.repo.update(ctx, userID, next)
	if errors.Is(err, pgx.ErrNoRows) {
		return Task{}, httpx.NotFound("Tugas tidak ditemukan")
	}
	return updated, err
}

func (s *Service) Delete(ctx context.Context, userID, id string) error {
	affected, err := s.repo.delete(ctx, userID, id)
	if err != nil {
		return err
	}
	if affected == 0 {
		return httpx.NotFound("Tugas tidak ditemukan")
	}
	return nil
}

func validateCreate(in CreateInput) (CreateInput, error) {
	details := []httpx.Detail{}

	in.Title = strings.TrimSpace(in.Title)
	if in.Title == "" {
		details = append(details, httpx.Detail{Field: "title", Message: "Judul tugas wajib diisi"})
	} else if utf8.RuneCountInString(in.Title) > 200 {
		details = append(details, httpx.Detail{Field: "title", Message: "Judul tugas maksimal 200 karakter"})
	}

	if in.Description != nil {
		desc := strings.TrimSpace(*in.Description)
		if utf8.RuneCountInString(desc) > 1000 {
			details = append(details, httpx.Detail{Field: "description", Message: "Deskripsi maksimal 1000 karakter"})
		}
		if desc == "" {
			in.Description = nil
		} else {
			in.Description = &desc
		}
	}

	if in.Priority == "" {
		in.Priority = PriorityMedium
	}
	if !in.Priority.Valid() {
		details = append(details, httpx.Detail{Field: "priority", Message: "Prioritas harus low, medium, atau high"})
	}

	if in.Status == "" {
		in.Status = StatusTodo
	}
	if !in.Status.Valid() {
		details = append(details, httpx.Detail{Field: "status", Message: "Status harus todo, in_progress, atau done"})
	}

	if len(details) > 0 {
		return CreateInput{}, httpx.ValidationError(details...)
	}
	return in, nil
}

func applyUpdate(t Task, in UpdateInput) (Task, error) {
	details := []httpx.Detail{}

	if in.Title != nil {
		title := strings.TrimSpace(*in.Title)
		if title == "" {
			details = append(details, httpx.Detail{Field: "title", Message: "Judul tugas wajib diisi"})
		} else if utf8.RuneCountInString(title) > 200 {
			details = append(details, httpx.Detail{Field: "title", Message: "Judul tugas maksimal 200 karakter"})
		}
		t.Title = title
	}

	if in.Priority != nil {
		if !in.Priority.Valid() {
			details = append(details, httpx.Detail{Field: "priority", Message: "Prioritas harus low, medium, atau high"})
		}
		t.Priority = *in.Priority
	}

	if in.Status != nil {
		if !in.Status.Valid() {
			details = append(details, httpx.Detail{Field: "status", Message: "Status harus todo, in_progress, atau done"})
		}
		t.Status = *in.Status
	}

	if len(in.DueAt) > 0 {
		if bytes.Equal(bytes.TrimSpace(in.DueAt), []byte("null")) {
			t.DueAt = nil
		} else {
			var due time.Time
			if err := json.Unmarshal(in.DueAt, &due); err != nil {
				details = append(details, httpx.Detail{Field: "due_at", Message: "Format tenggat tidak valid"})
			} else {
				t.DueAt = &due
			}
		}
	}

	if len(details) > 0 {
		return Task{}, httpx.ValidationError(details...)
	}
	return t, nil
}
