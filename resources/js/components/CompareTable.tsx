import React, { useState, useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { Product } from '@/types/catalog';
import { formatRupiah } from '@/utils/formatters';
import { ProductImageFallback } from '@/components/ProductImageFallback';
import { useCatalog } from '@/context/CatalogContext';

interface CompareTableProps {
  products: Product[];
}

export const CompareTable: React.FC<CompareTableProps> = ({ products }) => {
  const { removeFromCompare } = useCatalog();
  const [highlightDifferences, setHighlightDifferences] = useState<boolean>(false);

  // 1. Kumpulkan seluruh atribut spesifikasi unik dari seluruh produk terpilih (TC-04)
  const allSpecKeys = useMemo(() => {
    const keysSet = new Set<string>();
    for (const product of products) {
      Object.keys(product.specs).forEach((k) => keysSet.add(k));
    }
    return Array.from(keysSet);
  }, [products]);

  // Fungsi helper untuk memeriksa apakah baris spesifikasi memiliki nilai berbeda antarproduk
  const isSpecDifferent = (key: string): boolean => {
    if (products.length <= 1) return false;
    const firstVal = products[0]?.specs[key] || '—';
    return products.some((p) => (p.specs[key] || '—') !== firstVal);
  };

  const isPriceDifferent = (): boolean => {
    if (products.length <= 1) return false;
    return products.some((p) => p.price !== products[0].price);
  };

  const isWarrantyDifferent = (): boolean => {
    if (products.length <= 1) return false;
    return products.some((p) => (p.warranty || '—') !== (products[0].warranty || '—'));
  };

  return (
    <div className="space-y-4">
      {/* Kontrol Baris Atas: Toggle Switch "Soroti Perbedaan" */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Opsi Tampilan:
          </span>
          <span className="text-xs font-medium text-slate-700">
            Menampilkan perbandingan <strong>{products.length}</strong> produk
          </span>
        </div>

        {/* Toggle Switch Soroti Perbedaan */}
        <label className="inline-flex items-center gap-3 cursor-pointer select-none">
          <span className="text-xs font-bold text-slate-700">
            Soroti Perbedaan
          </span>
          <div className="relative">
            <input
              type="checkbox"
              checked={highlightDifferences}
              onChange={(e) => setHighlightDifferences(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </div>
        </label>
      </div>

      {/* Tabel Komparasi Horizontal dengan Kolom Kiri Sticky */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-175">
            {/* Header Produk (Maksimal 3 Kolom + 1 Slot Kosong jika < 3) */}
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="sticky left-0 bg-slate-50/95 backdrop-blur-sm p-5 w-56 sm:w-64 z-20 border-r border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Parameter Produk
                </th>

                {products.map((product) => (
                  <th key={product.id} className="p-5 w-72 sm:w-80 min-w-65 align-top border-r border-slate-100 last:border-r-0">
                    <div className="space-y-3">
                      {/* Tombol Hapus & Kategori */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {product.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(product.id)}
                          className="text-xs font-semibold text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors cursor-pointer"
                          title="Hapus dari perbandingan"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Hapus</span>
                        </button>
                      </div>

                      {/* Foto Produk */}
                      <div className="aspect-4/3 w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                        <ProductImageFallback
                          src={product.imageUrl}
                          alt={product.name}
                          category={product.category}
                          className="w-full h-full"
                          imgClassName="w-full h-full object-cover"
                        />
                      </div>

                      {/* Nama & Merek */}
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                          {product.brand}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug mt-0.5">
                          {product.name}
                        </h3>
                      </div>

                      {/* Tombol Ke Halaman Detail */}
                      <div>
                        <Link
                          href={`/product/${product.slug}`}
                          className="inline-block w-full py-2 px-3 text-center text-xs font-semibold bg-white hover:bg-blue-100/50 text-slate-700 border-2 border-slate-200 rounded-xl transition-colors"
                        >
                          Lihat Detail Lengkap &rarr;
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}

                {/* Slot Tambah Produk Pembanding jika < 3 */}
                {products.length < 3 && (
                  <th className="p-5 w-72 sm:w-80 min-w-65 align-middle text-center bg-slate-50/30">
                    <div className="p-6 border-2 border-dashed border-slate-300 rounded-2xl space-y-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-800">
                          Tambah Produk Pembanding
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Slot pembanding ({products.length + 1}/3) masih kosong.
                        </p>
                      </div>
                      <Link
                        href="/"
                        className="inline-block px-4 py-2 bg-slate-900 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
                      >
                        Pilih dari Katalog
                      </Link>
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            {/* Isi Baris Komparasi */}
            <tbody className="divide-y divide-slate-100 text-xs">
              {/* 1. Baris Harga */}
              <tr className={highlightDifferences && isPriceDifferent() ? 'bg-blue-200/40 font-semibold' : 'bg-white'}>
                <td className="sticky left-0 bg-inherit p-4 font-bold text-slate-700 border-r border-slate-200">
                  Harga Toko
                </td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 border-r border-slate-100 last:border-r-0">
                    <span className="text-base font-extrabold text-blue-700 tabular-nums">
                      {formatRupiah(p.price)}
                    </span>
                  </td>
                ))}
                {products.length < 3 && <td className="p-4 bg-slate-50/20"></td>}
              </tr>

              {/* 2. Baris Ketersediaan Cabang Toko */}
              <tr className="bg-white">
                <td className="sticky left-0 bg-inherit p-4 font-bold text-slate-700 border-r border-slate-200">
                  Stok Cabang
                </td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 border-r border-slate-100 last:border-r-0">
                    <div className="space-y-1">
                      {p.branches.map((b) => (
                        <div key={b} className="flex items-center gap-1.5 text-slate-700 text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                          <span className="truncate">{b}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
                {products.length < 3 && <td className="p-4 bg-slate-50/20"></td>}
              </tr>

              {/* 3. Baris Garansi Resmi (Honest Missing-Data) */}
              <tr className={highlightDifferences && isWarrantyDifferent() ? 'bg-blue-200/40 font-semibold' : 'bg-white'}>
                <td className="sticky left-0 bg-inherit p-4 font-bold text-slate-700 border-r border-slate-200">
                  Jaminan Garansi
                </td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 border-r border-slate-100 last:border-r-0 leading-relaxed">
                    {p.warranty ? (
                      <span className="text-emerald-800 font-medium">{p.warranty}</span>
                    ) : (
                      <span className="text-amber-800 italic">Informasi garansi belum dicantumkan</span>
                    )}
                  </td>
                ))}
                {products.length < 3 && <td className="p-4 bg-slate-50/20"></td>}
              </tr>

              {/* 4. Baris Highlight Specs */}
              <tr className="bg-white">
                <td className="sticky left-0 bg-inherit p-4 font-bold text-slate-700 border-r border-slate-200">
                  Highlight Utama
                </td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 border-r border-slate-100 last:border-r-0">
                    <div className="flex flex-wrap gap-1">
                      {p.highlightSpecs.map((spec, i) => (
                        <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
                {products.length < 3 && <td className="p-4 bg-slate-50/20"></td>}
              </tr>

              {/* Header Separator Spesifikasi Teknis */}
              <tr className="bg-slate-100/70">
                <td
                  colSpan={products.length + (products.length < 3 ? 2 : 1)}
                  className="p-3 text-[11px] font-bold uppercase tracking-wider text-slate-600"
                >
                  Rincian Spesifikasi Teknis Perangkat
                </td>
              </tr>

              {/* 5. Baris Dinamis Spesifikasi Teknis (TC-04 & Highlight Differences) */}
              {allSpecKeys.map((key) => {
                const different = isSpecDifferent(key);
                const rowClass = highlightDifferences && different ? 'bg-blue-200/40' : '';

                return (
                  <tr key={key} className={`${rowClass} bg-white`}>
                    <td className="sticky left-0 bg-inherit p-4 font-semibold text-slate-600 border-r border-slate-200">
                      {key}
                    </td>
                    {products.map((product) => {
                      const specVal = product.specs[key];
                      return (
                        <td
                          key={product.id}
                          className={`p-4 border-r border-slate-100 last:border-r-0 leading-relaxed ${highlightDifferences && different ? 'font-semibold text-slate-900' : 'text-slate-700'
                            }`}
                        >
                          {specVal ? specVal : <span className="text-slate-300 font-mono">—</span>}
                        </td>
                      );
                    })}
                    {products.length < 3 && <td className="p-4 bg-slate-50/20"></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CompareTable;