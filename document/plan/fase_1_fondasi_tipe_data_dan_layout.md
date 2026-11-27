# Rencana Implementasi: Fase 1 — Fondasi Tipe Data, Modul Dummy Data, State Management, & Master Layout

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:** 
* `document/Calosa_Store_PRD_v2.0.md` (Sec 3 & 4)
* `document/UX-SPEC.md` (Sec 2 & 4)
* `document/DESIGN-SYS.md` (Sec 1, 2, & 3)
* `document/INTERACTION.md` (Sec 1)
* `document/ACCEPTANCE.md` (AC-09, AC-10, TC-01, TC-02, TC-03)
* `document/AGENTs.md` (Sec 2, 3, & 4)

---

## 1. Tujuan Fase 1

Fase 1 bertujuan membangun tulang punggung arsitektur frontend untuk aplikasi web Calosa Store tanpa bergantung pada database backend (*Zero-Database Mandate*). Pada fase ini, kita akan:
1. Menyiapkan kontrak tipe data TypeScript yang ketat (*Strict Typing*, tanpa `any`).
2. Menyusun dataset dummy statis minimal 16 produk yang mencakup 4 kategori resmi, 3 cabang toko, serta skenario data tidak lengkap (*Honest Missing Data* / TC-01 s.d. TC-03).
3. Membuat utilitas pemformatan mata uang Rupiah dan pembersih teks.
4. Membangun *Global State Management* (`CatalogContext`) untuk pencarian, penyaringan, perbandingan produk (maksimal 3 produk tersinkronisasi dengan `sessionStorage`), dan notifikasi *toast*.
5. Menyiapkan kerangka layout master (`StoreLayout`) dan halaman dasar *placeholder* untuk memastikan rute navigasi Inertia dapat berjalan tanpa error kompilasi.

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `routes/web.php` | Modifikasi | Mendaftarkan 3 rute bersih Inertia: `/`, `/product/{slug}`, dan `/compare`. |
| 2 | `resources/js/app.tsx` | Modifikasi | Mengonfigurasi layout resolver Inertia agar halaman Calosa menggunakan `StoreLayout` atau tidak terbungkus layout default starter kit. |
| 3 | `resources/js/types/catalog.ts` | Buat Baru | Interface data `Product`, `ProductCategory`, `StoreBranch`, `FilterState`, `SortOption`, `ToastMessage`. |
| 4 | `resources/js/data/products.ts` | Buat Baru | Dataset statis minimal 16 produk (4 kategori, 3 cabang toko, dan skenario edge case TC-01 s.d. TC-03). |
| 5 | `resources/js/utils/formatters.ts` | Buat Baru | Fungsi pemformatan mata uang Rupiah (`formatRupiah`) dan normalisasi teks. |
| 6 | `resources/js/context/CatalogContext.tsx` | Buat Baru | React Context Provider untuk state global (filter, search, compare 3 item via `sessionStorage`, toast). |
| 7 | `resources/js/layouts/StoreLayout.tsx` | Buat Baru | Master layout kontainer desktop-first (`max-w-[1440px]`, `bg-slate-50`), pembungkus context, dan slot toast. |
| 8 | `resources/js/pages/catalog.tsx` | Buat Baru | Halaman awal katalog (placeholder terhubung dengan context). |
| 9 | `resources/js/pages/product-detail.tsx` | Buat Baru | Halaman detail produk (placeholder dengan props `slug`). |
| 10 | `resources/js/pages/compare.tsx` | Buat Baru | Halaman perbandingan (placeholder terhubung dengan context). |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Memperbarui Rute Laravel (`routes/web.php`)
Ubah rute aplikasi untuk melayani 3 halaman utama Calosa Store menggunakan Inertia.

**Instruksi:**
Ganti isi berkas `routes/web.php` menjadi seperti berikut:

```php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Rute Katalog Utama (mendukung parameter query opsional ?q=)
Route::get('/', function (Request $request) {
    return Inertia::render('catalog', [
        'initialQuery' => $request->query('q', ''),
    ]);
})->name('catalog');

// Rute Detail Produk (meneruskan slug produk)
Route::get('/product/{slug}', function (string $slug) {
    return Inertia::render('product-detail', [
        'slug' => $slug,
    ]);
})->name('product.detail');

// Rute Perbandingan Produk
Route::get('/compare', function () {
    return Inertia::render('compare');
})->name('compare');
```

---

### Langkah 2: Menyesuaikan Resolver Layout di `resources/js/app.tsx`
Starter kit Laravel React membungkus semua halaman baru dengan `AppLayout` default secara otomatis. Kita perlu menyesuaikan resolver layout agar halaman Calosa (`catalog`, `product-detail`, `compare`) tidak terbungkus navigasi bawaan starter kit.

**Instruksi:**
Perbarui fungsi `layout` pada pemanggilan `createInertiaApp` di `resources/js/app.tsx`:

```tsx
// Cuplikan konfigurasi layout pada resources/js/app.tsx:
layout: (name) => {
    switch (true) {
        case name === 'welcome':
        case name === 'catalog':
        case name === 'product-detail':
        case name === 'compare':
            return null; // Menggunakan StoreLayout langsung di dalam komponen halaman
        case name.startsWith('auth/'):
            return AuthLayout;
        case name.startsWith('settings/'):
            return [AppLayout, SettingsLayout];
        default:
            return AppLayout;
    }
},
```

