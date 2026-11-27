# IMPLEMENTATION-PLAN.md — Rencana Implementasi Aplikasi Web

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)

**Tech Stack:** Laravel + React Starter Kit (`TypeScript .tsx`) + Inertia.js + Tailwind CSS

**Arsitektur Data:** Modul Data Statis Frontend (`client-side`, tanpa database/migrations/API)

**Target Tampilan:** Desktop-First ($\ge 1280\text{px}$, responsif hingga Tablet/Mobile)

## 1. Peta Referensi Dokumen Konteks (`/document/..`)

Seluruh tahap pembangunan aplikasi merujuk pada enam dokumen spesifikasi berikut sebagai *Single Source of Truth*:

| File Referensi | Lokasi Path | Peran dalam Implementasi | 
| ----- | ----- | ----- | 
| **PRD v2.0** | `/document/Calosa_Store_PRD_v2.0.md` | Acceptance Criteria, batasan ruang lingkup (*In-Scope* vs *Out-of-Scope*), kategori resmi, dan kebutuhan bisnis inti. | 
| **UX Specification** | `/document/UX-SPEC.md` | Arsitektur informasi, alur pengguna (*Flow A–D*), kebutuhan Persona **Jack** & **Tony**, serta aturan *Honest Missing-Data UX*. | 
| **Design System** | `/document/DESIGN-SYS.md` | Token warna Tailwind, hierarki tipografi (`tabular-nums`), sistem grid desktop-first, dan anatomi komponen UI. | 
| **Interaction Spec** | `/document/INTERACTION.md` | Arsitektur `CatalogContext`, persistensi `sessionStorage`, perilaku *autocomplete*, filter *realtime*, validasi harga, dan transisi. | 
| **Acceptance Criteria** | `/document/ACCEPTANCE.md` | Daftar kriteria kelulusan fungsional (**AC-01** s.d. **AC-12**), skenario *edge case* (**TC-01** s.d. **TC-07**), dan *Definition of Done*. | 
| **Agent Guidelines** | `/document/AGENTS.md` | Struktur folder proyek, kontrak *interface* TypeScript, aturan *anti-regresi*, dan larangan pembuatan database/API. | 

## 2. Metodologi Eksekusi *Context-Driven Vibe Coding*

Untuk menjaga kualitas kode dan mencegah regresi antarfitur, setiap fase pengembangan dijalankan dengan siklus kerja berikut:

1. **Baca Konteks Fase:** AI Agent membaca bagian relevan dari dokumen di `/document/..` sebelum menulis kode.

2. **Eksekusi Terisolasi:** AI Agent hanya membuat atau memperbarui file yang menjadi target fase aktif tanpa merusak komponen yang sudah diverifikasi pada fase sebelumnya (`AGENTS.md` Sec 5.1).

3. **Verifikasi Mandiri & Pengujian User:** Kode diperiksa terhadap aturan TypeScript ketat (*strict typing*) dan diuji langsung di browser menggunakan skenario **AC** dan **TC** pada `ACCEPTANCE.md` sebelum berlanjut ke fase berikutnya.

## 3. Tahapan Implementasi (*End-to-End Roadmap*)

### Fase 0: Persiapan Lingkungan & Verifikasi Struktur Konteks

* **Tujuan:** Memastikan proyek dasar Laravel + React TypeScript Starter Kit berjalan normal dan seluruh file spesifikasi siap diakses di `/document/..`.

* **Ruang Lingkup Kerja:**

  * Verifikasi instalasi dependensi frontend (`npm install`), kompilasi Vite (`npm run dev`), dan server lokal Laravel (`php artisan serve`).

  * Memastikan konfigurasi Tailwind CSS dan path alias `@/` (`resources/js/`) berfungsi dengan baik.

  * Mengonfirmasi keberadaan 6 file dokumen pada `/document/..` dan memastikan tidak ada migrasi database yang dijalankan (*Zero-Database Mandate*).

