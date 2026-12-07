import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { ProductImageFallback } from '@/components/ProductImageFallback';
import { formatRupiah } from '@/utils/formatters';
import { RotateCw } from 'lucide-react';

export const FloatingCompareBar: React.FC = () => {
  const { compareIds, removeFromCompare, clearCompare } = useCatalog();
  const { url } = usePage();

  // Sembunyikan floating bar jika sedang di halaman compare atau tidak ada produk yang dibandingkan
  if (url === '/compare' || compareIds.length === 0) {
    return null;
  }

  // Ambil data produk terpilih sesuai urutan compareIds
  const selectedProducts = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const totalSlots = 3;

  return (
    <aside
      aria-label="Bilah Perbandingan Mengambang"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-4xl bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-slate-700/80 p-3 sm:p-4 z-40 transition-all duration-300 ease-out animate-in slide-in-from-bottom-5"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Sisi Kiri: 3 Slot Produk Perbandingan */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-1 w-full sm:w-auto">
          {Array.from({ length: totalSlots }).map((_, index) => {
            const product = selectedProducts[index];

            if (product) {
              return (
                <div
                  key={product.id}
                  className="relative flex items-center gap-2 p-1.5 sm:p-2 bg-slate-800/90 rounded-xl border border-slate-700 group overflow-hidden"
                >
                  <ProductImageFallback
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 border border-slate-700/60"
                  />
                  <div className="flex-1 min-w-0 pr-4 sm:pr-5">
                    <p className="text-[11px] sm:text-xs font-semibold text-white truncate" title={product.name}>
                      {product.name}
                    </p>
                    <p className="text-[10px] sm:text-[11px] font-bold text-blue-400 tabular-nums">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                  {/* Tombol Hapus per slot */}
                  <button
                    type="button"
                    onClick={() => removeFromCompare(product.id)}
                    className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 p-1 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-md transition-colors"
                    title={`Hapus ${product.name} dari perbandingan`}
                    aria-label={`Hapus ${product.name}`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              );
            }

            // Slot Kosong (Placeholder)
            return (
              <div
                key={`empty-slot-${index}`}
                className="flex items-center justify-center p-2 sm:p-2.5 rounded-xl border-2 border-dashed border-slate-700/80 text-slate-500 bg-slate-800/30 text-center"
              >
                <span className="text-[10px] sm:text-xs font-medium">
                  + Slot {index + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Sisi Kanan: Aksi Reset & Tombol Utama Bandingkan */}
        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs font-medium text-red-600 hover:text-red-700 transition-colors underline-offset-4 hover:underline px-2 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <RotateCw className="size-4" />
              Reset
            </div>
          </button>

          <Link
            href="/compare"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Bandingkan</span>
            <span className="px-1.5 py-0.5 rounded-full bg-blue-800 text-white text-[10px] font-extrabold tabular-nums">
              {compareIds.length}/3
            </span>
            <span>&rarr;</span>
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default FloatingCompareBar;