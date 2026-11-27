# Rencana Implementasi: Perbaikan Layout Utama & Integrasi Global CatalogProvider

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/INTERACTION.md` (Sec 1 — Arsitektur State Client-Side)
* `document/AGENTs.md` (Sec 3 — Struktur Folder & Modul Proyek)
* `document/ACCEPTANCE.md` (AC-08, AC-10, TC-06)

---

## 1. Analisis Akar Masalah (Root Cause Analysis)

### Mengapa Terjadi Error `"useCatalog harus digunakan di dalam CatalogProvider"`?
Saat membuka halaman `ProductDetail` (`resources/js/pages/product-detail.tsx`), kode komponen memanggil `useCatalog()` langsung di level atas fungsi komponen utama:

```tsx
export default function ProductDetail({ slug }: ProductDetailPageProps) {
  const { isComparing, addToCompare, compareIds } = useCatalog(); // <-- ERROR DI SINI!
  ...
  return (
    <StoreLayout>
      ...
    </StoreLayout>
  );
}
```

**Penyebab:**
1. Di React, hook context (`useCatalog()`) **hanya bisa dijalankan di dalam komponen anak (children)** yang telah dibungkus oleh Provider-nya (`<CatalogProvider>`).
2. Karena `ProductDetail` sendiri adalah fungsi yang merender `<StoreLayout>`, pemanggilan `useCatalog()` di dalam `ProductDetail` dieksekusi **sebelum** `<CatalogProvider>` di dalam `StoreLayout` terpasang. Akibatnya, `useContext(CatalogContext)` mengembalikan nilai `undefined`, dan menghasilkan pesan error:
   > *"Error: useCatalog harus digunakan di dalam CatalogProvider"*
3. Masalah serupa sebelumnya dihindari di `catalog.tsx` karena `catalog.tsx` memecah logikanya menjadi `<CatalogContent />` yang dibungkus di dalam `<StoreLayout><CatalogContent /></StoreLayout>`. Namun, pendekatan tersebut rentan membuat pengembang lain melakukan kesalahan serupa pada halaman baru seperti `ProductDetail` atau `Compare`.

### Solusi Arsitektur yang Tepat:
Jadikan `StoreLayout` sebagai **Persistent Page Layout** resmi di Inertia (`page.layout = (page) => <StoreLayout>{page}</StoreLayout>`) atau pasang `CatalogProvider` pada **Inertia Root Layout / Persistent Layout**. 

Dengan menggunakan **Inertia Persistent Page Layout**:
1. Halaman dibungkus secara otomatis oleh `StoreLayout` (dan `CatalogProvider`) **sebelum** komponen halaman dirender.
2. Seluruh halaman (`Catalog`, `ProductDetail`, `Compare`) dapat langsung memanggil `useCatalog()` di level atas fungsi halaman tanpa perlu memecah komponen menjadi wrapper buatan.
3. State `CatalogProvider` (seperti `searchQuery`, `compareIds`, `toast`) tetap terjaga dan tidak ter-*reset* atau ter-*unmount* saat berpindah rute antar halaman (`/` $\leftrightarrow$ `/product/:slug` $\leftrightarrow$ `/compare`), memberikan performa navigasi instan yang mulus (*Single Page Application* sejati).

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/layouts/StoreLayout.tsx` | Modifikasi | Menjadi Layout Utama Calosa Store yang membungkus seluruh `children` dengan `CatalogProvider`, `Navbar`, kontainer konten utama, dan `ToastContainer`. |
| 2 | `resources/js/app.tsx` | Modifikasi | Mengonfigurasi resolver Inertia agar seluruh halaman Calosa (`catalog`, `product-detail`, `compare`) menggunakan `StoreLayout` sebagai default layout. |
| 3 | `resources/js/pages/product-detail.tsx` | Modifikasi | Menghapus pembungkus manual `<StoreLayout>` di dalam return JSX sehingga `useCatalog()` langsung berjalan mulus di level atas komponen. |
| 4 | `resources/js/pages/catalog.tsx` | Modifikasi | Menyederhanakan komponen halaman katalog tanpa perlu pemisahan wrapper `CatalogContent` dan `<StoreLayout>`. |
| 5 | `resources/js/pages/compare.tsx` | Modifikasi | Menyederhanakan halaman perbandingan agar langsung siap menerima data context. |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Memperbarui Layout Utama (`resources/js/layouts/StoreLayout.tsx`)
Pastikan `StoreLayout` membungkus seluruh konten dengan `CatalogProvider` dan merender `Navbar`, `ToastContainer`, dan `children`.

**Instruksi:**
Ganti isi berkas `resources/js/layouts/StoreLayout.tsx` menjadi:

```tsx
import React, { ReactNode } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';
import { Navbar } from '@/components/Navbar';

interface StoreLayoutProps {
  children: ReactNode;
}

// Komponen Toast Container yang mengonsumsi useCatalog secara aman di dalam CatalogProvider
const ToastContainer: React.FC = () => {
  const { toast, dismissToast } = useCatalog();

  if (!toast) return null;

  const bgColors = {
    info: 'bg-blue-900/95 border-blue-500 text-white',
    warning: 'bg-amber-900/95 border-amber-500 text-amber-50',
    success: 'bg-emerald-900/95 border-emerald-500 text-white',
  };

  return (
    <div className="fixed top-20 right-5 z-50 max-w-md transition-all duration-300 ease-out">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-sm ${bgColors[toast.type]}`}
        role="alert"
      >
        <div className="flex-1 text-sm font-medium leading-relaxed">
          {toast.text}
        </div>
        <button
          onClick={dismissToast}
          className="text-white/70 hover:text-white transition-colors p-1 -mr-1"
          aria-label="Tutup notifikasi"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const StoreLayoutContent: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Toast Notification Container */}
      <ToastContainer />

      {/* Global Sticky Header Navbar */}
      <Navbar />

      {/* Main Content Slot (Children dari Tiap Page) */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer Toko */}
      <footer className="w-full border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Calosa Laptop & Gadget Store. Katalog & Pengalaman Perbandingan Produk.</p>
          <p>Malang Pusat • Malang Suhat • Surabaya Hi-Tech Mall</p>
        </div>
      </footer>
    </div>
  );
};

export const StoreLayout: React.FC<StoreLayoutProps> = ({ children }) => {
  return (
    <CatalogProvider>
      <StoreLayoutContent>{children}</StoreLayoutContent>
    </CatalogProvider>
  );
};

export default StoreLayout;
```

---

### Langkah 2: Mengonfigurasi Persistent Layout di `resources/js/app.tsx`
Konfigurasikan fungsi resolver `layout` pada `createInertiaApp` di `resources/js/app.tsx` agar halaman katalog, detail produk, dan compare secara otomatis dibungkus oleh `StoreLayout`.

**Instruksi:**
Perbarui berkas `resources/js/app.tsx` menjadi:

```tsx
import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import StoreLayout from '@/layouts/StoreLayout';

const appName = import.meta.env.VITE_APP_NAME || 'Calosa Store';

void createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  layout: (name) => {
    switch (true) {
      case name === 'catalog':
      case name === 'product-detail':
      case name === 'compare':
        // Seluruh halaman Calosa dibungkus oleh StoreLayout (dan CatalogProvider) secara persisten
        return StoreLayout;
      case name === 'welcome':
        return null;
      default:
        return StoreLayout;
    }
  },
  strictMode: true,
  withApp(app) {
    return (
      <TooltipProvider delayDuration={0}>
        {app}
        <Toaster />
      </TooltipProvider>
    );
  },
  progress: {
    color: '#1D4ED8',
  },
});