* **Output & Verifikasi:** Halaman bawaan Laravel + Inertia React dapat dirender tanpa error di browser dan konsol bebas dari peringatan build.

### Fase 1: Fondasi Tipe Data, Modul Dummy Data, State Management, & Master Layout

* **Referensi Utama:** `PRD v2.0` (Sec 3–4), `UX-SPEC.md` (Sec 2 & 4), `DESIGN-SYS.md` (Sec 1–3), `INTERACTION.md` (Sec 1), `AGENTS.md` (Sec 2–4).

* **Tujuan:** Membangun tulang punggung data statis, *global client-side state*, rute halaman Inertia, serta kerangka tata letak utama aplikasi.

* **Daftar File yang Dibuat / Dimodifikasi:**

  1. `routes/web.php` — Mendefinisikan 3 rute halaman bersih:

     * `GET /` $\rightarrow$ Render `Catalog` (menerima opsional query `?q=`).

     * `GET /product/{slug}` $\rightarrow$ Render `ProductDetail` dengan meneruskan parameter `slug`.

     * `GET /compare` $\rightarrow$ Render `Compare`.

  2. `resources/js/types/catalog.ts` — Mendefinisikan *strict TypeScript interfaces* (`Product`, `ProductCategory`, `StoreBranch`, `FilterState`, `SortOption`, `ToastMessage`).

  3. `resources/js/data/products.ts` — Menyusun dataset statis minimal **16 produk** yang tersebar merata pada 4 kategori ketat (`Laptop`, `Komponen PC`, `Aksesoris`, `Tablet & Wearable`) dan 3 cabang toko resmi, termasuk menyertakan skenario uji wajib:

     * Minimal 2 produk dengan `imageUrl: null`.

     * Minimal 2 produk dengan `warranty: null`.

     * Minimal 2 produk dengan `description: null`.

  4. `resources/js/utils/formatters.ts` — Fungsi utilitas pemformatan harga Rupiah (`Rp 14.999.000`) dan normalisasi teks pencarian.

  5. `resources/js/context/CatalogContext.tsx` — *React Context Provider* yang mengelola `searchQuery`, filter aktif, pengurutan (`sortBy`), `compareIds` (terkunci maksimal **3 produk** & tersinkronisasi dengan `sessionStorage` `'calosa_compare_ids'`), serta sistem `toastMessage`.

  6. `resources/js/layouts/StoreLayout.tsx` — Kerangka tata letak global (`bg-slate-50`, kontainer `max-w-[1440px]`), pembungkus `CatalogProvider`, area tampilan *Toast Notification*, dan slot konten utama.

* **Kriteria Kelulusan Fase 1:**

  * Kompilasi TypeScript (`npx tsc --noEmit`) berjalan bersih tanpa tipe `any`.

  * Dataset dummy memenuhi kriteria **TC-01**, **TC-02**, dan **TC-03**.

### Fase 2: Global Navigation & Unified Search Bar dengan Autocomplete Instan

* **Referensi Utama:** `UX-SPEC.md` (Sec 2 & Flow A), `DESIGN-SYS.md` (Sec 3 & 4.1), `INTERACTION.md` (Sec 2.1 & 3), `ACCEPTANCE.md` (**AC-01, AC-02**), `AGENTS.md` (Rule 2 & 4).

* **Tujuan:** Menghadirkan navigasi atas yang stabil dan satu pusat pencarian terpadu (*single search bar*) dengan saran kata kunci serta pratinjau produk secara instan.

