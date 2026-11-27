# Rencana Implementasi: Fase 3 — Halaman Katalog Utama & Sistem Filter Realtime

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/UX-SPEC.md` (Flow B, Flow C, Sec 4 & 5)
* `document/DESIGN-SYS.md` (Sec 3, Sec 4.2 & 4.3)
* `document/INTERACTION.md` (Sec 2.2, Sec 3)
* `document/ACCEPTANCE.md` (AC-03 s.d. AC-07, AC-12, TC-05, TC-07)
* `document/AGENTs.md` (Struktur Folder, Aturan Anti-Regresi, Rule 1, 2, 4)

---

## 1. Tujuan Fase 3

Fase 3 bertujuan membangun halaman utama katalog produk (`/`) secara utuh dengan filosofi *Desktop-First Layout* ($\ge 1280\text{px}$). 

Pada fase ini, kita akan:
1. Membuat fungsi utilitas murni (*pure functions*) `filterProducts.ts` untuk menyaring dataset statis secara simultan (kata kunci pencarian, kategori ketat, cabang berlabel jelas, merek, rentang harga dengan validasi aman) serta pengurutan (`relevance`, `price-asc`, `price-desc`).
2. Membuat komponen `FilterSidebar.tsx` (*sticky*, lebar `280px`) yang memuat kontrol kategori dengan jumlah item, cabang toko berlabel lengkap, daftar merek dinamis, dan input harga min–maks (dengan debounce 300ms dan peringatan ramah TC-05 jika `minPrice > maxPrice`).
3. Membuat komponen `ActiveFilterChips.tsx` yang menampilkan chip filter aktif, tombol individual `×`, tombol **`Reset Semua Filter`**, jumlah total hasil produk, dan dropdown pengurutan.
4. Membuat kartu produk `ProductCard.tsx` yang *scannable* dengan rasio gambar `4:3`, badge kategori, label brand, judul 2 baris (`line-clamp-2`), 3 poin `highlightSpecs`, indikator cabang & status garansi jujur, harga berformat Rupiah (`tabular-nums`), tombol **`Detail`**, serta tombol toggle **`+ Bandingkan`** / **`✓ Dibandingkan`**.
5. Mengintegrasikan seluruh komponen ke dalam `resources/js/pages/catalog.tsx` dengan tata letak desktop 2 kolom (`280px` sidebar kiri + grid produk kanan) lengkap dengan *Empty State* informatif sesuai **AC-12** jika hasil filter berjumlah `0`.

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/utils/filterProducts.ts` | Buat Baru | Logika murni (*pure function*) penyaringan kombinasi (pencarian, multi-kategori, multi-cabang, multi-merek, harga min-maks) dan pengurutan. |
| 2 | `resources/js/components/ProductCard.tsx` | Buat Baru | Kartu produk *scannable* lengkap dengan badge kategori, fallback gambar, 3 highlight specs, info cabang/garansi, harga tabular-nums, tombol Detail, dan toggle Compare. |
| 3 | `resources/js/components/ActiveFilterChips.tsx` | Buat Baru | Bilah indikator filter aktif di atas grid produk dengan tombol hapus individual, Reset Semua Filter, counter hasil, dan pengurutan. |
| 4 | `resources/js/components/FilterSidebar.tsx` | Buat Baru | Panel sidebar filter kiri *sticky* (kategori + counter, cabang label lengkap, merek dinamis, input harga min/maks dengan debounce 300ms & validasi konflik harga). |
| 5 | `resources/js/pages/catalog.tsx` | Modifikasi | Halaman katalog utama desktop-first (`280px` sidebar + grid produk kanan) dan komponen *Empty State* informatif saat hasil 0. |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Membuat Fungsi Utilitas Filter & Sortir (`resources/js/utils/filterProducts.ts`)
Fungsi murni ini bertugas memproses penyaringan dataset statis secara simultan tanpa *side-effects*.

**Instruksi:**
Buat berkas `resources/js/utils/filterProducts.ts`:

