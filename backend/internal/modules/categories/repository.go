package categories

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrNotFound  = errors.New("kategori tidak ditemukan")
	ErrDuplicate = errors.New("kode kategori sudah dipakai")
	ErrInUse     = errors.New("kategori masih dipakai")
)

type Category struct {
	ID        string    `json:"id"`
	Code      string    `json:"code"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

func (r *Repository) List(ctx context.Context) ([]Category, error) {
	rows, err := r.db.Query(ctx, `SELECT id, code, name, created_at FROM categories ORDER BY name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []Category{}
	for rows.Next() {
		var c Category
		if err := rows.Scan(&c.ID, &c.Code, &c.Name, &c.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, c)
	}
	return list, rows.Err()
}

func (r *Repository) GetByID(ctx context.Context, id string) (Category, error) {
	var c Category
	err := r.db.QueryRow(ctx,
		`SELECT id, code, name, created_at FROM categories WHERE id = $1`,
		id,
	).Scan(&c.ID, &c.Code, &c.Name, &c.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return Category{}, ErrNotFound
	}
	return c, err
}

func (r *Repository) Create(ctx context.Context, code, name string) (Category, error) {
	var c Category
	err := r.db.QueryRow(ctx,
		`INSERT INTO categories (code, name) VALUES ($1, $2)
		 RETURNING id, code, name, created_at`,
		code, name,
	).Scan(&c.ID, &c.Code, &c.Name, &c.CreatedAt)
	if err != nil {
		if pgErr := asPgError(err); pgErr != nil && pgErr.Code == "23505" {
			return Category{}, ErrDuplicate
		}
		return Category{}, err
	}
	return c, nil
}

func (r *Repository) Update(ctx context.Context, id, code, name string) (Category, error) {
	var c Category
	err := r.db.QueryRow(ctx,
		`UPDATE categories SET code = $2, name = $3 WHERE id = $1
		 RETURNING id, code, name, created_at`,
		id, code, name,
	).Scan(&c.ID, &c.Code, &c.Name, &c.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return Category{}, ErrNotFound
	}
	if err != nil {
		if pgErr := asPgError(err); pgErr != nil && pgErr.Code == "23505" {
			return Category{}, ErrDuplicate
		}
		return Category{}, err
	}
	return c, nil
}

func (r *Repository) Delete(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `DELETE FROM categories WHERE id = $1`, id)
	if err != nil {
		// 23503 = foreign key violation; kategori masih dirujuk opportunities atau user_interests.
		if pgErr := asPgError(err); pgErr != nil && pgErr.Code == "23503" {
			return ErrInUse
		}
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func asPgError(err error) *pgconn.PgError {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr
	}
	return nil
}
