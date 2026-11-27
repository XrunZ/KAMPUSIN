package tasks

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository { return &Repository{db: db} }

const taskColumns = `id, title, description, priority, status, due_at, source_opportunity_id, created_at, updated_at`

func scanTask(row pgx.Row) (Task, error) {
	var t Task
	err := row.Scan(&t.ID, &t.Title, &t.Description, &t.Priority, &t.Status,
		&t.DueAt, &t.SourceOpportunityID, &t.CreatedAt, &t.UpdatedAt)
	return t, err
}

func (r *Repository) list(ctx context.Context, userID string) ([]Task, error) {
	rows, err := r.db.Query(ctx, `
		SELECT `+taskColumns+`
		FROM tasks
		WHERE user_id = $1
		ORDER BY (status = 'done'), due_at ASC NULLS LAST, created_at DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []Task{}
	for rows.Next() {
		t, err := scanTask(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, t)
	}
	return items, rows.Err()
}

func (r *Repository) get(ctx context.Context, userID, id string) (Task, error) {
	return scanTask(r.db.QueryRow(ctx, `
		SELECT `+taskColumns+`
		FROM tasks WHERE id = $1 AND user_id = $2`, id, userID))
}

func (r *Repository) findBySource(ctx context.Context, userID, opportunityID string) (Task, error) {
	return scanTask(r.db.QueryRow(ctx, `
		SELECT `+taskColumns+`
		FROM tasks WHERE user_id = $1 AND source_opportunity_id = $2`, userID, opportunityID))
}

func (r *Repository) create(ctx context.Context, userID string, in CreateInput) (Task, error) {
	return scanTask(r.db.QueryRow(ctx, `
		INSERT INTO tasks (user_id, title, description, priority, status, due_at, source_opportunity_id)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING `+taskColumns,
		userID, in.Title, in.Description, in.Priority, in.Status, in.DueAt, in.SourceOpportunityID))
}

func (r *Repository) update(ctx context.Context, userID string, t Task) (Task, error) {
	return scanTask(r.db.QueryRow(ctx, `
		UPDATE tasks
		SET title = $3, priority = $4, status = $5, due_at = $6, updated_at = now()
		WHERE id = $1 AND user_id = $2
		RETURNING `+taskColumns,
		t.ID, userID, t.Title, t.Priority, t.Status, t.DueAt))
}

func (r *Repository) delete(ctx context.Context, userID, id string) (int64, error) {
	tag, err := r.db.Exec(ctx, `DELETE FROM tasks WHERE id = $1 AND user_id = $2`, id, userID)
	if err != nil {
		return 0, err
	}
	return tag.RowsAffected(), nil
}