```typescript
import { Product, FilterState } from '@/types/catalog';
import { normalizeText } from '@/utils/formatters';

/**
 * Menyaring dan mengurutkan daftar produk berdasarkan FilterState aktif.
 */
export function filterProducts(products: Product[], filters: FilterState): Product[] {
  const {
    searchQuery,
    selectedCategories,
    selectedBranches,
    selectedBrands,
    minPrice,
    maxPrice,
    sortBy,
  } = filters;

  const normalizedQuery = normalizeText(searchQuery);

  // 1. Eksekusi Penyaringan Simultan
  const filtered = products.filter((product) => {
    // A. Filter Kata Kunci Pencarian (Search Query)
    if (normalizedQuery) {
      const matchName = normalizeText(product.name).includes(normalizedQuery);
      const matchBrand = normalizeText(product.brand).includes(normalizedQuery);
      const matchCat = normalizeText(product.category).includes(normalizedQuery);
      const matchSubCat = normalizeText(product.subCategory).includes(normalizedQuery);
      const matchSpecs = Object.values(product.specs).some((val) =>
        normalizeText(val).includes(normalizedQuery)
      );

      if (!matchName && !matchBrand && !matchCat && !matchSubCat && !matchSpecs) {
        return false;
      }
    }

    // B. Filter Kategori Ketat (AC-03)
    if (selectedCategories.length > 0) {
      if (!selectedCategories.includes(product.category)) {
        return false;
      }
    }

    // C. Filter Ketersediaan Cabang Toko (AC-04)
    if (selectedBranches.length > 0) {
      const hasBranch = selectedBranches.some((branch) =>
        product.branches.includes(branch)
      );
      if (!hasBranch) {
        return false;
      }
    }

    // D. Filter Merek (Brand)
    if (selectedBrands.length > 0) {
      if (!selectedBrands.includes(product.brand)) {
        return false;
      }
    }

    // E. Filter Rentang Harga (AC-05, TC-05)
    // Jika minPrice > maxPrice, kita tetap evaluasi rentang secara aman tanpa error
    const effectiveMin = minPrice !== null && minPrice > 0 ? minPrice : null;
    const effectiveMax = maxPrice !== null && maxPrice > 0 ? maxPrice : null;

    if (effectiveMin !== null && effectiveMax !== null && effectiveMin <= effectiveMax) {
      if (product.price < effectiveMin || product.price > effectiveMax) {
        return false;
      }
    } else {
      if (effectiveMin !== null && product.price < effectiveMin) {
        return false;
      }
      if (effectiveMax !== null && product.price > effectiveMax) {
        return false;
      }
    }

    return true;
  });

  // 2. Eksekusi Pengurutan (Sorting)
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.price - b.price;
    }
    if (sortBy === 'price-desc') {
      return b.price - a.price;
    }
    // Default: 'relevance' (berdasarkan ID atau urutan asli)
    return a.id - b.id;
  });
}

/**
 * Menghitung jumlah produk per kategori dari dataset
 */
export function getCategoryCounts(products: Product[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const product of products) {
    counts[product.category] = (counts[product.category] || 0) + 1;
  }
  return counts;
}

/**
 * Mengambil daftar merek unik yang tersedia di dataset
 */
export function getUniqueBrands(products: Product[]): string[] {
  const brands = Array.from(new Set(products.map((p) => p.brand)));
  return brands.sort((a, b) => a.localeCompare(b));
}
```

---

### Langkah 2: Membuat Komponen Kartu Produk (`resources/js/components/ProductCard.tsx`)
Komponen ini memenuhi spesifikasi anatomi `DESIGN-SYS.md` Sec 4.3 dan kriteria **AC-07**, **AC-09**, **AC-10**.

**Instruksi:**
Buat berkas `resources/js/components/ProductCard.tsx`:

