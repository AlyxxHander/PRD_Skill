# Calosa Laptop & Gadget Store — Web Catalog & Comparison Experience

Aplikasi web modern katalog produk dan sistem perbandingan spesifikasi (*side-by-side product comparison*) untuk **Calosa Laptop & Gadget Store**. Dibangun menggunakan arsitektur **Desktop-First ($\ge 1280\text{px}$)** dengan pendekatan **Client-Side Static Data Modul (Zero-Database Mandate)** demi memberikan performa pencarian, penyaringan, dan perbandingan dengan respons instan tanpa latensi jaringan (*0ms network latency*).

Proyek ini dikembangkan berdasarkan riset pengguna mendalam dan pemetaan persona terhadap **Jack** (*Tech-Oriented Buyer*) dan **Tony** (*Clarity-Oriented Buyer*), menyelesaikan titik-titik nyeri utama responden terkait pencarian ganda, label filter yang membingungkan, penanganan data tidak lengkap (*Honest Missing Data*), serta fitur perbandingan produk yang tidak berfungsi.

---

## 🛠️ Tech Stack & Arsitektur

* **Framework Full-Stack:** Laravel 11 + Inertia.js v2
* **Frontend UI Library:** React 19 (`TypeScript .tsx` — *Strict Typing*)
* **Styling & Design System:** Tailwind CSS v4 (Sistem desain token pada `DESIGN-SYS.md`)
* **State Management:** React Context (`CatalogContext.tsx`) + Sinkronisasi `sessionStorage`
* **Arsitektur Data:** Frontend Static Dataset (`resources/js/data/products.ts`) — *Zero Database / No REST API latency*
* **Build Tool:** Vite + Vite Plus

---

## ✨ Fitur-Fitur Utama

### 1. Unified Search Bar & Autocomplete Instan (AC-01, AC-02)
* Pusat pencarian tunggal di header navigasi tanpa duplikasi di sidebar.
* Dropdown *autocomplete* terbuka otomatis saat input $\ge 2$ karakter.
* Menampilkan maksimal 3 saran kata kunci/kategori dan 4 pratinjau produk lengkap beserta thumbnail, nama, kategori, dan harga.
* Dukungan navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), tombol hapus `×`, dan penutupan *click outside*.

### 2. Penyaringan Katalog Realtime (Realtime Filtering) (AC-03 s.d. AC-06)
* **Kategori Ketat (AC-03):** Pemisahan ketat 4 kategori resmi (`Laptop`, `Komponen PC`, `Aksesoris`, `Tablet & Wearable`) tanpa tercampur.
* **Label Cabang Informatif (AC-04):** Penjelasan lokasi fisik toko yang jelas (`Calosa Malang - Pusat (Jl. Mayjen Panjaitan)`, `Calosa Malang - Soekarno Hatta`, `Calosa Surabaya - Hi-Tech Mall`).
* **Rentang Harga & Validasi Konflik (AC-05, TC-05):** Input eksplisit `Harga Minimum` dan `Harga Maksimum` berprefiks `Rp`, *debounce* 300ms, serta peringatan ramah jika harga minimum melebihi maksimum.
* **Pembaruan Seketika & Filter Chips (AC-06):** Hasil katalog langsung diperbarui secara *realtime* tanpa tombol terpisah, dilengkapi chip indikator filter aktif dan tombol **`Reset Semua Filter`**.

### 3. Kartu Produk Scannable & Detail Terstruktur (AC-07, AC-08)
* Kartu katalog mudah dipindai dengan rasio gambar `4:3`, badge kategori, label brand, judul 2 baris, 3 highlight specs ringkas, indikator stok cabang, status garansi, harga Rupiah `tabular-nums`, tombol **`Detail`**, dan tombol **`+ Bandingkan`**.
* Halaman detail produk (`/product/{slug}`) menyajikan *breadcrumb*, galeri media besar, informasi stok per cabang fisik, tombol aksi perbandingan, serta tabel spesifikasi teknis *zebra-striped* (`key-value`).

### 4. Honest Missing-Data UX (AC-09, TC-02, TC-03)
* **Produk tanpa gambar:** Menampilkan *placeholder* bersih dengan ikon kategori dan tulisan *"Gambar belum tersedia"*, mencegah gambar rusak bawaan browser.
* **Produk tanpa garansi:** Menampilkan teks jujur *"Informasi garansi belum dicantumkan"* disertai saran verifikasi cabang.
* **Produk tanpa deskripsi:** Menampilkan catatan informatif yang mengarahkan pembeli membaca rincian tabel spesifikasi teknis.

### 5. Sistem Perbandingan Produk 3 Kolom Berdampingan (AC-10, AC-11, TC-04)
* **Floating Compare Bar:** Bilah mengambang di bawah layar (`fixed bottom-4`) dengan 3 slot produk terpilih yang tetap bertahan saat berpindah halaman.
* **Batas Maksimal 3 Produk:** Sistem mencegah penambahan produk ke-4 dan memicu notifikasi *toast* peringatan ramah.
* **Tabel Perbandingan Side-by-Side:** Kolom atribut pertama *sticky* di kiri, menyatukan seluruh kunci spesifikasi secara dinamis (mengisi strip `—` untuk atribut yang tidak relevan), dan slot kosong interaktif `+ Tambah Produk Pembanding`.
* **Fitur Sakelar "Soroti Perbedaan":** Menandai baris atribut yang memiliki nilai berbeda antarproduk menggunakan aksen latar `bg-blue-50/80` dan teks tebal.

