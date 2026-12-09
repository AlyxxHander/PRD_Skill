import React, { useState, useEffect } from 'react';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCategory, StoreBranch } from '@/types/catalog';
import { PRODUCTS, BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA } from '@/data/products';
import { getCategoryCounts, getUniqueBrands } from '@/utils/filterProducts';
import { RotateCw, ChevronDown } from 'lucide-react';

const CATEGORIES: ProductCategory[] = [
  'Notebook',
  'Smartphone',
  'Printer',
  'Projector',
  'Flashdisk',
  'Tablet',
  'Webcam',
  'Smartwatch',
  'Accessories',
  'Mouse',
  'Keyboard',
  'Monitor',
  'Camera',
  'Keyboard Mouse',
  'Mousepad',
];

const BRANCHES: { id: StoreBranch; label: string; location: string }[] = [
  {
    id: BRANCH_PUSAAT,
    label: 'Calosa Laptop & Gadget Store Gajayana',
    location: 'Jl. Gajayana No.689, Dinoyo, Kec. Lowokwaru, Kota Malang',
  },
  {
    id: BRANCH_SUHAT,
    label: 'Calosa Laptop & Gadget Store Panjaitan',
    location: 'Jl. Mayjend Panjaitan No.111A, Penanggungan, Kec. Klojen, Kota Malang',
  },
  {
    id: BRANCH_SURABAYA,
    label: 'Calosa Laptop & Gadget Store Dharmahusada',
    location: 'Jl. Dharmahusada Indah No.17, Mulyorejo, Kota Surabaya',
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

  // State global dropdown untuk menampilkan/menyembunyikan seluruh filter
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Hitung jumlah produk per kategori dari dataset
  const categoryCounts = getCategoryCounts(PRODUCTS);
  const uniqueBrands = getUniqueBrands(PRODUCTS);

  // Helper: Format string digit menjadi pemisah ribuan titik (10000000 -> 10.000.000)
  const formatThousands = (val: string): string => {
    const digits = val.replace(/\D/g, '');
    if (!digits) return '';
    // Hapus nol di depan kecuali jika nilainya memang '0'
    const normalized = digits.replace(/^0+(?=\d)/, '');
    return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  // Input State Lokal untuk Debounce Harga (300ms)
  const [localMinPrice, setLocalMinPrice] = useState<string>(
    filters.minPrice !== null ? formatThousands(String(filters.minPrice)) : ''
  );
  const [localMaxPrice, setLocalMaxPrice] = useState<string>(
    filters.maxPrice !== null ? formatThousands(String(filters.maxPrice)) : ''
  );

  // Sinkronkan kembali jika reset atau berubah dari luar (misal dari URL / filter chip)
  useEffect(() => {
    setLocalMinPrice(
      filters.minPrice !== null ? formatThousands(String(filters.minPrice)) : ''
    );
  }, [filters.minPrice]);

  useEffect(() => {
    setLocalMaxPrice(
      filters.maxPrice !== null ? formatThousands(String(filters.maxPrice)) : ''
    );
  }, [filters.maxPrice]);

  // Efek Debounce 300ms untuk input harga
  useEffect(() => {
    const timer = setTimeout(() => {
      const rawDigits = localMinPrice.replace(/\D/g, '');
      const parsedMin = rawDigits ? parseInt(rawDigits, 10) : null;
      const normalizedMin = parsedMin !== null && !isNaN(parsedMin) ? parsedMin : null;
      if (normalizedMin !== filters.minPrice) {
        setMinPrice(normalizedMin);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localMinPrice, filters.minPrice]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const rawDigits = localMaxPrice.replace(/\D/g, '');
      const parsedMax = rawDigits ? parseInt(rawDigits, 10) : null;
      const normalizedMax = parsedMax !== null && !isNaN(parsedMax) ? parsedMax : null;
      if (normalizedMax !== filters.maxPrice) {
        setMaxPrice(normalizedMax);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localMaxPrice, filters.maxPrice]);

  // Validasi Konflik Harga (TC-05): minPrice > maxPrice
  const minVal = parseInt(localMinPrice.replace(/\D/g, ''), 10);
  const maxVal = parseInt(localMaxPrice.replace(/\D/g, ''), 10);
  const isPriceConflict = !isNaN(minVal) && !isNaN(maxVal) && minVal > maxVal;

  const handleSwapPrice = () => {
    setLocalMinPrice(formatThousands(String(maxVal)));
    setLocalMaxPrice(formatThousands(String(minVal)));
  };

  const handleNumericInput = (val: string, setter: (v: string) => void) => {
    setter(formatThousands(val));
  };

  // Hitung total filter yang sedang aktif (ditampilkan sebagai badge saat filter ditutup)
  const activeFilterCount =
    filters.selectedCategories.length +
    filters.selectedBranches.length +
    filters.selectedBrands.length +
    (filters.minPrice !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0);

  const hasActiveFilter = activeFilterCount > 0;

  return (
    <aside className="w-full lg:w-70 shrink-0 space-y-6">
      <div className="bg-white rounded-2xl border-2 border-slate-200/90 p-5 shadow-sm sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
        {/* Header Filter + Global Dropdown Trigger */}
        <div
          className={`flex items-center justify-between ${isOpen ? 'pb-3 border-b border-slate-100' : ''
            }`}
        >
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="catalog-filter-body"
            className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none"
          >
            <svg
              className="w-4 h-4 text-blue-700 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
              Filter Katalog
            </h3>
            {!isOpen && hasActiveFilter && (
              <span className="px-2 py-0.5 text-[11px] font-bold bg-blue-100 text-blue-700 rounded-full tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-red-600 hover:text-red-700 transition-colors hover:underline cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <RotateCw className="size-3.5" />
                  Reset
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-controls="catalog-filter-body"
              aria-label={isOpen ? 'Sembunyikan filter' : 'Tampilkan filter'}
              title={isOpen ? 'Sembunyikan filter' : 'Tampilkan filter'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronDown
                className={`size-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'
                  }`}
              />
            </button>
          </div>
        </div>

        {/* Isi Keseluruhan Filter (Tampil / Sembunyi berdasarkan state isOpen) */}
        {isOpen && (
          <div id="catalog-filter-body" className="pt-5 space-y-6">
            {/* 1. Filter Kategori Ketat (AC-03) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Kategori Produk
              </h4>
              <div className="gap-1.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 pl-1">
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
              <div className="space-y-2.5 pl-1">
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
                        <span
                          className={`font-medium ${isChecked ? 'font-bold text-blue-700' : ''
                            }`}
                        >
                          {branch.label}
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
              <div className="space-y-2 max-h-70 overflow-y-auto pl-1 grid grid-cols-1 md:grid-cols-2">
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

              <div className="space-y-2.5 pl-1">
                {/* Harga Minimum */}
                <div>
                  <label
                    htmlFor="min-price"
                    className="text-[11px] font-semibold text-slate-600 block mb-1"
                  >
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
                  <label
                    htmlFor="max-price"
                    className="text-[11px] font-semibold text-slate-600 block mb-1"
                  >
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
        )}
      </div>
    </aside>
  );
};

export default FilterSidebar;