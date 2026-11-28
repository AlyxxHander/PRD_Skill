# Laporan Audit Teknis & UX (*Technical & UX Overview*) — Calosa Laptop & Gadget Store

**Auditor:** Senior QA Engineer & Software Auditor  
**Tanggal Audit:** 28 November 2026  
**Ruang Lingkup:** Audit menyeluruh kode sumber (*static code inspection & code-path tracing*) pada `routes/web.php`, `resources/js/`, `resources/css/app.css`, `tsconfig.json`, `package.json`, serta `database/migrations/` tanpa modifikasi kode apa pun.

---

## 1. Ringkasan Arsitektur & Struktur Kode

### 1.1. Daftar File Utama
Aplikasi dibangun menggunakan **Laravel + Inertia.js v3 + React 19 (TypeScript `.tsx`) + Tailwind CSS v4** dengan pendekatan *client-side static data* (*Zero-Database* untuk katalog):

* **Routing Backend (`routes/web.php`):**
  * `GET /` → merender halaman Inertia `catalog` (meneruskan prop `initialQuery` dari query `?q=`).
  * `GET /product/{slug}` → merender halaman Inertia `product-detail` (meneruskan prop `slug`).
  * `GET /compare` → merender halaman Inertia `compare`.
* **Konfigurasi Aplikasi & Styling:**
  * `resources/js/app.tsx` → Entry point Inertia (`createInertiaApp`) dengan resolver *persistent layout* yang membungkus halaman `catalog`, `product-detail`, dan `compare` dengan `StoreLayout`.
  * `tsconfig.json` → Konfigurasi TypeScript dengan `"strict": true`, `"noImplicitAny": true`, `"noEmit": true`.
  * `resources/css/app.css` → Konfigurasi Tailwind CSS v4 (`@import 'tailwindcss'`, `@import 'tw-animate-css'`, `@theme` token font `Instrument Sans`).
* **Tipe Data & Utilitas:**
  * `resources/js/types/catalog.ts` → Definisi kontrak TypeScript (`ProductCategory`, `StoreBranch`, `Product`, `SortOption`, `FilterState`, `ToastMessage`, `CatalogContextType`).
  * `resources/js/utils/formatters.ts` → `formatRupiah()` menggunakan `Intl.NumberFormat('id-ID', { currency: 'IDR' })` dan `normalizeText()`.
  * `resources/js/utils/filterProducts.ts` → *Pure functions* `filterProducts()`, `getCategoryCounts()`, dan `getUniqueBrands()`.
* **Data Statis (`resources/js/data/products.ts`):**
  * Konstanta 3 cabang toko (`BRANCH_PUSAAT`, `BRANCH_SUHAT`, `BRANCH_SURABAYA`) dan array `PRODUCTS` berisi dataset statis produk.
* **State Management & Layout:**
  * `resources/js/context/CatalogContext.tsx` → `CatalogProvider` dan hook `useCatalog()` untuk state filter, pencarian, daftar compare, serta notifikasi *toast*.
  * `resources/js/layouts/StoreLayout.tsx` → Master *persistent layout* berisi `ToastContainer`, `Navbar`, slot konten (`max-w-[1440px]`), `FloatingCompareBar`, dan footer.
* **Komponen UI (`resources/js/components/`):**
  * `Navbar.tsx` → Header *sticky* (`h-16`) dengan logo, `NavbarSearch`, tautan `Katalog`, dan tautan `Bandingkan` dengan *badge* `compareIds.length/3`.
  * `NavbarSearch.tsx` → *Unified search bar* dengan dropdown *autocomplete* dan pratinjau produk.
  * `FilterSidebar.tsx` → Sidebar filter kiri *sticky* (`280px`) untuk kategori, cabang, merek, dan rentang harga.
  * `ActiveFilterChips.tsx` → Bilah jumlah hasil, kontrol sortir, chip filter aktif, dan tombol `Reset Semua Filter`.
  * `ProductCard.tsx` → Kartu produk katalog *scannable* dengan tombol `Detail` dan toggle `+ Bandingkan` / `Dibandingkan`.
  * `ProductImageFallback.tsx` → Penampil gambar produk dengan *fallback* ikon SVG kategori & label `"Gambar belum tersedia"` saat `src === null` atau `onError`.
  * `FloatingCompareBar.tsx` → Bilah mengambang di bawah layar (`fixed bottom-4`) untuk 3 slot produk perbandingan.
  * `CompareTable.tsx` → Tabel perbandingan *side-by-side* dengan kolom parameter *sticky*, toggle `"Soroti Perbedaan"`, dan slot tambah produk jika `< 3`.