---

### Langkah 3: Membuat Kontrak Tipe Data (`resources/js/types/catalog.ts`)
Definisikan tipe data sesuai dengan spesifikasi pada `AGENTs.md` dan `INTERACTION.md`.

**Instruksi:**
Buat berkas `resources/js/types/catalog.ts`:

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
  imageUrl: string | null;       // null wajib memicu fallback
  warranty: string | null;       // null wajib menampilkan label status jujur
  description: string | null;    // null wajib menampilkan catatan belum tersedia
  highlightSpecs: [string, string, string]; // Tepat 3 poin ringkas
  specs: Record<string, string>; // Key-value spesifikasi terstruktur
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc';

export interface FilterState {
  searchQuery: string;
  selectedCategories: ProductCategory[];
  selectedBranches: StoreBranch[];
  selectedBrands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'info' | 'warning' | 'success';
}

export interface CatalogContextType {
  // State Filter & Search
  filters: FilterState;
  setSearchQuery: (query: string) => void;
  toggleCategory: (category: ProductCategory) => void;
  toggleBranch: (branch: StoreBranch) => void;
  toggleBrand: (brand: string) => void;
  setMinPrice: (price: number | null) => void;
  setMaxPrice: (price: number | null) => void;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
  removeFilterChip: (type: 'category' | 'branch' | 'brand' | 'minPrice' | 'maxPrice', value?: string) => void;

  // State Perbandingan (Compare)
  compareIds: number[];
  addToCompare: (productId: number) => boolean;
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
  isComparing: (productId: number) => boolean;

  // Sistem Toast
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'info' | 'warning' | 'success') => void;
  dismissToast: () => void;
}
```

---

### Langkah 4: Membuat Utilitas Format Mata Uang (`resources/js/utils/formatters.ts`)

**Instruksi:**
Buat berkas `resources/js/utils/formatters.ts`:

```typescript
/**
 * Memformat angka numerik menjadi format mata uang Rupiah standar
 * Contoh: 14999000 -> "Rp 14.999.000"
 */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\s+/g, ' ');
}

/**
 * Menghapus spasi berlebih dan mengubah teks menjadi huruf kecil untuk pencarian
 */
export function normalizeText(text: string): string {
  return text.trim().toLowerCase();
}
```

---

### Langkah 5: Menyusun Modul Data Statis (`resources/js/data/products.ts`)
Dataset harus terdiri dari minimal **16 produk** yang mencakup:
* 4 Kategori resmi: `Laptop` (4 item), `Komponen PC` (4 item), `Aksesoris` (4 item), `Tablet & Wearable` (4 item).
* 3 Cabang toko: Malang Pusat, Malang Suhat, dan Surabaya Hi-Tech Mall.
* Skenario wajib Edge Cases:
  * Minimal 2 produk dengan `imageUrl: null` (TC-01).
  * Minimal 2 produk dengan `warranty: null` (TC-02).
  * Minimal 2 produk dengan `description: null` (TC-03).

**Instruksi:**
Buat berkas `resources/js/data/products.ts`:

```typescript
import { Product } from '@/types/catalog';

export const BRANCH_PUSAAT = 'Calosa Malang - Pusat (Mayjen Panjaitan)';
export const BRANCH_SUHAT = 'Calosa Malang - Soekarno Hatta';
export const BRANCH_SURABAYA = 'Calosa Surabaya - Hi-Tech Mall';