* **Daftar File yang Dibuat / Dimodifikasi:**

  1. `resources/js/components/ProductImageFallback.tsx` — Komponen *reusable* untuk menampilkan gambar produk beserta penanganan `imageUrl === null` atau `onError` menggunakan *placeholder* ikon kategori dan teks *"Gambar belum tersedia"*.

  2. `resources/js/components/Navbar.tsx` — Header *sticky* (`h-16`) yang konsisten di seluruh halaman, berisi Logo Calosa Store, `NavbarSearch`, tautan *Katalog*, dan tombol *Bandingkan* dengan *pill badge* jumlah item aktif (`0..3`).

  3. `resources/js/components/NavbarSearch.tsx` — Kotak pencarian tunggal dengan dropdown *autocomplete* yang muncul otomatis saat input berjumlah $\ge 2$ karakter:

     * Menampilkan maksimal **3 saran kata kunci/kategori** dan maksimal **4 pratinjau produk** (thumbnail/placeholder, nama, kategori, harga).

     * Mendukung navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), tombol clear `×`, dan penutupan otomatis saat klik di luar komponen.

  4. `resources/js/layouts/StoreLayout.tsx` — Integrasi komponen `Navbar.tsx` ke dalam master layout.

* **Kriteria Kelulusan Fase 2:**

  * Lolos pengujian **AC-01** (hanya ada 1 search bar utama, hasil relevan dengan kata kunci) dan **AC-02** (dropdown autocomplete & pratinjau produk berfungsi instan dan mengarah ke halaman detail saat diklik).

### Fase 3: Halaman Katalog Utama & Sistem Filter Realtime

* **Referensi Utama:** `UX-SPEC.md` (Flow B, Flow C, Sec 4 & 5), `DESIGN-SYS.md` (Sec 4.2 & 4.3), `INTERACTION.md` (Sec 2.2), `ACCEPTANCE.md` (**AC-03 s.d. AC-07, AC-12, TC-05, TC-07**).

* **Tujuan:** Membangun halaman utama katalog (`/`) dengan tata letak *desktop-first* (`280px` sidebar kiri + *grid* produk kanan), penyaringan *realtime*, indikator filter aktif, dan kartu produk yang mudah dipindai (*scannable*).

* **Daftar File yang Dibuat / Dimodifikasi:**

  1. `resources/js/utils/filterProducts.ts` — Fungsi murni (*pure functions*) untuk menyaring produk secara simultan berdasarkan kata kunci pencarian, kategori ketat, cabang toko, merek, rentang harga minimum–maksimum, serta pengurutan (`relevance`, `price-asc`, `price-desc`).

  2. `resources/js/components/FilterSidebar.tsx` — Panel filter kiri *sticky* yang memuat:

     * **Kategori** (dengan penghitung jumlah item per kategori).

     * **Ketersediaan Cabang** (berlabel lokasi lengkap dan jelas).

     * **Merek** (daftar merek dinamis dari dataset).

     * **Rentang Harga** (input eksplisit `Harga Minimum` & `Harga Maksimum` berprefiks `Rp`, *debounce* `300ms`, serta validasi peringatan ramah jika `minPrice > maxPrice`).

  3. `resources/js/components/ActiveFilterChips.tsx` — Bilah indikator filter yang sedang aktif di atas *grid* produk lengkap dengan tombol hapus individual (`×`), tombol **`Reset Semua Filter`**, penghitung total produk tampil, dan kontrol pengurutan.

  4. `resources/js/components/ProductCard.tsx` — Kartu produk *scannable* dengan proporsi gambar `4:3`, badge kategori, label merek, judul `line-clamp-2`, 3 chip `highlightSpecs`, informasi jumlah cabang tersedia, status garansi jujur, harga `tabular-nums`, tombol **`Detail`**, dan tombol toggle **`+ Bandingkan`** / **`✓ Dibandingkan`**.

  5. `resources/js/Pages/Catalog.tsx` — Halaman katalog utama yang menyatukan seluruh komponen di atas serta menampilkan *Empty State* pencarian informatif (dengan tombol reset) ketika hasil filter berjumlah `0`.

* **Kriteria Kelulusan Fase 3:**

  * Lolos pengujian **AC-03** (kategori terpisah ketat), **AC-04** (label cabang jelas), **AC-05** (input harga min–maks jelas), **AC-06** (filter realtime & chip aktif), **AC-07** (kartu katalog scannable), **AC-12** (empty state filter), **TC-05** (validasi konflik harga), dan **TC-07** (tampilan desktop `1280x800` tanpa *horizontal scroll*).

