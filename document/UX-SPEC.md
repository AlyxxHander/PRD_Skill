# UX-SPEC.md — Spesifikasi Pengalaman Pengguna (User Experience)
**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Versi:** 1.0 (Baseline Fase 1)  
**Orientasi Layar:** Desktop-First ($\ge 1280\text{px}$, responsif hingga Tablet/Mobile)  
**Arsitektur Data:** Modul Data Statis Frontend TypeScript (`client-side` instan tanpa backend/database)

---

## 1. Landasan Riset & Persona Pengguna

Seluruh keputusan UX pada dokumen ini diturunkan langsung dari audit heuristik (Worksheet 1–2), riset pengguna (5 responden R1–R5), pemetaan empati/persona (Worksheet 6), dan *User Journey Map* (Worksheet 7–8):

| Persona | Profil & Perilaku | Tujuan Utama | Titik Nyeri (*Pain Points*) yang Diselesaikan |
| :--- | :--- | :--- | :--- |
| **Jack** *(Tech-Oriented Buyer)* | Mencari **Laptop & Komponen PC** (RAM, SSD, GPU). Terbiasa membandingkan spesifikasi teknis dan harga sebelum memutuskan beli. | Menemukan komponen/laptop dengan spesifikasi presisi, garansi jelas, dan membandingkan alternatif secara berdampingan. | Produk tanpa gambar/spesifikasi/garansi; harus membuka tab detail satu per satu untuk membandingkan spek. |
| **Tony** *(Clarity-Oriented Buyer)* | Pembeli umum / pengunjung baru yang mengutamakan kemudahan navigasi dan prediktabilitas kontrol antarmuka. | Menyaring produk dengan cepat tanpa bingung oleh label filter, duplikasi *search bar*, atau halaman kosong. | *Search bar* ganda; menu navigasi berubah-ubah; filter tidak *realtime*; halaman *compare* kosong tanpa penjelasan. |

**Moment of Truth (MOT):** Terjadi pada fase ***During*** — saat pengguna mempersempit katalog menggunakan pencarian/filter, memeriksa kelengkapan detail produk, dan membandingkan hingga 3 kandidat produk sebelum mengambil keputusan.

---

## 2. Arsitektur Informasi (*Information Architecture*)

Struktur navigasi dibuat datar, stabil, dan konsisten di seluruh halaman (memperbaiki temuan R3 terkait menu atas yang berubah-ubah dan ikon *Shop* yang rusak):

```text
Global Header (Sticky Top Navigation — Konsisten di Semua Halaman)
├── Brand Logo ("Calosa Store" -> kembali ke Katalog Utama & reset state pencarian opsional)
├── Unified Search Bar (Satu kotak pencarian tunggal + Autocomplete & Product Preview Dropdown)
└── Navigation Links
    ├── Katalog Produk (/)
    └── Bandingkan Produk (/compare) + Badge Counter Aktif [0..3]

Main Views (Client-Side Views / Inertia Pages)
├── 1. Halaman Katalog Utama (/)
│   ├── Left Sidebar: Panel Filter Realtime (Kategori, Cabang Toko, Merek, Rentang Harga)
│   └── Right Content Area:
│       ├── Active Filter Chips Bar + Jumlah Hasil + Sortir (Terbaru, Harga Terendah, Harga Tertinggi)
│       └── Product Grid (3 kolom di 1280px, 4 kolom di >=1536px)
├── 2. Halaman Detail Produk (/product/:slug)
│   ├── Breadcrumb (Katalog > Kategori > Nama Produk)
│   ├── Top Overview Section (Media/Placeholder + Info Utama, Harga, Garansi, Stok Cabang, Tombol Compare)
│   └── Bottom Detailed Section (Deskripsi Produk & Tabel Spesifikasi Teknis Terstruktur)
└── 3. Halaman Perbandingan Produk (/compare)
    ├── Empty State Informatif (Jika 0 produk dipilih)
    └── Side-by-Side Comparison Table (1 hingga 3 kolom produk berdampingan + Toggle "Soroti Perbedaan")

Global Persistent Overlay
└── Floating Compare Bar (Muncul di bagian bawah layar saat >= 1 produk dipilih untuk dibandingkan)
```

---

## 3. Alur Pengguna Utama (*Core User Flows*)

### Flow A: Pencarian Terpadu dengan *Autocomplete* & Pratinjau Instan
1. Pengguna mengklik satu-satunya kotak pencarian di *Global Header*.
2. Pengguna mengetik minimal 2 karakter (misal: `"ASUS"`, `"SSD"`, atau `"Mouse"`).
3. Sistem memfilter modul data statis secara instan dan menampilkan **Dropdown Saran & Pratinjau**:
   - **Bagian Atas:** Saran kata kunci / kategori terkait (maksimal 3 saran).
   - **Bagian Bawah:** Pratinjau produk langsung (maksimal 4 produk) yang menampilkan *thumbnail*, nama produk, kategori, dan harga.
4. Pengguna dapat:
   - Mengklik salah satu pratinjau produk $\rightarrow$ langsung masuk ke **Halaman Detail Produk**.
   - Menekan `Enter` atau mengklik *"Lihat semua hasil untuk '...'"* $\rightarrow$ menerapkan kata kunci pada **Halaman Katalog Utama**.

