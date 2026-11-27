package tasks

import (
	"encoding/json"
	"time"
)

type Status string

const (
	StatusTodo       Status = "todo"
	StatusInProgress Status = "in_progress"
	StatusDone       Status = "done"
)

func (s Status) Valid() bool {
	return s == StatusTodo || s == StatusInProgress || s == StatusDone
}

type Priority string

const (
	PriorityLow    Priority = "low"
	PriorityMedium Priority = "medium"
	PriorityHigh   Priority = "high"
)

func (p Priority) Valid() bool {
	return p == PriorityLow || p == PriorityMedium || p == PriorityHigh
}

type Task struct {
	ID                  string     `json:"id"`
	Title               string     `json:"title"`
	Description         *string    `json:"description"`
	Priority            Priority   `json:"priority"`
	Status              Status     `json:"status"`
	DueAt               *time.Time `json:"due_at"`
	SourceOpportunityID *string    `json:"source_opportunity_id"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type CreateInput struct {
	Title               string     `json:"title"`
	Description         *string    `json:"description"`
	Priority            Priority   `json:"priority"`
	Status              Status     `json:"status"`
	DueAt               *time.Time `json:"due_at"`
	SourceOpportunityID *string    `json:"source_opportunity_id"`
}

// UpdateInput memakai pointer agar field yang tidak dikirim tidak ikut berubah.
// DueAt memakai RawMessage supaya `null` (hapus tenggat) bisa dibedakan dari field kosong.
type UpdateInput struct {
	Title    *string         `json:"title"`
	Priority *Priority       `json:"priority"`
	Status   *Status         `json:"status"`
	DueAt    json.RawMessage `json:"due_at"`
}
