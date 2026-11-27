package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/joho/godotenv"

	"kampusin/backend/internal/config"
	"kampusin/backend/internal/modules/admin"
	"kampusin/backend/internal/modules/auth"
	"kampusin/backend/internal/modules/bookmarks"
	"kampusin/backend/internal/modules/categories"
	"kampusin/backend/internal/modules/chat"
	"kampusin/backend/internal/modules/opportunities"
	"kampusin/backend/internal/modules/recommendations"
	"kampusin/backend/internal/modules/tasks"
	"kampusin/backend/internal/modules/users"
	"kampusin/backend/internal/platform/database"
	"kampusin/backend/internal/platform/httpserver"
	"kampusin/backend/internal/shared/httpx"
	"kampusin/backend/migrations"
)

func main() {
	if err := run(); err != nil {
		slog.Error("api berhenti", "error", err)
		os.Exit(1)
	}
}

func run() error {
	// .env hanya untuk development; production membaca environment asli.
	_ = godotenv.Load()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo})))

	cfg, err := config.Load()
	if err != nil {
		return err
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := database.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	if err := database.Migrate(ctx, pool, migrations.FS); err != nil {
		return err
	}

	authMW := httpserver.NewAuth(cfg.JWTSecret, cfg.AccessTokenTTL)

	usersRepo := users.NewRepository(pool)
	usersSvc := users.NewService(usersRepo)
	usersHandler := users.NewHandler(usersSvc)

	authRepo := auth.NewRepository(pool)
	authSvc := auth.NewService(usersRepo, authRepo, authMW.Issuer(), cfg.RefreshTokenTTL)
	authHandler := auth.NewHandler(authSvc)

	oppsRepo := opportunities.NewRepository(pool)
	oppsSvc := opportunities.NewService(oppsRepo)
	oppsHandler := opportunities.NewHandler(oppsSvc)

	bookmarkRepo := bookmarks.NewRepository(pool)
	bookmarkSvc := bookmarks.NewService(bookmarkRepo, oppsSvc)
	bookmarkHandler := bookmarks.NewHandler(bookmarkSvc)

	recSvc := recommendations.NewService(oppsSvc)
	recHandler := recommendations.NewHandler(recSvc)

	taskRepo := tasks.NewRepository(pool)
	taskSvc := tasks.NewService(taskRepo)
	taskHandler := tasks.NewHandler(taskSvc)

	// Chat AI (Gemini Direct)
	var chatHandler *chat.Handler
	if cfg.GeminiAPIKey != "" {
		chatSvc := chat.NewService(cfg.GeminiAPIKey, cfg.GeminiModel, oppsSvc, usersSvc)
		chatHandler = chat.NewHandler(chatSvc)
		slog.Info("chat AI Gemini aktif", "model", cfg.GeminiModel)
	} else {
		slog.Warn("GEMINI_API_KEY tidak diisi, fitur chat AI dinonaktifkan")
	}

	adminRepo := admin.NewRepository(pool)
	adminHandler := admin.NewHandler(adminRepo)

	catHandler := categories.NewHandler(categories.NewRepository(pool))

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", health(pool))
	mux.HandleFunc("GET /readyz", health(pool))

	// Auth
	loginLimit := httpserver.RateLimit(10, time.Minute, cfg.TrustProxy)
	registerLimit := httpserver.RateLimit(5, time.Minute, cfg.TrustProxy)
	// Chat memanggil API Gemini berbayar; batasi agar kuota tidak habis oleh satu pengguna.
	chatLimit := httpserver.RateLimit(12, time.Minute, cfg.TrustProxy)
	mux.Handle("POST /api/v1/auth/register", registerLimit(http.HandlerFunc(authHandler.Register)))
	mux.Handle("POST /api/v1/auth/login", loginLimit(http.HandlerFunc(authHandler.Login)))
	mux.HandleFunc("POST /api/v1/auth/refresh", authHandler.Refresh)
	mux.HandleFunc("POST /api/v1/auth/logout", authHandler.Logout)
	mux.HandleFunc("GET /api/v1/auth/me", authMW.Protect(nil, authHandler.Me))

	// Katalog publik
	mux.HandleFunc("GET /api/v1/categories", catHandler.List)
	mux.HandleFunc("GET /api/v1/categories/{id}", catHandler.Get)
	mux.HandleFunc("GET /api/v1/opportunities", authMW.ProtectOptional(oppsHandler.List))
	mux.HandleFunc("GET /api/v1/opportunities/{id}", authMW.ProtectOptional(oppsHandler.Get))

	// Area pengguna
	mux.HandleFunc("GET /api/v1/profile", authMW.Protect(nil, usersHandler.Profile))
	mux.HandleFunc("PATCH /api/v1/profile", authMW.Protect(nil, usersHandler.UpdateProfile))
	mux.HandleFunc("PUT /api/v1/profile/interests", authMW.Protect(nil, usersHandler.SetInterests))
	mux.HandleFunc("POST /api/v1/profile/password", authMW.Protect(nil, usersHandler.ChangePassword))
	mux.HandleFunc("GET /api/v1/recommendations", authMW.Protect(nil, recHandler.List))
	mux.HandleFunc("GET /api/v1/bookmarks", authMW.Protect(nil, bookmarkHandler.List))
	mux.HandleFunc("POST /api/v1/bookmarks/{opportunityId}", authMW.Protect(nil, bookmarkHandler.Add))
	mux.HandleFunc("DELETE /api/v1/bookmarks/{opportunityId}", authMW.Protect(nil, bookmarkHandler.Remove))
	mux.HandleFunc("GET /api/v1/tasks", authMW.Protect(nil, taskHandler.List))
	mux.HandleFunc("POST /api/v1/tasks", authMW.Protect(nil, taskHandler.Create))
	mux.HandleFunc("GET /api/v1/tasks/{id}", authMW.Protect(nil, taskHandler.Get))
	mux.HandleFunc("PATCH /api/v1/tasks/{id}", authMW.Protect(nil, taskHandler.Update))
	mux.HandleFunc("DELETE /api/v1/tasks/{id}", authMW.Protect(nil, taskHandler.Delete))

	// Chat AI
	if chatHandler != nil {
		chatProtected := authMW.Protect(nil, chatHandler.Chat)
		mux.Handle("POST /api/v1/chat", chatLimit(chatProtected))
	}

	// Admin
	adminOnly := []string{string(users.RoleAdmin)}
	mux.HandleFunc("GET /api/v1/admin/dashboard", authMW.Protect(adminOnly, adminHandler.Dashboard))
	mux.HandleFunc("POST /api/v1/admin/opportunities", authMW.Protect(adminOnly, oppsHandler.Create))
	mux.HandleFunc("PATCH /api/v1/admin/opportunities/{id}", authMW.Protect(adminOnly, oppsHandler.Update))
	// DELETE tanpa sufiks mempertahankan kontrak lama (arsip); hapus permanen lewat sub-resource.
	mux.HandleFunc("DELETE /api/v1/admin/opportunities/{id}", authMW.Protect(adminOnly, oppsHandler.Archive))
	mux.HandleFunc("DELETE /api/v1/admin/opportunities/{id}/permanent", authMW.Protect(adminOnly, oppsHandler.Destroy))
	mux.HandleFunc("GET /api/v1/admin/users", authMW.Protect(adminOnly, usersHandler.List))
	mux.HandleFunc("GET /api/v1/admin/users/{id}", authMW.Protect(adminOnly, usersHandler.Get))
	mux.HandleFunc("PATCH /api/v1/admin/users/{id}", authMW.Protect(adminOnly, usersHandler.UpdateIdentity))
	mux.HandleFunc("PATCH /api/v1/admin/users/{id}/role", authMW.Protect(adminOnly, usersHandler.UpdateRole))
	mux.HandleFunc("POST /api/v1/admin/users/{id}/password", authMW.Protect(adminOnly, usersHandler.ResetPassword))
	mux.HandleFunc("DELETE /api/v1/admin/users/{id}", authMW.Protect(adminOnly, usersHandler.Delete))
	mux.HandleFunc("POST /api/v1/admin/categories", authMW.Protect(adminOnly, catHandler.Create))
	mux.HandleFunc("PATCH /api/v1/admin/categories/{id}", authMW.Protect(adminOnly, catHandler.Update))
	mux.HandleFunc("DELETE /api/v1/admin/categories/{id}", authMW.Protect(adminOnly, catHandler.Delete))

	handler := httpserver.Chain(mux,
		httpserver.RequestID,
		httpserver.SecurityHeaders,
		httpserver.LimitBody(1<<20), // 1MB payload limit
		httpserver.Logger,
		httpserver.Recover,
		httpserver.CORS(cfg.FrontendOrigin),
	)

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           handler,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		// Chat AI memanggil Gemini; timeout tulis harus lebih longgar dari
		// batas waktu klien Gemini agar jawaban panjang tidak terputus.
		WriteTimeout: 90 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	errCh := make(chan error, 1)
	go func() {
		slog.Info("api berjalan", "addr", cfg.HTTPAddr, "env", cfg.Env)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	slog.Info("api menghentikan server")
	return srv.Shutdown(shutdownCtx)
}

func health(pool interface{ Ping(context.Context) error }) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
		defer cancel()
		if err := pool.Ping(ctx); err != nil {
			httpx.WriteData(w, http.StatusServiceUnavailable, map[string]string{"status": "unavailable"}, nil)
			return
		}
		httpx.WriteData(w, http.StatusOK, map[string]string{"status": "ok"}, nil)
	}
}
