import React from 'react';
import { Link } from '@inertiajs/react';
import { Product } from '@/types/catalog';
import { formatRupiah } from '@/utils/formatters';
import { useCatalog } from '@/context/CatalogContext';
import { ProductImageFallback } from '@/components/ProductImageFallback';
import { Check, Plus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isComparing, addToCompare } = useCatalog();
  const comparing = isComparing(product.id);

  return (
    <div
      className={`group flex flex-col justify-between bg-white rounded-2xl border-2 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 overflow-hidden ${comparing
        ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-indigo-100'
        : 'border-slate-200/90 hover:border-blue-300'
        }`}
    >
      {/* 1. Area Gambar (Aspect Ratio 4:3) */}
      <div className="aspect-4/3 w-full bg-slate-100 relative overflow-hidden">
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
      </div>

      {/* 3. Footer Kartu (Cabang & Garansi & harga & Tombol Aksi) */}
      <div className="p-4 pt-0 mt-auto space-y-3">
        <div>
          {/* Info Cabang & Garansi Jujur (AC-09) */}
          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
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

          {/* Harga Rupiah */}
          <div className="mt-2 pt-2">
            <p className="text-base font-extrabold tabular-nums text-slate-900">
              {formatRupiah(product.price)}
            </p>
          </div>
        </div>

        {/* Dua Tombol Sejajar: Detail & + Bandingkan */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="w-full text-center py-2 px-3 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 bg-white hover:bg-blue-100/50 transition-colors"
          >
            Detail
          </Link>

          <button
            type="button"
            onClick={() => addToCompare(product.id)}
            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${comparing
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20'
              : 'bg-blue-500 hover:bg-blue-600/90 text-white'
              }`}
          >
            {comparing ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-3" />
                <span>Terpilih</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Bandingkan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;