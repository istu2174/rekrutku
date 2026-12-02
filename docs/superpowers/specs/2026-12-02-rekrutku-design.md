# Rekrutku: Desain

Tanggal: 2026-12-02
Status: disetujui Joji (2026-12-02). Sudah dibaca reviewer (builder check); pertanyaannya sudah dijawab Joji atau diputuskan builder (ditandai "keputusan builder").

## 1. Maksud dan alasan

Rekrutku adalah SaaS rekrutmen untuk UMKM. Pemilik usaha atau HRD memasang lowongan dan membagikan link publik. Pelamar mengirim CV PDF lewat link itu. AI membaca CV, memberi skor kecocokan 0–100 terhadap syarat lowongan, lalu menjelaskan kelebihan dan kekurangan kandidat. HRD memindahkan kandidat antar tahap di papan kanban.

Alasan proyek ini dibuat: menambah portofolio Joji dengan proyek yang bidangnya berbeda (HR, bukan retail/keuangan/pemerintahan) dan cara kerjanya juga berbeda (integrasi LLM yang dipakai sungguhan, bukan CRUD + dashboard lagi). Pembaca utamanya recruiter yang membuka portofolio. Mereka harus bisa mencoba aplikasinya sendiri dan langsung paham nilainya.

## 2. Tujuan, bukan tujuan, anti-tujuan

**Tujuan**
- HRD bisa daftar, membuat perusahaan, membuat lowongan, dan mendapat link lamaran publik.
- Pelamar bisa melamar tanpa membuat akun: isi data, unggah CV PDF, kirim.
- Setiap CV dianalisis AI sungguhan (Claude API), lalu skor dan alasannya muncul di dashboard HRD tanpa perlu refresh.
- Papan kanban yang bisa di-drag-drop, dengan urutan dan filter berdasarkan skor.
- Pengunjung portofolio bisa masuk ke akun demo yang sudah berisi data contoh dengan satu klik.
- Desainnya interaktif dan berwarna, serta tidak terlihat seperti template AI (gaya C: Kobalt & Lime, font Archivo Expanded).

**Bukan tujuan (untuk versi ini)**
- Jadwal interview, kirim email otomatis ke pelamar, billing/langganan, beberapa user per perusahaan beserta perannya, aplikasi mobile native, dark mode.

**Anti-tujuan (gagal walaupun secara teknis jalan)**
- AI-nya palsu atau skornya ditulis manual.
- Tampilannya terlihat generik, hitam-putih, atau "bikinan AI".
- Saldo API habis karena orang iseng spam unggah CV.
- Data pelamar satu perusahaan bisa terlihat oleh perusahaan lain, atau file CV bisa diakses publik.

## 3. Batasan