* **Halaman (`resources/js/pages/`):**
  * `catalog.tsx` → Halaman utama katalog (`/`).
  * `product-detail.tsx` → Halaman detail produk (`/product/{slug}`).
  * `compare.tsx` → Halaman perbandingan produk (`/compare`).

### 1.2. Katalog Data Dummy
* **Total Produk:** **26 produk** (`id: 1` s.d. `id: 26`) di `resources/js/data/products.ts`.
* **Pembagian 15 Kategori (`ProductCategory`):**
  * `Notebook` (4), `Smartphone` (2), `Tablet` (2), `Smartwatch` (2), `Monitor` (2), `Printer` (2), `Projector` (1), `Mouse` (2), `Keyboard` (2), `Keyboard Mouse` (1), `Mousepad` (1), `Webcam` (1), `Camera` (1), `Flashdisk` (1), dan `Accessories` (2).
* **Simulasi Atribut Kosong (`null`):**
  * `imageUrl: null` (2 produk): `id: 3` (*Acer Aspire Lite 14 AL14-31P*) dan `id: 14` (*Canon PIXMA G2010*).
  * `warranty: null` (2 produk): `id: 4` (*Apple MacBook Air 13 inci M3*) dan `id: 25` (*UGREEN Nexode 65W*).
  * `description: null` (2 produk): `id: 3` (*Acer Aspire Lite 14 AL14-31P*) dan `id: 24` (*SanDisk Ultra Dual Drive Go 128GB*).

### 1.3. Manajemen State & Routing
* **Routing:** Ditangani oleh Laravel + Inertia (`routes/web.php`) untuk 3 rute bersih (`/`, `/product/{slug}`, `/compare`). Navigasi menggunakan `<Link>` dan `router.visit()` dari `@inertiajs/react` dengan *persistent layout* `StoreLayout` yang dikonfigurasi di `resources/js/app.tsx`.
* **State Management:** Dikelola secara *client-side* melalui `CatalogProvider` (`resources/js/context/CatalogContext.tsx`):
  * State `filters` (`searchQuery`, `selectedCategories`, `selectedBranches`, `selectedBrands`, `minPrice`, `maxPrice`, `sortBy`) disimpan di memori React selama sesi SPA. *(Catatan audit: prop `initialQuery` yang dikirim `routes/web.php` ke `/` belum diteruskan ke `<CatalogProvider initialQuery={...}>` karena `StoreLayout` tidak menerima prop `initialQuery`; pencarian berjalan murni melalui input `NavbarSearch`).*
  * State `compareIds` (`number[]`, dibatasi maksimal 3 item) disinkronkan secara otomatis ke `sessionStorage` dengan kunci `'calosa_compare_ids'`.
  * State `toast` mengelola pesan notifikasi sementara dengan *auto-dismiss* `3500ms`.

---

## 2. Audit Parameter 1 — Kelengkapan Fitur (*Feature Completeness*)

