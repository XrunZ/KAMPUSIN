-- Kategori inti produk. Aman dijalankan ulang karena memakai ON CONFLICT.
INSERT INTO categories (code, name) VALUES
    ('competition', 'Lomba'),
    ('scholarship', 'Beasiswa'),
    ('course', 'Course'),
    ('internship', 'Magang'),
    ('seminar', 'Seminar & Workshop'),
    ('organization', 'UKM & Organisasi')
ON CONFLICT (code) DO NOTHING;
