package tasks

import (
	"encoding/json"
	"testing"
	"time"
)

func TestValidateCreate(t *testing.T) {
	tests := []struct {
		name    string
		in      CreateInput
		wantErr bool
		check   func(t *testing.T, got CreateInput)
	}{
		{
			name: "defaults status dan prioritas",
			in:   CreateInput{Title: "  Upload transkrip  "},
			check: func(t *testing.T, got CreateInput) {
				if got.Title != "Upload transkrip" {
					t.Fatalf("title = %q", got.Title)
				}
				if got.Status != StatusTodo || got.Priority != PriorityMedium {
					t.Fatalf("status/priority = %q/%q", got.Status, got.Priority)
				}
			},
		},
		{
			name:    "judul kosong ditolak",
			in:      CreateInput{Title: "   "},
			wantErr: true,
		},
		{
			name:    "status tidak dikenal ditolak",
			in:      CreateInput{Title: "Tugas", Status: "selesai"},
			wantErr: true,
		},
		{
			name:    "prioritas tidak dikenal ditolak",
			in:      CreateInput{Title: "Tugas", Priority: "urgent"},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := validateCreate(tt.in)
			if tt.wantErr {
				if err == nil {
					t.Fatal("ingin error, dapat nil")
				}
				return
			}
			if err != nil {
				t.Fatalf("error tak terduga: %v", err)
			}
			if tt.check != nil {
				tt.check(t, got)
			}
		})
	}
}

func TestApplyUpdate(t *testing.T) {
	due := time.Date(2026, 11, 30, 0, 0, 0, 0, time.UTC)
	base := Task{Title: "Lama", Status: StatusTodo, Priority: PriorityLow, DueAt: &due}

	t.Run("null menghapus tenggat", func(t *testing.T) {
		got, err := applyUpdate(base, UpdateInput{DueAt: json.RawMessage("null")})
		if err != nil {
			t.Fatal(err)
		}
		if got.DueAt != nil {
			t.Fatal("due_at seharusnya nil")
		}
	})

	t.Run("field yang tidak dikirim tetap", func(t *testing.T) {
		got, err := applyUpdate(base, UpdateInput{Status: ptr(StatusDone)})
		if err != nil {
			t.Fatal(err)
		}
		if got.Title != base.Title || got.Priority != base.Priority || got.DueAt == nil {
			t.Fatalf("field lain berubah: %+v", got)
		}
		if got.Status != StatusDone {
			t.Fatalf("status = %q", got.Status)
		}
	})

	t.Run("tenggat tidak valid ditolak", func(t *testing.T) {
		if _, err := applyUpdate(base, UpdateInput{DueAt: json.RawMessage(`"besok"`)}); err == nil {
			t.Fatal("ingin error, dapat nil")
		}
	})
}

func ptr[T any](v T) *T { return &v }
