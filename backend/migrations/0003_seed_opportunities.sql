-- 0003_seed_opportunities.sql
-- Direktori Peluang Mahasiswa Resmi Tahun 2026 (Lomba, Beasiswa, Course, Magang, Seminar, Organisasi)
-- Seluruh tanggal, tahun aktif, dan tenggat waktu diset tegas di tahun 2026.

INSERT INTO categories (code, name) VALUES
    ('competition', 'Lomba'),
    ('scholarship', 'Beasiswa'),
    ('course', 'Course'),
    ('internship', 'Magang'),
    ('seminar', 'Seminar & Workshop'),
    ('organization', 'UKM & Organisasi')
ON CONFLICT (code) DO NOTHING;

-- Hapus data lama agar seluruh dataset terstandardisasi tahun 2026 tanpa anomali tanggal
DELETE FROM bookmarks;
DELETE FROM opportunities;

INSERT INTO opportunities (
    id,
    category_id,
    title,
    slug,
    summary,
    description,
    organizer_name,
    registration_url,
    location,
    start_at,
    deadline_at,
    status
) VALUES
-- ============================================================================
-- 1. LOMBA (COMPETITION) — TAHUN 2026
-- ============================================================================
(
    '8e6b1d00-2a10-4bf7-9f7d-4d30978c1d1b',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Gemastik XIX 2026: Pengembangan Perangkat Lunak',
    'gemastik-xix-2026-software-development',
    'Kompetisi pengembangan perangkat lunak tingkat nasional bergengsi Balai Pengembangan Talenta Indonesia (BPTI) Puspresnas.',
    'Pagelaran Mahasiswa Nasional Bidang Teknologi Informasi dan Komunikasi (GEMASTIK XIX 2026) divisi Pengembangan Perangkat Lunak menantang tim mahasiswa untuk membangun solusi sistem informasi inovatif, arsitektur skalabel, dan berdampak nyata bagi persoalan nasional.',
    'Pusat Prestasi Nasional (Puspresnas)',
    'https://gemastik.kemdikbud.go.id',
    'Online & Babak Final Kampus Tuan Rumah',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-15 23:59:59+07',
    'published'
),
(
    'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Pekan Ilmiah Mahasiswa Nasional (PIMNAS 39 2026)',
    'pimnas-39-kemendikbud-2026',
    'Puncak perhelatan kompetisi penalaran ilmiah, prototipe rekayasa, dan kreativitas PKM mahasiswa se-Indonesia.',
    'PIMNAS ke-39 tahun 2026 mempertemukan tim terbaik dari ribuan proposal Program Kreativitas Mahasiswa (PKM 2026) yang didanai Kemendikbudristek untuk memperebutkan Piala Bergilir Adhikarta Kertawidya.',
    'Balai Pengembangan Talenta Indonesia (BPTI)',
    'https://simbelmawa.kemdikbud.go.id',
    'Nasional (Luring Kampus Penyelenggara)',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-28 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8001-000000000001',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Gemastik XIX 2026: Keamanan Siber & CTF',
    'gemastik-xix-2026-cyber-security',
    'Kompetisi audit keamanan siber, reverse engineering, web exploitation, dan digital forensics mahasiswa nasional.',
    'Divisi Keamanan Siber GEMASTIK XIX 2026 menguji kecakapan teknis peserta dalam simulasi Capture The Flag (CTF) bertaraf internasional, analisis malware, network defense, dan kriptografi terapan.',
    'Pusat Prestasi Nasional (Puspresnas)',
    'https://gemastik.kemdikbud.go.id',
    'Online & Luring Jakarta',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-18 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8001-000000000002',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Satria Data 2026: Statistika & Sains Data Mahasiswa',
    'satria-data-2026-data-science',
    'Ajang kompetisi statistika terapan, predictive modeling, dan machine learning berskala nasional.',
    'Satria Data (Statistika Ria dan Festival Sains Data) 2026 bertujuan meningkatkan kompetensi analitik talenta muda Indonesia dalam memecahkan data challenge sektor riil menggunakan Python dan R.',
    'Puspresnas & Forum Pendidikan Tinggi Statistika',
    'https://satriadata.kemdikbud.go.id',
    'Daring & Institut Pertanian Bogor',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-20 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8001-000000000003',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Arkavidia Informatics & Competitive Programming 2026',
    'arkavidia-itb-2026',
    'Kompetisi algoritma, struktur data kompetitif, dan UI/UX design bergengsi tingkat mahasiswa nasional.',
    'Arkavidia 2026 diselenggarakan oleh Himpunan Mahasiswa Informatika Institut Teknologi Bandung (ITB), mengundang talenta software engineering untuk berkompetisi dalam algorithmic problem solving berstandar ICPC.',
    'HMIF Institut Teknologi Bandung (ITB)',
    'https://arkavidia.id',
    'Bandung & Online',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-10 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8001-000000000004',
    (SELECT id FROM categories WHERE code = 'competition'),
    'Compfest 18 Hackathon & Software Engineering 2026',
    'compfest-18-hackathon-2026',
    'Kompetisi perancangan produk teknologi komprehensif dalam sprint hackathon 48 jam.',
    'Compfest 18 Fasilkom UI menghadirkan hackathon intensif yang menghubungkan mahasiswa dengan mentor engineer perusahaan unicorn Indonesia untuk membangun solusi full-stack siap produksi.',
    'Fasilkom Universitas Indonesia',
    'https://compfest.id',
    'Depok & Online',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-25 23:59:59+07',
    'published'
),

