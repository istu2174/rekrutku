// Fictional demo data for "PT Contoh Maju". Every person here is made up.
import type { SeedJob } from "../src/lib/demo/reset";
import type { Stage } from "../src/lib/db-types";

export const COMPANY_NAME = "PT Contoh Maju";

export const JOBS: SeedJob[] = [
  {
    id: "5ed9a030-ed13-4dc7-b31b-9f56f1b7dbad",
    title: "Frontend Developer",
    slug: "frontend-developer-contohmaju",
    location: "Bandung (hybrid)",
    employment_type: "Penuh waktu",
    description:
      "Kami toko perlengkapan rumah tangga yang berjualan lewat web sendiri dan marketplace. Kamu akan membangun dan merawat toko online serta dashboard internal untuk tim gudang dan CS.",
    requirements: [
      "Minimal 2 tahun pengalaman React atau Next.js",
      "Paham TypeScript",
      "Bisa membuat UI responsif dari desain Figma",
      "Terbiasa dengan Git dan code review",
      "Nilai plus: pengalaman dengan Supabase atau Firebase",
    ],
  },
  {
    id: "c882cf8e-b97b-408f-8c1a-606c5b4f053b",
    title: "Admin Gudang",
    slug: "admin-gudang-contohmaju",
    location: "Bekasi",
    employment_type: "Penuh waktu",
    description:
      "Mencatat barang masuk dan keluar di gudang utama, mencocokkan stok fisik dengan sistem, dan menyiapkan laporan stok mingguan untuk tim pembelian.",
    requirements: [
      "Minimal 1 tahun pengalaman administrasi gudang atau logistik",
      "Mahir Microsoft Excel (VLOOKUP, pivot table)",
      "Teliti dalam pencatatan stok masuk dan keluar",
      "Pendidikan minimal SMA/SMK",
      "Bersedia kerja shift",
    ],
  },
];

export type DemoCv = {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  stage: Stage;
  ageHours: number;
  headline: string;
  summary: string;
  experience: { role: string; place: string; period: string; points: string[] }[];
  education: string[];
  skills: string[];
};

const FE = JOBS[0].id;
const GD = JOBS[1].id;

