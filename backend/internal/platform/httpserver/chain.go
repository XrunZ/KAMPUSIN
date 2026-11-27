package httpserver

import "net/http"

// Middleware adalah fungsi yang membungkus handler HTTP.
type Middleware func(http.Handler) http.Handler

// Chain menerapkan middleware dari kiri ke kanan.
func Chain(h http.Handler, mws ...Middleware) http.Handler {
	for i := len(mws) - 1; i >= 0; i-- {
		h = mws[i](h)
	}
	return h
}
