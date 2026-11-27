package httpx

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

type sqlStateError struct{ code string }

func (e sqlStateError) Error() string    { return "sqlstate " + e.code }
func (e sqlStateError) SQLState() string { return e.code }

func TestWriteErrorMapsInvalidUUIDToBadRequest(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/tasks/not-a-uuid", nil)

	WriteError(rec, req, sqlStateError{code: "22P02"})

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status harus 400, dapat %d", rec.Code)
	}
}

func TestWriteErrorKeepsUnknownErrorAsInternal(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/tasks", nil)

	WriteError(rec, req, sqlStateError{code: "42P01"})

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status harus 500, dapat %d", rec.Code)
	}
}
