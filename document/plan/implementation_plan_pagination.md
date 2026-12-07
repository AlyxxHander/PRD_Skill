# Rencana Implementasi: Client-Side Pagination Katalog Produk (12 Produk per Halaman)

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Arsitektur:** Client-Side Static Data (`resources/js/data/products.ts` — *Zero-Database Mandate*)  
**Target Optimal:** **12 produk per halaman** (`ITEMS_PER_PAGE = 12`)

---

## 1. Tujuan & Latar Belakang

Dengan berkembangnya jumlah data produk statis menjadi **26 produk** (15 kategori), menampilkan seluruh produk sekaligus dalam satu halaman panjang membuat pengguna harus melakukan *scrolling* berlebihan dan mengurangi kenyamanan pemindaian (*scannability*).

Implementasi **Client-Side Pagination** pada React bertujuan untuk:
1. Membatasi tampilan *grid* katalog menjadi **12 produk per halaman** (selaras dengan grid desktop 3 kolom $\times$ 4 baris pada `xl` atau 4 kolom $\times$ 3 baris pada `2xl`).
2. Menjaga respons instan (`0ms` latensi jaringan) karena pemotongan data (*slicing*) dilakukan langsung di memori klien dari hasil `filterProducts()`.
3. Mencegah *bug* halaman kosong saat pengguna mengubah filter/pencarian di halaman $\ge 2$ dengan mekanisme **Auto-Reset ke Halaman 1**.
4. Mempertahankan konsistensi desain Tailwind CSS (`DESIGN-SYS.md`) dan *strict TypeScript*.

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/types/catalog.ts` | Modifikasi | Menambahkan state `currentPage` dan handler `setCurrentPage` pada `CatalogContextType` (opsional jika dikelola global) atau cukup di level `CatalogContext` agar sinkron dengan reset filter. |
| 2 | `resources/js/context/CatalogContext.tsx` | Modifikasi | Menyimpan `currentPage` (default `1`) dan otomatis mereset `currentPage` menjadi `1` setiap kali filter, pencarian, atau pengurutan berubah. |
| 3 | `resources/js/components/Pagination.tsx` | Buat Baru | Komponen UI navigasi halaman (*Previous*, nomor halaman dengan *ellipsis* jika banyak, *Next*, serta info rentang item `"Menampilkan 1–12 dari 26 produk"`). |
| 4 | `resources/js/pages/catalog.tsx` | Modifikasi | Melakukan *slicing* `filteredProducts` sebanyak `12` item per halaman dan merender komponen `<Pagination />` di bawah *Product Grid*. |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Memperbarui Kontrak Tipe Data (`resources/js/types/catalog.ts`)
Tambahkan properti `currentPage` dan `setCurrentPage` ke dalam `CatalogContextType` agar kontrol halaman terhubung langsung dengan siklus hidup filter.

**Instruksi:**
Tambahkan baris berikut pada interface `CatalogContextType` di `resources/js/types/catalog.ts`:

```typescript
export interface CatalogContextType {
  // ... properti yang sudah ada

  // State Pagination
  currentPage: number;
  setCurrentPage: (page: number) => void;
}
```

---

### Langkah 2: Mengelola State Pagination & Auto-Reset di `resources/js/context/CatalogContext.tsx`
Jika pengguna berada di **Halaman 2** lalu mencentang filter kategori tertentu yang hanya memiliki 4 produk, aplikasi **wajib** otomatis kembali ke **Halaman 1** agar tidak menampilkan halaman kosong.

**Instruksi:**
Perbarui `resources/js/context/CatalogContext.tsx` dengan menambahkan `currentPage` dan meresetnya menjadi `1` pada setiap fungsi pengubah filter/pencarian/sortir:

```tsx
// Di dalam CatalogProvider:
const [currentPage, setCurrentPage] = useState<number>(1);

// Pastikan setiap mutasi filter/search/sort juga memanggil setCurrentPage(1):
const setSearchQuery = (query: string) => {
  setFilters((prev) => ({ ...prev, searchQuery: query }));
  setCurrentPage(1);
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
  setCurrentPage(1);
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
  setCurrentPage(1);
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
  setCurrentPage(1);
};

const setMinPrice = (price: number | null) => {
  setFilters((prev) => ({ ...prev, minPrice: price }));
  setCurrentPage(1);
};

const setMaxPrice = (price: number | null) => {
  setFilters((prev) => ({ ...prev, maxPrice: price }));
  setCurrentPage(1);
};

const setSortBy = (sort: SortOption) => {
  setFilters((prev) => ({ ...prev, sortBy: sort }));
  setCurrentPage(1);
};

const resetFilters = () => {
  setFilters({
    ...initialFilters,
    searchQuery: '',
  });
  setCurrentPage(1);
};

