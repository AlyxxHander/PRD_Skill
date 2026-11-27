import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { NavbarSearch } from '@/components/NavbarSearch';

export const Navbar: React.FC = () => {
  const { compareIds } = useCatalog();
  const { url } = usePage();

  const isCatalog = url === '/' || url.startsWith('/?');
  const isCompare = url === '/compare';

  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="w-full max-w-[1440px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Sisi Kiri: Logo Calosa Store */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          aria-label="Kembali ke Beranda Katalog Calosa"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-slate-900 group-hover:text-blue-700 transition-colors">
              CALOSA<span className="text-blue-600 font-normal">STORE</span>
            </span>
            <span className="text-[10px] -mt-1 font-medium text-slate-400">
              Laptop & Gadget Catalog
            </span>
          </div>
        </Link>

        {/* Bagian Tengah: Unified Search Bar Tunggal */}
        <div className="flex-1 max-w-2xl px-2">
          <NavbarSearch />
        </div>

        {/* Sisi Kanan: Menu Navigasi & Tombol Bandingkan */}
        <nav className="flex items-center gap-3 shrink-0">
          <Link
            href="/"
            className={`text-xs font-semibold px-3 py-2 rounded-xl transition-colors ${isCatalog
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            Katalog
          </Link>

          <Link
            href="/compare"
            className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border transition-all ${isCompare
                ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                : compareIds.length > 0
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            aria-label={`Bandingkan produk (${compareIds.length} terpilih)`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span>Bandingkan</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums transition-colors ${isCompare
                  ? 'bg-blue-800 text-white'
                  : compareIds.length > 0
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
            >
              {compareIds.length}/3
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;