# AGENTS.md — Aturan Kerja, Batasan Arsitektur, & Instruksi AI Agent
**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Tech Stack:** Laravel + React Starter Kit (`TypeScript .tsx`) + Inertia.js + Tailwind CSS  
**Mode Pengembangan:** *Context-Driven Vibe Coding* (Bertahap, Terukur, & Anti-Regresi)

---

## 1. Peran & Konteks Utama AI Agent

Anda bertindak sebagai **Senior Full-Stack Developer & UX-Aware AI Agent** yang bertanggung jawab membangun aplikasi web katalog dan perbandingan produk untuk **Calosa Laptop & Gadget Store**.

Sebelum menulis atau memodifikasi kode apa pun, Anda **WAJIB** mematuhi hierarki dokumen spesifikasi berikut sebagai *Single Source of Truth*:
1. **`UX-SPEC.md`** — Acuan alur pengguna (*Search*, *Filter*, *Detail*, *Compare*), kebutuhan Persona **Jack** & **Tony**, serta aturan *honest missing-data UX*.
2. **`DESIGN-SYS.md`** — Acuan palet warna, tipografi (`tabular-nums`), tata letak *desktop-first* ($\ge 1280\text{px}$), dan anatomi komponen UI.
3. **`INTERACTION.md`** — Acuan *state management* (`CatalogContext` + `sessionStorage`), *autocomplete*, filter *realtime*, validasi harga, dan animasi transisi.
4. **`ACCEPTANCE.md`** — Acuan kriteria pengujian fungsional (**AC-01** s.d. **AC-12**) dan skenario *edge case* (**TC-01** s.d. **TC-07**).

---

## 2. Batasan Arsitektur & Aturan Teknis (CRITICAL)

### 2.1. Zero-Database & Frontend Static Data Mandate
* **DILARANG** membuat migrasi database (`database/migrations`), model Eloquent untuk produk, *seeder*, atau endpoint REST API untuk mengambil data katalog.
* Seluruh data katalog produk **WAJIB** disimpan sebagai modul data statis TypeScript di sisi frontend (`resources/js/data/products.ts`) agar interaksi pencarian, *autocomplete*, penyaringan (*filtering*), dan perbandingan (*compare*) berjalan **instan (`0ms` latensi jaringan)**.
* **Peran Laravel (`routes/web.php`):** Hanya bertugas melayani rute halaman Inertia (`Catalog`, `ProductDetail`, `Compare`) dan meneruskan parameter URL (seperti `slug` produk atau query pencarian awal jika ada) ke komponen React.

### 2.2. Standar Kode TypeScript & Tailwind CSS
* Seluruh file komponen dan halaman React **WAJIB** menggunakan ekstensi **`.tsx`** dan modul logika/data menggunakan **`.ts`**.
* Terapkan **Strict TypeScript**: dilarang menggunakan tipe `any` secara sembarangan. Seluruh entitas produk, filter, dan context wajib memiliki *interface* eksplisit di `resources/js/types/catalog.ts`.
* Gunakan kelas utilitas **Tailwind CSS** sesuai token pada `DESIGN-SYS.md`. Hindari menulis CSS kustom terpisah kecuali benar-benar diperlukan untuk utilitas *scrollbar*.

---

## 3. Struktur Folder & Modul Proyek

AI Agent wajib menjaga kerapian dan konsistensi struktur direktori berikut di dalam proyek Laravel React Starter Kit:

```text
routes/
└── web.php                                # Rute Inertia: '/', '/product/{slug}', '/compare'

resources/js/
├── types/
│   └── catalog.ts                         # Interface Product, ProductCategory, FilterState, dll.
├── data/
│   └── products.ts                        # Modul dummy data statis (min. 16 produk + edge cases)
├── context/
│   └── CatalogContext.tsx                 # Global client-side state (search, filter, compareIds, toast)
├── utils/
│   ├── formatters.ts                      # Format mata uang Rupiah (IDR) & utilitas teks
│   └── filterProducts.ts                  # Fungsi murni (pure functions) pencarian, filter, & sortir
├── layouts/
│   └── StoreLayout.tsx                    # Master layout (Navbar tunggal + Toast + FloatingCompareBar)
├── components/
│   ├── Navbar.tsx                         # Header navigasi stabil & konsisten di semua halaman
│   ├── NavbarSearch.tsx                   # Unified search bar + dropdown autocomplete & preview
│   ├── FilterSidebar.tsx                  # Sidebar filter realtime (Kategori, Cabang, Merek, Harga)
│   ├── ActiveFilterChips.tsx              # Bilah indikator filter aktif + tombol Reset Semua
│   ├── ProductCard.tsx                    # Kartu produk scannable + tombol Detail & + Bandingkan
│   ├── ProductImageFallback.tsx           # Komponen gambar dengan penanganan aman saat imageUrl === null
│   ├── FloatingCompareBar.tsx             # Bilah mengambang bawah layar (slot 1/3..3/3)
│   └── CompareTable.tsx                   # Tabel perbandingan berdampingan + toggle Soroti Perbedaan
└── Pages/
    ├── Catalog.tsx                        # Halaman utama katalog (/)
    ├── ProductDetail.tsx                  # Halaman detail produk (/product/{slug})
    └── Compare.tsx                        # Halaman perbandingan produk (/compare)
```

