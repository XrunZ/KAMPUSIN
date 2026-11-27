# PROJECT.md — Konteks Produk

## 1. Identitas produk

**Nama:** KAMPUSIN
**Tagline:** Satu pintu peluang & deadline mahasiswa.
**Konsep:** Portal peluang dan produktivitas mahasiswa.

KAMPUSIN memusatkan informasi lomba, beasiswa, course, magang, seminar, dan komunitas kampus dalam satu direktori terkurasi, lalu membantu mahasiswa menyimpan peluang, memantau tenggat, dan menyiapkan berkas.

## 2. Latar belakang masalah

Informasi kegiatan kampus tersebar di grup WhatsApp, poster Instagram, akun organisasi, dan website fakultas. Akibatnya:

- Mahasiswa harus membuka banyak sumber untuk mencari satu informasi.
- Peluang relevan terlewat karena tenggelam di grup chat.
- Poster sering tidak mencantumkan tanggal tenggat yang jelas.
- Tautan pendaftaran mati saat dibutuhkan.
- Deadline dari banyak kegiatan sulit dipantau dalam satu tempat.
- Panitia kesulitan menjangkau mahasiswa yang tepat.

**Problem statement:** Bagaimana membantu mahasiswa menemukan peluang kampus yang relevan, menyimpannya, dan memantau tenggatnya dalam satu platform?

## 3. Target pengguna

### Mahasiswa baru (semester 1–2)
Belum tahu UKM dan kegiatan apa yang tersedia. Butuh direktori yang bisa dijelajah tanpa harus membuat akun.

### Mahasiswa aktif
Sudah tahu apa yang dicari, butuh menyaring, menyimpan, dan memantau tenggat.

### Admin pengelola katalog
Menjaga kualitas informasi: menambah peluang, mengarsipkan yang kedaluwarsa, mengelola kategori dan akun.

## 4. Nilai utama produk

1. **Temukan** — katalog peluang dengan pencarian, filter kategori, dan urutan tenggat terdekat.
2. **Kelola** — bookmark, kalender tenggat, checklist berkas, dan pengingat dalam aplikasi.
3. **Berkembang** — rekomendasi berbasis minat dan program studi, serta asisten Pandu untuk konsultasi.

## 5. Modul produk (yang berjalan)

| Modul | Isi |
|---|---|
| Beranda publik `/` | Ringkasan katalog live: jumlah peluang aktif, jumlah kategori, tenggat terdekat, peluang terbaru. |
| Eksplorasi `/explore` | Pencarian, filter kategori, urutan terbaru/tenggat terdekat, pagination. Bisa dibuka tanpa akun. |
| Detail peluang `/opportunities/[id]` | Penyelenggara, lokasi, jadwal, tenggat, deskripsi, tautan pendaftaran, tombol simpan. |
| Autentikasi `/login`, `/register` | Registrasi mahasiswa, login, sesi aman, ganti password. |
| Beranda mahasiswa `/dashboard` | Deadline minggu ini, peluang tersimpan, akses cepat 6 kategori, rekomendasi. |
| Tersimpan `/bookmarks` | Daftar peluang yang disimpan pengguna. |
| Kalender `/productivity` | Kalender bulanan, panel tenggat terdekat, statistik, checklist tugas persiapan berkas. |
| Komunitas `/communities` | Rekrutmen UKM, himpunan, dan organisasi kampus. |
| Pandu AI `/ai-chat` | Asisten Gemini dengan konteks profil dan katalog. Juga tersedia sebagai widget melayang. |
| Profil `/profile` | Nama, program studi, semester, bio, minat kategori, ganti password. |
| Admin `/admin` | Statistik katalog dan pengguna. |
| Admin peluang | CRUD peluang, arsip, hapus permanen. |
| Admin kategori | CRUD kategori. |
| Admin pengguna | Cari pengguna, ubah identitas, ubah role, reset password, hapus akun. |

## 6. Kategori informasi

Enam kategori aktif (kode disimpan stabil di backend, nama tampilan dalam Bahasa Indonesia):

| Kode | Nama tampilan |
|---|---|
| `competition` | Lomba |
| `scholarship` | Beasiswa |
| `course` | Course |
| `internship` | Magang |
| `seminar` | Seminar & Workshop |
| `organization` | UKM & Organisasi |

Admin dapat menambah kategori baru melalui `/admin/categories`, tetapi enam kode di atas dipakai untuk ikon akses cepat, filter, dan deteksi topik pada Pandu.

## 7. Rekomendasi peluang

Rekomendasi mencocokkan kategori minat pengguna dengan kategori peluang terbit, lalu menampilkan alasan singkat, misalnya "Sesuai minat Anda pada kategori Beasiswa". Bukan model AI dan tidak diklaim sebagai AI.

Bila pengguna belum mengisi minat, beranda menampilkan peluang terbaru sebagai gantinya.

## 8. Pandu AI

- Model: Google Gemini (`GEMINI_MODEL`, default `gemini-3-flash-preview`).
- **Prompt adaptif**: pesan ≤ 80 karakter dijawab singkat tanpa injeksi data; pertanyaan substantif mendapat konteks profil dan peluang terbit yang relevan.
- Kategori pertanyaan dideteksi dari kata kunci (beasiswa, lomba, magang, course, organisasi, seminar) untuk menyaring konteks peluang.
- Hanya peluang berstatus `published` yang boleh masuk konteks — draf dan arsip tidak boleh bocor lewat jawaban AI.
- Rate limit 12 request/menit per IP.
- Bila `GEMINI_API_KEY` kosong, endpoint chat tidak didaftarkan dan fitur nonaktif.

## 9. Di luar ruang lingkup saat ini

Fitur berikut **tidak** dibangun dan tidak diklaim ada:

- Integrasi dan pengingat Telegram (dibatalkan, tidak termasuk scope).
- Pencarian tim lomba.
- Scholarship explorer dengan filter IPK/semester/prodi.
- Learning path.
- Rekomendasi semantik berbasis embedding.

## 10. Asumsi yang dipakai

- Registrasi memakai email umum; email kampus tidak divalidasi khusus.
- Role hanya `student` dan `admin`. Belum ada role `organizer`.
- Peluang hanya diterbitkan admin; organisasi belum bisa mengajukan sendiri.
- Zona waktu tampilan: Asia/Jakarta (WIB). Penyimpanan timestamp dalam UTC.
