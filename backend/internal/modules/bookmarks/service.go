package bookmarks

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"kampusin/backend/internal/modules/opportunities"
	"kampusin/backend/internal/shared/httpx"
)

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

type Service struct {
	repo *Repository
	opps *opportunities.Service
}

func NewService(repo *Repository, opps *opportunities.Service) *Service {
	return &Service{repo: repo, opps: opps}
}

// List mengembalikan bookmark apa adanya, termasuk peluang yang sudah diarsipkan,
// agar pengguna tetap bisa melihat riwayat simpanannya.
func (s *Service) List(ctx context.Context, userID string) ([]opportunities.Opportunity, error) {
	return s.repo.listAll(ctx, userID)
}

func (s *Service) Add(ctx context.Context, userID, opportunityID string) error {
	item, err := s.opps.Get(ctx, opportunityID, userID)
	var appErr *httpx.AppError
	if errors.As(err, &appErr) && appErr.Status == 404 {
		return httpx.NotFound("Peluang tidak ditemukan")
	}
	if err != nil {
		return err
	}
	if item.Status != opportunities.StatusPublished {
		return httpx.NotFound("Peluang tidak ditemukan")
	}
	if err := s.repo.add(ctx, userID, opportunityID); err != nil {
		var pgErr *pgconn.PgError
		// Pelanggaran foreign key berarti sesi mengacu pada akun yang sudah tidak ada
		// atau peluang yang baru dihapus — balas 4xx yang jelas, bukan 500.
		if errors.As(err, &pgErr) && pgErr.Code == "23503" {
			return httpx.Unauthorized("Sesi tidak valid. Silakan login ulang.")
		}
		return err
	}
	return nil
}

func (s *Service) Remove(ctx context.Context, userID, opportunityID string) error {
	return s.repo.remove(ctx, userID, opportunityID)
}