- Stack: Next.js (App Router, TypeScript) + Supabase (Auth, Postgres dengan RLS, Storage, Realtime) + Anthropic TypeScript SDK (`@anthropic-ai/sdk`). Deploy ke Vercel. Stack ini sama dengan rencana AntreSehat, jadi Joji tidak perlu belajar dari nol.
- Model AI: `claude-opus-5-5` (disetujui Joji; perkiraan biaya Rp500–800 per CV). Thinking adaptive, keluaran berbentuk structured output (`output_config.format`) dengan skema JSON. Fallback refusal server-side (`fallbacks: "default"`) diaktifkan.
- Joji sendiri yang membuat akun Supabase dan Anthropic Console, serta mengisi API key ke `.env.local` dan env Vercel. Builder tidak membuat akun dan tidak mengetik kunci.
- `ANTHROPIC_API_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server. Keduanya tidak boleh muncul di bundle klien.
- Project Supabase gratis otomatis di-pause setelah 7 hari tidak dipakai. Perlu cron harian yang mengirim query ringan ke DB.
- **Pendaftaran cuma buat yang mau mencoba (diputuskan Joji):** konfirmasi email Supabase dimatikan; halaman daftar dan footer memberi label "Proyek portofolio, jangan dipakai untuk rekrutmen sungguhan"; ada halaman `/privasi` singkat (data apa yang disimpan, CV diproses oleh Claude API, dihapus otomatis setelah 30 hari). Tidak ada SMTP sendiri, kebijakan UU PDP lengkap, atau fitur hapus akun.
- Bahasa antarmuka: Indonesia.
- Lokasi kode: `D:\agent ai\rekrutku`.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|
| **A. Full stack sungguhan** (Next.js + Supabase + Claude API, Vercel) | AI asli, recruiter bisa mencoba unggah CV sendiri | Perlu 2 akun; Claude API berbayar; perlu batas pemakaian | **Dipilih Joji** |
| B. Demo statis (data palsu di browser, skor ditulis duluan) | Tanpa akun, tanpa biaya | Kelihatan palsu begitu recruiter mengunggah CV sendiri, padahal justru itu nilai jualnya | Ditolak |
| C. Next.js + SQLite di Render | Tanpa Supabase | Disk Render free terhapus setiap restart, data pelamar hilang | Dicoret |

## 5. Desain visual (diputuskan Joji)

- **Gaya C, Kobalt & Lime:** latar `#F3F5FF`, panel putih, tinta `#0B1033`, warna utama biru kobalt `#2140FF`, aksen lime `#C6F432`, sekunder biru muda `#86D8FF`, netral `#E3E7F5`, teks redup `#5A6088`. Tidak ada ungu.
- Bentuk: garis tepi 2px warna tinta, bayangan kotak tanpa blur `3px 3px 0` warna tinta, radius 10px, pill untuk badge.
- Interaksi: saat hover, kartu bergeser naik dengan bayangan membesar ke `5px 5px 0`. Saat ditekan, tombol "masuk" (`translate(2px,2px)`, bayangan mengecil). Transisi 120–180ms. Semua gerakan dimatikan di bawah `prefers-reduced-motion`.
- **Font: Archivo** (Google Fonts, sumbu `wdth` dan `wght`). Judul pakai `font-stretch: 125%`, berat 800–850. Teks biasa pakai Archivo lebar normal, berat 400–600. Label kecil (uppercase) pakai DM Mono. Skor pakai Archivo 125%, berat 800.
- Acuan visual: `.superpowers/brainstorm/517-1796210961/content/font-choice.html`, opsi 3.
- Skor diberi warna berdasarkan rentang: ≥80 lime, 60–79 biru muda, <60 netral. Angka selalu ikut tampil, jadi warna bukan satu-satunya penanda.

## 6. Layar dan alurnya

1. **Landing `/`** (publik): menjelaskan apa itu Rekrutku, menampilkan potongan UI aslinya, dengan tombol "Coba akun demo" dan "Daftar gratis". Halaman marketing ini dibangun dan dicek dengan taste-skill (gate-nya sudah aktif di folder proyek).
2. **Daftar / Masuk** `/daftar`, `/masuk`: email + password lewat Supabase Auth. Saat mendaftar, pengguna mengisi nama perusahaan.
3. **Dashboard `/app`**: daftar lowongan berupa kartu yang menampilkan jumlah pelamar, jumlah kandidat di kolom Baru (bukan "belum dibuka", jadi tidak perlu pelacakan baca), dan skor tertinggi. Ada tombol "Buat lowongan".
4. **Form lowongan** `/app/lowongan/baru` dan `/app/lowongan/[id]/edit`: judul, lokasi, tipe kerja, deskripsi, daftar syarat (bisa ditambah atau dihapus per baris), dan status buka/tutup. Setelah disimpan, muncul link publik yang bisa disalin.
5. **Papan kandidat `/app/lowongan/[id]`**: kolom Baru, Disaring, Interview, Diterima, Ditolak. Kartu kandidat bisa di-drag-drop antar kolom; drag hanya mengubah tahap, tidak ada urutan manual dalam kolom (keputusan builder). Urutan dalam kolom: skor tertinggi (default) atau tanggal terbaru, plus filter skor minimum. Klik kartu untuk membuka panel detail yang berisi skor (cincin), ringkasan AI, daftar "Cocok" dan "Kurang", skill, lama pengalaman, tombol "Lihat CV" (signed URL), catatan HRD, tombol pindah tahap, dan tombol hapus kandidat.
6. **Halaman lamaran publik `/lamar/[slug]`**: info lowongan dan form (nama, email, no. HP opsional, unggah CV PDF maksimal 5 MB, centang persetujuan pemrosesan data oleh AI). Setelah kirim, muncul halaman konfirmasi. Lowongan yang sudah ditutup menampilkan pesan bahwa lowongan sudah tidak menerima lamaran.

