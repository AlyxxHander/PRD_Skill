import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { CompareTable } from '@/components/CompareTable';
import { RotateCw } from 'lucide-react';

export default function Compare() {
  const { compareIds, clearCompare } = useCatalog();

  // Ambil data produk terpilih sesuai id yang tersimpan di compareIds
  const comparedProducts = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  return (
    <>
      <Head title="Perbandingan Produk - Calosa Store" />

      <div className="space-y-6">
        {/* Header Halaman Perbandingan */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Link href="/" className="hover:underline">
                Katalog
              </Link>
              <span>/</span>
              <span>Perbandingan Produk</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              Perbandingan Spesifikasi Produk
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Bandingkan fitur, ketersediaan cabang, garansi resmi, dan spesifikasi teknis hingga 3 produk secara berdampingan.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="px-4 py-2.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Ke Katalog</span>
            </Link>

            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="px-4 py-2.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <RotateCw className="size-4" />
                  Reset Semua
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Konten Utama: Tabel Perbandingan atau Empty State (AC-12) */}
        {comparedProducts.length > 0 ? (
          <CompareTable products={comparedProducts} />
        ) : (
          /* Empty State Informatif AC-12 */
          <div className="bg-white rounded-3xl border border-slate-200 p-12 sm:p-16 text-center max-w-xl mx-auto shadow-sm space-y-5 my-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">
                Belum Ada Produk yang Dipilih
              </h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Anda belum memilih produk untuk dibandingkan. Jelajahi katalog Calosa dan klik tombol <strong>"+ Bandingkan"</strong> pada kartu produk.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-700/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Jelajahi Katalog Produk</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}