-- ============================================================================
-- 2. BEASISWA (SCHOLARSHIP) — TAHUN 2026
-- ============================================================================
(
    '3a678fc9-6e64-4131-8c7b-87eb579c2b42',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'Beasiswa Unggulan Kemendikbud 2026',
    'beasiswa-unggulan-kemendikbud-2026',
    'Bantuan pembiayaan pendidikan penuh (UKT) dan uang saku bulanan untuk mahasiswa sarjana berprestasi.',
    'Beasiswa Unggulan Masyarakat Berprestasi 2026 memfasilitasi mahasiswa aktif semester 1 hingga 3 pada perguruan tinggi negeri maupun swasta akreditasi A/Unggul dengan rekam jejak prestasi kejuaraan minimal tingkat nasional.',
    'Kemendikbudristek RI',
    'https://beasiswaunggulan.kemdikbud.go.id',
    'Seluruh Wilayah Indonesia',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-15 23:59:59+07',
    'published'
),
(
    'b2c3d4e5-f6a7-4b5c-9d0e-1f2a3b4c5d6e',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'Djarum Beasiswa Plus Angkatan 41 (2026)',
    'djarum-beasiswa-plus-angkatan-41-2026',
    'Dana beasiswa prestasi dan rangkaian pelatihan kepemimpinan intensif selama satu tahun kalender penuh.',
    'Djarum Foundation membuka pendaftaran Beswan Djarum Angkatan 41 bagi mahasiswa semester IV dengan IPK minimal 3.00, aktif berorganisasi, dan lolos seleksi asesmen psikotes serta wawancara kepribadian.',
    'Djarum Foundation',
    'https://djarumbeasiswaplus.org',
    'Nasional Tersebar di Seluruh Kampus Mitra',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-20 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8002-000000000001',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'Beasiswa Bank Indonesia 2026 (GenBI)',
    'beasiswa-bank-indonesia-genbi-2026',
    'Tunjangan biaya studi reguler dan wadah pembinaan kepemimpinan nasional Generasi Baru Indonesia.',
    'Bank Indonesia menyalurkan beasiswa bagi mahasiswa D4/S1 PTN dan PTS terpilih dengan IPK minimum 3.00 (PTN) atau 3.25 (PTS), serta komitmen aktif dalam kegiatan edukasi kebanksentralan dan pemberdayaan masyarakat.',
    'Bank Indonesia',
    'https://genbi.id',
    'Kantor Perwakilan BI & Kampus Mitra',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-22 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8002-000000000002',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'Tanoto Foundation TELADAN Program 2026',
    'tanoto-foundation-teladan-2026',
    'Program pengembangan kepemimpinan transformasi dan dukungan penuh pembiayaan kuliah sarjana.',
    'Program TELADAN (Transformasi Edukasi untuk melahirkan Pemimpin Masa Depan) 2026 memberikan beasiswa uang kuliah tunggal, tunjangan bulanan, serta program magang global di Tanoto Group dan jejaring filantropi internasional.',
    'Tanoto Foundation',
    'https://tanotofoundation.org/id/teladan',
    '9 Perguruan Tinggi Mitra Nasional',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-12 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8002-000000000003',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'Paragon Scholarship Program 2026',
    'paragon-scholarship-program-2026',
    'Beasiswa prestasi dan proyek inovasi industri bagi mahasiswa sains, teknik, dan bisnis.',
    'PT Paragon Technology and Innovation memberikan beasiswa tunjangan pendidikan, peluang magang prioritas di departemen R&D atau Supply Chain, serta jejaring inovasi langsung bersama tim eksekutif Paragon.',
    'PT Paragon Technology and Innovation',
    'https://scholarship.paragon-id.com',
    'Nasional',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-16 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8002-000000000004',
    (SELECT id FROM categories WHERE code = 'scholarship'),
    'BRI Smart Scholarship Mahasiswa S1 2026',
    'bri-smart-scholarship-2026',
    'Dukungan biaya kuliah, uang saku, dan penguatan literasi keuangan digital perbankan.',
    'Program inisiasi YBM BRILiaN yang menyasar mahasiswa aktif semester genap dengan integritas tinggi dan kebutuhan dukungan finansial berkelanjutan untuk menyelesaikan studi tepat waktu.',
    'YBM BRILiaN & PT Bank Rakyat Indonesia (Persero) Tbk',
    'https://ybmbrilian.id',
    'Nasional',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-24 23:59:59+07',
    'published'
),