**Interaktivitas inti**
- Kandidat baru muncul di kolom Baru dalam keadaan "Sedang dianalisis…" (skeleton beranimasi). Begitu AI selesai, skornya muncul dengan animasi hitung naik. Pembaruan ini datang lewat Supabase Realtime, tanpa refresh.
- Drag-drop disimpan secara optimistis. Kalau gagal, kartu kembali ke posisi semula dan muncul toast error.
- Toast untuk aksi penting: link disalin, kandidat dipindah, analisis gagal.

## 7. Alur AI

1. Pelamar mengirim form ke route server `POST /api/lamar/[slug]`. Server memvalidasi: lowongan buka, file benar-benar PDF (cek magic bytes `%PDF`, bukan hanya ekstensi), ukuran ≤ 5 MB, email valid, persetujuan dicentang. Server juga mengecek batas pemakaian (bagian 8).
2. Dengan service role, server menyimpan PDF ke bucket privat `cv` di path `{company_id}/{candidate_id}.pdf`, lalu menyisipkan baris kandidat dengan `ai_status = 'analyzing'`, kemudian langsung membalas pelamar.
3. Analisis berjalan setelah respons terkirim (`after()` dari Next.js). Server memanggil Claude dengan PDF sebagai content block `document` (base64) ditambah judul, deskripsi, dan syarat lowongan. Prompt meminta penilaian yang adil berdasarkan syarat lowongan saja, dan secara eksplisit melarang memakai nama, jenis kelamin, usia, agama, suku, atau foto sebagai dasar skor.
4. Skema structured output: `{ score: integer 0–100, summary: string (≤ 2 kalimat), strengths: string[] (maks 4), gaps: string[] (maks 4), skills: string[] (maks 10), years_experience: number | null }`.
5. Hasil disimpan ke baris kandidat dengan `ai_status = 'done'`. Kalau `stop_reason` berupa `refusal`, terjadi error API, atau JSON tidak valid, `ai_status` diisi `'failed'` dan pesannya disimpan. Panel detail lalu menampilkan tombol "Analisis ulang", yang juga terkena batas pemakaian.
6. Durasi fungsi: set `maxDuration` di route analisis, lalu cek batas durasi plan Vercel Hobby yang berlaku saat build. Kalau analisis di Opus 5.5 bisa melewati batas, turunkan effort ke `low`. Jangan ganti model tanpa tanya Joji.

## 8. Perlindungan saldo (rate limit)

- Per IP: maksimal 3 lamaran per hari (disimpan di tabel `rate_limits`, IP di-hash).
- Per perusahaan: maksimal 30 analisis AI per hari. Akun demo maksimal 10 per hari.
- Global: total analisis per hari dibatasi env `AI_DAILY_CAP` (default 50).
- Kalau batas tercapai, lamaran ditolak sebelum file diunggah, dengan pesan yang jelas. Lamaran tidak disimpan setengah jadi.
- Kalau batas global tercapai, semua lamaran ditolak sampai hari berganti (zona waktu Asia/Jakarta).

## 9. Data

Tabel (semua punya `created_at`):
- `companies`: `id`, `name`, `owner_id` (→ `auth.users`), `is_demo` boolean.
- `jobs`: `id`, `company_id`, `title`, `slug` (unik, dibentuk dari judul + kode acak pendek), `location`, `employment_type`, `description`, `requirements` text[], `status` ('open' | 'closed').
- `candidates`: `id`, `job_id`, `company_id`, `name`, `email`, `phone`, `cv_path`, `stage` ('baru' | 'disaring' | 'interview' | 'diterima' | 'ditolak'), `ai_status` ('analyzing' | 'done' | 'failed'), `ai_error`, `score`, `summary`, `strengths` jsonb, `gaps` jsonb, `skills` text[], `years_experience`, `notes`, `result_token` (hanya diisi untuk lamaran ke lowongan demo), `is_seed` boolean.
- `ai_usage`: `day` (date, Asia/Jakarta), `company_id`, `count`. Total global dihitung dari tabel ini.
- `rate_limits`: `day`, `ip_hash`, `count`.