### 6. Empty States Informatif (AC-12)
* Tampilan ramah dan ilustratif ketika hasil pencarian/filter menghasilkan 0 produk atau ketika halaman `/compare` dibuka saat belum ada produk yang dipilih, lengkap dengan tombol CTA kembali ke katalog.

---

## 📁 Struktur Direktori Proyek

```text
├── document/                                # Dokumen Spesifikasi & Rencana Fase
│   ├── Calosa_Store_PRD_v2.0.md             # Kebutuhan bisnis, scope, & acceptance criteria inti
│   ├── UX-SPEC.md                           # Arsitektur informasi, user flows, persona Jack & Tony
│   ├── DESIGN-SYS.md                        # Sistem desain token, tata letak desktop-first
│   ├── INTERACTION.md                       # State management, autocomplete, dan animasi
│   ├── ACCEPTANCE.md                        # Kriteria penerimaan fungsional AC-01 s.d. AC-12 & TC-01 s.d. TC-07
│   ├── AGENTs.md                            # Pedoman teknis AI Agent & Zero-Database Mandate
│   ├── implementation_plan_calosa_store.md  # Master roadmap implementasi Fase 0 s.d. Fase 6
│   ├── fase_1_fondasi_tipe_data_dan_layout.md
│   ├── fase_2_global_navigation_dan_search_bar.md
│   ├── fase_3_katalog_dan_filter_realtime.md
│   ├── fase_4_halaman_detail_dan_missing_data.md
│   ├── perbaikan_layout_utama_catalog_provider.md
│   ├── fase_5_sistem_perbandingan_produk.md
│   └── fase_6_integrasi_akhir_dan_qa.md
│
├── routes/
│   └── web.php                              # Rute Inertia ('/', '/product/{slug}', '/compare')
│
└── resources/js/
    ├── types/
    │   └── catalog.ts                       # Strict TypeScript interfaces
    ├── data/
    │   └── products.ts                      # Modul 16 data produk statis + skenario edge cases
    ├── context/
    │   └── CatalogContext.tsx               # State global filter, search, compare limit 3, & toast
    ├── utils/
    │   ├── formatters.ts                    # Utilitas format mata uang Rupiah & normalisasi teks
    │   └── filterProducts.ts                # Pure functions filter simultan & sorting
    ├── layouts/
    │   └── StoreLayout.tsx                  # Master persistent layout (Navbar, Toast, FloatingBar)
    ├── components/
    │   ├── Navbar.tsx                       # Sticky global header navigasi
    │   ├── NavbarSearch.tsx                 # Unified search bar + autocomplete dropdown
    │   ├── FilterSidebar.tsx                # Sidebar filter sticky (kategori, cabang, merek, harga)
    │   ├── ActiveFilterChips.tsx            # Bilah indikator filter aktif + tombol Reset
    │   ├── ProductCard.tsx                  # Kartu produk katalog scannable
    │   ├── ProductImageFallback.tsx         # Gambar produk dengan graceful fallback
    │   ├── FloatingCompareBar.tsx           # Floating bar slot 1/3..3/3 di bawah layar
    │   └── CompareTable.tsx                 # Tabel perbandingan side-by-side + Soroti Perbedaan
    └── pages/
        ├── catalog.tsx                      # Halaman utama katalog (/)
        ├── product-detail.tsx               # Halaman detail produk (/product/{slug})
        └── compare.tsx                      # Halaman perbandingan produk (/compare)
```

---

## 🚀 Panduan Memulai Proyek (Quick Start)

### 1. Prasyarat Sistem
* PHP $\ge 8.2$
* Composer $\ge 2.2$
* Node.js $\ge 18$ & npm

### 2. Instalasi Dependensi
```powershell
# Instal dependensi PHP
composer install

# Salin konfigurasi environment jika belum ada
copy .env.example .env

# Generate application key
php artisan key:generate

# Instal dependensi JavaScript/React
npm install
```

### 3. Menjalankan Server Pengembangan Lokal
Jalankan server Laravel dan server kompilasi frontend Vite secara bersamaan:

```powershell
# Terminal 1: Jalankan Vite Dev Server
npm run dev

# Terminal 2: Jalankan Laravel Local Server
php artisan serve
```

Aplikasi Calosa Store kini dapat diakses melalui browser pada alamat default:
👉 **`http://127.0.0.1:8000`**

---

## 🧪 Pengujian & Audit Kualitas (Quality Assurance)

### Pemeriksaan Strict TypeScript:
```powershell
npx tsc --noEmit
```
*Hasil:* **Zero TypeScript Errors**.

### Build Produksi:
```powershell
npm run build
```
*Hasil:* Kompilasi seluruh modul `.tsx` dan Tailwind CSS berhasil bersih ke dalam direktori `public/build`.

---

## 📄 Lisensi
Proyek ini dikembangkan untuk kebutuhan akademik praktikum mata kuliah **Rekayasa Interaksi (S7)** dengan studi kasus **Calosa Laptop & Gadget Store**.