```tsx
import React from 'react';
import { Link } from '@inertiajs/react';
import { Product } from '@/types/catalog';
import { formatRupiah } from '@/utils/formatters';
import { useCatalog } from '@/context/CatalogContext';
import { ProductImageFallback } from '@/components/ProductImageFallback';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isComparing, addToCompare } = useCatalog();
  const comparing = isComparing(product.id);

  return (
    <div
      className={`group flex flex-col justify-between bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 overflow-hidden ${
        comparing
          ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-indigo-100'
          : 'border-slate-200/90 hover:border-blue-300'
      }`}
    >
      {/* 1. Area Gambar (Aspect Ratio 4:3) */}
      <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
        {/* Badge Kategori */}
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-white/95 backdrop-blur-sm text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-sm border border-slate-200/60">
            {product.category}
          </span>
        </div>

        {/* Fallback Image */}
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <ProductImageFallback
            src={product.imageUrl}
            alt={product.name}
            category={product.category}
            className="w-full h-full"
            imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          />
        </Link>
      </div>

      {/* 2. Area Konten & Spesifikasi */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Brand Tag */}
        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
          {product.brand}
        </span>

        {/* Nama Produk (Maks 2 Baris) */}
        <Link
          href={`/product/${product.slug}`}
          className="text-sm font-semibold text-slate-900 line-clamp-2 mt-1 leading-snug group-hover:text-blue-700 transition-colors"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* 3 Highlight Specs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.highlightSpecs.map((spec, index) => (
            <span
              key={index}
              className="inline-flex items-center text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
            >
              {spec}
            </span>
          ))}
        </div>

        {/* Info Cabang & Garansi Jujur (AC-09) */}
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          {/* Cabang */}
          <div className="flex items-center gap-1.5 text-slate-600">
            <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">
              Tersedia di <strong className="font-semibold text-slate-700">{product.branches.length}</strong> cabang
            </span>
          </div>

          {/* Garansi */}
          <div className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className={`truncate ${product.warranty ? 'text-slate-600' : 'text-slate-400 italic'}`}>
              {product.warranty ? product.warranty.split('+')[0].trim() : 'Garansi belum dicantumkan'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Footer Kartu (Harga & Tombol Aksi) */}
      <div className="p-4 pt-0 mt-auto space-y-3">
        {/* Harga Rupiah */}
        <div className="pt-2">
          <p className="text-base font-extrabold tabular-nums text-slate-900">
            {formatRupiah(product.price)}
          </p>
        </div>

        {/* Dua Tombol Sejajar: Detail & + Bandingkan */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="w-full text-center py-2 px-3 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors"
          >
            Detail
          </Link>

          <button
            type="button"
            onClick={() => addToCompare(product.id)}
            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
              comparing
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {comparing ? (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
                <span>Dibandingkan</span>
              </>
            ) : (
              <>
                <span>+ Bandingkan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
```

---

### Langkah 3: Membuat Komponen Chip Filter Aktif & Sortir (`resources/js/components/ActiveFilterChips.tsx`)
Komponen ini memenuhi spesifikasi **AC-06** untuk menampilkan chip filter aktif, counter total item, opsi sortir, dan tombol **Reset Semua Filter**.

**Instruksi:**
Buat berkas `resources/js/components/ActiveFilterChips.tsx`:

```tsx
import React from 'react';
import { useCatalog } from '@/context/CatalogContext';
import { SortOption } from '@/types/catalog';
import { formatRupiah } from '@/utils/formatters';

interface ActiveFilterChipsProps {
  totalResults: number;
}

export const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({ totalResults }) => {
  const {
    filters,
    removeFilterChip,
    resetFilters,
    setSortBy,
  } = useCatalog();

  const {
    searchQuery,
    selectedCategories,
    selectedBranches,
    selectedBrands,
    minPrice,
    maxPrice,
    sortBy,
  } = filters;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategories.length > 0 ||
    selectedBranches.length > 0 ||
    selectedBrands.length > 0 ||
    minPrice !== null ||
    maxPrice !== null;

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
      {/* Baris Atas: Informasi Hasil & Kontrol Sortir */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Produk
          </h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 tabular-nums">
            {totalResults} produk ditemukan
          </span>
        </div>

        {/* Kontrol Pengurutan (Sortir) */}
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="sort-select" className="text-slate-500 font-medium shrink-0">
            Urutkan:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none cursor-pointer transition-colors"
          >
            <option value="relevance">Paling Relevan</option>
            <option value="price-asc">Harga: Rendah ke Tinggi</option>
            <option value="price-desc">Harga: Tinggi ke Rendah</option>
          </select>
        </div>
      </div>

      {/* Baris Bawah: Filter Chips Aktif */}
      {hasActiveFilters && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Filter Aktif:</span>

          {/* Kata Kunci */}
          {searchQuery.trim() && (
            <span className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg">
              <span>Cari: "{searchQuery}"</span>
              <button
                type="button"
                onClick={() => removeFilterChip('category', '') /* Menggunakan setSearchQuery via reset/clear */}
                className="hover:text-blue-900 ml-0.5"
                aria-label="Hapus filter pencarian"
              >
                ×
              </button>
            </span>
          )}

          {/* Kategori */}
          {selectedCategories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg"
            >
              <span>{cat}</span>
              <button
                type="button"
                onClick={() => removeFilterChip('category', cat)}
                className="hover:text-slate-900 ml-0.5 text-slate-400 hover:text-slate-600"
                aria-label={`Hapus filter kategori ${cat}`}
              >
                ×
              </button>
            </span>
          ))}

          {/* Cabang */}
          {selectedBranches.map((branch) => {
            // Sederhanakan label cabang untuk chip agar rapi
            const shortBranch = branch.replace('Calosa ', '');
            return (
              <span
                key={branch}
                className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg"
              >
                <span>Cabang: {shortBranch}</span>
                <button
                  type="button"
                  onClick={() => removeFilterChip('branch', branch)}
                  className="hover:text-emerald-900 ml-0.5 text-emerald-500 hover:text-emerald-700"
                  aria-label={`Hapus filter cabang ${branch}`}
                >
                  ×
                </button>
              </span>
            );
          })}

          {/* Merek */}
          {selectedBrands.map((brand) => (
            <span
              key={brand}
              className="inline-flex items-center gap-1 text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-lg"
            >
              <span>Merek: {brand}</span>
              <button
                type="button"
                onClick={() => removeFilterChip('brand', brand)}
                className="hover:text-indigo-900 ml-0.5 text-indigo-400 hover:text-indigo-600"
                aria-label={`Hapus filter merek ${brand}`}
              >
                ×
              </button>
            </span>
          ))}

          {/* Rentang Harga */}
          {(minPrice !== null || maxPrice !== null) && (
            <span className="inline-flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg tabular-nums">
              <span>
                Harga:{' '}
                {minPrice !== null ? formatRupiah(minPrice) : 'Rp 0'} -{' '}
                {maxPrice !== null ? formatRupiah(maxPrice) : 'Tak Terbatas'}
              </span>
              <button
                type="button"
                onClick={() => {
                  removeFilterChip('minPrice');
                  removeFilterChip('maxPrice');
                }}
                className="hover:text-amber-950 ml-0.5 text-amber-500 hover:text-amber-700"
                aria-label="Hapus filter rentang harga"
              >
                ×
              </button>
            </span>
          )}

          {/* Tombol Reset Semua */}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline ml-1"
          >
            Reset Semua Filter
          </button>
        </div>
      )}
    </div>
  );
};

export default ActiveFilterChips;
```

---

### Langkah 4: Membuat Komponen Sidebar Filter (`resources/js/components/FilterSidebar.tsx`)
Komponen ini mencakup:
1. Pemisahan kategori ketat (**AC-03**) dengan jumlah item per kategori.
2. Label cabang lengkap dan jelas (**AC-04**).
3. Checkbox merek dinamis dari data produk.
4. Input harga minimum & maksimum eksplisit (**AC-05**) dengan prefiks `Rp`, debounce 300ms, serta penanganan validasi konflik harga ramah pengguna (**TC-05**).

**Instruksi:**
Buat berkas `resources/js/components/FilterSidebar.tsx`:

```tsx
import React, { useState, useEffect } from 'react';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCategory, StoreBranch } from '@/types/catalog';
import { PRODUCTS, BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA } from '@/data/products';
import { getCategoryCounts, getUniqueBrands } from '@/utils/filterProducts';

const CATEGORIES: ProductCategory[] = [
  'Laptop',
  'Komponen PC',
  'Aksesoris',
  'Tablet & Wearable',
];

const BRANCHES: { id: StoreBranch; label: string; location: string }[] = [
  {
    id: BRANCH_PUSAAT,
    label: 'Calosa Malang - Pusat',
    location: 'Jl. Mayjen Panjaitan',
  },
  {
    id: BRANCH_SUHAT,
    label: 'Calosa Malang - Soekarno Hatta',
    location: 'Kawasan Bisnis Soekarno Hatta',
  },
  {
    id: BRANCH_SURABAYA,
    label: 'Calosa Surabaya - Hi-Tech Mall',
    location: 'Kusuma Bangsa, Hi-Tech Mall',
  },
];

export const FilterSidebar: React.FC = () => {
  const {
    filters,
    toggleCategory,
    toggleBranch,
    toggleBrand,
    setMinPrice,
    setMaxPrice,
    resetFilters,
  } = useCatalog();

  // Hitung jumlah produk per kategori dari dataset
  const categoryCounts = getCategoryCounts(PRODUCTS);
  const uniqueBrands = getUniqueBrands(PRODUCTS);

  // Input State Lokal untuk Debounce Harga (300ms)
  const [localMinPrice, setLocalMinPrice] = useState<string>(
    filters.minPrice !== null ? String(filters.minPrice) : ''
  );
  const [localMaxPrice, setLocalMaxPrice] = useState<string>(
    filters.maxPrice !== null ? String(filters.maxPrice) : ''
  );

  // Sinkronkan kembali jika reset dari luar
  useEffect(() => {
    setLocalMinPrice(filters.minPrice !== null ? String(filters.minPrice) : '');
  }, [filters.minPrice]);

  useEffect(() => {
    setLocalMaxPrice(filters.maxPrice !== null ? String(filters.maxPrice) : '');
  }, [filters.maxPrice]);

  // Efek Debounce 300ms untuk input harga
  useEffect(() => {
    const timer = setTimeout(() => {
      const parsedMin = localMinPrice ? parseInt(localMinPrice, 10) : null;
      setMinPrice(!isNaN(parsedMin as number) ? parsedMin : null);
    }, 300);
    return () => clearTimeout(timer);
  }, [localMinPrice]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const parsedMax = localMaxPrice ? parseInt(localMaxPrice, 10) : null;
      setMaxPrice(!isNaN(parsedMax as number) ? parsedMax : null);
    }, 300);
    return () => clearTimeout(timer);
  }, [localMaxPrice]);

  // Validasi Konflik Harga (TC-05): minPrice > maxPrice
  const minVal = parseInt(localMinPrice, 10);
  const maxVal = parseInt(localMaxPrice, 10);
  const isPriceConflict = !isNaN(minVal) && !isNaN(maxVal) && minVal > maxVal;

  const handleSwapPrice = () => {
    setLocalMinPrice(String(maxVal));
    setLocalMaxPrice(String(minVal));
  };

  const handleNumericInput = (val: string, setter: (v: string) => void) => {
    // Hanya simpan karakter digit
    const cleaned = val.replace(/\D/g, '');
    setter(cleaned);
  };

  const hasActiveFilter =
    filters.selectedCategories.length > 0 ||
    filters.selectedBranches.length > 0 ||
    filters.selectedBrands.length > 0 ||
    filters.minPrice !== null ||
    filters.maxPrice !== null;

  return (
    <aside className="w-full lg:w-[280px] shrink-0 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-6 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
        {/* Header Filter */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <h3 className="text-sm font-bold text-slate-900">Filter Katalog</h3>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
            >
              Reset
            </button>
          )}
        </div>

        {/* 1. Filter Kategori Ketat (AC-03) */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Kategori Produk
          </h4>
          <div className="space-y-2">
            {CATEGORIES.map((cat) => {
              const isChecked = filters.selectedCategories.includes(cat);
              const count = categoryCounts[cat] || 0;

              return (
                <label
                  key={cat}
                  className="flex items-center justify-between text-xs font-medium text-slate-700 hover:text-blue-700 cursor-pointer group select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer transition-colors"
                    />
                    <span className={isChecked ? 'font-bold text-blue-700' : ''}>
                      {cat}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 group-hover:text-blue-600 tabular-nums">
                    ({count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* 2. Filter Ketersediaan Cabang Toko (AC-04) */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Ketersediaan Cabang
          </h4>
          <div className="space-y-2.5">
            {BRANCHES.map((branch) => {
              const isChecked = filters.selectedBranches.includes(branch.id);

              return (
                <label
                  key={branch.id}
                  className="flex items-start gap-2.5 text-xs text-slate-700 hover:text-blue-700 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleBranch(branch.id)}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer shrink-0"
                  />
                  <div className="flex flex-col">
                    <span className={`font-medium ${isChecked ? 'font-bold text-blue-700' : ''}`}>
                      {branch.label}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {branch.location}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* 3. Filter Merek (Brand) */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Merek
          </h4>
          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {uniqueBrands.map((brand) => {
              const isChecked = filters.selectedBrands.includes(brand);
              return (
                <label
                  key={brand}
                  className="flex items-center gap-2.5 text-xs font-medium text-slate-700 hover:text-blue-700 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className={isChecked ? 'font-bold text-blue-700' : ''}>
                    {brand}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* 4. Filter Rentang Harga (AC-05, TC-05) */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Rentang Harga
          </h4>

          <div className="space-y-2.5">
            {/* Harga Minimum */}
            <div>
              <label htmlFor="min-price" className="text-[11px] font-semibold text-slate-600 block mb-1">
                Harga Minimum
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400 pointer-events-none">
                  Rp
                </span>
                <input
                  id="min-price"
                  type="text"
                  inputMode="numeric"
                  value={localMinPrice}
                  onChange={(e) => handleNumericInput(e.target.value, setLocalMinPrice)}
                  placeholder="0"
                  className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Harga Maksimum */}
            <div>
              <label htmlFor="max-price" className="text-[11px] font-semibold text-slate-600 block mb-1">
                Harga Maksimum
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400 pointer-events-none">
                  Rp
                </span>
                <input
                  id="max-price"
                  type="text"
                  inputMode="numeric"
                  value={localMaxPrice}
                  onChange={(e) => handleNumericInput(e.target.value, setLocalMaxPrice)}
                  placeholder="Tak Terbatas"
                  className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Validasi Konflik Harga Ramah Pengguna (TC-05) */}
            {isPriceConflict && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 space-y-1">
                <p className="font-semibold">Perhatian:</p>
                <p>Harga minimum melebihi harga maksimum.</p>
                <button
                  type="button"
                  onClick={handleSwapPrice}
                  className="text-xs font-bold text-amber-900 underline hover:text-amber-950 block"
                >
                  Tukar Nilai Otomatis &rarr;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
```