**Keamanan**
- RLS aktif di semua tabel. User hanya bisa membaca dan menulis baris dengan `company_id` milik perusahaannya.
- Pelamar tidak pernah menulis langsung ke DB atau Storage. Semuanya lewat route server dengan service role.
- Bucket `cv` privat. CV dibuka lewat signed URL yang berlaku 60 detik, dibuat di server setelah kepemilikan dicek.
- Menghapus kandidat ikut menghapus file CV-nya.

## 10. Akun demo

- Perusahaan fiktif "PT Contoh Maju" (`is_demo = true`) dengan 2 lowongan (Frontend Developer, Admin Gudang) dan sekitar 12 kandidat fiktif. Setiap kandidat punya CV PDF fiktif dan hasil analisis yang dibuat dengan menjalankan AI sungguhan sekali saat seeding, lalu hasilnya disimpan. Jadi skor di data demo memang keluaran AI, bukan karangan.
- Tombol "Coba akun demo" langsung masuk ke user demo bersama, dengan kredensial demo di env server.
- Data demo di-reset setiap malam lewat cron: semua baris dan file milik perusahaan demo dihapus, lalu data seed dan CV seed dipasang lagi. Jadi lowongan, kandidat, dan file yang dihapus atau diubah pengunjung semuanya pulih.
- Pengaman akun demo (keputusan builder): login demo dilakukan di server; user demo tidak bisa mengganti email, password, atau nama perusahaan (dicek di server dan RLS); lowongan dan kandidat seed tidak bisa dihapus, hanya diubah tahap atau catatannya.
- Di dalam akun demo, link lamaran publik tetap bisa dipakai, sehingga pengunjung bisa mencoba melamar dan melihat AI menilai CV-nya. Batas demo 10 analisis per hari.
- **Privasi pelamar demo (diputuskan Joji: "hasil pribadi"):** setelah melamar ke lowongan demo, pengunjung diarahkan ke halaman hasil pribadi `/hasil/[token]` (token acak 32 byte, tidak bisa ditebak). Halaman itu menampilkan status analisis lalu skor dan ringkasan AI secara realtime. Di papan demo bersama, kandidat kiriman pengunjung tampil sebagai "Pelamar #N": nama, email, dan no. HP disembunyikan, dan tombol "Lihat CV" tidak ada. Penyamaran ini dilakukan di server (view atau kolom yang tidak dikirim ke klien), bukan cuma disembunyikan di UI. Kandidat seed tetap tampil lengkap.

## 11. Cron (Vercel Cron)

- Harian: reset data demo; hapus kandidat di perusahaan non-demo yang berumur lebih dari 30 hari beserta file CV-nya; dan query ringan untuk menjaga Supabase tetap aktif. Route cron dilindungi `CRON_SECRET`.

## 12. Pengujian

- Unit test (Vitest): validasi lamaran (magic bytes PDF, ukuran, email), logika rate limit (per IP, per perusahaan, global, pergantian hari Asia/Jakarta), parsing hasil AI dan penanganan `failed`.
- Tes RLS: user perusahaan A tidak bisa membaca kandidat perusahaan B.
- Pengecekan manual di browser: alur daftar → buat lowongan → lamar → skor muncul via realtime → drag-drop → lihat CV.
- Halaman landing lolos gate taste-skill.

## 13. Diserahkan ke builder

- Library drag-drop (misalnya dnd-kit), cara styling (Tailwind dengan token di atas, atau CSS modules), dan struktur folder.
- Teks persis setiap layar (mengikuti aturan copy taste-skill untuk landing).
- Detail skema SQL, indeks, dan migrasi Supabase.
- Cara membuat CV PDF fiktif untuk seed.
- Isi landing di luar ketentuan bagian 6.1.

## Amendment (2026-12-02, requested by Joji)

- A job can be limited to women only or men only (`jobs.gender_req`: `semua` / `perempuan` / `laki-laki`), shown on the apply page and the dashboard.
- For such a job, the applicant picks their gender on the form. The server rejects a mismatch with "Lowongan ini khusus pelamar …" before any quota or upload. The gender is not stored and is never sent to the AI; the AI keeps ignoring gender.
- The cost FAQ answers: "Biayanya untuk langganan AI dan keperluan operasional web lainnya." No "gratis" wording anywhere.