// Pada removeFilterChip, tambahkan juga:
setCurrentPage(1);
```

Dan sertakan `currentPage` serta `setCurrentPage` pada `CatalogContext.Provider value={{ ... }}`.

---

### Langkah 3: Membuat Komponen UI Pagination (`resources/js/components/Pagination.tsx`)
Komponen ini menampilkan:
1. Informasi jumlah item yang sedang tampil (`"Menampilkan 1–12 dari 26 produk"`, menggunakan `tabular-nums`).
2. Tombol navigasi **`Sebelumnya`**, daftar nomor halaman (dengan dukungan *ellipsis* `...` bila jumlah halaman $> 5$), dan **`Berikutnya`**.
3. Otomatis menggulir layar ke bagian atas daftar produk saat pengguna berpindah halaman.

**Instruksi:**
Buat berkas baru `resources/js/components/Pagination.tsx`:

```tsx
import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Menyusun daftar nomor halaman (mendukung ellipsis jika totalPages > 5)
  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];

    if (currentPage > 3) {
      pages.push('ellipsis');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis');
    }

    pages.push(totalPages);
    return pages;
  };

  const handlePageClick = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Navigasi halaman katalog"
      className="bg-white px-5 py-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      {/* Info Rentang Produk */}
      <p className="text-xs text-slate-600 tabular-nums">
        Menampilkan{' '}
        <span className="font-bold text-slate-900">
          {startItem}–{endItem}
        </span>{' '}
        dari <span className="font-bold text-slate-900">{totalItems}</span> produk
      </p>

      {/* Tombol Kontrol Halaman */}
      <div className="flex items-center gap-1.5">
        {/* Tombol Sebelumnya */}
        <button
          type="button"
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          aria-label="Halaman sebelumnya"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {/* Nomor Halaman */}
        <div className="flex items-center gap-1">
          {getPageNumbers().map((item, idx) =>
            item === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 py-1 text-xs font-medium text-slate-400 select-none"
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => handlePageClick(item)}
                aria-current={currentPage === item ? 'page' : undefined}
                className={`min-w-8.5 h-8.5 px-2.5 rounded-xl text-xs font-bold tabular-nums transition-all ${
                  currentPage === item
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

        {/* Tombol Berikutnya */}
        <button
          type="button"
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          aria-label="Halaman berikutnya"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
```

---

### Langkah 4: Mengintegrasikan Slicing & Pagination di `resources/js/pages/catalog.tsx`
Potong (*slice*) array `filteredProducts` menjadi maksimal **12 produk per halaman** sebelum dirender ke `ProductCard`, sambil tetap mengirimkan `filteredProducts.length` ke `ActiveFilterChips` agar total hasil filter yang ditampilkan tetap akurat.

**Instruksi:**
Perbarui `resources/js/pages/catalog.tsx`:

```tsx
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { PRODUCTS } from '@/data/products';
import { filterProducts } from '@/utils/filterProducts';
import { useCatalog } from '@/context/CatalogContext';
import { FilterSidebar } from '@/components/FilterSidebar';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { ProductCard } from '@/components/ProductCard';
import { Pagination } from '@/components/Pagination';

const ITEMS_PER_PAGE = 12;

export default function Catalog() {
  const { filters, resetFilters, currentPage, setCurrentPage } = useCatalog();

  // 1. Eksekusi penyaringan & pengurutan realtime
  const filteredProducts = useMemo(() => {
    return filterProducts(PRODUCTS, filters);
  }, [filters]);

  // 2. Hitung metadata pagination & potong data (12 produk per halaman)
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  return (
    <>
      <Head title="Katalog Produk Laptop & Gadget - Calosa Store" />

      <div className="w-full">
        {/* Banner Sederhana Desktop */}
        {/* ... (pertahankan banner yang sudah ada) ... */}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* 1. Sidebar Filter Kiri */}
          <FilterSidebar />

          {/* 2. Area Grid Produk, Chips, & Pagination Kanan */}
          <div className="flex-1 w-full space-y-6">
            {/* Total hasil tetap menggunakan filteredProducts.length */}
            <ActiveFilterChips totalResults={filteredProducts.length} />

            {paginatedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Komponen Pagination */}
                <Pagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredProducts.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPage}
                />
              </>
            ) : (
              /* Empty State Informatif (AC-12) */
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto space-y-4 my-8 shadow-sm">
                {/* ... (pertahankan empty state yang sudah ada) ... */}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Pagination

- [ ] **Pemeriksaan Strict TypeScript:**
  Jalankan `npx tsc --noEmit` (atau `npm run types:check`) $\rightarrow$ bebas error (`Zero TypeScript Errors`).
- [ ] **Verifikasi Jumlah Item per Halaman (26 Produk):**
  * Halaman 1 menampilkan **12 produk** (`1–12 dari 26 produk`).
  * Halaman 2 menampilkan **12 produk** (`13–24 dari 26 produk`).
  * Halaman 3 menampilkan **2 produk** (`25–26 dari 26 produk`), tombol `Berikutnya` nonaktif.
- [ ] **Verifikasi Auto-Reset saat Filter/Search Berubah:**
  * Pindah ke Halaman 2 atau 3, lalu centang salah satu kategori (misal `Notebook` yang berjumlah 4 produk) $\rightarrow$ aplikasi otomatis kembali ke **Halaman 1**, menampilkan 4 produk, dan menyembunyikan bar pagination karena hanya 1 halaman.
- [ ] **Verifikasi Empty State (`0` Produk):**
  * Masukkan filter yang menghasilkan `0` produk $\rightarrow$ pagination tidak muncul dan *Empty State* tetap tampil rapi.
- [ ] **Verifikasi Scroll & Navigasi:**
  * Klik nomor halaman / `Berikutnya` $\rightarrow$ halaman bergulir halus ke atas dan fitur `+ Bandingkan` tetap berfungsi sinkron lintas halaman.
