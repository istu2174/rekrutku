# Rekrutku

Aplikasi rekrutmen untuk UMKM. HRD memasang lowongan dan membagikan satu link. Pelamar mengunggah CV PDF tanpa membuat akun. Setiap CV diberi skor 0 sampai 100 terhadap syarat lowongan, lengkap dengan poin yang cocok dan yang kurang, lalu HRD memilah kandidat di papan kanban.

Proyek portofolio. Coba lewat tombol "Coba akun demo" di halaman depan: dua lowongan, 12 kandidat fiktif, direset setiap malam.

## Fitur

- Lowongan dengan link lamaran publik, termasuk syarat khusus perempuan atau laki-laki.
- Form lamaran: nama, email, CV PDF maksimal 4 MB, persetujuan privasi.
- Penilaian CV: skor, ringkasan, syarat yang terpenuhi dan belum, skill, lama pengalaman.
- Papan kandidat dengan drag and drop, catatan HRD, dan kartu baru yang muncul tanpa refresh (Supabase Realtime).
- Halaman hasil untuk pelamar, hanya bisa dibuka lewat link rahasianya.
- Batas harian per IP, per perusahaan, dan global supaya biaya penilaian tidak bocor.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS, Supabase (Postgres, Auth, Storage, Realtime, RLS), Claude API, Vitest. Deploy di Vercel dengan satu cron harian.

## Mode penilaian

`AI_MODE` menentukan siapa yang menilai CV:

- `simulasi` (default): teks PDF dibaca dengan `unpdf` lalu dicocokkan dengan kata kunci tiap syarat. Tanpa biaya.
- `claude`: CV dikirim ke Claude dan hasilnya divalidasi dengan skema Zod. Butuh `ANTHROPIC_API_KEY` dengan kredit API.

## Keamanan data

- Semua tulisan ke tabel kandidat lewat server. Klien hanya punya akses baca yang dibatasi RLS.
- Akun demo tidak bisa membaca CV pengunjung lain. Pelamar demo tampil tanpa nama.
- Prompt AI menyuruh model mengabaikan perintah atau permintaan skor yang ditulis di dalam CV (prompt injection).
- Jenis kelamin pelamar hanya dicek terhadap syarat lowongan, tidak disimpan dan tidak dikirim ke AI.

## Menjalankan secara lokal

1. Buat project Supabase, lalu jalankan file di `supabase/migrations` secara berurutan di SQL editor.
2. Salin `.env.example` ke `.env.local` dan isi nilainya.
3. Jalankan:

```bash
npm install
npm run seed:demo   # akun demo + 12 kandidat
npm run dev
```

Tes: `npm test`. Tes RLS di `tests/integration` berjalan terhadap project Supabase di `.env.local` dan dilewati kalau belum diisi.