export const CVS: DemoCv[] = [
  {
    jobId: FE, name: "Rizky Pratama", email: "rizky.pratama@contoh.example", phone: "0812-0000-0101", city: "Bandung",
    stage: "interview", ageHours: 150,
    headline: "Frontend Engineer",
    summary: "Empat tahun membangun toko online dan dashboard dengan React, Next.js, dan TypeScript.",
    experience: [
      { role: "Frontend Engineer", place: "Startup e-commerce fesyen, Bandung", period: "2022 - sekarang", points: [
        "Memindahkan toko online dari React SPA ke Next.js App Router; waktu muat halaman produk turun dari 4,1 ke 1,6 detik.",
        "Menulis komponen UI bersama dengan TypeScript dan Storybook yang dipakai 3 tim.",
        "Membangun dashboard stok internal dengan Supabase (auth, realtime, RLS).",
      ] },
      { role: "Web Developer", place: "Software house, Bandung", period: "2020 - 2022", points: [
        "Mengubah desain Figma menjadi halaman responsif untuk 12 klien UMKM.",
        "Rutin melakukan code review lewat pull request di GitHub.",
      ] },
    ],
    education: ["S1 Teknik Informatika, Universitas Swasta di Bandung (2016 - 2020)"],
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Git", "Figma", "Jest"],
  },
  {
    jobId: FE, name: "Ayu Lestari", email: "ayu.lestari@contoh.example", phone: "0812-0000-0102", city: "Jakarta Selatan",
    stage: "disaring", ageHours: 96,
    headline: "Frontend Developer",
    summary: "Tiga tahun di agensi digital, spesialis menerjemahkan desain Figma menjadi UI React yang rapi dan aksesibel.",
    experience: [
      { role: "Frontend Developer", place: "Agensi digital, Jakarta", period: "2023 - sekarang", points: [
        "Membangun 9 situs kampanye dan 2 aplikasi web dengan React dan TypeScript.",
        "Menyusun design token bersama tim desain sehingga handoff Figma lebih cepat.",
        "Menjaga skor Lighthouse aksesibilitas di atas 95 untuk semua proyek.",
      ] },
      { role: "Junior Frontend Developer", place: "Perusahaan media online, Jakarta", period: "2022 - 2023", points: [
        "Membuat komponen artikel dan galeri dengan React dan Redux.",
      ] },
    ],
    education: ["D3 Manajemen Informatika, Politeknik Negeri (2019 - 2022)"],
    skills: ["React", "TypeScript", "Figma", "CSS", "Accessibility", "Git", "Vite"],
  },
  {
    jobId: FE, name: "Dimas Saputra", email: "dimas.saputra@contoh.example", phone: "0812-0000-0103", city: "Cimahi",
    stage: "baru", ageHours: 30,
    headline: "Web Developer (Vue.js)",
    summary: "Satu setengah tahun membuat aplikasi internal dengan Vue.js. Sedang belajar React lewat proyek pribadi.",
    experience: [
      { role: "Web Developer", place: "Perusahaan distribusi, Cimahi", period: "2024 - sekarang", points: [
        "Membuat aplikasi pemesanan sales dengan Vue 3 dan Laravel API.",
        "Mengelola deploy ke VPS dan repositori GitLab.",
      ] },
    ],
    education: ["S1 Sistem Informasi, Universitas Swasta di Cimahi (2019 - 2023)"],
    skills: ["Vue.js", "JavaScript", "Laravel", "Bootstrap", "GitLab", "React (dasar)"],
  },
  {
    jobId: FE, name: "Nadia Putri", email: "nadia.putri@contoh.example", phone: "0812-0000-0104", city: "Bandung",
    stage: "baru", ageHours: 8,
    headline: "Lulusan Bootcamp Frontend",
    summary: "Lulusan bootcamp frontend 16 minggu dengan tiga proyek portofolio React. Belum pernah bekerja penuh waktu sebagai developer.",
    experience: [
      { role: "Peserta Bootcamp Frontend", place: "Bootcamp coding online", period: "2026", points: [
        "Membangun aplikasi resep dengan React, React Router, dan API publik.",
        "Proyek akhir: dashboard keuangan pribadi dengan TypeScript dan Chart.js.",
      ] },
      { role: "Staf Administrasi", place: "Klinik pratama, Bandung", period: "2023 - 2025", points: [
        "Mengelola jadwal pasien dan rekap data di Google Sheets.",
      ] },
    ],
    education: ["S1 Manajemen, Universitas Negeri di Bandung (2019 - 2023)"],
    skills: ["React", "JavaScript", "TypeScript (dasar)", "HTML", "CSS", "Git"],
  },
  {
    jobId: FE, name: "Yohanes Sitorus", email: "yohanes.sitorus@contoh.example", phone: "0812-0000-0105", city: "Medan",
    stage: "ditolak", ageHours: 190,
    headline: "Backend Developer (PHP)",
    summary: "Lima tahun sebagai backend developer PHP. Pengalaman frontend sebatas jQuery dan template Blade.",
    experience: [
      { role: "Backend Developer", place: "Perusahaan pembiayaan, Medan", period: "2021 - sekarang", points: [
        "Merancang REST API Laravel untuk aplikasi pengajuan kredit.",
        "Mengoptimalkan query MySQL sehingga laporan harian 5 kali lebih cepat.",
      ] },
      { role: "Programmer", place: "Software house, Medan", period: "2019 - 2021", points: [
        "Membuat sistem informasi sekolah dengan CodeIgniter dan jQuery.",
      ] },
    ],
    education: ["S1 Teknik Informatika, Universitas Negeri di Medan (2015 - 2019)"],
    skills: ["PHP", "Laravel", "MySQL", "jQuery", "Docker", "Git"],
  },
  {
    jobId: FE, name: "Siti Rahmawati", email: "siti.rahmawati@contoh.example", phone: "0812-0000-0106", city: "Bogor",
    stage: "baru", ageHours: 54,
    headline: "UI Designer",
    summary: "Tiga tahun sebagai UI designer aplikasi mobile. Bisa HTML dan CSS dasar, ingin pindah ke frontend.",
    experience: [
      { role: "UI Designer", place: "Startup edukasi, Jakarta", period: "2023 - sekarang", points: [
        "Mendesain ulang aplikasi belajar untuk 200 ribu pengguna di Figma.",
        "Menyusun design system dan prototipe interaktif.",
      ] },
    ],
    education: ["S1 Desain Komunikasi Visual, Institut Seni (2018 - 2022)"],
    skills: ["Figma", "Design System", "Prototyping", "HTML", "CSS"],
  },
  {
    jobId: FE, name: "Made Wirawan", email: "made.wirawan@contoh.example", phone: "0812-0000-0107", city: "Denpasar",
    stage: "baru", ageHours: 3,
    headline: "Freelance Next.js Developer",
    summary: "Dua setengah tahun freelance membangun situs dan aplikasi web dengan Next.js, TypeScript, dan Firebase untuk klien pariwisata.",
    experience: [
      { role: "Freelance Web Developer", place: "Mandiri, Denpasar", period: "2024 - sekarang", points: [
        "Membangun sistem pemesanan villa dengan Next.js, TypeScript, dan Firebase untuk 4 klien.",
        "Menerjemahkan desain Figma dari desainer klien menjadi halaman responsif.",
      ] },
      { role: "Junior Developer", place: "Agensi web, Denpasar", period: "2023 - 2024", points: [
        "Membuat landing page React dan merawat repositori bersama di GitHub.",
      ] },
    ],
    education: ["D3 Teknik Komputer, Politeknik Negeri di Bali (2020 - 2023)"],
    skills: ["Next.js", "React", "TypeScript", "Firebase", "Tailwind CSS", "Git"],
  },
  {
    jobId: GD, name: "Agus Setiawan", email: "agus.setiawan@contoh.example", phone: "0812-0000-0108", city: "Bekasi",
    stage: "interview", ageHours: 120,
    headline: "Admin Gudang",
    summary: "Tiga tahun sebagai admin gudang distributor barang konsumsi dengan lebih dari 800 SKU.",
    experience: [
      { role: "Admin Gudang", place: "Distributor barang konsumsi, Cikarang", period: "2023 - sekarang", points: [
        "Mencatat barang masuk dan keluar harian di sistem dan Excel.",
        "Membuat laporan stok mingguan dengan pivot table dan VLOOKUP.",
        "Memimpin stock opname bulanan; selisih stok turun dari 2,3% ke 0,4%.",
      ] },
    ],
    education: ["SMK Akuntansi, Bekasi (2017 - 2020)"],
    skills: ["Microsoft Excel", "Pivot Table", "VLOOKUP", "Stock Opname", "Kerja shift"],
  },
  {
    jobId: GD, name: "Fitri Handayani", email: "fitri.handayani@contoh.example", phone: "0812-0000-0109", city: "Bekasi",
    stage: "disaring", ageHours: 72,
    headline: "Admin Logistik",
    summary: "Dua tahun sebagai admin logistik di perusahaan ekspedisi. Terbiasa dengan rekap Excel dan shift malam.",
    experience: [
      { role: "Admin Logistik", place: "Perusahaan ekspedisi, Bekasi", period: "2024 - sekarang", points: [
        "Merekap 300 resi per hari dan mencocokkan dengan manifest kiriman.",
        "Membuat rekap kiriman bulanan di Excel untuk tim keuangan.",
        "Bekerja dalam pola tiga shift.",
      ] },
    ],
    education: ["SMK Administrasi Perkantoran, Bekasi (2019 - 2022)"],
    skills: ["Microsoft Excel", "VLOOKUP", "Administrasi", "Ketelitian data"],
  },
  {
    jobId: GD, name: "Bayu Nugroho", email: "bayu.nugroho@contoh.example", phone: "0812-0000-0110", city: "Bekasi",
    stage: "baru", ageHours: 20,
    headline: "Kasir dan Staf Toko",
    summary: "Dua tahun sebagai kasir minimarket, ikut membantu penerimaan barang dan cek stok rak.",
    experience: [
      { role: "Kasir", place: "Jaringan minimarket, Bekasi", period: "2024 - sekarang", points: [
        "Melayani transaksi kasir dan setoran harian.",
        "Membantu menerima barang dari supplier dan mengecek tanggal kedaluwarsa.",
      ] },
    ],
    education: ["SMA IPS, Bekasi (2020 - 2023)"],
    skills: ["Microsoft Excel (dasar)", "Pelayanan pelanggan", "Kerja shift"],
  },
  {
    jobId: GD, name: "Lina Marlina", email: "lina.marlina@contoh.example", phone: "0812-0000-0111", city: "Karawang",
    stage: "baru", ageHours: 6,
    headline: "Lulusan SMK Logistik",
    summary: "Lulusan baru SMK jurusan logistik dengan praktik kerja tiga bulan di gudang suku cadang.",
    experience: [
      { role: "Praktik Kerja Lapangan", place: "Gudang suku cadang otomotif, Karawang", period: "2025 (3 bulan)", points: [
        "Membantu mencatat barang masuk dan menempel label lokasi rak.",
      ] },
    ],
    education: ["SMK Logistik, Karawang (2023 - 2026)"],
    skills: ["Microsoft Excel", "Pencatatan stok", "Kerja tim"],
  },
  {
    jobId: GD, name: "Hendra Gunawan", email: "hendra.gunawan@contoh.example", phone: "0812-0000-0112", city: "Bekasi",
    stage: "ditolak", ageHours: 170,
    headline: "Sopir Pengiriman",
    summary: "Empat tahun sebagai sopir pengiriman barang antarkota. Belum punya pengalaman administrasi.",
    experience: [
      { role: "Sopir Pengiriman", place: "Perusahaan angkutan barang, Bekasi", period: "2022 - sekarang", points: [
        "Mengantar barang ke toko-toko di Jabodetabek sesuai rute harian.",
        "Memastikan surat jalan ditandatangani penerima.",
      ] },
    ],
    education: ["SMA, Bekasi (2015 - 2018)"],
    skills: ["SIM B1", "Navigasi rute", "Bongkar muat"],
  },
];
