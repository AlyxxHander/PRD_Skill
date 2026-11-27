# Rencana Implementasi: Fase 6 — Integrasi Akhir, Verifikasi End-to-End QA, & Simulasi Persona

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/ACCEPTANCE.md` (Seluruh matriks AC-01 s.d. AC-12, TC-01 s.d. TC-07, dan Definition of Done)
* `document/UX-SPEC.md` (Sec 1 — Kebutuhan Persona Jack & Tony, Sec 4 — Honest Missing-Data UX)
* `document/DESIGN-SYS.md` (Sec 1, 2, & 3 — Audit Visual & Desktop-First Viewport)
* `document/INTERACTION.md` (Sec 1 — Persistensi sessionStorage, Sec 3 — Spesifikasi Transisi)
* `document/AGENTs.md` (Sec 2 — Zero Database Mandate, Sec 5 — Aturan Anti-Regresi)

---

## 1. Tujuan Fase 6

Fase 6 merupakan **tahap puncak (finalisasi)** dari seluruh rangkaian pengembangan Calosa Store. Fase ini bertujuan untuk melakukan penjaminan mutu menyeluruh (*Quality Assurance & User Acceptance Testing*), menguji ketahanan aplikasi terhadap skenario *edge cases*, memvalidasi pengalaman pengguna berdasarkan kedua persona riset (**Jack** dan **Tony**), serta memastikan kepatuhan penuh terhadap *Definition of Done* (DoD).

Pada fase ini, kita akan:
1. **Audit Teknis Kompilasi & Build:** Memastikan tidak ada kesalahan TypeScript (*Zero TypeScript Errors*) dan build aset produksi berjalan bersih tanpa peringatan fatal.
2. **Audit Konsol Browser:** Memastikan konsol browser bersih dari *runtime errors* atau *warning* pada seluruh rute (`/`, `/product/{slug}`, `/compare`).
3. **Simulasi Pengujian Persona Jack (*Tech-Oriented Buyer*):** Menguji alur pencarian komponen teknis, perbandingan spesifikasi 3 produk, transparansi garansi, serta fitur *"Soroti Perbedaan"*.
4. **Simulasi Pengujian Persona Tony (*Clarity-Oriented Buyer*):** Menguji konsistensi navigasi, kejelasan label cabang/harga, umpan balik filter *realtime*, notifikasi batas 3 produk compare, dan *empty state*.
5. **Uji Ketahanan Edge Case (TC-01 s.d. TC-07):** Menguji penanganan data tidak lengkap (*Honest Missing Data*), konflik rentang harga, slug URL tidak valid, dan responsivitas *desktop-first* (`1280x800`).
6. **Uji Persistensi State Client-Side:** Memverifikasi daftar perbandingan di `sessionStorage` bertahan setelah perpindahan halaman dan *browser refresh*.

---

## 2. Panduan Langkah-Langkah Eksekusi QA & Simulasi

```
                 ALUR PENGUJIAN END-TO-END FASE 6
  +--------------------------------------------------------------+
  | LANGKAH 1: Audit Teknis Build & Kompilasi Strict TypeScript  |
  +--------------------------------------------------------------+
                                 │
                                 ▼
  +--------------------------------------------------------------+
  | LANGKAH 2: Eksekusi Uji Skenario Persona Jack (Tech Buyer)   |
  +--------------------------------------------------------------+
                                 │
                                 ▼
  +--------------------------------------------------------------+
  | LANGKAH 3: Eksekusi Uji Skenario Persona Tony (Clarity Buyer)|
  +--------------------------------------------------------------+
                                 │
                                 ▼
  +--------------------------------------------------------------+
  | LANGKAH 4: Eksekusi Matriks Pengujian Edge Cases (TC-01..07) |
  +--------------------------------------------------------------+
                                 │
                                 ▼
  +--------------------------------------------------------------+
  | LANGKAH 5: Verifikasi Persistensi sessionStorage & Anti-Crash|
  +--------------------------------------------------------------+
