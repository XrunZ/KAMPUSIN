package auth

import (
	"context"
	"errors"
	"net/http"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"kampusin/backend/internal/modules/users"
	"kampusin/backend/internal/shared/authx"
	"kampusin/backend/internal/shared/httpx"
)

type Service struct {
	users      *users.Repository
	refresh    *Repository
	issuer     *authx.Issuer
	refreshTTL time.Duration
}

func NewService(usersRepo *users.Repository, refreshRepo *Repository, issuer *authx.Issuer, refreshTTL time.Duration) *Service {
	return &Service{users: usersRepo, refresh: refreshRepo, issuer: issuer, refreshTTL: refreshTTL}
}

type RegisterInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	FullName string `json:"full_name"`
}

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type TokenPair struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	TokenType    string `json:"token_type"`
	ExpiresIn    int    `json:"expires_in"`
}

func (s *Service) Register(ctx context.Context, in RegisterInput) (*users.User, error) {
	email := strings.ToLower(strings.TrimSpace(in.Email))
	fullName := strings.TrimSpace(in.FullName)

	var details []httpx.Detail
	if !validEmail(email) {
		details = append(details, httpx.Detail{Field: "email", Message: "Format email tidak valid"})
	}
	if utf8.RuneCountInString(in.Password) < 8 {
		details = append(details, httpx.Detail{Field: "password", Message: "Password minimal 8 karakter"})
	}
	if utf8.RuneCountInString(fullName) < 3 {
		details = append(details, httpx.Detail{Field: "full_name", Message: "Nama minimal 3 karakter"})
	}
	if len(details) > 0 {
		return nil, httpx.ValidationError(details...)
	}

	hash, err := authx.HashPassword(in.Password)
	if err != nil {
		return nil, err
	}
	user, err := s.users.Create(ctx, email, hash, fullName, users.RoleStudent)
	if errors.Is(err, users.ErrEmailTaken) {
		return nil, httpx.Conflict("Email sudah terdaftar")
	}
	if err != nil {
		return nil, err
	}
	return user, nil
}

func (s *Service) Login(ctx context.Context, in LoginInput) (*users.User, *TokenPair, error) {
	email := strings.ToLower(strings.TrimSpace(in.Email))
	user, err := s.users.FindByEmail(ctx, email)
	if errors.Is(err, users.ErrNotFound) {
		authx.BurnPasswordCheck(in.Password)
		return nil, nil, httpx.Unauthorized("Email atau password salah")
	}
	if err != nil {
		return nil, nil, err
	}
	if !authx.CheckPassword(user.PasswordHash, in.Password) {
		return nil, nil, httpx.Unauthorized("Email atau password salah")
	}
	pair, err := s.issuePair(ctx, user.ID, string(user.Role))
	if err != nil {
		return nil, nil, err
	}
	return user, pair, nil
}

func (s *Service) Refresh(ctx context.Context, refreshToken string) (*TokenPair, error) {
	if refreshToken == "" {
		return nil, httpx.Unauthorized("Refresh token tidak ditemukan")
	}
	userID, err := s.refresh.ConsumeRefreshToken(ctx, authx.HashToken(refreshToken))
	if errors.Is(err, ErrInvalidRefreshToken) {
		return nil, httpx.Unauthorized("Refresh token tidak valid atau kedaluwarsa")
	}
	if err != nil {
		return nil, err
	}
	user, err := s.users.FindByID(ctx, userID)
	if errors.Is(err, users.ErrNotFound) {
		return nil, httpx.Unauthorized("Akun tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return s.issuePair(ctx, user.ID, string(user.Role))
}

func (s *Service) Logout(ctx context.Context, refreshToken string) error {
	if refreshToken == "" {
		return nil
	}
	return s.refresh.RevokeRefreshToken(ctx, authx.HashToken(refreshToken))
}

func (s *Service) Me(ctx context.Context, userID string) (*users.Profile, error) {
	profile, err := s.users.Profile(ctx, userID)
	if errors.Is(err, users.ErrNotFound) {
		return nil, httpx.NewError(http.StatusUnauthorized, "UNAUTHORIZED", "Akun tidak ditemukan")
	}
	if err != nil {
		return nil, err
	}
	return profile, nil
}

func (s *Service) issuePair(ctx context.Context, userID, role string) (*TokenPair, error) {
	access, err := s.issuer.Issue(userID, role)
	if err != nil {
		return nil, err
	}
	token, hash, err := authx.NewRefreshToken()
	if err != nil {
		return nil, err
	}
	if err := s.refresh.CreateRefreshToken(ctx, userID, hash, time.Now().UTC().Add(s.refreshTTL)); err != nil {
		return nil, err
	}
	return &TokenPair{
		AccessToken:  access,
		RefreshToken: token,
		TokenType:    "Bearer",
		ExpiresIn:    int(s.issuer.TTL().Seconds()),
	}, nil
}

func validEmail(email string) bool {
	addr, err := mail.ParseAddress(email)
	return err == nil && strings.EqualFold(addr.Address, email) && strings.Contains(email, ".")
}