-- ============================================================================
-- 3. COURSE (COURSE & PELATIHAN RESMI) — TAHUN 2026
-- ============================================================================
(
    'c3d4e5f6-a7b8-4c5d-0e1f-2a3b4c5d6e7f',
    (SELECT id FROM categories WHERE code = 'course'),
    'Bangkit Academy 2026: Cloud Computing Path',
    'bangkit-academy-2026-cloud-computing',
    'Program kesiapan industri digital rancangan Google dengan kurikulum Cloud Infrastructure dan sertifikasi ACE.',
    'Bangkit 2026 Cloud Computing Path membekali mahasiswa dengan keahlian Google Cloud Platform, arsitektur microservices, Kubernetes, dan persiapan resmi ujian Google Associate Cloud Engineer bersubsidi penuh.',
    'Google Indonesia, GoTo, Traveloka & Kemendikbud',
    'https://grow.google/bangkit',
    'Online Terstruktur & Capstone Project',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-15 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8003-000000000001',
    (SELECT id FROM categories WHERE code = 'course'),
    'Bangkit Academy 2026: Machine Learning & AI Path',
    'bangkit-academy-2026-machine-learning',
    'Pelatihan komprehensif deep learning, computer vision, TensorFlow, dan model AI produksi untuk mahasiswa.',
    'Jalur Machine Learning Bangkit 2026 dirancang bersama pakar industri Google untuk mempersiapkan mahasiswa menghadapi sertifikasi TensorFlow Developer Certificate dan implementasi pipeline AI end-to-end.',
    'Google Indonesia & Kemendikbudristek',
    'https://grow.google/bangkit',
    'Online Terstruktur',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-15 23:59:59+07',
    'published'
),
(
    'd4e5f6a7-b8c9-4d5e-1f2a-3b4c5d6e7f8a',
    (SELECT id FROM categories WHERE code = 'course'),
    'AWS Cloud Architect Campus Series 2026',
    'aws-cloud-architect-campus-2026',
    'Pelatihan arsitektur komputasi awan AWS, keamanan sistem skala besar, dan sertifikasi Cloud Practitioner.',
    'Program kolaborasi Amazon Web Services dan Dicoding untuk mahasiswa Indonesia yang ingin menguasai perancangan arsitektur sistem cloud serverless, VPC terdistribusi, dan automasi infrastruktur as code.',
    'Amazon Web Services & Dicoding',
    'https://aws.amazon.com/training',
    'Online Self-Paced & Live Lab',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-28 23:59:59+07',
    'published'
),
(
    'e5f6a7b8-c9d0-4e5f-2a3b-4c5d6e7f8a9b',
    (SELECT id FROM categories WHERE code = 'course'),
    'IDCamp 2026 Full Stack Developer Scholarship',
    'idcamp-2026-full-stack-developer',
    'Program beasiswa pelatihan software engineering intensif dari fondasi web modern hingga scalable back-end.',
    'Indosat Ooredoo Hutchison Digital Camp (IDCamp 2026) membuka jalur pembelajaran Front-End Web, Back-End Developer dengan Node.js/Go, dan Microservices Architecture dengan bimbingan mentor Dicoding terakreditasi.',
    'Indosat Ooredoo Hutchison',
    'https://idcamp.ioh.co.id',
    'Online Interaktif',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-24 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8003-000000000002',
    (SELECT id FROM categories WHERE code = 'course'),
    'Apple Developer Academy Indonesia Cohort 2026',
    'apple-developer-academy-2026',
    'Pelatihan profesional 9 bulan ekosistem iOS, SwiftUI, machine learning CoreML, dan desain produk digital kelas dunia.',
    'Apple Developer Academy menyediakan fasilitas laboratorium perangkat keras Apple terkini, uang saku bulanan, dan kurikulum Challenge Based Learning untuk mencetak developer aplikasi iOS profesional.',
    'Apple Indonesia & Universitas Mitra (BINUS/UC/ITB)',
    'https://developeracademy.id',
    'Jakarta, Surabaya, & Batam',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-22 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8003-000000000003',
    (SELECT id FROM categories WHERE code = 'course'),
    'Digital Talent Scholarship (FGA 2026): Cyber Defense',
    'dts-fga-2026-cyber-defense',
    'Pelatihan sertifikasi keahlian keamanan jaringan dan SOC Analyst bersama kementerian.',
    'Program Fresh Graduate Academy (FGA) Digital Talent Scholarship dari Kominfo untuk mahasiswa tingkat akhir mempersiapkan sertifikasi internasional bidang Network Security and Incident Response.',
    'Kementerian Komunikasi dan Digital RI',
    'https://digitalent.kominfo.go.id',
    'Online Hybrid',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-19 23:59:59+07',
    'published'
),

