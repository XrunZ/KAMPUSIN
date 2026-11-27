package httpserver

import (
	"time"

	"kampusin/backend/internal/shared/authx"
)

// Auth membungkus token issuer untuk kebutuhan middleware.
type Auth struct {
	issuer *authx.Issuer
}

func NewAuth(secret string, ttl time.Duration) *Auth {
	return &Auth{issuer: authx.NewIssuer(secret, ttl)}
}

func (a *Auth) Issuer() *authx.Issuer { return a.issuer }
