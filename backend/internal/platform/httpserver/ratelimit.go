package httpserver

import (
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	"kampusin/backend/internal/shared/httpx"
)

type window struct {
	count int
	reset time.Time
}

type limiter struct {
	mu      sync.Mutex
	windows map[string]*window
	limit   int
	period  time.Duration
}

// RateLimit membatasi jumlah request per alamat IP dalam satu jendela waktu.
// Cukup untuk deployment satu instance; gunakan penyimpanan bersama bila
// backend dijalankan lebih dari satu instance.
// trustProxy hanya diaktifkan bila backend berada di balik reverse proxy
// tepercaya; jika tidak, X-Forwarded-For bisa dipalsukan klien.
func RateLimit(limit int, period time.Duration, trustProxy bool) Middleware {
	l := &limiter{windows: map[string]*window{}, limit: limit, period: period}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !l.allow(clientIP(r, trustProxy)) {
				httpx.WriteError(w, r, httpx.NewError(http.StatusTooManyRequests, "RATE_LIMITED", "Terlalu banyak percobaan, coba lagi nanti"))
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func (l *limiter) allow(key string) bool {
	now := time.Now()
	l.mu.Lock()
	defer l.mu.Unlock()

	if len(l.windows) > 10000 {
		for k, w := range l.windows {
			if now.After(w.reset) {
				delete(l.windows, k)
			}
		}
	}

	w, ok := l.windows[key]
	if !ok || now.After(w.reset) {
		l.windows[key] = &window{count: 1, reset: now.Add(l.period)}
		return true
	}
	if w.count >= l.limit {
		return false
	}
	w.count++
	return true
}

func clientIP(r *http.Request, trustProxy bool) string {
	if trustProxy {
		if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
			first, _, _ := strings.Cut(xff, ",")
			if ip := strings.TrimSpace(first); ip != "" {
				return ip
			}
		}
		if ip := strings.TrimSpace(r.Header.Get("X-Real-IP")); ip != "" {
			return ip
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
