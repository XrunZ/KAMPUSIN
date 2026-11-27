package opportunities

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrNotFound       = errors.New("peluang tidak ditemukan")
	ErrCategoryAbsent = errors.New("kategori tidak ditemukan")
)

const zeroUUID = "00000000-0000-0000-0000-000000000000"

const selectColumns = `
	o.id, o.category_id, c.code, c.name, o.title, o.slug, o.summary, o.description,
	o.organizer_name, o.registration_url, o.location, o.start_at, o.deadline_at,
	o.status, COALESCE(o.created_by::text, ''), o.created_at, o.updated_at`

type Filter struct {
	Query          string
	Category       string
	Status         string
	Sort           string
	Page           int
	Limit          int
	ViewerID       string
	BookmarkedOnly bool
}

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

func (r *Repository) List(ctx context.Context, f Filter) ([]Opportunity, int, error) {
	args := []any{}
	add := func(v any) string {
		args = append(args, v)
		return fmt.Sprintf("$%d", len(args))
	}

	viewer := f.ViewerID
	if viewer == "" {
		viewer = zeroUUID
	}
	viewerArg := add(viewer)

	where := []string{}
	if f.Status != "" {
		where = append(where, "o.status = "+add(f.Status))
	}
	if f.Category != "" {
		where = append(where, "c.code = "+add(f.Category))
	}
	if f.Query != "" {
		p := add("%" + f.Query + "%")
		where = append(where, "(o.title ILIKE "+p+" OR o.summary ILIKE "+p+" OR o.organizer_name ILIKE "+p+")")
	}
	if f.BookmarkedOnly {
		where = append(where, "b.user_id IS NOT NULL")
	}

	from := `
		FROM opportunities o
		JOIN categories c ON c.id = o.category_id
		LEFT JOIN bookmarks b ON b.opportunity_id = o.id AND b.user_id = ` + viewerArg
	whereSQL := ""
	if len(where) > 0 {
		whereSQL = " WHERE " + strings.Join(where, " AND ")
	}

	var total int
	if err := r.db.QueryRow(ctx, "SELECT count(*) "+from+whereSQL, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	order := "o.created_at DESC"
	if f.Sort == "deadline_asc" {
		order = "o.deadline_at ASC NULLS LAST, o.created_at DESC"
	}

	limitArg := add(f.Limit)
	offsetArg := add((f.Page - 1) * f.Limit)

	query := "SELECT " + selectColumns + ", (b.user_id IS NOT NULL) AS bookmarked " + from + whereSQL +
		" ORDER BY " + order + " LIMIT " + limitArg + " OFFSET " + offsetArg

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	items := []Opportunity{}
	for rows.Next() {
		o, err := scan(rows)
		if err != nil {
			return nil, 0, err
		}
		items = append(items, *o)
	}
	if err := rows.Err(); err != nil {
		return nil, 0, err
	}
	return items, total, nil
}

func (r *Repository) GetByID(ctx context.Context, id, viewerID string) (*Opportunity, error) {
	if viewerID == "" {
		viewerID = zeroUUID
	}
	row := r.db.QueryRow(ctx, "SELECT "+selectColumns+", (b.user_id IS NOT NULL) AS bookmarked "+
		"FROM opportunities o JOIN categories c ON c.id = o.category_id "+
		"LEFT JOIN bookmarks b ON b.opportunity_id = o.id AND b.user_id = $2 WHERE o.id = $1", id, viewerID)
	o, err := scan(row)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return o, nil
}

type CreateParams struct {
	CategoryCode    string
	Title           string
	Slug            string
	Summary         string
	Description     string
	OrganizerName   string
	RegistrationURL *string
	Location        *string
	StartAt         *time.Time
	DeadlineAt      *time.Time
	Status          string
	CreatedBy       string
}

func (r *Repository) Create(ctx context.Context, p CreateParams) (*Opportunity, error) {
	var id string
	err := r.db.QueryRow(ctx, `
		INSERT INTO opportunities (category_id, title, slug, summary, description, organizer_name,
			registration_url, location, start_at, deadline_at, status, created_by)
		VALUES ((SELECT id FROM categories WHERE code = $1), $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		RETURNING id`,
		p.CategoryCode, p.Title, p.Slug, p.Summary, p.Description, p.OrganizerName,
		p.RegistrationURL, p.Location, p.StartAt, p.DeadlineAt, p.Status, p.CreatedBy,
	).Scan(&id)
	if err != nil {
		if isCategoryAbsent(err) {
			return nil, ErrCategoryAbsent
		}
		return nil, err
	}
	return r.GetByID(ctx, id, p.CreatedBy)
}

// Update menerapkan perubahan parsial dan mengembalikan data terbaru.
func (r *Repository) Update(ctx context.Context, id string, in Input, viewerID string) (*Opportunity, error) {
	args := []any{}
	add := func(v any) string {
		args = append(args, v)
		return fmt.Sprintf("$%d", len(args))
	}

	sets := []string{}
	if in.CategoryCode != nil {
		sets = append(sets, "category_id = (SELECT id FROM categories WHERE code = "+add(*in.CategoryCode)+")")
	}
	if in.Title != nil {
		sets = append(sets, "title = "+add(*in.Title))
	}
	if in.Summary != nil {
		sets = append(sets, "summary = "+add(*in.Summary))
	}
	if in.Description != nil {
		sets = append(sets, "description = "+add(*in.Description))
	}
	if in.OrganizerName != nil {
		sets = append(sets, "organizer_name = "+add(*in.OrganizerName))
	}
	if in.RegistrationURLSet {
		if in.RegistrationURL == nil || strings.TrimSpace(*in.RegistrationURL) == "" {
			sets = append(sets, "registration_url = NULL")
		} else {
			sets = append(sets, "registration_url = "+add(strings.TrimSpace(*in.RegistrationURL)))
		}
	} else if in.RegistrationURL != nil {
		sets = append(sets, "registration_url = "+add(emptyToNil(*in.RegistrationURL)))
	}

	if in.LocationSet {
		if in.Location == nil || strings.TrimSpace(*in.Location) == "" {
			sets = append(sets, "location = NULL")
		} else {
			sets = append(sets, "location = "+add(strings.TrimSpace(*in.Location)))
		}
	} else if in.Location != nil {
		sets = append(sets, "location = "+add(emptyToNil(*in.Location)))
	}

	if in.StartAtSet {
		if in.StartAt == nil {
			sets = append(sets, "start_at = NULL")
		} else {
			sets = append(sets, "start_at = "+add(*in.StartAt))
		}
	} else if in.StartAt != nil {
		sets = append(sets, "start_at = "+add(*in.StartAt))
	}

	if in.DeadlineAtSet {
		if in.DeadlineAt == nil {
			sets = append(sets, "deadline_at = NULL")
		} else {
			sets = append(sets, "deadline_at = "+add(*in.DeadlineAt))
		}
	} else if in.DeadlineAt != nil {
		sets = append(sets, "deadline_at = "+add(*in.DeadlineAt))
	}
	if in.Status != nil {
		sets = append(sets, "status = "+add(*in.Status))
	}
	if len(sets) == 0 {
		return r.GetByID(ctx, id, viewerID)
	}
	sets = append(sets, "updated_at = now()")

	idArg := add(id)
	tag, err := r.db.Exec(ctx, "UPDATE opportunities SET "+strings.Join(sets, ", ")+" WHERE id = "+idArg, args...)
	if err != nil {
		if isCategoryAbsent(err) {
			return nil, ErrCategoryAbsent
		}
		return nil, err
	}
	if tag.RowsAffected() == 0 {
		return nil, ErrNotFound
	}
	return r.GetByID(ctx, id, viewerID)
}

// Archive menyembunyikan peluang tanpa menghapus riwayat datanya.
func (r *Repository) Archive(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `UPDATE opportunities SET status = 'archived', updated_at = now() WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// Delete menghapus permanen baris peluang; bookmark terkait terhapus via cascade.
func (r *Repository) Delete(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `DELETE FROM opportunities WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// Recommended mengambil peluang yang kategorinya cocok dengan minat pengguna.
func (r *Repository) Recommended(ctx context.Context, userID string, limit int) ([]Opportunity, error) {
	rows, err := r.db.Query(ctx, "SELECT "+selectColumns+", (b.user_id IS NOT NULL) AS bookmarked "+
		`FROM opportunities o
		JOIN categories c ON c.id = o.category_id
		JOIN user_interests ui ON ui.category_id = o.category_id AND ui.user_id = $1
		LEFT JOIN bookmarks b ON b.opportunity_id = o.id AND b.user_id = $1
		WHERE o.status = 'published' AND (o.deadline_at IS NULL OR o.deadline_at > now())
		ORDER BY (o.deadline_at IS NULL), o.deadline_at ASC, o.created_at DESC
		LIMIT $2`, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []Opportunity{}
	for rows.Next() {
		o, err := scan(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, *o)
	}
	return items, rows.Err()
}

func (r *Repository) CountByStatus(ctx context.Context) (map[string]int, error) {
	rows, err := r.db.Query(ctx, `SELECT status, count(*) FROM opportunities GROUP BY status`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]int{}
	for rows.Next() {
		var status string
		var total int
		if err := rows.Scan(&status, &total); err != nil {
			return nil, err
		}
		out[status] = total
	}
	return out, rows.Err()
}

type scanner interface {
	Scan(dest ...any) error
}

func scan(row scanner) (*Opportunity, error) {
	o := &Opportunity{}
	err := row.Scan(&o.ID, &o.CategoryID, &o.CategoryCode, &o.CategoryName, &o.Title, &o.Slug,
		&o.Summary, &o.Description, &o.OrganizerName, &o.RegistrationURL, &o.Location,
		&o.StartAt, &o.DeadlineAt, &o.Status, &o.CreatedBy, &o.CreatedAt, &o.UpdatedAt, &o.Bookmarked)
	if err != nil {
		return nil, err
	}
	return o, nil
}

func emptyToNil(s string) *string {
	if strings.TrimSpace(s) == "" {
		return nil
	}
	return &s
}

// Kategori tak dikenal membuat subquery category_id mengembalikan NULL
// (23502) atau melanggar foreign key (23503). Keduanya berarti kategori absen.
func isCategoryAbsent(err error) bool {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return false
	}
	return pgErr.Code == "23503" || (pgErr.Code == "23502" && pgErr.ColumnName == "category_id")
}
