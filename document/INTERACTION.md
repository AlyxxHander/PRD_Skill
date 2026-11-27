# INTERACTION.md — Spesifikasi Interaksi, State, & Transisi
**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Tech Stack:** Laravel + React (`TypeScript .tsx`) + Tailwind CSS  
**Sumber Data:** Modul Data Statis Frontend (`client-side` instan tanpa database)

---

## 1. Arsitektur State Client-Side (*State Management*)

Seluruh interaksi pencarian, penyaringan katalog, dan pemilihan produk perbandingan dikelola secara reaktif di sisi klien menggunakan **React Context (`CatalogContext.tsx`)** agar respons antarmuka terasa instan (`0ms` *network latency*):

| State Key | Tipe Data TypeScript | Default Value | Persistensi | Deskripsi & Cakupan |
| :--- | :--- | :--- | :--- | :--- |
| `searchQuery` | `string` | `""` | Memory / URL Query | Kata kunci pencarian aktif dari *Unified Search Bar*. |
| `selectedCategories` | `ProductCategory[]` | `[]` | Memory | Daftar kategori aktif (`Laptop`, `Komponen PC`, `Aksesoris`, `Tablet & Wearable`). |
| `selectedBranches` | `string[]` | `[]` | Memory | Daftar cabang toko yang dipilih pengguna. |
| `selectedBrands` | `string[]` | `[]` | Memory | Daftar merek produk yang dicentang pada sidebar. |
| `minPrice` | `number \| null` | `null` | Memory | Batas bawah rentang harga (Rupiah). |
| `maxPrice` | `number \| null` | `null` | Memory | Batas atas rentang harga (Rupiah). |
| `sortBy` | `'relevance' \| 'price-asc' \| 'price-desc'` | `'relevance'` | Memory | Urutan tampilan katalog saat ini. |
| `compareIds` | `number[]` | `[]` | `sessionStorage` | Array ID produk terpilih untuk dibandingkan (**maksimal panjang = 3**). |
| `toastMessage` | `{ id: string; text: string; type: 'info' \| 'warning' } \| null` | `null` | Memory | Pesan umpan balik sementara (misal saat batas 3 produk compare tercapai). |

*Catatan Persistensi `compareIds`:* Disimpan dan disinkronkan ke `sessionStorage` dengan kunci `'calosa_compare_ids'` sehingga daftar produk yang sedang dibandingkan tetap terjaga meskipun pengguna berpindah halaman (`/`, `/product/:slug`, `/compare`) atau melakukan *refresh* browser.

---

## 2. Spesifikasi Interaksi per Modul

### 2.1. Unified Search Bar & Autocomplete (`NavbarSearch.tsx`)
Menjawab temuan responden R3 dan R4 mengenai redundansi *search bar* serta kebutuhan saran kata kunci instan:

1. **Pemicu Dropdown (*Trigger*):**
   - Dropdown terbuka otomatis ketika input dalam keadaan `focus` **dan** `inputValue.trim().length >= 2`.
   - Pencocokan dilakukan secara *case-insensitive* terhadap atribut `name`, `brand`, `category`, dan `subCategory` dari modul data statis.
2. **Struktur Hasil Autocomplete:**
   - **Saran Kata Kunci (Maksimal 3 item):** Dihasilkan dari kombinasi merek dan kategori yang cocok (contoh: mengetik `"mou"` memunculkan saran `"Mouse"`, `"Logitech"`, kategori `"Aksesoris"`). Mengklik saran akan mengisi `searchQuery`, menutup dropdown, dan mengarahkan ke halaman Katalog (`/`).
   - **Pratinjau Produk (Maksimal 4 item):** Menampilkan produk paling relevan beserta *thumbnail* (`40x40px`), nama produk, kategori, dan harga. Mengklik pratinjau akan langsung menavigasi ke `/product/:slug`.
3. **Interaksi Keyboard & Penutupan (*Dismissal*):**
   - `ArrowDown` / `ArrowUp`: Memindahkan sorotan fokus antar-opsi di dalam dropdown.
   - `Enter`: Menerapkan `searchQuery` ke katalog utama (`/`), menutup dropdown, dan melakukan *scroll* ke area hasil.
   - `Escape` atau klik di luar area komponen (`clickOutside`): Menutup dropdown tanpa menghapus teks yang sudah diketik.
   - Klik tombol `×` (*Clear*): Mengosongkan `inputValue` sekaligus mereset `searchQuery` menjadi `""`.

### 2.2. Filter Katalog Realtime & Validasi Harga (`FilterSidebar.tsx`)
Menjawab temuan responden R3 (ekspektasi filter *realtime*) dan Worksheet 1–2 (kejelasan label cabang & rentang harga):

1. **Checkbox Filter (Kategori, Cabang, Merek):**
   - Setiap perubahan status `checked` langsung memperbarui state filter dan merender ulang *Product Grid* secara seketika (**tanpa tombol "Terapkan Filter"**).
   - Setiap filter yang aktif langsung memunculkan **Filter Chip** di bilah atas area katalog.