-- ============================================================================
-- 4. MAGANG (INTERNSHIP KERJA INDUSTRI) — TAHUN 2026
-- ============================================================================
(
    'f6a7b8c9-d0e1-4f5a-3b4c-5d6e7f8a9b0c',
    (SELECT id FROM categories WHERE code = 'internship'),
    'MSIB Kampus Merdeka Batch 7 (2026)',
    'msib-kampus-merdeka-batch-7-2026',
    'Magang industri bersertifikat dengan konversi penuh hingga 20 SKS di perusahaan mitra resmi nasional.',
    'Program Magang dan Studi Independen Bersertifikat (MSIB 2026) memberikan kesempatan bagi mahasiswa sarjana dan vokasi bekerja langsung pada proyek korporasi besar, startup terkemuka, dan BUMN selama 1 semester dengan insentif uang saku kementerian.',
    'Kemendikbudristek RI',
    'https://kampusmerdeka.kemdikbud.go.id/program/magang',
    'Nasional (Hybrid & Onsite)',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-08 23:59:59+07',
    'published'
),
(
    'a7b8c9d0-e1f2-4a5b-4c5d-6e7f8a9b0c1d',
    (SELECT id FROM categories WHERE code = 'internship'),
    'Telkom Digital Talent Internship 2026',
    'telkom-digital-talent-internship-2026',
    'Kesempatan magang divisi software engineering, network infrastructure, dan data analytics di Telkom Group.',
    'PT Telkom Indonesia membuka pemagangan bagi mahasiswa aktif minimal semester 5 untuk terlibat dalam proyek digital enterprise, integrasi jaringan fiber optik nasional, dan platform kecerdasan buatan operasional.',
    'PT Telkom Indonesia (Persero) Tbk',
    'https://internship.telkom.co.id',
    'Jakarta & Bandung (Hybrid)',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-25 23:59:59+07',
    'published'
),
(
    'b8c9d0e1-f2a3-4b5c-5d6e-7f8a9b0c1d2e',
    (SELECT id FROM categories WHERE code = 'internship'),
    'Magang Bakti IT BCA 2026',
    'magang-bakti-it-bca-2026',
    'Program pemagangan terstruktur di divisi teknologi perbankan modern dan data center BCA.',
    'Bank Central Asia memberikan pelatihan intensif mengenai high-volume transaction processing, cybersecurity banking standards, serta operasional API perbankan terintegrasi dengan bimbingan engineer senior BCA.',
    'PT Bank Central Asia Tbk',
    'https://karir.bca.co.id/magang-bakti',
    'Jakarta & Tangerang',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-18 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8004-000000000001',
    (SELECT id FROM categories WHERE code = 'internship'),
    'Shopee Apprentice Program 2026',
    'shopee-apprentice-program-2026',
    'Program magang kepemimpinan dan rekayasa produk teknologi e-commerce terdepan di Asia Tenggara.',
    'Shopee Apprentice Program (SAP 2026) menyaring mahasiswa berprestasi untuk menangani proyek bisnis skala jutaan pengguna pada lini Software Engineering, Operations, Data Science, dan Product Management.',
    'Shopee Indonesia & Sea Group',
    'https://careers.shopee.co.id/apprentice',
    'Jakarta Selatan (Onsite)',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-14 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8004-000000000002',
    (SELECT id FROM categories WHERE code = 'internship'),
    'Pertamina Digital Transformation Internship 2026',
    'pertamina-digital-internship-2026',
    'Pemagangan di holding energi nasional sektor optimasi rantai pasok dan sistem enterprise IoT.',
    'Pertamina membuka rekrutmen magang untuk mahasiswa bidang rekayasa teknologi dan sains guna mengimplementasikan automasi data sensor dan sistem ERP di seluruh unit operasi kilang dan distribusi energi.',
    'PT Pertamina (Persero)',
    'https://recruitment.pertamina.com',
    'Jakarta Pusat',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-22 23:59:59+07',
    'published'
),