### Flow B: Penyaringan Katalog (*Realtime Filtering*)
1. Di **Halaman Katalog Utama**, pengguna memilih kriteria pada *Sidebar Filter* kiri:
   - **Kategori (Single/Multi-select ketat):** `Laptop`, `Komponen PC`, `Aksesoris`, `Tablet & Wearable`. (Tidak pernah mencampur produk lintas kategori).
   - **Ketersediaan Cabang (Berlabel Lengkap):**
     - `Calosa Malang - Pusat (Jl. Mayjen Panjaitan)`
     - `Calosa Malang - Soekarno Hatta`
     - `Calosa Surabaya - Hi-Tech Mall`
   - **Merek (Brand):** Checkbox dinamis berdasarkan katalog (`ASUS`, `Lenovo`, `MSI`, `Kingston`, `Samsung`, `Logitech`, dll.).
   - **Rentang Harga (IDR):** Input eksplisit `Harga Minimum (Rp)` dan `Harga Maksimum (Rp)` + tombol cepat preset anggaran (opsional).
2. Setiap perubahan checkbox langsung memperbarui daftar produk secara **realtime** tanpa tombol *Apply* terpisah. Input harga diperbarui otomatis setelah pengguna selesai mengetik (*debounce* singkat) atau menekan `Enter`.
3. Setiap filter aktif muncul sebagai **Filter Chip** di atas *grid* produk (contoh: `Cabang: Malang - Soekarno Hatta ×`) beserta tombol **`Reset Semua Filter`**.

### Flow C: Pemindaian Katalog & Evaluasi Detail Produk
1. Pada kartu katalog, pengguna langsung dapat memindai: Foto produk, Kategori, Nama produk, 3 poin spesifikasi utama, Ketersediaan cabang, Status garansi, Harga, serta tombol **`+ Bandingkan`**.
2. Pengguna mengklik kartu produk untuk membuka **Halaman Detail Produk**.
3. Pengguna membaca spesifikasi teknis dalam format tabel *key-value* yang rapi, mengecek daftar cabang yang memiliki stok, dan dapat langsung menekan **`+ Bandingkan Produk`** dari halaman detail.

### Flow D: Perbandingan Berdampingan (*Side-by-Side Compare* Maksimal 3 Produk)
1. Pengguna menandai produk untuk dibandingkan (dari kartu katalog maupun dari halaman detail).
2. **Floating Compare Bar** muncul di bawah layar menampilkan slot produk terpilih (`1/3`, `2/3`, `3/3`), tombol hapus per item, tombol `Kosongkan`, dan tombol utama **`Bandingkan Sekarang`**.
3. **Batas Maksimal 3 Produk:** Jika pengguna mencoba menambahkan produk ke-4, sistem mencegah penambahan dan menampilkan notifikasi *toast* yang jelas: *"Maksimal 3 produk dapat dibandingkan sekaligus. Hapus salah satu produk terlebih dahulu."*
4. Pengguna membuka **Halaman Compare (`/compare`)**:
   - Sistem menyusun seluruh produk terpilih dalam kolom berdampingan.
   - Baris spesifikasi digabungkan secara otomatis dari seluruh atribut produk terpilih sehingga sejajar dan mudah dibandingkan.
   - Jika produk hanya berjumlah 1, sistem tetap menampilkan produk tersebut beserta **Slot Kosong Interaktif (`+ Tambah Produk Pembanding`)** yang mengarahkan kembali ke katalog.
   - Jika produk berjumlah 0, sistem menampilkan **Empty State Informatif** (bukan layar kosong tanpa keterangan).

---

## 4. Aturan Penanganan Data Tidak Lengkap (*Honest Missing-Data UX*)

Berdasarkan temuan responden R4 dan R5 (produk tanpa gambar, deskripsi, atau garansi) serta kriteria **AC-06**, antarmuka **dilarang** menampilkan ruang kosong yang rusak atau menyamarkan ketiadaan data:

| Kondisi Data (`null` / Kosong) | Perilaku & Tampilan UX Wajib |
| :--- | :--- |
| **`imageUrl === null`** | Menampilkan kotak *placeholder* berdesain bersih dengan ikon kategori (Laptop/Chip/Aksesoris) dan teks eksplisit: *"Gambar produk belum tersedia"*. Tidak boleh menampilkan ikon *broken image* browser. |
| **`warranty === null`** | Menampilkan badge netral dengan ikon informasi: *"Informasi garansi belum dicantumkan"* (bukan mengosongkan area garansi atau mengarang lama garansi). |
| **`description === null`** | Pada halaman detail, bagian deskripsi menampilkan kotak catatan lembut: *"Deskripsi detail untuk produk ini belum tersedia. Silakan periksa tabel spesifikasi teknis di bawah."* |
| **Atribut Spesifikasi Tidak Ada saat Compare** | Pada tabel perbandingan lintas produk, sel untuk atribut yang tidak dimiliki salah satu produk diisi tanda `—` (*tidak tersedia / tidak berlaku*) dengan warna teks redup. |
| **Hasil Pencarian / Filter = 0 Produk** | Menampilkan *Empty State* pencarian dengan ilustrasi ikon kaca pembesar, pesan *"Tidak ada produk yang cocok dengan kriteria pencarian/filter Anda"*, ringkasan filter aktif, dan tombol utama **`Reset Semua Filter`**. |

---

## 5. Prinsip Tata Letak *Desktop-First*

* **Resolusi Target Utama:** `1280px` hingga `1920px` (dengan kontainer maksimal `1440px` agar panjang baris teks dan lebar tabel perbandingan tetap nyaman dibaca).
* **Viewport Efficiency:** Pada resolusi `1280x800`, baris pertama kartu produk (minimal 3 kartu) dan kontrol filter utama harus langsung terlihat (*above the fold*) tanpa perlu *scroll* berlebihan.
* **Kepadatan Informasi Terkendali:** Kartu produk dirancang *scannable* (maksimal 2 baris judul dengan `line-clamp-2`, 3 chip spesifikasi ringkas, harga menonjol) sehingga tidak terlalu padat seperti audit awal Worksheet 1, namun tetap memuat informasi kunci yang dibutuhkan Persona Jack.