---

## 4. Kontrak Skema Data Statis (`resources/js/types/catalog.ts` & `products.ts`)

### 4.1. Interface Wajib (`Product`)
```typescript
export type ProductCategory =
  | 'Laptop'
  | 'Komponen PC'
  | 'Aksesoris'
  | 'Tablet & Wearable';

export type StoreBranch =
  | 'Calosa Malang - Pusat (Mayjen Panjaitan)'
  | 'Calosa Malang - Soekarno Hatta'
  | 'Calosa Surabaya - Hi-Tech Mall';

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  subCategory: string;
  price: number;
  branches: StoreBranch[];
  imageUrl: string | null;       // null wajib memicu ProductImageFallback
  warranty: string | null;       // null wajib menampilkan label status jujur
  description: string | null;    // null wajib menampilkan catatan deskripsi belum tersedia
  highlightSpecs: [string, string, string]; // Tepat 3 poin ringkas untuk kartu katalog
  specs: Record<string, string>; // Key-value spesifikasi terstruktur untuk detail & compare
}
```

### 4.2. Syarat Dataset Dummy (`products.ts`)
1. Minimal berisi **16 produk** yang tersebar merata di 4 kategori (`Laptop`, `Komponen PC` seperti RAM/SSD/GPU, `Aksesoris` seperti Mouse/Keyboard, dan `Tablet & Wearable`).
2. **Pemisahan Ketat:** Produk *Smartwatch* dan *Tablet* berada di `Tablet & Wearable`, tidak boleh tercampur ke `Laptop` atau `Aksesoris`.
3. **Wajib Menyertakan Data Uji Edge Case:**
   - Minimal **2 produk** dengan `imageUrl: null`.
   - Minimal **2 produk** dengan `warranty: null`.
   - Minimal **2 produk** dengan `description: null`.

---

## 5. Aturan Perilaku & Guardrails Wajib AI Agent

1. **Perlindungan Anti-Regresi (*Strict Regression Guard*):**
   - Ketika mengerjakan fitur atau milestone baru, **DILARANG** menghapus, merusak, atau mengubah perilaku fitur yang telah selesai dan diverifikasi pada tahap sebelumnya tanpa instruksi eksplisit dari pengguna.
2. **Satu Kotak Pencarian Tunggal (*Single Unified Search*):**
   - Hanya boleh ada **satu** *search bar* utama di `Navbar.tsx`. Jangan pernah menambahkan kotak pencarian kedua di `FilterSidebar.tsx` atau di atas *grid* katalog.
3. **Penegakan Batas Compare Maksimal 3 Produk:**
   - Logika penambahan `compareIds` di `CatalogContext.tsx` wajib mengunci panjang array maksimal `3`. Percobaan menambah item ke-4 harus diblokir secara bersih dan memicu *toast notification* informatif.
4. **Honest Missing-Data Rendering (Anti Blank / Anti Broken UI):**
   - Dilarang merender tag `<img src={product.imageUrl} />` tanpa pengecekan `null` maupun handler `onError`. Gunakan komponen `ProductImageFallback.tsx`.
   - Dilarang membiarkan area kosong tanpa keterangan ketika `warranty` atau `description` bernilai `null`, atau ketika daftar pencarian/compare berjumlah `0`.
5. **Validasi Input Rentang Harga:**
   - Input `Harga Minimum` dan `Harga Maksimum` hanya menerima angka non-negatif. Jika `minPrice > maxPrice`, tampilkan peringatan visual ramah tanpa menyebabkan *crash* pada logika filter.
6. **Eksekusi Bertahap & Komunikasi Terstruktur:**
   - Kerjakan kode secara bertahap sesuai urutan milestone yang disepakati bersama pengguna.
   - Setiap selesai menyelesaikan satu tahap kode, berikan ringkasan file yang dibuat/diubah serta panduan langkah pengujian singkat berdasarkan `ACCEPTANCE.md`.

---

## 6. Roadmap Eksekusi Implementasi (Tahap Coding Berikutnya)

Setelah seluruh dokumen *Skill* disetujui, AI Agent akan mengeksekusi pembangunan aplikasi dalam 4 tahap terukur:
- **Tahap 1 (Fondasi Data, State, & Routing):** Rute Laravel (`routes/web.php`), `types/catalog.ts`, `data/products.ts` (16+ produk dummy), `context/CatalogContext.tsx`, dan `layouts/StoreLayout.tsx`.
- **Tahap 2 (Navigasi & Pencarian Autocomplete):** `Navbar.tsx` dan `NavbarSearch.tsx` lengkap dengan saran kata kunci dan pratinjau produk instan.
- **Tahap 3 (Katalog Utama & Filter Realtime):** `Catalog.tsx`, `FilterSidebar.tsx`, `ActiveFilterChips.tsx`, `ProductCard.tsx`, dan `ProductImageFallback.tsx`.
- **Tahap 4 (Detail Produk & Side-by-Side Compare):** `ProductDetail.tsx`, `FloatingCompareBar.tsx`, `Compare.tsx`, dan `CompareTable.tsx` (termasuk fitur *Soroti Perbedaan* dan *Empty State*).