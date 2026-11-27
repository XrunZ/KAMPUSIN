package bookmarks

import (
	"context"

	"kampusin/backend/internal/modules/opportunities"
)

func (r *Repository) add(ctx context.Context, userID, opportunityID string) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO bookmarks (user_id, opportunity_id) VALUES ($1, $2)
		ON CONFLICT (user_id, opportunity_id) DO NOTHING`, userID, opportunityID)
	return err
}

func (r *Repository) remove(ctx context.Context, userID, opportunityID string) error {
	_, err := r.db.Exec(ctx, `
		DELETE FROM bookmarks WHERE user_id = $1 AND opportunity_id = $2`, userID, opportunityID)
	return err
}

func (r *Repository) listAll(ctx context.Context, userID string) ([]opportunities.Opportunity, error) {
	rows, err := r.db.Query(ctx, `
		SELECT o.id, o.category_id, c.code, c.name, o.title, o.slug, o.summary, o.description,
		       o.organizer_name, o.registration_url, o.location, o.start_at, o.deadline_at,
		       o.status, COALESCE(o.created_by::text, ''), o.created_at, o.updated_at, true AS bookmarked
		FROM bookmarks b
		JOIN opportunities o ON o.id = b.opportunity_id
		JOIN categories c ON c.id = o.category_id
		WHERE b.user_id = $1
		ORDER BY b.created_at DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []opportunities.Opportunity{}
	for rows.Next() {
		var o opportunities.Opportunity
		if err := rows.Scan(&o.ID, &o.CategoryID, &o.CategoryCode, &o.CategoryName, &o.Title, &o.Slug,
			&o.Summary, &o.Description, &o.OrganizerName, &o.RegistrationURL, &o.Location,
			&o.StartAt, &o.DeadlineAt, &o.Status, &o.CreatedBy, &o.CreatedAt, &o.UpdatedAt, &o.Bookmarked); err != nil {
			return nil, err
		}
		items = append(items, o)
	}
	return items, rows.Err()
}
