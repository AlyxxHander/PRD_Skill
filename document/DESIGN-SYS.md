# DESIGN-SYS.md — Sistem Desain & Spesifikasi Komponen UI
**Proyek:** Calosa Laptop & Gadget Store  
**Tech Stack:** React (`TypeScript .tsx`) + Tailwind CSS  
**Tema Visual:** *Modern Tech Retail — Crisp Light Mode* (Bersih, Presisi, & Terpercaya)

---

## 1. Palet Warna (*Color Tokens*)

Palet warna dirancang untuk memberikan kontras tinggi pada spesifikasi teknis, membedakan aksi utama dengan aksi perbandingan (*compare*), serta menampilkan status stok/garansi secara intuitif:

| Peran Warna | Nama Token / Tailwind Class | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `bg-slate-50` | `#F8FAFC` | Latar belakang utama halaman agar mata tidak lelah saat memindai katalog. |
| **Surface / Card** | `bg-white` | `#FFFFFF` | Latar belakang kartu produk, sidebar filter, tabel detail, dan dropdown. |
| **Border / Divider** | `border-slate-200` | `#E2E8F0` | Garis batas kartu, pemisah baris tabel spesifikasi, dan *input border*. |
| **Primary Brand** | `bg-blue-700` / `text-blue-700` | `#1D4ED8` | Tombol aksi utama (*Bandingkan Sekarang*, *Lihat Detail*), fokus input, dan indikator filter aktif. |
| **Primary Hover** | `hover:bg-blue-800` | `#1E40AF` | State *hover* pada tombol utama. |
| **Brand Dark Anchor** | `bg-slate-900` / `text-slate-900` | `#0F172A` | Teks judul utama, angka harga produk, dan *Floating Compare Bar*. |
| **Secondary Text** | `text-slate-600` | `#475569` | Label filter, deskripsi produk, dan label atribut spesifikasi. |
| **Muted / Placeholder** | `text-slate-400` | `#94A3B8` | Teks *fallback* data kosong (`—`), *placeholder* input, dan ikon non-aktif. |
| **Success / Trust** | `bg-emerald-50 text-emerald-700 border-emerald-200` | `#047857` | Badge stok cabang tersedia dan badge garansi resmi. |
| **Compare Active** | `bg-indigo-50 text-indigo-700 border-indigo-200` | `#4338CA` | State kartu produk yang sedang dipilih masuk ke daftar perbandingan. |
| **Warning / Missing** | `bg-amber-50 text-amber-700 border-amber-200` | `#B45309` | Peringatan batas maksimal 3 produk compare atau keterangan data tidak tersedia. |

---

## 2. Tipografi & Hierarki Teks

Menggunakan font sans-serif sistem modern (`Inter`, `ui-sans-serif`, `system-ui`) untuk keterbacaan UI yang tajam, dikombinasikan dengan utilitas `tabular-nums` pada seluruh angka harga dan spesifikasi agar sejajar sempurna saat dibandingkan.

| Level Tipografi | Kelas Tailwind | Ukuran / Line-Height | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Page Title (H1)** | `text-2xl font-bold tracking-tight text-slate-900` | `24px / 32px` | Judul halaman Detail Produk, judul halaman Compare, dan tajuk Katalog. |
| **Section Heading (H2)** | `text-lg font-semibold text-slate-900` | `18px / 28px` | Judul bagian *Spesifikasi Teknis*, *Deskripsi Produk*, dan *Filter Produk*. |
| **Product Card Title** | `text-sm font-semibold leading-snug text-slate-900 line-clamp-2` | `14px / 20px` | Nama produk di kartu katalog (dibatasi 2 baris agar tinggi kartu seragam). |
| **Price Display (Card)** | `text-base font-bold tabular-nums text-slate-900` | `16px / 24px` | Harga produk pada kartu katalog (`Rp 14.999.000`). |
| **Price Display (Detail)** | `text-3xl font-extrabold tabular-nums text-blue-700` | `30px / 36px` | Harga utama pada halaman Detail Produk. |
| **Body & Spec Value** | `text-sm font-normal text-slate-700` | `14px / 22px` | Nilai spesifikasi teknis, deskripsi paragraf, dan label opsi filter. |
| **Micro Badge / Tag** | `text-xs font-medium` | `12px / 16px` | Chip spesifikasi ringkas, label kategori, dan badge ketersediaan cabang. |

