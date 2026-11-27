---
name: security
description: Security engineering best practices for full-stack web applications and REST APIs. Use when reviewing code, implementing authentication, authorization, input validation, SQL query safety, cryptographic hashing, rate limiting, and HTTP security headers.
---

# Security — Full-Stack Security Engineering & Best Practices

Apply proactive security hygiene across the frontend (Next.js), backend (Go REST API), and database (PostgreSQL).

## 1. Authentication & Session Security

- **Password Hashing**:
  - Always use `bcrypt` (cost $\ge 10$) or `argon2id`.
  - Never store, compare, or transmit plaintext passwords.
  - Never log passwords, tokens, or hashes under any circumstance.
- **JWT & Token Management**:
  - Sign tokens with strong secrets ($\ge 256$ bits / 32 characters minimum).
  - Enforce short Access Token TTL (e.g. 15 minutes) and controlled Refresh Token TTL (e.g. 30 days).
  - Store refresh tokens as cryptographic hashes (`SHA-256`) in PostgreSQL so compromised database backups cannot be used to forge sessions.
  - Provide immediate token revocation on logout.
- **Cookie Security**:
  - Store auth tokens in `HttpOnly`, `SameSite=Lax` (or `Strict`), and `Secure` cookies. Prevent JavaScript access to tokens (`document.cookie`).

## 2. Authorization & Resource Ownership (IDOR Prevention)

- **Server-Side Enforcement**:
  - Never rely on hidden UI buttons or frontend redirects for security. Every API endpoint and Server Action must independently verify identity and role.
- **Object-Level Access Control (BOLA/IDOR)**:
  - Always verify that the authenticated `user_id` owns the resource being read, updated, or deleted:
    ```sql
    -- Correct: Scoped to owner
    DELETE FROM bookmarks WHERE user_id = $1 AND opportunity_id = $2;
    -- Vulnerable: Missing owner verification
    DELETE FROM bookmarks WHERE opportunity_id = $1;
    ```
- **Role Verification**:
  - Strictly check user roles (`admin` vs `student`) in middleware or use-case layers before executing privileged actions (e.g., publishing or deleting opportunities).

## 3. Injection Prevention

- **SQL Injection**:
  - Strictly use parameterized queries with placeholders (`$1, $2, ...` in `pgx`).
  - **Forbidden**: `fmt.Sprintf("SELECT ... WHERE id = '%s'", id)` or dynamic string concatenation in SQL queries.
- **Cross-Site Scripting (XSS)**:
  - Rely on React/Next.js default JSX escaping.
  - Avoid `dangerouslySetInnerHTML`. If markdown rendering is required, sanitize through strict whitelists.
- **Path Traversal & File Uploads**:
  - Generate random UUIDs for uploaded filenames instead of preserving user-supplied names.
  - Validate file content by sniffing magic bytes (`http.DetectContentType`), not just checking file extensions.

## 4. Rate Limiting & Denial of Service (DoS)

- **Brute-Force Protection**:
  - Apply in-memory or Redis-backed rate limiting on sensitive routes:
    - `POST /api/v1/auth/login` (e.g., max 5 attempts per minute per IP).
    - `POST /api/v1/auth/register` (e.g., max 3 registrations per 10 minutes per IP).
    - `POST /api/v1/chat` (prevent Gemini API quota exhaustion).
- **Request Size Limiting**:
  - Enforce `http.MaxBytesReader` on request bodies (e.g., max 1MB for JSON payloads).

## 5. Network & HTTP Hardening

- **CORS (Cross-Origin Resource Sharing)**:
  - Whitelist explicit origins (e.g., `http://localhost:3000` in development, specific production domain).
  - **Never** return `Access-Control-Allow-Origin: *` with credentials enabled.
- **Security Headers**:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Content-Security-Policy`: Disallow inline untrusted scripts.
  - `Strict-Transport-Security`: Enforce HTTPS in production.
- **Error Obfuscation**:
  - Never expose internal database error strings, SQL queries, or stack traces to clients.
  - Log detailed errors internally using structured logging (`slog.Error`), and return safe user-facing error codes (`INTERNAL_ERROR`).

## 6. Secrets & Environment Hygiene

- Store all secrets (DB passwords, JWT secrets, Telegram bot tokens, Gemini API keys) strictly in environment variables.
- Ensure `.env` is listed in `.gitignore`. Provide safe templates in `.env.example`.
- Mask or redact sensitive fields in logging middleware.