-- ============================================================================
-- 5. SEMINAR & WORKSHOP — TAHUN 2026
-- ============================================================================
(
    '3e983c36-4e12-4025-afb9-00ed7c8ef397',
    (SELECT id FROM categories WHERE code = 'seminar'),
    'Seminar Nasional Artificial Intelligence in Industry 5.0 (2026)',
    'seminar-nasional-ai-industry-50-2026',
    'Wawasan mendalam penerapan AI praktis di industri teknologi dan riset masa depan.',
    'Seminar nasional mengupas implementasi generative AI, tata kelola data privasi mahasiswa, dan automasi proses industri dengan pemateri dari kalangan akademisi dan prinsipal teknologi global.',
    'Himpunan Mahasiswa Teknik Komputer',
    'https://seminar.kampus.ac.id/ai50',
    'Auditorium Utama & Hybrid Zoom',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-11-30 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8005-000000000001',
    (SELECT id FROM categories WHERE code = 'seminar'),
    'Indonesia Cybersecurity & Cloud Infrastructure Summit 2026',
    'indonesia-cybersecurity-cloud-summit-2026',
    'Konferensi mahasiswa dan praktisi perlindungan infrastruktur informasi vital nasional.',
    'Diskusi panel mengenai pertahanan zero-trust architecture, audit kerentanan web perbankan, dan roadmap karir profesional keamanan siber di Indonesia.',
    'BSSN & Forum Akademisi Siber Indonesia',
    'https://cybersecuritysummit.id',
    'Jakarta Convention Center & Live Stream',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-05 23:59:59+07',
    'published'
),

-- ============================================================================
-- 6. UKM & ORGANISASI — TAHUN 2026
-- ============================================================================
(
    'e55e5254-b460-43e0-b504-fd48bd488737',
    (SELECT id FROM categories WHERE code = 'organization'),
    'Open Recruitment Google Developer Student Clubs (GDSC 2026)',
    'open-recruitment-gdsc-2026',
    'Rekrutmen kepengurusan inti komunitas developer mahasiswa binaan Google Developers.',
    'Bergabung bersama GDSC untuk menyelenggarakan workshop coding mingguan, hackathon solusi lokal, serta membangun portofolio proyek teknologi nyata bersama sesama mahasiswa.',
    'GDSC Campus Chapter',
    'https://gdsc.community.dev',
    'Kampus & Online',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-05 23:59:59+07',
    'published'
),
(
    '01934c01-7b12-7000-8006-000000000001',
    (SELECT id FROM categories WHERE code = 'organization'),
    'Rekrutmen Terbuka BEM Universitas & Biro Strategis 2026',
    'rekrutmen-bem-universitas-2026',
    'Seleksi fungsionaris Badan Eksekutif Mahasiswa departemen riset, advokasi, dan relasi industri.',
    'Wadah pengembangan kapasitas kepemimpinan, negosiasi kebijakan kampus, dan eksekusi program pengabdian masyarakat berkelanjutan bagi seluruh mahasiswa lintas fakultas.',
    'Badan Eksekutif Mahasiswa (BEM)',
    'https://bem.kampus.ac.id/recruitment',
    'Gedung Student Center Kampus',
    TIMESTAMPTZ '2026-11-20 00:00:00+07',
    TIMESTAMPTZ '2026-12-12 23:59:59+07',
    'published'
);
