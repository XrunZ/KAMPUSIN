package opportunities

import (
	"encoding/json"
	"time"
)

const (
	StatusDraft     = "draft"
	StatusPublished = "published"
	StatusArchived  = "archived"
)

func ValidStatus(s string) bool {
	return s == StatusDraft || s == StatusPublished || s == StatusArchived
}

type Opportunity struct {
	ID              string     `json:"id"`
	CategoryID      string     `json:"category_id"`
	CategoryCode    string     `json:"category_code"`
	CategoryName    string     `json:"category_name"`
	Title           string     `json:"title"`
	Slug            string     `json:"slug"`
	Summary         string     `json:"summary"`
	Description     string     `json:"description"`
	OrganizerName   string     `json:"organizer_name"`
	RegistrationURL *string    `json:"registration_url"`
	Location        *string    `json:"location"`
	StartAt         *time.Time `json:"start_at"`
	DeadlineAt      *time.Time `json:"deadline_at"`
	Status          string     `json:"status"`
	CreatedBy       string     `json:"created_by"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
	Bookmarked      bool       `json:"bookmarked"`
}

// Input dipakai untuk create dan update. Field pointer memungkinkan PATCH parsial.
type Input struct {
	CategoryCode    *string    `json:"category"`
	Title           *string    `json:"title"`
	Summary         *string    `json:"summary"`
	Description     *string    `json:"description"`
	OrganizerName   *string    `json:"organizer_name"`
	RegistrationURL *string    `json:"registration_url"`
	Location        *string    `json:"location"`
	StartAt         *time.Time `json:"start_at"`
	DeadlineAt      *time.Time `json:"deadline_at"`
	Status          *string    `json:"status"`

	RegistrationURLSet bool `json:"-"`
	LocationSet        bool `json:"-"`
	StartAtSet         bool `json:"-"`
	DeadlineAtSet      bool `json:"-"`
}

func (in *Input) UnmarshalJSON(data []byte) error {
	type rawInput Input
	var aux rawInput
	if err := json.Unmarshal(data, &aux); err != nil {
		return err
	}
	*in = Input(aux)

	var raw map[string]json.RawMessage
	if err := json.Unmarshal(data, &raw); err != nil {
		return err
	}
	if _, ok := raw["registration_url"]; ok {
		in.RegistrationURLSet = true
	}
	if _, ok := raw["location"]; ok {
		in.LocationSet = true
	}
	if _, ok := raw["start_at"]; ok {
		in.StartAtSet = true
	}
	if _, ok := raw["deadline_at"]; ok {
		in.DeadlineAtSet = true
	}
	return nil
}