| No | Fitur | Status | Bukti Komponen & Logika di Kode |
|---|---|---|---|
| 1 | **Pencarian Produk** | **Lengkap** | `NavbarSearch.tsx` menyediakan pencarian berdasarkan `name`, `brand`, `category`, dan `subCategory`. Dropdown *autocomplete* muncul saat `inputValue.trim().length >= 2`, menampilkan maks 3 saran kata kunci & maks 4 pratinjau produk, mendukung navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), tombol clear `×`, dan *click outside*. Di katalog, `filterProducts.ts` juga mencocokkan `searchQuery` hingga ke nilai `specs`. |
| 2 | **Filter Produk** | **Lengkap** | `FilterSidebar.tsx` & `filterProducts.ts` mengimplementasikan filter multi-select `Kategori Produk` (15 kategori + counter), `Ketersediaan Cabang` (3 cabang), `Merek` (dinamis via `getUniqueBrands()`), serta `Rentang Harga` (`minPrice` & `maxPrice` dengan debounce `300ms` dan validasi konflik harga). |
| 3 | **Katalog & Detail Produk** | **Lengkap** | `catalog.tsx` + `ProductCard.tsx` menampilkan grid katalog dengan rasio gambar `4:3`, kategori, merek, nama, 3 `highlightSpecs`, jumlah cabang, garansi, harga, dan tombol aksi. `product-detail.tsx` menampilkan *breadcrumb*, gambar/fallback, harga utama, kartu jaminan garansi, daftar cabang tersedia, tabel spesifikasi teknis *zebra-striped* (`key-value`), dan deskripsi produk. |
| 4 | **Perbandingan Produk (Compare)** | **Lengkap** | Tombol `+ Bandingkan` tersedia di `ProductCard.tsx` dan `product-detail.tsx`. `CatalogContext.tsx` membatasi maksimal **3 produk** (percobaan ke-4 memicu toast peringatan). `FloatingCompareBar.tsx` tampil persisten di bawah layar (disembunyikan di `/compare`). `CompareTable.tsx` + `compare.tsx` menyajikan perbandingan berdampingan hingga 3 kolom, toggle `"Soroti Perbedaan"`, dan slot tambah produk jika `< 3`. |
| 5 | **Batasan Scope** | **Lengkap** | Tidak ditemukan fitur di luar ruang lingkup pada alur Calosa Store: `routes/web.php` hanya melayani 3 rute katalog/detail/compare (tanpa rute checkout, pembayaran, atau login/auth aktif), dan `database/migrations/` hanya berisi migrasi bawaan starter kit tanpa tabel/model produk. |

---

## 3. Audit Parameter 2 — Kesesuaian UX (*UX Alignment*)

1. **Navigasi & Search Bar:**
   * Hanya terdapat **satu** *search bar* utama di `Navbar.tsx` (`NavbarSearch.tsx`); tidak ada duplikasi kotak pencarian di `FilterSidebar.tsx`.
   * Header `Navbar.tsx` bersifat *sticky* (`sticky top-0 z-40 h-16`) dan konsisten di seluruh rute (`/`, `/product/{slug}`, `/compare`) karena dibungkus oleh *persistent layout* `StoreLayout`.
2. **Perilaku Filter:**
   * Checkbox kategori, cabang, dan merek langsung memperbarui state `CatalogContext` secara **realtime** tanpa tombol "Terapkan" terpisah. Input harga diperbarui otomatis setelah *debounce* `300ms`.
   * Filter aktif ditampilkan sebagai *chip* di `ActiveFilterChips.tsx` lengkap dengan tombol `Reset Semua Filter`.
   * **Temuan QA Minor:** Pada `ActiveFilterChips.tsx` baris 78, tombol `×` pada chip kata kunci pencarian (`Cari: "{searchQuery}"`) memanggil `removeFilterChip('category', '')` alih-alih `setSearchQuery('')`, sehingga klik `×` pada chip pencarian tersebut tidak menghapus `searchQuery` (pengguna masih bisa menghapusnya lewat tombol `×` di `NavbarSearch` atau tombol `Reset Semua Filter`).
3. **Kejelasan Label Kontrol:**
   * Setiap opsi cabang di `FilterSidebar.tsx` menampilkan nama cabang lengkap (`Calosa Laptop & Gadget Store Gajayana`, `Panjaitan`, `Dharmahusada`) beserta keterangan alamat jalannya.
   * Input harga memisahkan secara eksplisit label `Harga Minimum` dan `Harga Maksimum` lengkap dengan prefiks `Rp`.