export const PRODUCTS: Product[] = [
  // --- KATEGORI 1: LAPTOP (4 Produk) ---
  {
    id: 1,
    slug: 'asus-rog-zephyrus-g14-ga403',
    name: 'ASUS ROG Zephyrus G14 OLED GA403UI',
    brand: 'ASUS',
    category: 'Laptop',
    subCategory: 'Gaming Laptop',
    price: 33999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi ASUS Indonesia + 1 Tahun ASUS Perfect Warranty',
    description: 'Laptop gaming ultra tipis dengan layar OLED 3K 120Hz dan prosesor AMD Ryzen 9 8945HS serta NVIDIA GeForce RTX 4070.',
    highlightSpecs: ['Ryzen 9 8945HS', 'RTX 4070 8GB', '32GB LPDDR5X / 1TB SSD'],
    specs: {
      'Prosesor': 'AMD Ryzen 9 8945HS (8 Core, hingga 5.2 GHz)',
      'Kartu Grafis': 'NVIDIA GeForce RTX 4070 Laptop GPU 8GB GDDR6',
      'Memori RAM': '32GB LPDDR5X 6400MHz',
      'Penyimpanan': '1TB PCIe 4.0 NVMe M.2 SSD',
      'Layar': '14 inci 3K (2880 x 1800) OLED 120Hz 0.2ms',
      'Bobot': '1.50 kg',
      'Baterai': '73WHrs 4-cell Li-ion',
    },
  },
  {
    id: 2,
    slug: 'lenovo-loq-15iax9-intel-i5',
    name: 'Lenovo LOQ 15IAX9 Intel Core i5-12450HX',
    brand: 'Lenovo',
    category: 'Laptop',
    subCategory: 'Gaming Laptop',
    price: 11499000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Lenovo Premium Care',
    description: 'Laptop gaming entry-level bertenaga Intel Core Gen 12 dengan kartu grafis RTX 3050 6GB GDDR6 untuk kebutuhan produktivitas dan gaming.',
    highlightSpecs: ['Core i5-12450HX', 'RTX 3050 6GB', '12GB DDR5 / 512GB SSD'],
    specs: {
      'Prosesor': 'Intel Core i5-12450HX (8 Core, 12 Thread, hingga 4.4 GHz)',
      'Kartu Grafis': 'NVIDIA GeForce RTX 3050 6GB GDDR6',
      'Memori RAM': '12GB SO-DIMM DDR5-4800',
      'Penyimpanan': '512GB SSD M.2 2242 PCIe 4.0x4 NVMe',
      'Layar': '15.6 inci FHD (1920x1080) IPS 144Hz 100% sRGB',
      'Bobot': '2.38 kg',
      'Baterai': '60Wh',
    },
  },
  {
    id: 3,
    slug: 'acer-aspire-lite-14-al14-31p',
    name: 'Acer Aspire Lite 14 AL14-31P Intel N100',
    brand: 'Acer',
    category: 'Laptop',
    subCategory: 'Ultrabook',
    price: 4999000,
    branches: [BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: null, // TC-01: Null Image (Placeholder Fallback)
    warranty: '1 Tahun Garansi Resmi Acer Indonesia',
    description: null, // TC-03: Null Description
    highlightSpecs: ['Intel N100', '8GB DDR5', '512GB NVMe SSD'],
    specs: {
      'Prosesor': 'Intel Processor N100 (4 Core, 4 Thread, hingga 3.4 GHz)',
      'Kartu Grafis': 'Intel UHD Graphics',
      'Memori RAM': '8GB DDR5 (Single slot, upgradeable)',
      'Penyimpanan': '512GB NVMe SSD',
      'Layar': '14.0 inci WUXGA (1920 x 1200) IPS Acer ComfyView',
      'Bobot': '1.35 kg',
      'Baterai': '45.6 Wh 2-cell',
    },
  },
  {
    id: 4,
    slug: 'apple-macbook-air-m3-13-inch',
    name: 'Apple MacBook Air 13 inci M3 Chip 2024',
    brand: 'Apple',
    category: 'Laptop',
    subCategory: 'Ultrabook',
    price: 17999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80',
    warranty: null, // TC-02: Null Warranty
    description: 'Laptop super tipis dan cepat dengan chip Apple M3, daya tahan baterai hingga 18 jam, dan layar Liquid Retina memukau.',
    highlightSpecs: ['Apple M3 8-Core', '8GB Unified Memory', '256GB SSD Storage'],
    specs: {
      'Prosesor': 'Apple M3 chip (8-core CPU, 16-core Neural Engine)',
      'Kartu Grafis': '8-core GPU hardware-accelerated ray tracing',
      'Memori RAM': '8GB Unified Memory',
      'Penyimpanan': '256GB SSD',
      'Layar': '13.6 inci Liquid Retina 2560 x 1664 True Tone',
      'Bobot': '1.24 kg',
      'Baterai': '52.6 watt-hour lithium-polymer',
    },
  },

  // --- KATEGORI 2: KOMPONEN PC (4 Produk) ---
  {
    id: 5,
    slug: 'kingston-fury-beast-ddr4-16gb-kit',
    name: 'Kingston FURY Beast DDR4 3200MHz 16GB (2x8GB)',
    brand: 'Kingston',
    category: 'Komponen PC',
    subCategory: 'RAM Komputer',
    price: 685000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=600&q=80',
    warranty: 'Garansi Seumur Hidup (Lifetime Warranty)',
    description: 'Modul RAM Kingston FURY Beast DDR4 memberikan peningkatan performa andal dengan heatspreader profil rendah warna hitam yang stylish.',
    highlightSpecs: ['DDR4 3200MHz', '16GB (2x8GB Dual Channel)', 'Intel XMP 2.0 Ready'],
    specs: {
      'Tipe Memori': 'DDR4 Non-ECC Unbuffered',
      'Kapasitas': '16GB Kit (2 x 8GB)',
      'Kecepatan': 'DDR4-3200 MT/s (PC4-25600)',
      'Latency': 'CL16-18-18 pada 1.35V',
      'Pendingin': 'Low-profile Black Heatspreader',
    },
  },
  {
    id: 6,
    slug: 'samsung-990-pro-nvme-1tb',
    name: 'Samsung 990 PRO PCIe 4.0 NVMe M.2 SSD 1TB',
    brand: 'Samsung',
    category: 'Komponen PC',
    subCategory: 'Storage SSD',
    price: 1850000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&q=80',
    warranty: '5 Tahun Garansi Resmi Samsung Indonesia atau 600 TBW',
    description: 'SSD NVMe PCIe 4.0 unggulan dengan kecepatan baca hingga 7.450 MB/s untuk gaming kelas berat dan pengeditan video resolusi tinggi.',
    highlightSpecs: ['Baca hingga 7.450 MB/s', 'PCIe 4.0 x4 M.2 2280', '1TB V-NAND TLC'],
    specs: {
      'Form Factor': 'M.2 2280',
      'Antarmuka': 'PCIe Gen 4.0 x4, NVMe 2.0',
      'Kecepatan Baca Sekuensial': 'Hingga 7.450 MB/s',
      'Kecepatan Tulis Sekuensial': 'Hingga 6.900 MB/s',
      'Daya Tahan': '600 TBW (Terabytes Written)',
    },
  },
  {
    id: 7,
    slug: 'msi-geforce-rtx-4060-ventus-2x-black',
    name: 'MSI GeForce RTX 4060 VENTUS 2X Black 8G OC',
    brand: 'MSI',
    category: 'Komponen PC',
    subCategory: 'VGA / Kartu Grafis',
    price: 4950000,
    branches: [BRANCH_SUHAT],
    imageUrl: null, // TC-01: Null Image (Placeholder Fallback)
    warranty: '3 Tahun Garansi Resmi MSI Indonesia',
    description: 'Kartu grafis hemat daya dengan arsitektur NVIDIA Ada Lovelace, dual fan TORX Fan 4.0, dan dukungan DLSS 3 untuk gaming 1080p rata kanan.',
    highlightSpecs: ['8GB GDDR6 128-bit', 'Dual Fan TORX 4.0', 'Dukungan DLSS 3'],
    specs: {
      'Cuda Core': '3072 Units',
      'Memory': '8GB GDDR6 17 Gbps',
      'Memory Bus': '128-bit',
      'Output Port': 'DisplayPort x 3 (v1.4a) / HDMI x 1 (4K@120Hz HDR)',
      'Konsumsi Daya': '115 Watt (Rekomendasi PSU 550W)',
    },
  },
  {
    id: 8,
    slug: 'corsair-rm750e-750w-gold-modular',
    name: 'Corsair RMe Series RM750e 750W 80+ Gold Modular',
    brand: 'Corsair',
    category: 'Komponen PC',
    subCategory: 'Power Supply',
    price: 1720000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&q=80',
    warranty: '7 Tahun Garansi Resmi DTG Indonesia',
    description: null, // TC-03: Null Description
    highlightSpecs: ['750W 80 Plus Gold', 'Fully Modular', 'ATX 3.0 & PCIe 5.0 Compliant'],
    specs: {
      'Daya Maksimum': '750 Watt',
      'Sertifikasi Efisiensi': '80 PLUS Gold Certified',
      'Tipe Kabel': 'Fully Modular (Kabel hitam pipih)',
      'Konektor Utama': 'ATX 24-Pin, EPS 12V 8-Pin, PCIe 8-Pin, 12VHPWR',
      'Ukuran Kipas': '120mm Rifle Bearing Fan',
    },
  },

  // --- KATEGORI 3: AKSESORIS (4 Produk) ---
  {
    id: 9,
    slug: 'logitech-g502-hero-high-performance-mouse',
    name: 'Logitech G502 HERO High Performance Gaming Mouse',
    brand: 'Logitech',
    category: 'Aksesoris',
    subCategory: 'Mouse',
    price: 689000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Logitech Indonesia',
    description: 'Mouse gaming legendaris dengan sensor presisi optik HERO 25K, 11 tombol yang dapat diprogram, dan bobot pemberat yang dapat disesuaikan.',
    highlightSpecs: ['Sensor HERO 25.600 DPI', '11 Tombol Program', 'Sistem Pemberat 5x 3.6g'],
    specs: {
      'Sensor': 'HERO 25K (Optik)',
      'Resolusi': '100 – 25.600 DPI',
      'Koneksi': 'Kabel USB Braided (2.1 meter)',
      'Pencahayaan': 'RGB LIGHTSYNC 1 Zona',
      'Berat Fisik': '121 gram (mouse saja)',
    },
  },
  {
    id: 10,
    slug: 'razer-blackwidow-v4-tenkeyless',
    name: 'Razer BlackWidow V4 X Mechanical Gaming Keyboard',
    brand: 'Razer',
    category: 'Aksesoris',
    subCategory: 'Keyboard',
    price: 1899000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Razer Distributor Indonesia',
    description: 'Keyboard mekanik bertenaga Razer Green Switch dengan umpan balik taktil clicky, 6 tombol makro khusus, dan pencahayaan Chroma RGB.',
    highlightSpecs: ['Razer Green Clicky Switch', '6 Tombol Makro Khusus', 'Chroma RGB Per-Key'],
    specs: {
      'Tipe Switch': 'Razer Green Mechanical Switches (Clicky)',
      'Ukuran': 'Full Size (104 Tombol + 6 Tombol Makro)',
      'Keycaps': 'Doubleshot ABS Keycaps',
      'Konektivitas': 'Kabel USB Terhubung',
      'Peredam Suara': 'Busa peredam suara PCB terpasang',
    },
  },
  {
    id: 11,
    slug: 'ugreen-nexode-65w-gan-fast-charger',
    name: 'UGREEN Nexode 65W GaN Fast Charger 3-Port Type-C',
    brand: 'UGREEN',
    category: 'Aksesoris',
    subCategory: 'Charger & Power Adapter',
    price: 349000,
    branches: [BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80',
    warranty: null, // TC-02: Null Warranty
    description: 'Kepala charger ringkas berteknologi GaN dengan output maksimal 65W, memiliki 2 port USB-C dan 1 port USB-A untuk mengisi daya laptop dan ponsel bersamaan.',
    highlightSpecs: ['Output Maksimal 65W', 'Teknologi GaN Fast Charge', '3 Port (2x USB-C + 1x USB-A)'],
    specs: {
      'Total Output': 'Maksimal 65 Watt',
      'Port': '2x USB Type-C, 1x USB Type-A',
      'Protokol Fast Charging': 'PD 3.0, PPS, QC 4.0+, SCP, AFC',
      'Dimensi': '66 x 40 x 31 mm',
      'Material': 'PC tahan api (Fireproof PC)',
    },
  },
  {
    id: 12,
    slug: 'fantech-sonar-gs202-rgb-gaming-speaker',
    name: 'Fantech Sonar GS202 Sakura Edition USB Speaker',
    brand: 'Fantech',
    category: 'Aksesoris',
    subCategory: 'Audio & Speaker',
    price: 115000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Fantech Indonesia',
    description: 'Speaker multimedia desktop dengan desain kompak, pencahayaan RGB dinamis, dan kontrol volume in-line yang mudah diakses.',
    highlightSpecs: ['Driver 45mm Stereo', 'Pencahayaan RGB Lighting', 'Koneksi 3.5mm AUX + USB Power'],
    specs: {
      'Driver Unit': '45mm x 2',
      'Respons Frekuensi': '130Hz - 20.000Hz',
      'Koneksi Daya': 'USB 5V',
      'Koneksi Audio': 'Jack Audio 3.5mm Stereo',
      'Panjang Kabel': '1.2 meter',
    },
  },

  // --- KATEGORI 4: TABLET & WEARABLE (4 Produk) ---
  {
    id: 13,
    slug: 'xiaomi-pad-6-8gb-256gb-gravity-gray',
    name: 'Xiaomi Pad 6 8GB/256GB Snapdragon 870',
    brand: 'Xiaomi',
    category: 'Tablet & Wearable',
    subCategory: 'Tablet Android',
    price: 4999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
    warranty: '15 Bulan Garansi Resmi Xiaomi Indonesia',
    description: 'Tablet kerja dan hiburan dengan layar 11 inci WQHD+ 144Hz, prosesor kencang Snapdragon 870, dan 4 speaker stereo Dolby Atmos.',
    highlightSpecs: ['Snapdragon 870 5G', 'Layar 11" 144Hz 2.8K', 'Baterai 8840mAh 33W Fast Charge'],
    specs: {
      'Prosesor': 'Qualcomm Snapdragon 870 (Octa-core hingga 3.2 GHz)',
      'Memori & Storage': '8GB RAM LPDDR5 / 256GB UFS 3.1',
      'Layar': '11 inci LCD 2880 x 1800 (309 ppi) 144Hz HDR10 Dolby Vision',
      'Kamera': 'Belakang 13MP / Depan 8MP',
      'Kapasitas Baterai': '8840 mAh (Pengisian daya 33 Watt)',
      'Bobot': '490 gram',
    },
  },
  {
    id: 14,
    slug: 'apple-ipad-10th-generation-wi-fi-64gb',
    name: 'Apple iPad Generasi ke-10 Wi-Fi 64GB',
    brand: 'Apple',
    category: 'Tablet & Wearable',
    subCategory: 'Tablet iOS',
    price: 5899000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Apple Indonesia',
    description: 'iPad all-screen berlayar Liquid Retina 10.9 inci bertenaga chip A14 Bionic dengan konektivitas USB-C cepat dan kamera depan lanskap 12MP.',
    highlightSpecs: ['A14 Bionic Chip', 'Layar Liquid Retina 10.9"', 'Port USB Type-C'],
    specs: {
      'Chipset': 'Apple A14 Bionic (6-core CPU, 4-core GPU, 16-core Neural Engine)',
      'Penyimpanan': '64GB',
      'Layar': '10.9 inci Liquid Retina LED IPS 2360 x 1640 piksel',
      'Kamera': 'Kamera Depan Ultra Wide 12MP Lanskap / Belakang 12MP Wide',
      'Keamanan': 'Touch ID pada tombol atas',
      'Dukungan Stylus': 'Apple Pencil (generasi ke-1 via adaptor / USB-C)',
    },
  },
  {
    id: 15,
    slug: 'samsung-galaxy-watch-6-40mm-bluetooth',
    name: 'Samsung Galaxy Watch6 40mm Bluetooth Smartwatch',
    brand: 'Samsung',
    category: 'Tablet & Wearable',
    subCategory: 'Smartwatch',
    price: 3299000,
    branches: [BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Samsung Electronics Indonesia',
    description: 'Jam tangan pintar pendamping kesehatan harian dengan bezel lebih tipis, layar Sapphire Crystal tahan gores, dan pemantau kualitas tidur canggih.',
    highlightSpecs: ['Layar Sapphire Crystal Super AMOLED', 'Sensor BioActive 3-in-1', 'Sistem Operasi Wear OS Powered by Samsung'],
    specs: {
      'Ukuran Case': '40mm Armor Aluminum case',
      'Layar': '1.3 inci Super AMOLED (432 x 432 piksel)',
      'Ketahanan Air': '5ATM + IP68 / MIL-STD-810H',
      'Kapasitas Baterai': '300 mAh (Pengisian Cepat Nirkabel)',
      'Konektivitas': 'Bluetooth 5.3, Wi-Fi 2.4GHz & 5GHz, NFC, GPS',
    },
  },
  {
    id: 16,
    slug: 'huawei-band-9-smartband-lightweight',
    name: 'HUAWEI Band 9 Smartband Ultra-Thin Design',
    brand: 'Huawei',
    category: 'Tablet & Wearable',
    subCategory: 'Smartband',
    price: 499000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Huawei Indonesia',
    description: 'Gelang pintar super ringan dan tipis dengan layar AMOLED 1.47 inci, pemantauan tidur TruSleep 4.0 yang ditingkatkan, serta baterai tahan hingga 14 hari.',
    highlightSpecs: ['Bodi Tipis 8.99mm & 14 gram', 'Layar AMOLED 1.47"', 'Baterai Tahan Hingga 14 Hari'],
    specs: {
      'Dimensi & Bobot': '43.45 x 24.86 x 8.99 mm, bobot 14 gram (tanpa strap)',
      'Layar': '1.47 inci AMOLED 194 x 368 piksel',
      'Tahan Air': '5 ATM (Tahan air hingga kedalaman 50 meter)',
      'Kompatibilitas': 'Android 8.0+ atau iOS 13.0+',
      'Pengisian Daya': 'Port pengisian daya magnetik (Fast Charging)',
    },
  },
];
```

---

### Langkah 6: Membuat State Management Global (`resources/js/context/CatalogContext.tsx`)
State ini bertugas:
1. Menyimpan kata kunci pencarian, filter kategori, filter cabang, filter merek, rentang harga, dan opsi pengurutan.
2. Mengelola daftar `compareIds` dengan **batas maksimal 3 produk**. Jika ada upaya menambah produk ke-4, sistem membatalkan penambahan dan memicu notifikasi toast (`INTERACTION.md` Sec 2.3).
3. Melakukan sinkronisasi otomatis `compareIds` dengan `sessionStorage` menggunakan kunci `'calosa_compare_ids'`.
4. Mengelola state notifikasi `toast` sementara yang otomatis hilang setelah 3.5 detik.

**Instruksi:**
Buat berkas `resources/js/context/CatalogContext.tsx`:

```tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  CatalogContextType,
  FilterState,
  ProductCategory,
  StoreBranch,
  SortOption,
  ToastMessage,
} from '@/types/catalog';

const STORAGE_KEY_COMPARE = 'calosa_compare_ids';

const initialFilters: FilterState = {
  searchQuery: '',
  selectedCategories: [],
  selectedBranches: [],
  selectedBrands: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
};

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: ReactNode; initialQuery?: string }> = ({
  children,
  initialQuery = '',
}) => {
  // State Filter
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilters,
    searchQuery: initialQuery,
  }));

  // State Perbandingan (Compare IDs) dengan sinkronisasi sessionStorage
  const [compareIds, setCompareIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY_COMPARE);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.slice(0, 3); // Pastikan tidak melebihi 3 item
        }
      }
    } catch {
      // Abaikan jika sessionStorage gagal diparse
    }
    return [];
  });

  // Simpan ke sessionStorage setiap kali compareIds berubah
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY_COMPARE, JSON.stringify(compareIds));
    } catch {
      // Fallback diam jika sessionStorage dibatasi browser
    }
  }, [compareIds]);

  // State Toast Notification
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'info' | 'warning' | 'success' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToast({ id, text, type });
  };

  const dismissToast = () => {
    setToast(null);
  };

  // Hilangkan toast otomatis setelah 3500ms
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Handler Modifikasi Filter
  const setSearchQuery = (query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }));
  };

  const toggleCategory = (category: ProductCategory) => {
    setFilters((prev) => {
      const exists = prev.selectedCategories.includes(category);
      return {
        ...prev,
        selectedCategories: exists
          ? prev.selectedCategories.filter((c) => c !== category)
          : [...prev.selectedCategories, category],
      };
    });
  };

  const toggleBranch = (branch: StoreBranch) => {
    setFilters((prev) => {
      const exists = prev.selectedBranches.includes(branch);
      return {
        ...prev,
        selectedBranches: exists
          ? prev.selectedBranches.filter((b) => b !== branch)
          : [...prev.selectedBranches, branch],
      };
    });
  };

  const toggleBrand = (brand: string) => {
    setFilters((prev) => {
      const exists = prev.selectedBrands.includes(brand);
      return {
        ...prev,
        selectedBrands: exists
          ? prev.selectedBrands.filter((b) => b !== brand)
          : [...prev.selectedBrands, brand],
      };
    });
  };

  const setMinPrice = (price: number | null) => {
    setFilters((prev) => ({ ...prev, minPrice: price }));
  };

  const setMaxPrice = (price: number | null) => {
    setFilters((prev) => ({ ...prev, maxPrice: price }));
  };

  const setSortBy = (sort: SortOption) => {
    setFilters((prev) => ({ ...prev, sortBy: sort }));
  };

  const resetFilters = () => {
    setFilters({
      ...initialFilters,
      searchQuery: '',
    });
  };

  const removeFilterChip = (
    type: 'category' | 'branch' | 'brand' | 'minPrice' | 'maxPrice',
    value?: string
  ) => {
    setFilters((prev) => {
      switch (type) {
        case 'category':
          return {
            ...prev,
            selectedCategories: prev.selectedCategories.filter((c) => c !== value),
          };
        case 'branch':
          return {
            ...prev,
            selectedBranches: prev.selectedBranches.filter((b) => b !== value),
          };
        case 'brand':
          return {
            ...prev,
            selectedBrands: prev.selectedBrands.filter((b) => b !== value),
          };
        case 'minPrice':
          return { ...prev, minPrice: null };
        case 'maxPrice':
          return { ...prev, maxPrice: null };
        default:
          return prev;
      }
    });
  };

  // Handler Compare (Maksimal 3 Produk)
  const addToCompare = (productId: number): boolean => {
    if (compareIds.includes(productId)) {
      // Jika sudah ada, toggle off (hapus)
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      return false;
    }

    if (compareIds.length >= 3) {
      showToast(
        'Maksimal 3 produk dapat dibandingkan sekaligus. Hapus salah satu produk pada bilah perbandingan terlebih dahulu.',
        'warning'
      );
      return false;
    }

    setCompareIds((prev) => [...prev, productId]);
    return true;
  };

  const removeFromCompare = (productId: number) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const clearCompare = () => {
    setCompareIds([]);
  };

  const isComparing = (productId: number) => {
    return compareIds.includes(productId);
  };

  return (
    <CatalogContext.Provider
      value={{
        filters,
        setSearchQuery,
        toggleCategory,
        toggleBranch,
        toggleBrand,
        setMinPrice,
        setMaxPrice,
        setSortBy,
        resetFilters,
        removeFilterChip,
        compareIds,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = (): CatalogContextType => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog harus digunakan di dalam CatalogProvider');
  }
  return context;
};
```

---

### Langkah 7: Membuat Master Layout (`resources/js/layouts/StoreLayout.tsx`)
Layout ini menyediakan:
* Pembungkus `CatalogProvider` untuk seluruh halaman Calosa Store.
* Area kontainer utama desktop-first (`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8`).
* Komponen Toast Notification mengambang di kanan atas (`top-5 right-5 z-50`).
* Tempat peletakan Navbar (Fase 2) dan FloatingCompareBar (Fase 5).

**Instruksi:**
Buat berkas `resources/js/layouts/StoreLayout.tsx`:

```tsx
import React, { ReactNode } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';

interface StoreLayoutProps {
  children: ReactNode;
  initialQuery?: string;
}

const ToastContainer: React.FC = () => {
  const { toast, dismissToast } = useCatalog();

  if (!toast) return null;

  const bgColors = {
    info: 'bg-blue-900/95 border-blue-500 text-white',
    warning: 'bg-amber-900/95 border-amber-500 text-amber-50',
    success: 'bg-emerald-900/95 border-emerald-500 text-white',
  };

  return (
    <div className="fixed top-5 right-5 z-50 max-w-md transition-all duration-300 ease-out">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-sm ${bgColors[toast.type]}`}
        role="alert"
      >
        <div className="flex-1 text-sm font-medium leading-relaxed">
          {toast.text}
        </div>
        <button
          onClick={dismissToast}
          className="text-white/70 hover:text-white transition-colors p-1 -mr-1"
          aria-label="Tutup notifikasi"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const StoreLayoutContent: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Toast Notification Container */}
      <ToastContainer />

      {/* Main Content Slot */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer Sederhana */}
      <footer className="w-full border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Calosa Laptop & Gadget Store. Katalog & Pengalaman Perbandingan Produk.</p>
          <p>Malang Pusat • Malang Suhat • Surabaya Hi-Tech Mall</p>
        </div>
      </footer>
    </div>
  );
};

export const StoreLayout: React.FC<StoreLayoutProps> = ({ children, initialQuery }) => {
  return (
    <CatalogProvider initialQuery={initialQuery}>
      <StoreLayoutContent>{children}</StoreLayoutContent>
    </CatalogProvider>
  );
};

export default StoreLayout;
```

---

### Langkah 8: Membuat Halaman Dasar (*Placeholder Pages*)
Buat berkas halaman dasar yang terhubung dengan `StoreLayout` agar proses kompilasi rute Inertia pada Fase 1 tidak mengalami error modul hilang.

#### 1. Halaman Katalog: `resources/js/pages/catalog.tsx`
```tsx
import React from 'react';
import { Head } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';
import { useCatalog } from '@/context/CatalogContext';

interface CatalogPageProps {
  initialQuery?: string;
}

const CatalogContent: React.FC = () => {
  const { compareIds, addToCompare, showToast } = useCatalog();

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
        <h1 className="text-2xl font-bold text-slate-900">Katalog Calosa Store (Fase 1 Fondasi)</h1>
        <p className="text-slate-600 text-sm mt-1">
          Fondasi dataset statis ({PRODUCTS.length} produk) dan state context aktif.
        </p>
        <div className="mt-4 flex gap-3 text-xs">
          <span className="px-3 py-1 bg-blue-50 text-blue-700 font-semibold rounded-full border border-blue-200">
            Produk Terpilih untuk Dibandingkan: {compareIds.length} / 3
          </span>
          <button
            onClick={() => showToast('Uji coba notifikasi toast berhasil!', 'info')}
            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-full transition-colors"
          >
            Tes Toast
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRODUCTS.map((prod) => (
          <div key={prod.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">{prod.category}</span>
              <h3 className="font-semibold text-sm text-slate-900 mt-1 line-clamp-2">{prod.name}</h3>
              <p className="text-base font-bold text-slate-900 mt-2">{formatRupiah(prod.price)}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">{prod.brand}</span>
              <button
                onClick={() => addToCompare(prod.id)}
                className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                  compareIds.includes(prod.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {compareIds.includes(prod.id) ? '✓ Dibandingkan' : '+ Bandingkan'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Catalog({ initialQuery }: CatalogPageProps) {
  return (
    <StoreLayout initialQuery={initialQuery}>
      <Head title="Katalog Produk Laptop & Komputer" />
      <CatalogContent />
    </StoreLayout>
  );
}
```

#### 2. Halaman Detail Produk: `resources/js/pages/product-detail.tsx`
```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetail({ slug }: ProductDetailPageProps) {
  const product = PRODUCTS.find((p) => p.slug === slug);

  return (
    <StoreLayout>
      <Head title={product ? `${product.name} - Detail Produk` : 'Produk Tidak Ditemukan'} />
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-3xl mx-auto space-y-4">
        <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
          &larr; Kembali ke Katalog
        </Link>
        {product ? (
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase">{product.category}</span>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">{product.name}</h1>
            <p className="text-2xl font-extrabold text-blue-600 mt-3">{formatRupiah(product.price)}</p>
            <p className="text-sm text-slate-600 mt-4">{product.description || 'Deskripsi belum tersedia.'}</p>
          </div>
        ) : (
          <div className="py-12 text-center">
            <h2 className="text-lg font-bold text-slate-800">Produk Tidak Ditemukan</h2>
            <p className="text-sm text-slate-500 mt-1">Slug "{slug}" tidak cocok dengan produk apa pun.</p>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
```

#### 3. Halaman Perbandingan: `resources/js/pages/compare.tsx`
```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';

export default function Compare() {
  const { compareIds, removeFromCompare, clearCompare } = useCatalog();
  const comparedProducts = PRODUCTS.filter((p) => compareIds.includes(p.id));

  return (
    <StoreLayout>
      <Head title="Perbandingan Produk" />
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Perbandingan Produk</h1>
            <p className="text-sm text-slate-600 mt-1">
              Membandingkan {comparedProducts.length} dari maksimal 3 produk.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors">
              Ke Katalog
            </Link>
            {comparedProducts.length > 0 && (
              <button
                onClick={clearCompare}
                className="px-4 py-2 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
              >
                Reset Perbandingan
              </button>
            )}
          </div>
        </div>

        {comparedProducts.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <p className="text-base font-medium text-slate-600">Belum ada produk yang dipilih untuk dibandingkan.</p>
            <Link href="/" className="mt-4 inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors">
              Pilih Produk di Katalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparedProducts.map((p) => (
              <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-blue-600 uppercase">{p.category}</span>
                  <button
                    onClick={() => removeFromCompare(p.id)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Hapus
                  </button>
                </div>
                <h3 className="font-semibold text-sm text-slate-900">{p.name}</h3>
                <p className="text-base font-bold text-blue-600">{formatRupiah(p.price)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Fase 1

Sebelum menyatakan Fase 1 selesai dan siap melanjutkan ke Fase 2, pastikan seluruh item berikut terverifikasi:

- [ ] **Pemeriksaan Strict TypeScript:**
  Jalankan perintah berikut di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Tidak ada error TypeScript (`Zero TypeScript Errors`).
- [ ] **Zero Database Mandate:**
  Tidak ada tabel atau migrasi database produk yang dibuat atau dijalankan.
- [ ] **Kelengkapan Dummy Data (16 Produk):**
  * 4 item Laptop, 4 item Komponen PC, 4 item Aksesoris, 4 item Tablet & Wearable.
  * Terdapat minimal 2 produk dengan `imageUrl: null` (Acer Aspire Lite, MSI RTX 4060).
  * Terdapat minimal 2 produk dengan `warranty: null` (MacBook Air M3, UGREEN Nexode 65W).
  * Terdapat minimal 2 produk dengan `description: null` (Acer Aspire Lite, Corsair RM750e).
- [ ] **Verifikasi State Management & SessionStorage:**
  * Tombol `+ Bandingkan` menambah ID produk ke state.
  * Ketika mencoba memilih lebih dari 3 produk, penambahan ditolak dan pesan *toast* peringatan muncul di pojok kanan atas.
  * Membuka tab baru atau melakukan *refresh* browser mempertahankan ID produk terpilih di `sessionStorage` (`calosa_compare_ids`).
- [ ] **Navigasi Rute Berjalan Normal:**
  * Akses rute `/` menampilkan halaman katalog placeholder dan daftar 16 produk.
  * Akses rute `/product/asus-rog-zephyrus-g14-ga403` menampilkan detail produk.
  * Akses rute `/compare` menampilkan daftar produk terpilih atau *empty state*.