2. **Input Rentang Harga (`Harga Minimum` & `Harga Maksimum`):**
   - Hanya menerima karakter digit numerik (`0–9`); karakter non-angka otomatis disaring saat mengetik.
   - Pembaruan hasil katalog menggunakan *debounce* **`300ms`** setelah pengguna berhenti mengetik, atau langsung dieksekusi saat menekan `Enter` / kehilangan fokus (`onBlur`).
   - **Aturan Validasi Konflik Harga:** Jika pengguna mengisi `minPrice` dan `maxPrice` di mana `minPrice > maxPrice`, sistem tidak menghasilkan *error*, melainkan menampilkan pesan peringatan kecil berwarna amber di bawah input: *"Harga minimum melebihi harga maksimum"* dan menyediakan tombol cepat *"Sesuaikan otomatis"* (atau menukar nilai secara aman saat `onBlur`).
3. **Reset & Penghapusan Filter Individual:**
   - Mengklik ikon `×` pada salah satu *Filter Chip* hanya menghapus kriteria tersebut.
   - Mengklik tombol **`Reset Semua Filter`** mengembalikan seluruh state filter (`selectedCategories`, `selectedBranches`, `selectedBrands`, `minPrice`, `maxPrice`) ke nilai default.

### 2.3. Mekanisme Compare Product (`ProductCard.tsx`, `FloatingCompareBar.tsx`, `CompareTable.tsx`)
Menjawab temuan responden R1, R3, R4 serta kriteria **AC-07 s.d. AC-10**:

1. **Toggle Tambah/Hapus Produk:**
   - Pengguna dapat menekan tombol **`+ Bandingkan`** baik pada kartu produk di halaman katalog maupun pada halaman detail produk (`/product/:slug`).
   - Jika `product.id` belum ada di `compareIds` dan `compareIds.length < 3`: ID ditambahkan ke `compareIds`, tombol berubah menjadi **`✓ Dibandingkan`** (`bg-indigo-600 text-white`).
   - Jika `product.id` sudah ada di `compareIds`: ID dihapus dari `compareIds` (*toggle off*).
2. **Penanganan Batas Maksimal 3 Produk:**
   - Jika `compareIds.length === 3` dan pengguna menekan **`+ Bandingkan`** pada produk ke-4:
     - Penambahan dibatalkan (`compareIds` tetap 3 item).
     - Sistem memunculkan **Toast Notification** di pojok kanan atas layar selama `3500ms`: *"Maksimal 3 produk dapat dibandingkan sekaligus. Hapus salah satu produk pada bilah perbandingan terlebih dahulu."*
3. **Interaksi di Halaman Perbandingan (`/compare`):**
   - **Penyelarasan Baris Atribut:** Sistem mengumpulkan seluruh *keys* dari objek `specs` milik produk-produk yang dipilih menjadi daftar baris unik yang terurut konsisten. Jika produk A memiliki atribut `Refresh Rate` tetapi produk B tidak memilikinya, sel produk B menampilkan `—`.
   - **Toggle `"Soroti Perbedaan"`:** Saat diaktifkan (`true`), baris spesifikasi yang memiliki nilai berbeda di antara produk yang dibandingkan akan diberi latar belakang aksen `bg-blue-50/80` dan penebalan halus pada teks nilai.
   - **Hapus Produk dari Tabel:** Mengklik tombol hapus pada header kolom produk langsung mengeluarkan produk tersebut dari tabel; jika tersisa 0 produk, tampilan bertransisi ke *Empty State* informatif.

---

## 3. Spesifikasi Animasi & Transisi UI

Seluruh animasi menggunakan utilitas transisi standar Tailwind CSS agar ringan, responsif, dan mematuhi preferensi aksesibilitas (`motion-reduce:transition-none`):

| Elemen / Kejadian | Perilaku Visual & Transisi | Kelas Tailwind Referensi |
| :--- | :--- | :--- |
| **Hover Kartu Produk** | Elevasi bayangan lembut dan perubahan warna judul ke biru utama. | `transition-all duration-200 ease-out hover:shadow-md hover:-translate-y-0.5` |
| **Dropdown Autocomplete** | Muncul halus di bawah *search bar* tanpa pergeseran tata letak (*no layout shift*). | `transition-opacity duration-150 ease-out` |
| **Floating Compare Bar** | Muncul meluncur dari bawah layar saat item pertama dipilih (`count >= 1`). | `transition-all duration-200 ease-out transform translate-y-0 opacity-100` |
| **Toast Notification** | Masuk dari kanan atas dengan animasi fade-slide singkat, hilang otomatis setelah 3.5 detik. | `transition-all duration-200 ease-in-out` |
| **Perubahan Filter Grid** | Pembaruan daftar produk instan dengan transisi opacity lembut pada perubahan jumlah hasil. | `transition-opacity duration-150` |
| **Navigasi Antar Halaman** | Saat berpindah ke `/product/:slug` atau `/compare`, posisi *scroll* otomatis kembali ke atas halaman. | `window.scrollTo({ top: 0, behavior: 'smooth' })` |