package users

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrEmailTaken      = errors.New("email sudah terdaftar")
	ErrNotFound        = errors.New("user tidak ditemukan")
	ErrUnknownInterest = errors.New("kategori minat tidak dikenal")
)

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

func (r *Repository) Create(ctx context.Context, email, passwordHash, fullName string, role Role) (*User, error) {
	u := &User{}
	err := r.db.QueryRow(ctx, `
		INSERT INTO users (email, password_hash, full_name, role)
		VALUES ($1, $2, $3, $4)
		RETURNING id, email, password_hash, full_name, role, created_at`,
		email, passwordHash, fullName, string(role),
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FullName, &u.Role, &u.CreatedAt)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrEmailTaken
		}
		return nil, err
	}
	return u, nil
}

func (r *Repository) FindByEmail(ctx context.Context, email string) (*User, error) {
	return r.findOne(ctx, "SELECT id, email, password_hash, full_name, role, created_at FROM users WHERE lower(email) = lower($1)", email)
}

func (r *Repository) FindByID(ctx context.Context, id string) (*User, error) {
	return r.findOne(ctx, `SELECT id, email, password_hash, full_name, role, created_at FROM users WHERE id = $1`, id)
}

// UpdateIdentity mengubah nama dan email akun oleh admin.
func (r *Repository) UpdateIdentity(ctx context.Context, id, email, fullName string) (*User, error) {
	u := &User{}
	err := r.db.QueryRow(ctx, `
		UPDATE users SET email = $2, full_name = $3, updated_at = now()
		WHERE id = $1
		RETURNING id, email, password_hash, full_name, role, created_at`,
		id, email, fullName,
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FullName, &u.Role, &u.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrEmailTaken
		}
		return nil, err
	}
	return u, nil
}

func (r *Repository) Delete(ctx context.Context, id string) error {
	tag, err := r.db.Exec(ctx, `DELETE FROM users WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// RevokeSessions mencabut seluruh refresh token user (mis. setelah reset password).
func (r *Repository) RevokeSessions(ctx context.Context, userID string) error {
	_, err := r.db.Exec(ctx, `
		UPDATE refresh_tokens SET revoked_at = now()
		WHERE user_id = $1 AND revoked_at IS NULL`, userID)
	return err
}

func (r *Repository) findOne(ctx context.Context, query string, arg string) (*User, error) {
	u := &User{}
	err := r.db.QueryRow(ctx, query, arg).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FullName, &u.Role, &u.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return u, nil
}

func (r *Repository) Profile(ctx context.Context, userID string) (*Profile, error) {
	p := &Profile{Interests: []string{}}
	err := r.db.QueryRow(ctx, `
		SELECT u.id, u.email, u.full_name, u.role, u.created_at,
		       COALESCE(sp.study_program, ''), COALESCE(sp.semester, 0), sp.bio
		FROM users u
		LEFT JOIN student_profiles sp ON sp.user_id = u.id
		WHERE u.id = $1`, userID,
	).Scan(&p.UserID, &p.Email, &p.FullName, &p.Role, &p.CreatedAt, &p.StudyProgram, &p.Semester, &p.Bio)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	interests, err := r.Interests(ctx, userID)
	if err != nil {
		return nil, err
	}
	p.Interests = interests
	return p, nil
}

func (r *Repository) Interests(ctx context.Context, userID string) ([]string, error) {
	rows, err := r.db.Query(ctx, `
		SELECT c.code FROM user_interests ui
		JOIN categories c ON c.id = ui.category_id
		WHERE ui.user_id = $1
		ORDER BY c.code`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	codes := []string{}
	for rows.Next() {
		var code string
		if err := rows.Scan(&code); err != nil {
			return nil, err
		}
		codes = append(codes, code)
	}
	return codes, rows.Err()
}

// UpdateProfile menyimpan profil dan minat dalam satu transaksi.
func (r *Repository) UpdateProfile(ctx context.Context, userID string, in ProfileInput) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	if _, err := tx.Exec(ctx, `
		UPDATE users SET full_name = $2, updated_at = now() WHERE id = $1`, userID, in.FullName); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO student_profiles (user_id, study_program, semester, bio)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (user_id) DO UPDATE
		SET study_program = EXCLUDED.study_program, semester = EXCLUDED.semester,
		    bio = EXCLUDED.bio, updated_at = now()`,
		userID, in.StudyProgram, in.Semester, in.Bio); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM user_interests WHERE user_id = $1`, userID); err != nil {
		return err
	}
	if len(in.Interests) > 0 {
		tag, err := tx.Exec(ctx, `
			INSERT INTO user_interests (user_id, category_id)
			SELECT $1, id FROM categories WHERE code = ANY($2)`, userID, in.Interests)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != int64(len(in.Interests)) {
			return ErrUnknownInterest
		}
	}
	return tx.Commit(ctx)
}

// SetInterests mengganti seluruh minat pengguna secara atomik.
func (r *Repository) SetInterests(ctx context.Context, userID string, codes []string) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	if _, err := tx.Exec(ctx, `DELETE FROM user_interests WHERE user_id = $1`, userID); err != nil {
		return err
	}
	if len(codes) > 0 {
		tag, err := tx.Exec(ctx, `
			INSERT INTO user_interests (user_id, category_id)
			SELECT $1, id FROM categories WHERE code = ANY($2)`, userID, codes)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != int64(len(codes)) {
			return ErrUnknownInterest
		}
	}
	return tx.Commit(ctx)
}

// List mengembalikan pengguna terbaru. Query opsional mencocokkan nama atau email.
func (r *Repository) List(ctx context.Context, limit, offset int, query string) ([]User, int, error) {
	where := ""
	args := []any{}
	if query != "" {
		args = append(args, "%"+query+"%")
		where = " WHERE full_name ILIKE $1 OR email ILIKE $1"
	}

	var total int
	if err := r.db.QueryRow(ctx, `SELECT count(*) FROM users`+where, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	limitArg := fmt.Sprintf("$%d", len(args)+1)
	offsetArg := fmt.Sprintf("$%d", len(args)+2)
	queryArgs := append(append([]any{}, args...), limit, offset)
	rows, err := r.db.Query(ctx, `
		SELECT id, email, full_name, role, created_at FROM users`+where+`
		ORDER BY created_at DESC LIMIT `+limitArg+` OFFSET `+offsetArg, queryArgs...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	list := []User{}
	for rows.Next() {
		var u User
		if err := rows.Scan(&u.ID, &u.Email, &u.FullName, &u.Role, &u.CreatedAt); err != nil {
			return nil, 0, err
		}
		list = append(list, u)
	}
	return list, total, rows.Err()
}

func (r *Repository) UpdateRole(ctx context.Context, userID string, role Role) error {
	tag, err := r.db.Exec(ctx, `UPDATE users SET role = $2, updated_at = now() WHERE id = $1`, userID, string(role))
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *Repository) Count(ctx context.Context) (int, error) {
	var total int
	err := r.db.QueryRow(ctx, `SELECT count(*) FROM users`).Scan(&total)
	return total, err
}

func (r *Repository) UpdatePassword(ctx context.Context, userID, newHash string) error {
	tag, err := r.db.Exec(ctx, `UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1`, userID, newHash)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}