// Inisialisasi tema
initializeTheme();
```

---

### Langkah 3: Menyesuaikan `resources/js/pages/product-detail.tsx`
Karena `StoreLayout` sekarang membungkus halaman secara otomatis dari level Inertia, kita tidak perlu lagi membungkus JSX secara manual dengan `<StoreLayout>` di dalam `ProductDetail`. Dengan demikian, panggilan `useCatalog()` di level atas `ProductDetail` akan selalu berada di dalam `CatalogProvider` dan **bebas dari error**.

**Instruksi:**
Perbarui berkas `resources/js/pages/product-detail.tsx`:

```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';
import { useCatalog } from '@/context/CatalogContext';
import { ProductImageFallback } from '@/components/ProductImageFallback';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetail({ slug }: ProductDetailPageProps) {
  // Panggilan useCatalog() sekarang aman 100% karena halaman dibungkus StoreLayout oleh app.tsx
  const { isComparing, addToCompare, compareIds } = useCatalog();

  // Mencari produk di dataset statis berdasarkan slug URL
  const product = PRODUCTS.find((p) => p.slug === slug);

  // Skenario TC-06: Slug tidak valid / Produk tidak ditemukan
  if (!product) {
    return (
      <>
        <Head title="Produk Tidak Ditemukan - Calosa Store" />
        <div className="min-h-[60vh] flex items-center justify-center py-12">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center max-w-lg mx-auto shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-slate-900">
                Produk Tidak Ditemukan
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Maaf, produk dengan slug tautan <code className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono text-[11px]">"{slug}"</code> tidak terdaftar di katalog Calosa Store.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Kembali ke Katalog Produk</span>
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const comparing = isComparing(product.id);

  return (
    <>
      <Head title={`${product.name} - Calosa Store`} />

      <div className="space-y-6">
        {/* 1. Breadcrumb Navigasi */}
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-slate-500 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-blue-700 transition-colors">
            Katalog
          </Link>
          <span className="text-slate-400">/</span>
          <span className="text-slate-600 font-semibold">{product.category}</span>
          <span className="text-slate-400">/</span>
          <span className="text-slate-900 truncate max-w-xs sm:max-w-md font-medium" title={product.name}>
            {product.name}
          </span>
        </nav>

        {/* 2. Bagian Ikhtisar Atas (Top Overview Section) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Kolom Kiri: Galeri Media / Fallback Placeholder (TC-02) */}
            <div className="lg:col-span-5 w-full">
              <div className="aspect-[4/3] w-full rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 relative">
                <ProductImageFallback
                  src={product.imageUrl}
                  alt={product.name}
                  category={product.category}
                  className="w-full h-full"
                  imgClassName="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-slate-700 text-xs font-bold px-3 py-1 rounded-lg border border-slate-200/80 shadow-sm">
                  {product.category}
                </span>
              </div>

              {/* 3 Highlight Specs Pills di bawah gambar */}
              <div className="mt-4 flex flex-wrap gap-2">
                {product.highlightSpecs.map((spec, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1 rounded-lg border border-slate-200/60"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Kolom Kanan: Identitas, Harga, Cabang, Garansi, & CTA */}
            <div className="lg:col-span-7 space-y-6">
              {/* Brand & Subkategori */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                  {product.brand}
                </span>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                  {product.subCategory}
                </span>
              </div>

              {/* Judul H1 Lengkap */}
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-tight">
                {product.name}
              </h1>

              {/* Tampilan Harga Utama */}
              <div className="pb-4 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 block mb-1">
                  Harga Resmi Toko
                </span>
                <p className="text-3xl sm:text-4xl font-extrabold tabular-nums text-blue-700">
                  {formatRupiah(product.price)}
                </p>
              </div>

              {/* Informasi Garansi & Ketersediaan Cabang Toko */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Garansi Jujur (AC-09, TC-03) */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
                    <svg className="w-4 h-4 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span>Jaminan Garansi</span>
                  </div>
                  {product.warranty ? (
                    <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
                      {product.warranty}
                    </p>
                  ) : (
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-amber-800">
                        Informasi garansi belum dicantumkan
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Silakan hubungi customer service cabang Calosa terdekat untuk konfirmasi garansi resmi.
                      </p>
                    </div>
                  )}
                </div>

                {/* Ketersediaan Cabang Toko */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
                    <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Stok Tersedia ({product.branches.length} Cabang)</span>
                  </div>
                  <div className="space-y-1">
                    {product.branches.map((branch) => (
                      <div key={branch} className="text-xs text-slate-700 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                        <span className="font-medium truncate">{branch}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tombol Aksi Perbandingan (AC-10) */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => addToCompare(product.id)}
                  className={`flex-1 py-3 px-5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${
                    comparing
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white ring-2 ring-indigo-500/30'
                      : 'bg-blue-700 hover:bg-blue-800 text-white'
                  }`}
                >
                  {comparing ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>✓ Terpilih di Perbandingan ({compareIds.length}/3)</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                      <span>Tambah ke Perbandingan</span>
                    </>
                  )}
                </button>

                {compareIds.length > 0 && (
                  <Link
                    href="/compare"
                    className="py-3 px-5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300/80 transition-colors text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Buka Halaman Perbandingan</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-700 text-white text-[10px] tabular-nums font-extrabold">
                      {compareIds.length}
                    </span>
                    <span>&rarr;</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bagian Informasi Bawah (Bottom Detailed Section) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Tabel Spesifikasi Teknis Zebra-Striped (lg:col-span-8) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Spesifikasi Teknis Lengkap
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Terverifikasi Calosa Store
              </span>
            </div>

            {/* Tabel Key-Value Zebra-Striped */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 divide-y divide-slate-100">
              {Object.entries(product.specs).map(([key, value], idx) => (
                <div
                  key={key}
                  className={`grid grid-cols-1 sm:grid-cols-12 p-3.5 text-xs transition-colors ${
                    idx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'
                  }`}
                >
                  <div className="sm:col-span-4 font-semibold text-slate-600">
                    {key}
                  </div>
                  <div className="sm:col-span-8 font-medium text-slate-900 mt-1 sm:mt-0 leading-relaxed">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Deskripsi Produk (lg:col-span-4) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Deskripsi Produk
              </h2>
            </div>

            {/* Transparansi Deskripsi Produk (AC-09, TC-03) */}
            {product.description ? (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {product.description}
              </p>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-900 space-y-2">
                <p className="text-xs font-bold flex items-center gap-1.5">
                  <span>Catatan Deskripsi:</span>
                </p>
                <p className="text-xs leading-relaxed text-amber-800">
                  Deskripsi naratif untuk produk ini belum dicantumkan oleh tim katalog.
                </p>
                <p className="text-[11px] text-amber-700">
                  Silakan mengacu langsung pada <strong>Tabel Spesifikasi Teknis Lengkap</strong> di sisi kiri untuk rincian komponen dan kapabilitas perangkat.
                </p>
              </div>
            )}

            {/* Informasi Layanan Toko */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Layanan Calosa Store
              </h4>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Produk 100% Original & Bersegel Resmi</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Bisa cek unit langsung di toko fisik</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Dukungan klaim garansi dibantu tim Calosa</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
```

---

### Langkah 4: Menyesuaikan `resources/js/pages/catalog.tsx`
Sederhanakan halaman katalog agar tidak lagi membutuhkan wrapper ganda `<StoreLayout>` di dalam JSX-nya.

**Instruksi:**
Perbarui berkas `resources/js/pages/catalog.tsx`:

```tsx
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { PRODUCTS } from '@/data/products';
import { filterProducts } from '@/utils/filterProducts';
import { useCatalog } from '@/context/CatalogContext';
import { FilterSidebar } from '@/components/FilterSidebar';
import { ActiveFilterChips } from '@/components/ActiveFilterChips';
import { ProductCard } from '@/components/ProductCard';

export default function Catalog() {
  const { filters, resetFilters } = useCatalog();

  // Eksekusi penyaringan & pengurutan realtime
  const filteredProducts = useMemo(() => {
    return filterProducts(PRODUCTS, filters);
  }, [filters]);

  return (
    <>
      <Head title="Katalog Produk Laptop & Gadget - Calosa Store" />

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
    </>
  );
}
```

---

### Langkah 5: Menyesuaikan `resources/js/pages/compare.tsx`
Perbarui halaman perbandingan placeholder agar tidak membungkus manual dengan `<StoreLayout>`:

**Instruksi:**
Perbarui berkas `resources/js/pages/compare.tsx`:

```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';

export default function Compare() {
  const { compareIds, removeFromCompare, clearCompare } = useCatalog();
  const comparedProducts = PRODUCTS.filter((p) => compareIds.includes(p.id));

  return (
    <>
      <Head title="Perbandingan Produk - Calosa Store" />
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Perbandingan Produk</h1>
            <p className="text-sm text-slate-600 mt-1">
              Membandingkan {comparedProducts.length} dari maksimal 3 produk.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
            >
              Ke Katalog
            </Link>
            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="px-4 py-2 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
              >
                Reset Perbandingan
              </button>
            )}
          </div>
        </div>

        {comparedProducts.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <p className="text-base font-medium text-slate-600">
              Belum ada produk yang dipilih untuk dibandingkan.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block px-5 py-2.5 bg-blue-700 text-white rounded-xl text-xs font-bold hover:bg-blue-800 transition-colors"
            >
              Pilih Produk di Katalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparedProducts.map((p) => (
              <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-blue-600 uppercase">{p.category}</span>
                  <button
                    type="button"
                    onClick={() => removeFromCompare(p.id)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Hapus
                  </button>
                </div>
                <h3 className="font-semibold text-sm text-slate-900">{p.name}</h3>
                <p className="text-base font-bold text-blue-700">{formatRupiah(p.price)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi

Setelah menerapkan perbaikan layout utama dan provider ini:

- [ ] **Bebas Error Context:**
  Buka halaman detail produk manapun, misalnya `/product/asus-rog-zephyrus-g14-ga403` atau `/product/acer-aspire-lite-14-al14-31p`.
  * *Hasil:* Halaman terbuka dengan normal tanpa ada pesan error `useCatalog harus digunakan di dalam CatalogProvider`.
- [ ] **Bebas Error Kompilasi TypeScript:**
  Jalankan di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Tidak ada error TypeScript (`Zero TypeScript Errors`).
- [ ] **State Persisten Saat Navigasi:**
  * Tambahkan 1 atau 2 produk ke daftar perbandingan dari halaman katalog `/`.
  * Klik salah satu produk untuk masuk ke halaman detail `/product/:slug`.
  * Periksa tombol aksi di halaman detail: tombol produk terkait otomatis berada dalam status `✓ Terpilih di Perbandingan`, dan counter pada header tetap menampilkan `1/3` atau `2/3`.
  * Navigasi berjalan mulus sebagai SPA tanpa reload browser penuh.
