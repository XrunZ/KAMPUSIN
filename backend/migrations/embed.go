package migrations

import "embed"

// FS berisi file migration SQL yang dijalankan otomatis saat API start.
//
//go:embed *.sql
var FS embed.FS
