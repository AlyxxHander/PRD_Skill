import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { PRODUCTS } from '@/data/products';
import { filterProducts } from '@/utils/filterProducts';
import { useCatalog } from '@/context/CatalogContext';
import { FilterSidebar } from '@/components/FilterSidebar';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { ProductCard } from '@/components/ProductCard';
import Pagination from '@/components/Pagination';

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
        <div className="mb-6 bg-linear-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
    </>
  );
}