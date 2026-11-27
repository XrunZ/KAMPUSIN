package httpx

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"
)

// Detail menjelaskan satu kesalahan validasi pada field tertentu.
type Detail struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}

// AppError adalah error domain yang dapat dipetakan langsung ke response HTTP.
type AppError struct {
	Status  int
	Code    string
	Message string
	Details []Detail
}

func (e *AppError) Error() string { return e.Code + ": " + e.Message }

func NewError(status int, code, message string) *AppError {
	return &AppError{Status: status, Code: code, Message: message}
}

func ValidationError(details ...Detail) *AppError {
	return &AppError{Status: http.StatusUnprocessableEntity, Code: "VALIDATION_ERROR", Message: "Request tidak valid", Details: details}
}

func NotFound(message string) *AppError {
	return NewError(http.StatusNotFound, "NOT_FOUND", message)
}

func Unauthorized(message string) *AppError {
	return NewError(http.StatusUnauthorized, "UNAUTHORIZED", message)
}

func Forbidden(message string) *AppError {
	return NewError(http.StatusForbidden, "FORBIDDEN", message)
}

func Conflict(message string) *AppError {
	return NewError(http.StatusConflict, "CONFLICT", message)
}

func InternalError() *AppError {
	return NewError(http.StatusInternalServerError, "INTERNAL_ERROR", "Terjadi kesalahan pada server")
}

type envelope struct {
	Data any `json:"data"`
	Meta any `json:"meta,omitempty"`
}

type errorEnvelope struct {
	Error errorBody `json:"error"`
}

type errorBody struct {
	Code    string   `json:"code"`
	Message string   `json:"message"`
	Details []Detail `json:"details,omitempty"`
}

// WriteData mengirim response sukses dengan format { "data": ..., "meta": ... }.
func WriteData(w http.ResponseWriter, status int, data, meta any) {
	writeJSON(w, status, envelope{Data: data, Meta: meta})
}

// WriteError memetakan error ke format { "error": { ... } }.
func WriteError(w http.ResponseWriter, r *http.Request, err error) {
	var appErr *AppError
	if !errors.As(err, &appErr) {
		// Postgres 22P02 (invalid_text_representation) muncul saat path param
		// non-UUID dipakai di query bertipe uuid. Itu input klien, bukan 500.
		var sqlErr interface{ SQLState() string }
		if errors.As(err, &sqlErr) && sqlErr.SQLState() == "22P02" {
			appErr = NewError(http.StatusBadRequest, "BAD_REQUEST", "Format ID tidak valid")
		} else {
			slog.ErrorContext(r.Context(), "unhandled error", "error", err, "path", r.URL.Path)
			appErr = InternalError()
		}
	}
	if appErr.Status >= http.StatusInternalServerError {
		slog.ErrorContext(r.Context(), "request failed", "code", appErr.Code, "error", err, "path", r.URL.Path)
	}
	writeJSON(w, appErr.Status, errorEnvelope{Error: errorBody{
		Code:    appErr.Code,
		Message: appErr.Message,
		Details: appErr.Details,
	}})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("gagal menulis response JSON", "error", err)
	}
}

// DecodeJSON membaca body JSON dengan batas ukuran dan menolak field yang tidak dikenal.
func DecodeJSON[T any](r *http.Request) (T, error) {
	var payload T
	dec := json.NewDecoder(http.MaxBytesReader(nil, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&payload); err != nil {
		if errors.Is(err, io.EOF) {
			return payload, ValidationError(Detail{Field: "body", Message: "Body request wajib diisi"})
		}
		return payload, ValidationError(Detail{Field: "body", Message: "Format JSON tidak valid: " + trimErr(err)})
	}
	return payload, nil
}

func trimErr(err error) string {
	msg := err.Error()
	if strings.HasPrefix(msg, "json: unknown field ") {
		return "field tidak dikenal " + strings.TrimPrefix(msg, "json: unknown field ")
	}
	return msg
}
