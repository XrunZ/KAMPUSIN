-- 0004_seed_demo_users.sql
-- Seed akun demo Mahasiswa dan Administrator untuk keperluan demonstrasi dan pengujian lokal.
-- Kredensial:
-- Mahasiswa: mahasiswa@kampusin.dev / Student1234!
-- Admin:     admin@kampusin.dev / Admin1234!

INSERT INTO users (id, email, password_hash, full_name, role)
VALUES
    (
        'd657cca6-f7b5-4d44-9cf3-9de628f71fe8',
        'mahasiswa@kampusin.dev',
        '$2a$12$ZYZSpwn/UXOQ1V9U/Vr3de4.NuqWdp23Y6Wer2l0y1q6H0PajGd42',
        'Budi Pratama (Demo)',
        'student'
    ),
    (
        'a0000000-0000-4000-8000-000000000001',
        'admin@kampusin.dev',
        '$2a$12$.Mvds5.mcH7HNy45NNiIneAoj7.xHHmpeWWFdiM8j9qOpyqSHHhI.',
        'Admin Kampusin (Demo)',
        'admin'
    )
ON CONFLICT (lower(email)) DO UPDATE SET
    id = EXCLUDED.id,
    password_hash = EXCLUDED.password_hash,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;

-- Profil akademik mahasiswa demo
INSERT INTO student_profiles (user_id, study_program, semester, bio)
VALUES
    (
        'd657cca6-f7b5-4d44-9cf3-9de628f71fe8',
        'Teknik Informatika',
        4,
        'Mahasiswa semester 4 yang antusias dengan software engineering, competitive programming, dan peluang beasiswa teknologi.'
    )
ON CONFLICT (user_id) DO UPDATE SET
    study_program = EXCLUDED.study_program,
    semester = EXCLUDED.semester,
    bio = EXCLUDED.bio;

-- Minat kategori mahasiswa demo (untuk kalibrasi algoritma rekomendasi)
INSERT INTO user_interests (user_id, category_id)
SELECT 'd657cca6-f7b5-4d44-9cf3-9de628f71fe8', id
FROM categories
WHERE code IN ('competition', 'scholarship', 'course', 'internship')
ON CONFLICT (user_id, category_id) DO NOTHING;

-- Bookmark awal untuk mahasiswa demo
INSERT INTO bookmarks (user_id, opportunity_id)
SELECT 'd657cca6-f7b5-4d44-9cf3-9de628f71fe8', id
FROM opportunities
WHERE id IN (
    '8e6b1d00-2a10-4bf7-9f7d-4d30978c1d1b',
    '01934c01-7b12-7000-8002-000000000001',
    '01934c01-7b12-7000-8003-000000000001'
)
ON CONFLICT (user_id, opportunity_id) DO NOTHING;