4. **Kejujuran Informasi & Hierarki:**
   * `ProductCard.tsx` dan `product-detail.tsx` menyajikan hierarki informasi yang jelas (kategori → merek → judul → highlight specs → cabang & garansi → harga `tabular-nums`).
   * Atribut `null` ditangani secara jujur: `ProductImageFallback.tsx` menampilkan ikon kategori + `"Gambar belum tersedia"`; garansi `null` menampilkan `"Garansi belum dicantumkan"` (di kartu) / `"Informasi garansi belum dicantumkan"` (di detail & compare); deskripsi `null` menampilkan kotak catatan amber yang mengarahkan pengguna ke tabel spesifikasi teknis.
5. **Alur Perbandingan & Empty State:**
   * `FloatingCompareBar.tsx` memberi umpan balik langsung (`1/3`..`3/3`) saat produk dipilih. Di `/compare`, `CompareTable.tsx` menyatukan seluruh atribut `specs` secara sejajar (mengisi `—` jika tidak dimiliki salah satu produk) dan menyediakan sakelar `"Soroti Perbedaan"`.
   * Jika `/compare` dibuka saat `compareIds.length === 0`, `compare.tsx` menampilkan *Empty State* dengan ikon, judul `"Belum Ada Produk yang Dipilih"`, penjelasan singkat, dan tombol CTA `"Jelajahi Katalog Produk"`.

---

## 4. Audit Parameter 3 — Konsistensi Desain (*Design Consistency*)