### Fase 4: Halaman Detail Produk Terstruktur & Penanganan Data Tidak Lengkap

* **Referensi Utama:** `UX-SPEC.md` (Flow C & Sec 4), `DESIGN-SYS.md` (Sec 4.4), `ACCEPTANCE.md` (**AC-08, AC-09, AC-10, TC-02, TC-03, TC-06**), `AGENTS.md` (Rule 4).

* **Tujuan:** Menyajikan halaman detail produk (`/product/{slug}`) dengan hierarki spesifikasi teknis yang rapi serta menampilkan transparansi penuh apabila ada atribut produk yang kosong (`null`).

* **Daftar File yang Dibuat / Dimodifikasi:**

  1. `resources/js/Pages/ProductDetail.tsx` — Halaman detail produk dengan struktur:

     * *Breadcrumb* navigasi (`Katalog > Kategori > Nama Produk`).

     * Bagian ikhtisar atas: Galeri gambar/placeholder besar (`ProductImageFallback`), kategori & merek, judul lengkap, harga utama (`text-3xl font-extrabold tabular-nums`), kartu informasi garansi & daftar chip cabang toko yang memiliki stok, serta tombol CTA **`+ Tambah ke Perbandingan`** dan **`Lihat Halaman Perbandingan`**.

     * Bagian informasi bawah: Tabel spesifikasi teknis terstruktur *zebra-striped* (`key-value`) yang mudah dibaca oleh Persona Jack, berdampingan dengan bagian deskripsi produk (yang menampilkan catatan jujur apabila `description === null`).

     * Tampilan penanganan *Not Found* yang ramah apabila URL `slug` tidak ditemukan di dataset (`TC-06`).

* **Kriteria Kelulusan Fase 4:**

  * Lolos pengujian **AC-08** (hierarki detail produk terstruktur), **AC-09** (penanganan jujur untuk `imageUrl: null`, `warranty: null`, dan `description: null`), **AC-10** (menambah produk ke daftar compare langsung dari halaman detail), dan **TC-06** (akses slug tidak valid).

### Fase 5: Sistem Perbandingan Produk (*Floating Bar* & *Side-by-Side Compare* Maksimal 3 Produk)

* **Referensi Utama:** `UX-SPEC.md` (Flow D & Sec 4), `DESIGN-SYS.md` (Sec 4.5), `INTERACTION.md` (Sec 2.3), `ACCEPTANCE.md` (**AC-10, AC-11, AC-12, TC-04**), `AGENTS.md` (Rule 3).

* **Tujuan:** Menyelesaikan titik nyeri utama responden terkait fitur perbandingan produk yang kosong dan tidak fungsional dengan menghadirkan bilah mengambang persisten serta tabel perbandingan 3 kolom berdampingan.

* **Daftar File yang Dibuat / Dimodifikasi:**

  1. `resources/js/components/FloatingCompareBar.tsx` — Bilah mengambang di bagian bawah layar (`fixed bottom-4`) yang muncul otomatis saat `compareIds.length >= 1`, menampilkan 3 slot produk (`1/3`, `2/3`, `3/3`), tombol hapus per slot, tombol `Reset`, dan tombol utama **`Bandingkan ({count}/3)`**.

  2. `resources/js/layouts/StoreLayout.tsx` — Menyematkan `FloatingCompareBar.tsx` secara global agar tetap tampil lintas halaman (kecuali saat sudah berada di halaman `/compare`).

  3. `resources/js/components/CompareTable.tsx` — Tabel perbandingan horizontal dengan kolom atribut *sticky* di sisi kiri dan maksimal 3 kolom produk di sisi kanan:

     * Menyatukan seluruh *keys* dari objek `specs` milik produk-produk terpilih menjadi baris sejajar (mengisi tanda `—` jika atribut tidak dimiliki salah satu produk).

     * Dilengkapi *toggle switch* **`Soroti Perbedaan`** yang menandai baris spesifikasi dengan nilai berbeda menggunakan aksen `bg-blue-50/80`.

     * Menampilkan slot kosong interaktif **`+ Tambah Produk Pembanding`** apabila jumlah produk yang dibandingkan masih `< 3`.

  4. `resources/js/Pages/Compare.tsx` — Halaman `/compare` yang menampilkan `CompareTable` saat terdapat produk terpilih, atau menampilkan *Empty State* informatif (*"Belum ada produk yang dipilih untuk dibandingkan"* beserta tombol CTA **`Jelajahi Katalog Produk`**) saat `compareIds.length === 0`.

