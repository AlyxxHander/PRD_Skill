# ACCEPTANCE.md — Kriteria Penerimaan & Aturan Validasi Fungsional
**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Basis Referensi:** PRD v2.0 (AC-01 s.d. AC-10), UX-SPEC.md, & Temuan Riset Responden (R1–R5)

---

## 1. Kriteria Penerimaan Fungsional (Functional Acceptance Criteria)

Setiap fitur dinyatakan **LULUS (Accepted)** apabila memenuhi seluruh kondisi pengujian berikut:

### AC-01: Pusat Pencarian Tunggal & Relevansi Hasil
* **Given:** Pengguna berada di halaman mana pun pada website Calosa Store.
* **When:** Pengguna melihat area navigasi dan mengetikkan kata kunci nama produk atau merek (misal: `"ASUS"`, `"Kingston"`, `"Mouse"`).
* **Then:**
  1. Hanya terdapat **satu** kotak pencarian utama di *Global Header* (tidak ada duplikasi kotak pencarian di sidebar filter).
  2. Daftar hasil hanya menampilkan produk yang nama, merek, atau kategorinya relevan dengan kata kunci yang dimasukkan (tidak memunculkan merek/kategori yang tidak berkaitan).

### AC-02: Autocomplete & Pratinjau Produk Instan
* **Given:** Pengguna mengarahkan kursor ke *search bar* utama.
* **When:** Pengguna mengetik minimal 2 karakter (misal: `"ss"` atau `"ro"`).
* **Then:**
  1. Dropdown *autocomplete* muncul secara instan menampilkan saran kata kunci/kategori dan maksimal 4 pratinjau produk beserta gambar/*placeholder*, nama, kategori, dan harga.
  2. Mengklik salah satu item pratinjau langsung membuka halaman detail produk terkait (`/product/:slug`).

### AC-03: Pemisahan Kategori yang Ketat
* **Given:** Pengguna berada di halaman katalog utama (`/`).
* **When:** Pengguna memilih kategori tertentu pada filter (misal: `Laptop` atau `Tablet & Wearable`).
* **Then:**
  1. Sistem hanya menampilkan produk yang termasuk dalam kategori tersebut.
  2. Produk dari kategori berbeda (misalnya *Smartwatch* saat memilih *Laptop*, atau *Charger* saat memilih *Tablet*) **tidak** tercampur di dalam daftar hasil.

### AC-04: Kejelasan Label Filter Cabang Toko
* **Given:** Pengguna melihat blok filter ketersediaan cabang pada sidebar kiri.
* **When:** Pengguna memeriksa setiap opsi cabang yang tersedia.
* **Then:**
  1. Seluruh opsi cabang memiliki label teks lokasi yang lengkap dan mudah dipahami (`Calosa Malang - Pusat (Mayjen Panjaitan)`, `Calosa Malang - Soekarno Hatta`, `Calosa Surabaya - Hi-Tech Mall`).
  2. Tidak ada checkbox/tombol filter tanpa label keterangan.

### AC-05: Kejelasan Input Rentang Harga (Minimum & Maksimum)
* **Given:** Pengguna melihat blok filter harga pada sidebar kiri.
* **When:** Pengguna hendak memasukkan batas anggaran.
* **Then:**
  1. Terdapat dua kotak input terpisah dengan label eksplisit **`Harga Minimum`** dan **`Harga Maksimum`** serta indikator mata uang **`Rp`**.
  2. Pengguna dapat membedakan batas bawah dan batas atas sebelum hasil tersaring.

### AC-06: Pembaruan Filter Realtime & Indikator Filter Aktif
* **Given:** Pengguna memilih satu atau beberapa kriteria filter (Kategori, Cabang, Merek, dan/atau Rentang Harga).
* **When:** Pengguna mencentang opsi filter atau mengisi rentang harga.
* **Then:**
  1. Daftar produk pada katalog langsung diperbarui secara **realtime** tanpa mengharuskan pengguna menekan tombol "Terapkan/Filter" terpisah.
  2. Seluruh filter yang sedang aktif ditampilkan secara visual dalam bentuk **Filter Chip** di atas katalog beserta jumlah total produk yang ditemukan.
  3. Mengklik tombol **`Reset Semua Filter`** mengembalikan seluruh daftar produk ke kondisi awal.

### AC-07: Kartu Katalog yang Mudah Dipindai (*Scannable Product Card*)
* **Given:** Daftar produk ditampilkan pada halaman katalog utama.
* **When:** Pengguna memindai kartu-kartu produk pada *grid*.
* **Then:**
  1. Setiap kartu menyajikan informasi penting secara konsisten: gambar/*placeholder*, kategori, merek, nama produk (maksimal 2 baris rapi), 3 poin spesifikasi ringkas, info jumlah cabang tersedia, status garansi, harga dalam format Rupiah (`tabular-nums`), tombol **`Detail`**, dan tombol **`+ Bandingkan`**.

### AC-08: Halaman Detail Produk Terstruktur
* **Given:** Pengguna mengklik tombol **`Detail`** atau judul/gambar produk pada katalog.
* **When:** Halaman detail produk (`/product/:slug`) terbuka.
* **Then:**
  1. Informasi disajikan dalam hierarki visual yang jelas: gambar utama, kategori & merek, nama lengkap produk, harga utama, status garansi, daftar cabang yang memiliki stok, deskripsi produk, dan tabel spesifikasi teknis berformat *key-value* yang rapi.
  2. Tersedia tombol aksi untuk menambahkan/menghapus produk tersebut ke daftar perbandingan.

### AC-09: Penanganan Jujur untuk Data yang Tidak Lengkap (*Missing Data*)
* **Given:** Terdapat produk dalam katalog dummy yang sengaja tidak memiliki gambar (`imageUrl: null`), informasi garansi (`warranty: null`), atau deskripsi (`description: null`).
* **When:** Produk tersebut ditampilkan di kartu katalog, halaman detail, maupun halaman perbandingan.
* **Then:**
  1. Produk tanpa gambar menampilkan kotak *placeholder* berdesain bersih dengan teks *"Gambar belum tersedia"* (bukan ikon gambar rusak bawaan browser).
  2. Produk tanpa info garansi menampilkan keterangan *"Informasi garansi belum dicantumkan"* (tidak dikosongkan tanpa konteks atau diisi data palsu).
  3. Produk tanpa deskripsi menampilkan pesan informatif bahwa deskripsi belum tersedia dan mengarahkan pengguna membaca tabel spesifikasi.

### AC-10: Pemilihan Produk Perbandingan dari Katalog & Detail (Maksimal 3 Produk)
* **Given:** Pengguna ingin membandingkan beberapa kandidat produk.
* **When:** Pengguna menekan tombol **`+ Bandingkan`** dari kartu katalog maupun dari halaman detail produk.
* **Then:**
  1. *Floating Compare Bar* muncul di bagian bawah layar menampilkan slot produk terpilih (`1/3`, `2/3`, `3/3`) dan tetap bertahan saat pengguna berpindah halaman.
  2. Pengguna dapat memilih **maksimal 3 produk**. Jika pengguna mencoba menambahkan produk ke-4, sistem menolak penambahan dan memunculkan pesan peringatan yang jelas.

### AC-11: Tampilan Perbandingan Berdampingan (*Side-by-Side Compare*)
* **Given:** Pengguna telah memilih minimal 1 hingga 3 produk dan membuka halaman perbandingan (`/compare`).
* **When:** Halaman perbandingan dimuat.
* **Then:**
  1. Produk-produk terpilih ditampilkan berdampingan dalam kolom yang sejajar dengan atribut spesifikasi yang tersusun rapi per baris (menggunakan tanda `—` jika suatu atribut tidak dimiliki salah satu produk).
  2. Pengguna dapat mengaktifkan fitur **"Soroti Perbedaan"** untuk menandai baris spesifikasi yang nilainya berbeda antarproduk.
  3. Pengguna dapat menghapus produk tertentu langsung dari kolom perbandingan atau menambah produk lain melalui slot kosong jika jumlah produk masih `< 3`.

### AC-12: Umpan Balik Informatif pada Kondisi Kosong (*Compare & Search Empty States*)
* **Given:** Pengguna membuka halaman `/compare` saat belum ada produk yang dipilih (`0` produk), **atau** melakukan pencarian/filter yang menghasilkan `0` produk.
* **When:** Halaman dirender.
* **Then:**
  1. Sistem **tidak** menampilkan area kosong tanpa keterangan.
  2. Pada `/compare` kosong: Tampil ilustrasi, penjelasan *"Belum ada produk yang dipilih untuk dibandingkan"*, serta tombol CTA **`Jelajahi Katalog Produk`**.
  3. Pada hasil pencarian/filter `0`: Tampil penjelasan *"Tidak ada produk yang sesuai dengan kriteria Anda"* beserta tombol **`Reset Semua Filter`**.

---

## 2. Matriks Verifikasi Data Dummy & Skenario Edge Case

Sebelum aplikasi dinyatakan siap untuk demonstrasi atau evaluasi UX, modul data statis (`products.ts`) dan antarmuka wajib lolos pemeriksaan berikut:

| ID Uji | Skenario Pengujian | Kondisi Input / Data | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-01** | Kelengkapan variasi kategori dummy | Dataset berisi minimal 16 produk lintas 4 kategori (`Laptop`, `Komponen PC`, `Aksesoris`, `Tablet & Wearable`). | Seluruh kategori memiliki minimal 3 produk dan tidak ada salah klasifikasi kategori. |
| **TC-02** | Simulasi produk tanpa gambar | Minimal 2 produk memiliki `imageUrl: null`. | Tampil *fallback placeholder* rapi di katalog, autocomplete, detail, dan compare. |
| **TC-03** | Simulasi produk tanpa garansi/deskripsi | Minimal 2 produk memiliki `warranty: null` atau `description: null`. | Tampil label status jujur sesuai **AC-09** tanpa error runtime TypeScript. |
| **TC-04** | Perbandingan lintas kategori / atribut berbeda | Membandingkan `Laptop` dengan `SSD NVMe` (atribut `specs` berbeda). | Tabel menggabungkan seluruh kunci spesifikasi; sel yang tidak relevan terisi `—`. |
| **TC-05** | Konflik rentang harga | Pengguna mengisi `Harga Minimum = 20000000` dan `Harga Maksimum = 5000000`. | Muncul pesan validasi ramah pada filter harga; aplikasi tidak *crash*. |
| **TC-06** | Akses URL detail tidak valid | Membuka `/product/produk-tidak-ada-123`. | Menampilkan halaman/tampilan *"Produk tidak ditemukan"* dengan tombol kembali ke katalog. |
| **TC-07** | Responsivitas Desktop-First | Pengujian pada viewport `1280x800` dan `1440x900`. | Tidak ada *horizontal scroll* yang tidak diinginkan; *sidebar* filter dan baris pertama kartu produk terlihat jelas. |

---

## 3. Definition of Done (DoD) Implementasi Kode

Setiap komponen atau halaman yang dibuat oleh AI Agent dianggap selesai apabila:
1. **Zero TypeScript Errors:** Seluruh file `.tsx` dan `.ts` menggunakan *strict typing* tanpa tipe `any` yang tidak perlu.
2. **Zero Console Errors:** Tidak ada *runtime warning* atau *error* pada konsol browser saat menjalankan seluruh alur pengujian **AC-01** hingga **AC-12**.
3. **Kepatuhan Desain & Konteks:** Menggunakan token warna dan tipografi dari `DESIGN-SYS.md` serta memenuhi seluruh alur pengguna dari `UX-SPEC.md`.