```

---

### Langkah 1: Audit Teknis Build & Kompilasi Strict TypeScript

Jalankan perintah audit kompilasi dan build frontend di terminal proyek:

#### 1. Pemeriksaan TypeScript Tanpa Kompilasi Emitted:
```powershell
npx tsc --noEmit
```
* **Kriteria Kelulusan:** Terminal keluar dengan kode `0` tanpa menampilkan satu pun pesan error tipe data (`Zero TypeScript Errors`).

#### 2. Uji Build Produksi Vite:
```powershell
npm run build
```
* **Kriteria Kelulusan:** Seluruh bundel berkas `.tsx` terkompilasi ke dalam folder `public/build` tanpa error sintaks atau modul hilang.

#### 3. Pemeriksaan Konsol Browser:
Buka Developer Tools (`F12` $\rightarrow$ tab *Console*):
* Buka rute `/`, rute `/product/asus-rog-zephyrus-g14-ga403`, dan rute `/compare`.
* **Kriteria Kelulusan:** Konsol browser bebas dari pesan teks merah (*Uncaught Error*, *Invalid DOM nesting*, atau *React Key Warnings*).

---

### Langkah 2: Eksekusi Uji Skenario Persona Jack (*Tech-Oriented Buyer*)

**Profil Jack:** Pembeli teliti yang mencari laptop & komponen PC (RAM, SSD, GPU), membutuhkan perbandingan spesifikasi teknis mendalam secara berdampingan sebelum membeli.

| Langkah Uji | Aksi yang Dilakukan | Ekspektasi Hasil yang Wajib Terjadi | Status |
|---|---|---|---|
| **Jack-01** | Ketik kata kunci `"SSD"` atau `"RAM"` pada Search Bar di header. | Dropdown autocomplete muncul instan ($\le 0\text{ms}$ delay jaringan), menampilkan saran kategori/merek dan pratinjau produk (contoh: *Samsung 990 PRO* atau *Kingston FURY Beast*). | [ ] Lulus |
| **Jack-02** | Klik pratinjau produk *Samsung 990 PRO* dari dropdown. | Browser langsung berpindah ke `/product/samsung-990-pro-nvme-1tb`, menampilkan tabel spesifikasi lengkap (Kecepatan Baca 7.450 MB/s, TBW, dsb.) dan status garansi resmi 5 tahun. | [ ] Lulus |
| **Jack-03** | Klik tombol **`+ Tambah ke Perbandingan`** di halaman detail *Samsung 990 PRO*. | Tombol berubah menjadi **`✓ Terpilih di Perbandingan (1/3)`**, counter Navbar berubah menjadi `1/3`, dan floating compare bar melayang di bawah layar. | [ ] Lulus |
| **Jack-04** | Kembali ke katalog (`/`), centang filter kategori `Komponen PC` dan filter cabang `Calosa Malang - Pusat`. | Grid hanya menyajikan komponen PC yang tersedia di cabang Malang Pusat tanpa mencampur produk dari kategori lain (**AC-03, AC-04**). | [ ] Lulus |
| **Jack-05** | Tambahkan *Kingston FURY Beast DDR4* dan *MSI GeForce RTX 4060* ke perbandingan. | Floating bar terisi penuh (`3/3` slot). Mencoba menambah produk ke-4 ditolak oleh sistem dan memunculkan toast warning (**AC-10**). | [ ] Lulus |
| **Jack-06** | Klik tombol **`Bandingkan (3/3)`** pada floating bar untuk membuka `/compare`. | Halaman `/compare` terbuka menyajikan tabel perbandingan 3 kolom produk dengan kolom parameter spesifikasi *sticky* di kiri (**AC-11**). | [ ] Lulus |
| **Jack-07** | Aktifkan toggle switch **`"Soroti Perbedaan"`** di atas tabel. | Baris spesifikasi yang nilainya berbeda antarproduk (seperti Form Factor, Cuda Core, Kecepatan) seketika berubah latar belakang menjadi `bg-blue-50/80` dengan teks tebal (**AC-11**). | [ ] Lulus |

---

### Langkah 3: Eksekusi Uji Skenario Persona Tony (*Clarity-Oriented Buyer*)

**Profil Tony:** Pengunjung baru yang mengutamakan navigasi sederhana, tidak ingin bingung oleh search bar ganda, label filter yang membingungkan, atau halaman kosong.

| Langkah Uji | Aksi yang Dilakukan | Ekspektasi Hasil yang Wajib Terjadi | Status |
|---|---|---|---|
| **Tony-01** | Periksa seluruh area header dan sidebar pada halaman katalog (`/`). | Hanya terdapat **satu** kotak pencarian utama di header (`NavbarSearch`), tidak ada kotak search bar duplikat di sidebar filter (**AC-01**). | [ ] Lulus |
| **Tony-02** | Periksa label-label filter pada panel kiri (`FilterSidebar`). | Setiap cabang toko memiliki nama lengkap dan lokasi yang jelas (bukan singkatan atau checkbox tanpa teks) (**AC-04**). Input rentang harga memiliki label eksplisit `Harga Minimum` dan `Harga Maksimum` berprefiks `Rp` (**AC-05**). | [ ] Lulus |
| **Tony-03** | Centang filter kategori `Laptop`, lalu centang cabang `Calosa Malang - Soekarno Hatta`. | Hasil katalog langsung diperbarui secara *realtime* tanpa perlu menekan tombol submit terpisah (**AC-06**). Di atas katalog muncul Filter Chips: `Laptop ×` dan `Cabang: Malang - Soekarno Hatta ×`. | [ ] Lulus |
| **Tony-04** | Klik tanda `×` pada salah satu chip filter, lalu klik tombol **`Reset Semua Filter`**. | Filter terhapus secara granular, dan tombol reset mengembalikan seluruh daftar produk ke kondisi awal seketika (**AC-06**). | [ ] Lulus |
| **Tony-05** | Navigasi ke halaman detail produk (`/product/{slug}`) lalu ke halaman `/compare`. | Header `Navbar` tetap berada di posisinya (*sticky*) dengan logo, search bar, dan menu yang konsisten tanpa ada pergeseran tata letak (*no layout shift*). | [ ] Lulus |
| **Tony-06** | Buka halaman `/compare` saat belum ada produk yang dipilih (`0` produk). | Tampil *Empty State* informatif: ilustrasi rapi, pesan *"Belum Ada Produk yang Dipilih"*, dan tombol CTA **`Jelajahi Katalog Produk`** (**AC-12**). | [ ] Lulus |

---

### Langkah 4: Eksekusi Matriks Pengujian Edge Cases (TC-01 s.d. TC-07)

Lakukan validasi pada 7 skenario pengujian ketat sesuai spesifikasi dokumen `ACCEPTANCE.md`:

| Kode Uji | Skenario Edge Case | Cara Pengujian & Kondisi Data | Kriteria Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| **TC-01** | Kelengkapan dataset dummy (16 produk) | Periksa isi file `resources/js/data/products.ts`. | Tepat 16 produk yang terdistribusi merata: 4 Laptop, 4 Komponen PC, 4 Aksesoris, dan 4 Tablet & Wearable. | [ ] Lulus |
| **TC-02** | Simulasi produk tanpa gambar (`imageUrl: null`) | Buka detail `/product/acer-aspire-lite-14-al14-31p` dan `/product/msi-geforce-rtx-4060-ventus-2x-black`. | Ditampilkan kotak placeholder elegan dengan ikon kategori dan teks *"Gambar belum tersedia"* (bukan ikon gambar rusak browser) (**AC-09**). | [ ] Lulus |
| **TC-03** | Simulasi data tidak lengkap (`warranty: null` & `description: null`) | Buka detail produk: 1) MacBook Air M3 (`warranty: null`); 2) Acer Aspire Lite (`description: null`). | 1) Garansi menampilkan teks jujur: *"Informasi garansi belum dicantumkan"*; 2) Deskripsi menampilkan kotak amber informatif yang mengarahkan pembeli ke tabel spesifikasi teknis (**AC-09**). | [ ] Lulus |
| **TC-04** | Komparasi lintas kategori (atribut `specs` berbeda) | Pilih 1 Laptop (ASUS ROG) dan 1 RAM (Kingston FURY), buka `/compare`. | Tabel menggabungkan seluruh baris spesifikasi kedua produk; sel atribut yang tidak dimiliki salah satu produk terisi tanda strip `—` dengan rapi tanpa error runtime. | [ ] Lulus |
| **TC-05** | Validasi konflik rentang harga | Pada sidebar filter katalog, isi `Harga Minimum = 20000000` dan `Harga Maksimum = 5000000`. | Muncul pesan peringatan ramah berwarna amber: *"Harga minimum melebihi harga maksimum"* beserta tombol *"Tukar Nilai Otomatis"* (**AC-05**). Aplikasi tidak crash. | [ ] Lulus |
| **TC-06** | Akses tautan slug tidak valid | Buka URL di browser: `/product/laptop-ghaib-tidak-ada`. | Tampil halaman penanganan *"Produk Tidak Ditemukan"* yang ramah beserta tombol kembali ke katalog, tanpa memicu error fatal. | [ ] Lulus |
| **TC-07** | Responsivitas Desktop-First | Atur viewport browser pada resolusi `1280x800` dan `1440x900`. | Tidak ada *horizontal scrollbar* yang tidak diinginkan pada halaman utama; sidebar filter `280px` kiri dan grid produk kanan tersaji rapi dan proporsional. | [ ] Lulus |

---

### Langkah 5: Uji Persistensi State Client-Side & Anti-Crash

| Pengujian | Langkah Pengujian | Hasil yang Diharapkan | Status |
|---|---|---|---|
| **Persistensi sessionStorage** | 1. Pilih 2 produk untuk dibandingkan dari katalog (`/`).<br>2. Buka tab baru atau lakukan *Hard Refresh* browser (`Ctrl + F5`).<br>3. Periksa counter pada Navbar dan buka `/compare`. | Nilai `compareIds` tetap terjaga utuh di dalam `sessionStorage` dengan kunci `'calosa_compare_ids'`, kedua produk tetap tampil di tabel perbandingan. | [ ] Lulus |
| **Batasan Maksimal 3 Produk** | 1. Pilih 3 produk ke dalam perbandingan.<br>2. Coba tambahkan produk ke-4 dari kartu katalog maupun dari halaman detail. | Penambahan produk ke-4 ditolak secara aman, notifikasi toast peringatan muncul selama 3.5 detik, state tidak korup. | [ ] Lulus |
| **Zero Database Audit** | Periksa folder proyek dan log server Laravel. | Tidak ada tabel/model Eloquent untuk produk, tidak ada migrasi baru di `database/migrations/`, seluruh operasi filter/search berlangsung instan di sisi klien. | [ ] Lulus |

---

## 3. Matriks Kriteria Penerimaan Akhir (Acceptance Criteria Matrix AC-01 s.d. AC-12)

Gunakan tabel rekapitulasi berikut sebagai lembar verifikasi final kelulusan aplikasi:

| ID Kriteria | Ringkasan Kriteria Penerimaan | Verifikasi Implementasi |
|:---:|---|---|
| **AC-01** | Satu pusat pencarian utama di header (*Unified Search Bar*), hasil relevan tanpa duplikasi input. | Terpenuhi pada `NavbarSearch.tsx`. |
| **AC-02** | Autocomplete muncul instan saat $\ge 2$ karakter, maks 3 saran kata kunci, maks 4 pratinjau produk, keyboard nav. | Terpenuhi pada `NavbarSearch.tsx`. |
| **AC-03** | Pemisahan kategori ketat (Laptop, Komponen PC, Aksesoris, Tablet & Wearable) tanpa tercampur. | Terpenuhi pada `filterProducts.ts` & `FilterSidebar.tsx`. |
| **AC-04** | Label filter cabang toko lengkap dan jelas mencantumkan nama lokasi cabang. | Terpenuhi pada `FilterSidebar.tsx`. |
| **AC-05** | Input harga terpisah berlabel eksplisit `Harga Minimum` dan `Harga Maksimum` berprefiks `Rp`. | Terpenuhi pada `FilterSidebar.tsx`. |
| **AC-06** | Filter diperbarui realtime tanpa tombol apply, tersedia active filter chips dan tombol reset. | Terpenuhi pada `ActiveFilterChips.tsx`. |
| **AC-07** | Kartu katalog scannable (rasio 4:3, badge kategori, brand, judul 2 baris, 3 highlight specs, cabang, garansi, harga tabular, tombol Detail & Bandingkan). | Terpenuhi pada `ProductCard.tsx`. |
| **AC-08** | Halaman detail produk terstruktur (breadcrumb, overview media besar, harga utama, garansi, cabang, tabel spesifikasi key-value, dan deskripsi). | Terpenuhi pada `pages/product-detail.tsx`. |
| **AC-09** | Penanganan jujur untuk missing data (`imageUrl: null`, `warranty: null`, `description: null`). | Terpenuhi pada `ProductImageFallback.tsx` & `product-detail.tsx`. |
| **AC-10** | Pemilihan produk bandingkan maks 3 item dari katalog & detail, floating compare bar persisten. | Terpenuhi pada `FloatingCompareBar.tsx` & `CatalogContext.tsx`. |
| **AC-11** | Tabel perbandingan berdampingan horizontal, kolom sticky di kiri, tombol sakelar *"Soroti Perbedaan"*, dan slot tambah produk pembanding jika < 3. | Terpenuhi pada `CompareTable.tsx`. |
| **AC-12** | Empty state informatif pada hasil pencarian/filter kosong dan pada halaman `/compare` kosong dengan tombol CTA navigasi. | Terpenuhi pada `catalog.tsx` dan `compare.tsx`. |

---

## 4. Format Laporan Akhir Penyelesaian Proyek (Final QA Sign-Off)

Setelah Anda selesai menjalankan seluruh checklist di atas, Anda dapat mendokumentasikan kelulusan proyek dengan format konfirmasi berikut:

```text
STATUS FINAL PROYEK CALOSA STORE:
- Audit TypeScript (npx tsc --noEmit): LULUS (Zero Errors)
- Audit Build Produksi (npm run build): LULUS
- Konsol Browser (/ , /product/{slug} , /compare): BERSIH (Zero Console Errors)
- Skenario Persona Jack (Tech Buyer): TERVERIFIKASI
- Skenario Persona Tony (Clarity Buyer): TERVERIFIKASI
- Matriks Pengujian Edge Cases (TC-01 s.d. TC-07): SELURUHNYA LULUS
- Kriteria Penerimaan Bisnis (AC-01 s.d. AC-12): 100% TERPENUHI
- Zero Database Mandate: TERPENUHI
Aplikasi Calosa Laptop & Gadget Store dinyatakan SELESAI dan SIAP DIPERGUNAKAN.
```