---

### Langkah 5: Mengintegrasikan Halaman Utama Katalog (`resources/js/pages/catalog.tsx`)
Satukan `FilterSidebar`, `ActiveFilterChips`, `ProductCard`, serta implementasikan *Empty State* informatif ketika hasil filter `0` (**AC-12**).

**Instruksi:**
Perbarui isi berkas `resources/js/pages/catalog.tsx`:

```tsx
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { PRODUCTS } from '@/data/products';
import { filterProducts } from '@/utils/filterProducts';
import { useCatalog } from '@/context/CatalogContext';
import { FilterSidebar } from '@/components/FilterSidebar';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { ProductCard } from '@/components/ProductCard';

interface CatalogPageProps {
  initialQuery?: string;
}

const CatalogContent: React.FC = () => {
  const { filters, resetFilters } = useCatalog();

  // Eksekusi penyaringan & pengurutan realtime
  const filteredProducts = useMemo(() => {
    return filterProducts(PRODUCTS, filters);
  }, [filters]);

  return (
    <div className="w-full">
      {/* Banner Sederhana Desktop */}
      <div className="mb-6 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Calosa Laptop & Gadget Store
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">
            Katalog Produk & Komponen Resmi
          </h1>
          <p className="text-sm text-blue-100/90 mt-1 max-w-xl">
            Temukan laptop unggulan, suku cadang PC bergaransi, aksesoris, dan tablet dengan stok terverifikasi di Malang dan Surabaya.
          </p>
        </div>
      </div>

      {/* Desktop-First Layout: Sidebar Kiri (280px) + Konten Kanan (Grid) */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* 1. Sidebar Filter Kiri */}
        <FilterSidebar />

        {/* 2. Area Grid Produk & Chips Kanan */}
        <div className="flex-1 w-full space-y-6">
          {/* Active Filter Chips & Bar Sortir */}
          <ActiveFilterChips totalResults={filteredProducts.length} />

          {/* Grid Produk atau Empty State */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty State Informatif (AC-12) */
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto space-y-4 my-8 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">
                  Tidak Ada Produk yang Sesuai
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Tidak ada produk yang memenuhi kombinasi filter atau kata kunci pencarian Anda saat ini.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  Reset Semua Filter
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Catalog({ initialQuery }: CatalogPageProps) {
  return (
    <StoreLayout initialQuery={initialQuery}>
      <Head title="Katalog Produk Laptop & Gadget" />
      <CatalogContent />
    </StoreLayout>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Fase 3

Sebelum menyatakan Fase 3 selesai dan siap melanjutkan ke Fase 4, lakukan pemeriksaan berikut:

- [ ] **Pemeriksaan Strict TypeScript:**
  Jalankan di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Tidak ada error TypeScript (`Zero TypeScript Errors`).
- [ ] **Verifikasi AC-03 (Pemisahan Kategori Ketat):**
  * Pilih filter `Laptop` $\rightarrow$ hanya 4 laptop yang muncul; tidak ada komponen PC, aksesoris, atau smartwatch yang tercampur.
  * Pilih filter `Tablet & Wearable` $\rightarrow$ hanya tablet dan smartwatch/band yang muncul.
- [ ] **Verifikasi AC-04 (Kejelasan Label Cabang Toko):**
  * Seluruh opsi cabang di sidebar memiliki label lokasi lengkap (`Calosa Malang - Pusat (Jl. Mayjen Panjaitan)`, `Calosa Malang - Soekarno Hatta`, `Calosa Surabaya - Hi-Tech Mall`).
- [ ] **Verifikasi AC-05 & TC-05 (Input Rentang Harga & Validasi Konflik):**
  * Input `Harga Minimum` dan `Harga Maksimum` berlabel eksplisit dengan prefiks `Rp`.
  * Masukkan angka `20000000` di Harga Minimum dan `5000000` di Harga Maksimum $\rightarrow$ muncul pesan peringatan ramah *"Harga minimum melebihi harga maksimum"* beserta tombol *"Tukar Nilai Otomatis"*.
- [ ] **Verifikasi AC-06 (Filter Realtime & Active Chips):**
  * Mencentang kategori/cabang/merek langsung memperbarui grid seketika tanpa perlu menekan tombol submit.
  * Muncul chip filter aktif di atas grid; mengklik tanda `×` pada chip menghapus filter tersebut; mengklik `Reset Semua Filter` mengembalikan seluruh katalog ke kondisi awal.
- [ ] **Verifikasi AC-07 (Kartu Katalog Scannable):**
  * Setiap kartu memiliki gambar rasio 4:3 (atau placeholder), badge kategori, merek, judul 2 baris, 3 highlight specs, ketersediaan cabang, status garansi, harga Rupiah tabular-nums, tombol `Detail`, dan tombol toggle `+ Bandingkan`.
- [ ] **Verifikasi AC-12 (Empty State):**
  * Buat filter yang tidak menghasilkan produk (misal ketik kata kunci acak `"xyz123"` atau rentang harga `100000000`) $\rightarrow$ tampil *Empty State* informatif dengan tombol `Reset Semua Filter`.
- [ ] **Verifikasi TC-07 (Desktop-First Layout):**
  * Buka viewport ukuran `1280x800` $\rightarrow$ tata letak sidebar `280px` kiri dan grid produk kanan tersaji rapi tanpa ada *horizontal scroll*.
