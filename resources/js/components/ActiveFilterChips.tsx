import React from 'react';
import { useCatalog } from '@/context/CatalogContext';
import { SortOption } from '@/types/catalog';
import { formatRupiah } from '@/utils/formatters';
import { RotateCw, X } from 'lucide-react';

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
    <div className="bg-white p-4 rounded-2xl border-2 border-slate-200/90 shadow-sm space-y-3">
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
                className="hover:text-blue-900 ml-0.5 cursor-pointer"
                aria-label="Hapus filter pencarian"
              >
                <X className="size-4" />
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
                className="ml-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={`Hapus filter kategori ${cat}`}
              >
                <X className="size-4" />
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
                  className="ml-0.5 text-emerald-500 hover:text-emerald-600 cursor-pointer"
                  aria-label={`Hapus filter cabang ${branch}`}
                >
                  <X className="size-4" />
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
                className="ml-0.5 text-indigo-400 hover:text-indigo-500 cursor-pointer"
                aria-label={`Hapus filter merek ${brand}`}
              >
                <X className="size-4" />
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
                className="ml-0.5 text-amber-500 hover:text-amber-600 cursor-pointer"
                aria-label="Hapus filter rentang harga"
              >
                <X className="size-4" />
              </button>
            </span>
          )}

          {/* Tombol Reset Semua */}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline ml-1 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <RotateCw className="size-4" />
              Reset Semua Filter
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default ActiveFilterChips;