---

## 3. Sistem Tata Letak & Grid (*Desktop-First Layout*)

* **Container Utama:** `max-w-[1440px] mx-auto px-6 lg:px-8`
* **Global Header (`Navbar.tsx`):**
  * Tinggi tetap `h-16` (`64px`), `sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200`.
  * Menggunakan CSS Grid / Flex 3 bagian: Logo Kiri (`shrink-0`), Unified Search Bar Tengah (`flex-1 max-w-2xl mx-8`), Navigasi Kanan (`Katalog` & tombol `Bandingkan` dengan *pill badge*).
* **Katalog Layout (`CatalogPage.tsx`):**
  * Grid 2 kolom pada layar desktop (`lg:grid-cols-[280px_1fr] gap-6 items-start py-6`).
  * **Sidebar Kiri (`280px`):** `sticky top-20` dengan batas tinggi internal yang dapat di-*scroll* (`max-h-[calc(100vh-6rem)] overflow-y-auto`) jika opsi filter memanjang.
  * **Grid Kanan (`1fr`):** Grid kartu produk `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5`.

---

## 4. Spesifikasi Komponen UI React (`.tsx`)

### 4.1. `NavbarSearch.tsx` (Unified Search + Autocomplete Dropdown)
* **Anatomi Visual:**
  * Input tunggal `h-10 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 pl-10 pr-9 text-sm`.
  * Ikon kaca pembesar di kiri (`left-3 text-slate-400`), tombol clear `×` di kanan saat teks terisi.
  * **Dropdown Panel (`absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden`):**
    * Grup 1 (*Saran Pencarian*): Daftar tombol saran kata kunci dengan ikon pencarian.
    * Grup 2 (*Pratinjau Produk*): Kartu mini horizontal (`40x40px` thumbnail/placeholder, nama produk 1 baris `truncate`, badge kategori, dan harga `tabular-nums`).
    * Footer Dropdown: Tombol biru penuh *"Lihat semua hasil pencarian untuk '{query}' →"*.

### 4.2. `FilterSidebar.tsx` (Sidebar Filter Realtime)
* **Anatomi Visual:**
  * Card putih `rounded-xl border border-slate-200 p-5 space-y-6`.
  * Header sidebar: Judul *"Filter Produk"* + tombol teks *"Reset"* (muncul jika ada filter aktif).
  * **Blok Kategori:** Radio/Checkbox list dengan jumlah item per kategori dalam tanda kurung, misal `Laptop (6)`.
  * **Blok Cabang Toko:** Checkbox list dengan **label lokasi lengkap dan jelas** (menjawab temuan Worksheet 1 & R5):
    * `Calosa Malang - Pusat (Mayjen Panjaitan)`
    * `Calosa Malang - Soekarno Hatta`
    * `Calosa Surabaya - Hi-Tech Mall`
  * **Blok Rentang Harga:** Dua input vertikal/sejajar berlabel eksplisit **`Harga Minimum`** dan **`Harga Maksimum`** dengan prefiks `Rp` (`pl-9 text-sm tabular-nums`).

