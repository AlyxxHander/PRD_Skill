# Changelog — Calosa Laptop & Gadget Store

Seluruh perubahan penting pada proyek **Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)** akan didokumentasikan dalam berkas ini. Format penulisan mengacu pada standar [Keep a Changelog](https://keepachangelog.com/id/1.0.0/).

---

## [1.2.1.1] - 2026-12-09

### Changes

- Mengubah filter state open menjadi false secara default.
- Menambahkan tombol expand dan collapse pada filter sidebar.

---

## [1.2.1] - 2026-12-08

### Changes

- Menambahkan maze live website tracking snippet untuk melakukan usability testing 
- Menambahkan useberry live website tracking snippet untuk melakukan usability testing
- Menambahkan url query parameters saat filter, search, maupun sort berubah
- Menambahkan hierarki url query parameters: `search` -> `filter` -> `sort`   
- Menambahkan fitur dropdown filter untuk menyembunyikan filter agar lebih mobile friendly
- Menjadikan website kompatibel dengan viewport `768px width` untuk usability testin useBerry
- Mengupdate `CHANGELOG.md` agar small changes tidak memiliki duplikasi di tanggal yang sama
- Mengupdate `FilterSidebar.tsx` agar harga minimum dan maksimal diformat menggunakan thousands separator
- Memperbaiki `CompareTable.tsx` agar lebih mobile friendly
- Fixing several bugs
- Menghapus maze live website tracking snippet 

---

## [1.1.3] - 2026-12-07

### Changes

- Menambahkan icon pada setiap tombol action menggunakan Lucide Icon
- Menambahkan fitur pagination pada halaman katalog
- Memperbaiki style CSS
  - Memperbaiki style tailwind css yang mengakibatkan warning
  - Meningkatkan ketebalan border
  - Mengubah cursor menjadi pointer
  - Mengubah warna border menjadi lebih tajam
  - Mengubah warna background menjadi lebih tajam
  - Mengubah warna teks menjadi lebih tajam 
  - Memperbaiki ukuran height dari footer
- Menghapus location dari cabang pada `FilterSidebar.tsx`

---

## [1.1.2] - 2026-11-29

### Changes

- Menambahkan konfigurasi Vercel serverless deployment
  - Membuat file `.vercelignore`.
  - Membuat file `vercel.json`.
  - Membuat file `api/index.php`.
* Menambahkan **Laporan Hasil Overview Perbandingan (`hasil_laporan_overview_prd_skill.md`):**
  * Membuat dokumentasi laporan hasil overview.

---

## [1.1.1] - 2026-11-28

### Changed
* **Dataset Produk Statis (`resources/js/data/products.ts`):**
  * Memperbarui distribusi dataset menjadi **26 produk** yang mencakup seluruh 15 kategori baru sambil tetap mempertahankan skenario *edge case* (`imageUrl: null`, `warranty: null`, `description: null`).

---

## [1.1.0] - 2026-11-27

### Pembaruan Blueprint Kategori Produk, Cabang Toko, & Dataset Dummy

Pembaruan ini menyelaraskan tipe data, dataset statis, filter katalog, serta ikon fallback dengan **Product Category Blueprint** terbaru (15 kategori) dan pembaruan nama cabang resmi Calosa Store.

#### Changed
* **Kontrak Tipe Data (`resources/js/types/catalog.ts`):**
  * Memperbarui `ProductCategory` dari 4 kategori menjadi **15 kategori resmi**: `Notebook`, `Smartphone`, `Printer`, `Projector`, `Flashdisk`, `Tablet`, `Webcam`, `Smartwatch`, `Accessories`, `Mouse`, `Keyboard`, `Monitor`, `Camera`, `Keyboard Mouse`, dan `Mousepad`.
  * Memperbarui `StoreBranch` menjadi 3 cabang resmi terbaru: `Calosa Laptop & Gadget Store Gajayana`, `Calosa Laptop & Gadget Store Panjaitan`, dan `Calosa Laptop & Gadget Store Dharmahusada`.
* **Dataset Produk Statis (`resources/js/data/products.ts`):**
  * Menyesuaikan konstanta cabang (`BRANCH_PUSAAT`, `BRANCH_SUHAT`, `BRANCH_SURABAYA`) dengan nama cabang resmi terbaru.
  * Memperbarui distribusi dataset menjadi **26 produk** yang mencakup seluruh 15 kategori baru sambil tetap mempertahankan skenario *edge case* (`imageUrl: null`, `warranty: null`, `description: null`).
* **Sidebar Filter Katalog (`resources/js/components/FilterSidebar.tsx`):**
  * Memperbarui daftar `CATEGORIES` agar menampilkan seluruh 15 kategori resmi.
  * Memperbarui daftar `BRANCHES` beserta label dan alamat lokasi lengkap untuk ketiga cabang baru.
* **Komponen Gambar Fallback (`resources/js/components/ProductImageFallback.tsx`):**
  * Menambahkan dan menyesuaikan *switch case* ikon SVG representatif pada `renderCategoryIcon()` untuk seluruh 15 kategori baru (`Notebook`, `Smartphone`, `Tablet`, `Smartwatch`, `Monitor`, `Printer`, `Projector`, `Flashdisk`, `Webcam`, `Camera`, `Mouse`, `Keyboard`, `Keyboard Mouse`, `Mousepad`, dan `Accessories`).

---

## [1.0.0] - 2026-11-27

### Initial Stable Release — Implementasi Lengkap Fase 1 s.d. Fase 6

Rilis versi 1.0.0 menandai penyelesaian penuh seluruh roadmap implementasi web katalog dan komparasi produk Calosa Store berbasis metodologi *Context-Driven Vibe Coding*. Seluruh kriteria penerimaan fungsional (**AC-01 s.d. AC-12**) dan skenario *edge cases* (**TC-01 s.d. TC-07**) telah berhasil diimplementasikan dan diverifikasi tanpa error.

---

### Progress Implementasi per Fase:

#### 1. Fase 1: Fondasi Tipe Data, Modul Dummy Data, State Management, & Master Layout
* **Added:** Kontrak tipe data ketat (*Strict TypeScript*) pada `resources/js/types/catalog.ts` (`Product`, `ProductCategory`, `StoreBranch`, `FilterState`, `SortOption`, `ToastMessage`, `CatalogContextType`).
* **Added:** Modul dataset statis 16 produk di `resources/js/data/products.ts` yang mencakup 4 kategori resmi, 3 cabang toko resmi di Malang dan Surabaya, serta skenario *Honest Missing Data* (**TC-01**, **TC-02**, **TC-03**).
* **Added:** Utilitas pemformatan mata uang Rupiah (`formatRupiah`) dan normalisasi teks pencarian di `resources/js/utils/formatters.ts`.
* **Added:** Arsitektur *Global Client-Side State* pada `resources/js/context/CatalogContext.tsx` untuk mengelola filter, pencarian, limit perbandingan 3 item, persistensi `sessionStorage`, dan notifikasi toast.
* **Added:** Kerangka layout global desktop-first di `resources/js/layouts/StoreLayout.tsx`.
* **Added:** Konfigurasi rute bersih Inertia pada `routes/web.php` (`/`, `/product/{slug}`, `/compare`).

#### 2. Fase 2: Global Navigation & Unified Search Bar dengan Autocomplete Instan
* **Added:** Komponen penampil gambar dengan penanganan *fallback* elegan `ProductImageFallback.tsx` untuk menangani gambar kosong (`imageUrl: null`) atau error gambar rusak.
* **Added:** Pusat pencarian tunggal `NavbarSearch.tsx` di header navigasi dengan dropdown autocomplete otomatis saat input $\ge 2$ karakter, maksimal 3 saran kata kunci/kategori, dan maksimal 4 pratinjau produk lengkap (**AC-01**, **AC-02**).
* **Added:** Dukungan navigasi keyboard penuh (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), tombol clear input `×`, dan penutupan otomatis saat *click outside*.
* **Added:** Komponen header global sticky `Navbar.tsx` (`h-16`, backdrop blur) berisi Logo Calosa Store, `NavbarSearch`, tautan Katalog, dan tombol Bandingkan dengan *pill badge* interaktif (`0..3`).

#### 3. Fase 3: Halaman Katalog Utama & Sistem Filter Realtime
* **Added:** Modul *pure functions* `resources/js/utils/filterProducts.ts` untuk penyaringan simultan (pencarian teks, multi-kategori, multi-cabang, multi-merek, rentang harga) dan pengurutan (`relevance`, `price-asc`, `price-desc`).
* **Added:** Komponen kartu produk *scannable* `ProductCard.tsx` dengan proporsi gambar `4:3`, badge kategori, label brand, judul 2 baris `line-clamp-2`, 3 highlight specs, indikator ketersediaan cabang, status garansi jujur, harga tabular-nums, tombol `Detail`, dan toggle `+ Bandingkan` (**AC-07**).
* **Added:** Komponen bilah indikator filter aktif `ActiveFilterChips.tsx` lengkap dengan tombol hapus chip individual, counter total produk tampil, kontrol pengurutan, dan tombol **`Reset Semua Filter`** (**AC-06**).
* **Added:** Komponen sidebar filter kiri `FilterSidebar.tsx` (*sticky*, lebar `280px`) yang memuat pemisahan kategori ketat (**AC-03**), label cabang lokasi lengkap (**AC-04**), merek dinamis, dan input rentang harga min–maks dengan *debounce* 300ms serta validasi peringatan ramah saat `minPrice > maxPrice` (**AC-05**, **TC-05**).
* **Added:** Integrasi halaman katalog desktop-first `resources/js/pages/catalog.tsx` dan penanganan *Empty State* informatif saat hasil filter bernilai 0 (**AC-12**).

#### 4. Fase 4: Halaman Detail Produk Terstruktur & Penanganan Data Tidak Lengkap
* **Added:** Halaman detail produk terstruktur pada `resources/js/pages/product-detail.tsx` yang memuat *breadcrumb*, ikhtisar atas (*Top Overview*) dengan foto produk besar, harga utama `text-3xl sm:text-4xl tabular-nums`, kartu jaminan garansi resmi, daftar cabang yang memiliki stok, dan tombol perbandingan langsung dari halaman detail (**AC-08**, **AC-10**).
* **Added:** Tabel rincian spesifikasi teknis *zebra-striped* (`key-value`) di sisi kiri yang menyajikan parameter perangkat secara terperinci.
* **Added:** Penerapan aturan *Honest Missing-Data UX* (**AC-09**, **TC-02**, **TC-03**): penanganan gambar `null` via placeholder kategori, penanganan garansi `null` dengan keterangan jujur *"Informasi garansi belum dicantumkan"*, dan penanganan deskripsi `null` dengan kotak catatan amber informatif.
* **Added:** Penanganan tautan slug URL tidak valid (**TC-06**) dengan tampilan ramah *"Produk Tidak Ditemukan"* dan tombol kembali ke katalog.

#### 5. Fase 5: Sistem Perbandingan Produk (Floating Bar & Side-by-Side Compare)
* **Added:** Komponen bilah mengambang persisten `FloatingCompareBar.tsx` di bawah layar (`fixed bottom-4`) yang muncul otomatis saat `compareIds.length >= 1`, menampilkan 3 slot produk (terisi/kosong), tombol hapus per slot, tombol `Reset`, dan tombol utama **`Bandingkan ({count}/3)`** (**AC-10**).
* **Added:** Komponen tabel perbandingan berdampingan `CompareTable.tsx` dengan kolom parameter *sticky* di sisi kiri, penyelarasan baris spesifikasi cerdas lintas kategori (**TC-04**), dan slot interaktif `+ Tambah Produk Pembanding` jika produk terpilih `< 3` (**AC-11**).
* **Added:** Fitur sakelar interaktif **`"Soroti Perbedaan"`** (*Highlight Differences*) yang secara otomatis memberi aksen latar `bg-blue-50/80` dan teks tebal pada baris spesifikasi yang nilainya berbeda antarproduk (**AC-11**).
* **Added:** Halaman perbandingan `resources/js/pages/compare.tsx` yang terintegrasi dengan tabel komparasi dan *Empty State* informatif saat `compareIds.length === 0` (**AC-12**).

#### 6. Fase 6: Integrasi Akhir, Verifikasi End-to-End QA, & Simulasi Persona
* **Verified:** Pemeriksaan *Strict TypeScript* via `npx tsc --noEmit` lolos bersih (**Zero TypeScript Errors**).
* **Verified:** Kompilasi aset produksi via `npm run build` lolos tanpa kegagalan modul.
* **Verified:** Konsol browser pada rute `/`, `/product/{slug}`, dan `/compare` terbebas dari *runtime errors* atau *warning*.
* **Verified:** Simulasi Persona Jack (*Tech-Oriented Buyer*) berhasil memvalidasi perbandingan spesifikasi mendalam komponen PC/Laptop dan fitur *"Soroti Perbedaan"*.
* **Verified:** Simulasi Persona Tony (*Clarity-Oriented Buyer*) berhasil memvalidasi pusat pencarian tunggal, kejelasan label cabang/harga, filter *realtime*, dan *empty states*.
* **Verified:** Pengujian ketahanan *edge cases* **TC-01** s.d. **TC-07** seluruhnya dinyatakan lulus.
* **Verified:** Persistensi state perbandingan pada `sessionStorage` terbukti bertahan setelah *page refresh* dan perpindahan rute.
* **Verified:** Kepatuhan terhadap *Zero-Database Mandate* terbukti 100% tanpa tabel/migrasi produk backend.

---

### 🔧 Perbaikan & Revisi Arsitektur yang Dilakukan (Architecture Fixes)

* **Fixed (Fase 4 Error Context Resolution):** Memperbaiki error runtime `"useCatalog harus digunakan di dalam CatalogProvider"` pada `product-detail.tsx`.
  * **Penyebab:** Pemanggilan hook `useCatalog()` dilakukan di level atas halaman sebelum `<StoreLayout>` (dan `<CatalogProvider>`) terpasang.
  * **Solusi & Revisi:** Mengubah arsitektur layout menjadi **Inertia Persistent Page Layout** pada `resources/js/app.tsx` melalui konfigurasi `layout: (name) => StoreLayout`. Dengan perbaikan ini:
    1. Seluruh halaman Calosa (`catalog`, `product-detail`, `compare`) otomatis dibungkus oleh `StoreLayout` dan `CatalogProvider` sebelum fungsi komponen halaman dijalankan.
    2. Hook `useCatalog()` dapat dipanggil langsung secara aman di level atas setiap halaman.
    3. State context (pencarian, filter, compare) terjaga persisten saat berpindah rute tanpa terjadinya *re-mount* atau *flicker* layout.
