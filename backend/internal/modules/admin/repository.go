package admin

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Stats struct {
	TotalOpportunities int `json:"total_opportunities"`
	Published          int `json:"published"`
	Draft              int `json:"draft"`
	Archived           int `json:"archived"`
	Users              int `json:"users"`
	Bookmarks          int `json:"bookmarks"`
	UpcomingDeadlines  int `json:"upcoming_deadlines"`
}

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

func (r *Repository) Stats(ctx context.Context) (*Stats, error) {
	s := &Stats{}
	err := r.db.QueryRow(ctx, `
		SELECT
			(SELECT count(*) FROM opportunities),
			(SELECT count(*) FROM opportunities WHERE status = 'published'),
			(SELECT count(*) FROM opportunities WHERE status = 'draft'),
			(SELECT count(*) FROM opportunities WHERE status = 'archived'),
			(SELECT count(*) FROM users),
			(SELECT count(*) FROM bookmarks),
			(SELECT count(*) FROM opportunities
			 WHERE status = 'published' AND deadline_at BETWEEN now() AND now() + interval '7 days')`,
	).Scan(&s.TotalOpportunities, &s.Published, &s.Draft, &s.Archived, &s.Users, &s.Bookmarks, &s.UpcomingDeadlines)
	if err != nil {
		return nil, err
	}
	return s, nil
}
