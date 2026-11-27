package authx

import (
	"strings"
	"testing"
	"time"
)

func TestIssueAndParse(t *testing.T) {
	issuer := NewIssuer(strings.Repeat("s", 32), time.Minute)
	token, err := issuer.Issue("user-1", "student")
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	claims, err := issuer.Parse(token)
	if err != nil {
		t.Fatalf("parse: %v", err)
	}
	if claims.Subject != "user-1" || claims.Role != "student" {
		t.Fatalf("claims tidak sesuai: %+v", claims)
	}
}

func TestParseRejectsForeignSecret(t *testing.T) {
	a := NewIssuer(strings.Repeat("a", 32), time.Minute)
	b := NewIssuer(strings.Repeat("b", 32), time.Minute)
	token, err := a.Issue("user-1", "student")
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	if _, err := b.Parse(token); err == nil {
		t.Fatal("token dengan secret berbeda seharusnya ditolak")
	}
}

func TestParseRejectsExpiredToken(t *testing.T) {
	issuer := NewIssuer(strings.Repeat("s", 32), -time.Minute)
	token, err := issuer.Issue("user-1", "student")
	if err != nil {
		t.Fatalf("issue: %v", err)
	}
	if _, err := issuer.Parse(token); err == nil {
		t.Fatal("token kedaluwarsa seharusnya ditolak")
	}
}

func TestPasswordHashing(t *testing.T) {
	hash, err := HashPassword("rahasia123")
	if err != nil {
		t.Fatalf("hash: %v", err)
	}
	if hash == "rahasia123" {
		t.Fatal("password tidak boleh tersimpan plaintext")
	}
	if !CheckPassword(hash, "rahasia123") {
		t.Fatal("password benar seharusnya cocok")
	}
	if CheckPassword(hash, "salah") {
		t.Fatal("password salah seharusnya tidak cocok")
	}
}

func TestRefreshTokenIsHashed(t *testing.T) {
	token, hash, err := NewRefreshToken()
	if err != nil {
		t.Fatalf("generate: %v", err)
	}
	if token == "" || hash == "" {
		t.Fatal("token dan hash tidak boleh kosong")
	}
	if token == hash {
		t.Fatal("hash tidak boleh sama dengan token mentah")
	}
	if HashToken(token) != hash {
		t.Fatal("hash token tidak konsisten")
	}
	other, _, err := NewRefreshToken()
	if err != nil {
		t.Fatalf("generate: %v", err)
	}
	if other == token {
		t.Fatal("refresh token harus acak dan unik")
	}
}