* **Kriteria Kelulusan Fase 5:**

  * Lolos pengujian **AC-10** (batas maksimal 3 produk & notifikasi toast pada percobaan produk ke-4), **AC-11** (tabel berdampingan & fitur *Soroti Perbedaan*), **AC-12** (empty state informatif pada `/compare`), dan **TC-04** (perbandingan lintas kategori dengan atribut berbeda).

### Fase 6: Integrasi Akhir, Verifikasi End-to-End QA, & Simulasi Persona

* **Referensi Utama:** Seluruh matriks **AC-01 s.d. AC-12**, **TC-01 s.d. TC-07**, dan *Definition of Done* pada `/document/ACCEPTANCE.md` (Sec 3).

* **Tujuan:** Memastikan seluruh komponen bekerja selaras tanpa regresi, tanpa error konsol, dan memenuhi ekspektasi kedua persona riset.

* **Daftar Aktivitas Finalisasi:**

  1. **Audit Teknis (*Definition of Done*):**

     * Jalankan `npm run build` dan pemeriksaan TypeScript untuk memastikan **Zero TypeScript Errors**.

     * Periksa konsol browser di seluruh rute (`/`, `/product/{slug}`, `/compare`) untuk memastikan **Zero Console Errors / Warnings**.

  2. **Uji Skenario Persona Jack (*Tech-Oriented Buyer*):**

     * Mencari komponen PC (misal SSD/RAM/GPU) dan laptop melalui *autocomplete*, menyaring berdasarkan cabang Malang/Surabaya dan rentang harga, memeriksa kelengkapan tabel spesifikasi serta status garansi, lalu membandingkan 3 produk berdampingan menggunakan fitur *Soroti Perbedaan*.

  3. **Uji Skenario Persona Tony (*Clarity-Oriented Buyer*):**

     * Menguji konsistensi header navigasi saat berpindah halaman, kejelasan label filter cabang dan harga min–maks, umpan balik *realtime* saat mencentang filter, peringatan batas 3 produk compare, dan kejelasan *empty state* saat halaman compare kosong.

  4. **Uji Persistensi State:**

     * Memastikan daftar `compareIds` di `sessionStorage` tetap bertahan setelah berpindah-pindah halaman dan melakukan *refresh* browser.

## 4. Panduan Memulai Eksekusi Vibe Coding

Saat Anda sudah siap memulai pembangunan aplikasi, Anda dapat menginstruksikan AI Agent secara bertahap menggunakan pola perintah berikut:

* **Untuk memulai Fase 1:**

  > *"Baca seluruh dokumen di `/document/Calosa_Store_PRD_v2.0.md`, `/document/UX-SPEC.md`, `/document/DESIGN-SYS.md`, `/document/INTERACTION.md`, `/document/ACCEPTANCE.md`, dan `/document/AGENTS.md`. Sekarang kerjakan **Fase 1** sesuai `/document/IMPLEMENTATION-PLAN.md` (routes, types, dummy data 16+ produk, formatters, CatalogContext, dan StoreLayout dasar). Jangan lanjut ke Fase 2 sebelum saya verifikasi."*

* **Untuk melanjutkan ke Fase 2, 3, 4, dan 5:**

  > *"Fase sebelumnya sudah terverifikasi. Sekarang kerjakan **Fase \[Nomor Fase\]** sesuai `/document/IMPLEMENTATION-PLAN.md` dan patuhi aturan anti-regresi pada `/document/AGENTS.md`."*