### 4.3. `ProductCard.tsx` (Kartu Produk Scannable)
* **Anatomi Visual:**
  * Card `group flex flex-col justify-between bg-white rounded-xl border transition-all duration-200 hover:shadow-md` (Border menjadi `border-indigo-500 ring-1 ring-indigo-500` jika sedang dipilih dalam daftar *Compare*).
  * **Area Gambar (`aspect-[4/3] bg-slate-100 rounded-t-xl relative overflow-hidden`):**
    * Badge Kategori di pojok kiri atas (`bg-white/90 text-slate-700 text-xs font-medium px-2.5 py-0.5 rounded-md shadow-sm`).
    * Jika `imageUrl === null`: Tampilan *fallback* terpusat (`flex flex-col items-center justify-center text-slate-400`) dengan ikon SVG kategori + teks `"Gambar belum tersedia"`.
  * **Area Konten (`p-4 flex-1 flex flex-col`):**
    * Brand tag (`text-xs font-semibold uppercase tracking-wider text-blue-700`).
    * Judul produk (`text-sm font-semibold text-slate-900 line-clamp-2 mt-1 group-hover:text-blue-700`).
    * **3 Highlight Specs (`mt-2.5 flex flex-wrap gap-1.5`):** Pill kecil `bg-slate-100 text-slate-600 text-[11px] px-2 py-0.5 rounded`.
    * **Info Cabang & Garansi (`mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs`):**
      * Baris cabang: Ikon pin lokasi + `"Tersedia di {branches.length} cabang"`.
      * Baris garansi: Ikon perisai + teks garansi (atau `"Info garansi belum tersedia"` dalam `text-slate-400 italic`).
  * **Area Footer Kartu (`p-4 pt-0 mt-auto space-y-2.5`):**
    * Harga (`text-base font-bold tabular-nums text-slate-900`).
    * Dua tombol sejajar:
      * Tombol sekunder (`flex-1`): **`Detail`** (`border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 rounded-lg`).
      * Tombol toggle compare (`flex-1`): **`+ Bandingkan`** (jika belum dipilih) atau **`✓ Dibandingkan`** (`bg-indigo-600 text-white` jika sudah dipilih).

### 4.4. `ProductDetailView.tsx` (Halaman Detail Terstruktur)
* **Layout Atas (`grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-6 rounded-2xl border border-slate-200`):**
  * Kolom Kiri (`lg:col-span-5`): Kotak gambar besar `aspect-[4/3]` atau *fallback* placeholder beresolusi tinggi.
  * Kolom Kanan (`lg:col-span-7 space-y-5`):
    * Badge Kategori & Merek, Judul H1, Harga `text-3xl font-extrabold text-blue-700`.
    * **Kartu Status Garansi & Cabang:** Kotak terstruktur menampilkan status garansi resmi (atau pemberitahuan jujur jika `null`) dan daftar *bullet/chip* cabang toko tempat barang tersedia.
    * Tombol CTA: **`+ Tambah ke Perbandingan`** / **`✓ Terpilih di Perbandingan`** + tombol **`Lihat Halaman Perbandingan`** (aktif jika $\ge 1$ produk terpilih).
* **Layout Bawah (`grid-cols-1 lg:grid-cols-12 gap-8 mt-6`):**
  * **Tabel Spesifikasi (`lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200`):** Tabel *zebra-striped* (`odd:bg-slate-50 even:bg-white`) dengan kolom Atribut (`w-1/3 font-medium text-slate-600`) dan Nilai (`w-2/3 font-semibold text-slate-900`).
  * **Deskripsi Produk (`lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200`):** Paragraf ringkas atau kotak status *fallback* jika `description === null`.

### 4.5. `FloatingCompareBar.tsx` & `CompareTable.tsx`
* **Floating Compare Bar:**
  * Posisi `fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-4xl bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-3.5 z-50`.
  * Menampilkan maksimal 3 kartu slot mini (slot terisi menampilkan thumbnail + nama singkat + tombol `×`; slot kosong menampilkan garis putus-putus `"Slot Kosong"`).
  * Tombol kanan: `Reset` (`text-xs text-slate-300 hover:text-white`) + **`Bandingkan ({count}/3)`** (`bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl`).
* **Compare Table (`CompareTable.tsx`):**
  * Menggunakan tabel horizontal dengan kolom pertama `sticky left-0 bg-slate-50 w-56 font-semibold text-slate-700` (Atribut) dan maksimal 3 kolom produk (`min-w-[260px]`).
  * Header tiap kolom produk memuat gambar/placeholder, nama produk, harga tebal, link ke detail, dan tombol `"Hapus dari perbandingan"`.
  * Fitur **Toggle Switch `"Soroti Perbedaan"`**: Saat aktif, baris spesifikasi yang nilainya berbeda antarproduk diberi aksen latar `bg-blue-50/70` agar pengguna langsung melihat poin pembeda utama.