1. **Orientasi Tata Letak:**
   * **Kontainer Utama:** `max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8` pada `StoreLayout.tsx` dan `Navbar.tsx`.
   * **Katalog (`catalog.tsx`):** Tata letak *desktop-first* `flex-col lg:flex-row gap-6`, dengan `FilterSidebar` selebar `lg:w-[280px] shrink-0` (`sticky top-20`) di kiri dan grid produk responsif (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5`) di kanan.
   * **Detail (`product-detail.tsx`):** Grid 12 kolom pada ikhtisar atas (`lg:col-span-5` media, `lg:col-span-7` info & CTA) dan bagian bawah (`lg:col-span-8` tabel spesifikasi, `lg:col-span-4` deskripsi).
   * **Compare (`CompareTable.tsx`):** Tabel horizontal (`overflow-x-auto`, `min-w-[700px]`) dengan kolom parameter `sticky left-0` dan hingga 3 kolom produk (`min-w-[260px]`).
2. **Konsistensi Visual & Token:**
   * Kanvas menggunakan `bg-slate-50`, permukaan kartu `bg-white` dengan border `border-slate-200/90`, teks utama `text-slate-900`, sekunder `text-slate-600`/`text-slate-500`, aksen utama `blue-700`/`blue-600`, status compare aktif `indigo-600`, status garansi/cabang `emerald`, dan peringatan/missing data `amber`.
   * Seluruh harga dan angka penghitung konsisten menggunakan `tabular-nums`.
   * *Border radius* seragam (`rounded-xl` untuk tombol/input, `rounded-2xl` untuk kartu/panel, `rounded-3xl` untuk kontainer utama/banner/empty state).
3. **Standar Komponen:**
   * Kartu, badge, tombol primer (`bg-blue-700 hover:bg-blue-800`), tombol sekunder (`border-slate-300` / `bg-slate-100`), input dengan ring fokus `focus:border-blue-600 focus:ring-2 focus:ring-blue-100`, serta tampilan *empty state* terpusat memiliki gaya visual yang konsisten di seluruh aplikasi.

---

## 5. Audit Parameter 4 — Keberhasilan Pengujian & Edge Cases (*QA Verification*)

*(Catatan: Verifikasi tipe statis dengan `tsc --noEmit` lulus dengan exit code 0 / Zero TypeScript Errors. Berikut hasil penelusuran logika kode / code-path tracing).*

1. **AC-01 (Akurasi Pencarian):** **LULUS**
   * `NavbarSearch.tsx` dan `filterProducts.ts` menormalisasi kueri (`trim().toLowerCase()`) dan hanya meloloskan produk yang `name`, `brand`, `category`, `subCategory` (serta `specs` di `filterProducts.ts`) mengandung kata kunci tersebut. Hanya ada 1 search bar utama di `Navbar.tsx`.
2. **AC-02 (Isolasi Kategori):** **LULUS**
   * `filterProducts.ts` (baris 38–42) memeriksa `selectedCategories.includes(product.category)` secara ketat. Produk dari kategori lain tidak akan pernah lolos saat kategori tertentu dicentang.
3. **AC-03 & AC-04 (Kejelasan Filter Cabang & Harga):** **LULUS**
   * `FilterSidebar.tsx` menampilkan 3 opsi cabang dengan nama toko lengkap + alamat lokasi, serta dua input terpisah berlabel `Harga Minimum` dan `Harga Maksimum` dengan prefiks `Rp` dan filter non-digit (`val.replace(/\D/g, '')`).
4. **AC-05 (Indikator Filter Aktif):** **LULUS (dengan 1 catatan minor)**
   * `ActiveFilterChips.tsx` merender chip untuk setiap filter aktif (pencarian, kategori, cabang, merek, rentang harga) dan tombol `Reset Semua Filter`. *(Catatan minor: tombol `×` pada chip pencarian memanggil `removeFilterChip('category', '')` sehingga tidak menghapus `searchQuery`; hapus chip kategori/cabang/merek/harga dan `Reset Semua Filter` berfungsi normal).*
5. **AC-06 (Penanganan Data Kosong pada Produk):** **LULUS**
   * `ProductImageFallback.tsx` menangani `src === null` maupun `onError` tanpa gambar rusak. `ProductCard.tsx`, `product-detail.tsx`, dan `CompareTable.tsx` semuanya memiliki percabangan aman untuk `warranty === null` dan `description === null` tanpa risiko *runtime error*.
6. **AC-07 s.d. AC-10 (Fungsionalitas Compare & Empty State):** **LULUS**
   * `CatalogContext.tsx` membatasi `compareIds` maksimal 3 item dan memicu `showToast(..., 'warning')` pada percobaan ke-4, serta menyimpannya di `sessionStorage`.
   * `FloatingCompareBar.tsx` muncul saat `compareIds.length >= 1` dan otomatis tersembunyi di `/compare`.
   * `CompareTable.tsx` menggabungkan seluruh `specs` keys (mengisi `—` jika tidak ada, termasuk lintas kategori) dan menyediakan toggle `"Soroti Perbedaan"`.
   * `compare.tsx` menampilkan *Empty State* informatif beserta CTA `"Jelajahi Katalog Produk"` saat `compareIds.length === 0`.
7. **Validasi Input & Edge Cases Tambahan:** **LULUS**
   * **Hasil Filter = 0 Produk:** `catalog.tsx` merender *Empty State* `"Tidak Ada Produk yang Sesuai"` dengan tombol `Reset Semua Filter`.
   * **Konflik Harga (`minPrice > maxPrice`):** `FilterSidebar.tsx` mendeteksi `isPriceConflict` dan menampilkan kotak peringatan amber `"Harga minimum melebihi harga maksimum"` + tombol `"Tukar Nilai Otomatis"`; sementara `filterProducts.ts` menjaga agar aplikasi tidak *crash* dan tetap mengevaluasi batas harga secara aman.
   * **Slug Tidak Ditemukan (`/product/{slug}`):** `product-detail.tsx` menangani `!product` dengan tampilan ramah `"Produk Tidak Ditemukan"` dan tombol `"Kembali ke Katalog Produk"`.

---

## 6. Kesimpulan Audit & Rekomendasi Perbaikan Kecil

Secara keseluruhan, implementasi **Calosa Laptop & Gadget Store** telah memenuhi seluruh arsitektur *Zero-Database*, *strict TypeScript* (`0` error kompilasi), kesesuaian UX untuk Persona **Jack** & **Tony**, konsistensi desain Tailwind CSS, serta seluruh skenario *edge cases*.

**Rekomendasi Perbaikan Minor (Opsional untuk Iterasi Berikutnya):**
1. Perbaiki handler tombol `×` pada chip pencarian di `resources/js/components/ActiveFilterChips.tsx` (baris 78) agar memanggil `setSearchQuery('')` alih-alih `removeFilterChip('category', '')`.
2. Teruskan prop `initialQuery` dari `catalog.tsx` / Inertia page props ke `CatalogProvider` apabila dukungan URL query langsung (`/?q=...`) ingin diaktifkan.
