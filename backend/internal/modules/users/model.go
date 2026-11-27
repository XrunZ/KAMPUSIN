package users

import "time"

// Role adalah role akun pada sistem.
type Role string

const (
	RoleStudent Role = "student"
	RoleAdmin   Role = "admin"
)

func (r Role) Valid() bool { return r == RoleStudent || r == RoleAdmin }

type User struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	FullName     string    `json:"full_name"`
	Role         Role      `json:"role"`
	CreatedAt    time.Time `json:"created_at"`
}

type Profile struct {
	UserID       string    `json:"user_id"`
	Email        string    `json:"email"`
	FullName     string    `json:"full_name"`
	Role         Role      `json:"role"`
	StudyProgram string    `json:"study_program"`
	Semester     int       `json:"semester"`
	Bio          *string   `json:"bio"`
	Interests    []string  `json:"interests"`
	CreatedAt    time.Time `json:"created_at"`
}

type ProfileInput struct {
	FullName     string   `json:"full_name"`
	StudyProgram string   `json:"study_program"`
	Semester     int      `json:"semester"`
	Bio          *string  `json:"bio"`
	Interests    []string `json:"interests"`
}

// AdminIdentityInput dipakai endpoint admin untuk mengubah identitas akun.
type AdminIdentityInput struct {
	FullName string `json:"full_name"`
	Email    string `json:"email"`
}
