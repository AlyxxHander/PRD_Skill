# Rencana Implementasi: Fase 2 — Global Navigation & Unified Search Bar dengan Autocomplete Instan

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/UX-SPEC.md` (Sec 2 & Flow A)
* `document/DESIGN-SYS.md` (Sec 3 & 4.1)
* `document/INTERACTION.md` (Sec 2.1 & Sec 3)
* `document/ACCEPTANCE.md` (AC-01, AC-02, TC-01)
* `document/AGENTs.md` (Aturan Teknis 2.2, Rule 2, & Rule 4)

---

## 1. Tujuan Fase 2

Fase 2 bertujuan menghadirkan navigasi global yang stabil dan satu pusat pencarian terpadu (*Unified Search Bar*) dengan kemampuan *autocomplete* dan pratinjau produk instan (*Zero Latency*).

Pada fase ini, kita akan:
1. Membuat komponen *reusable* `ProductImageFallback.tsx` untuk menampilkan gambar produk atau *placeholder* elegan dan jujur jika `imageUrl === null` atau gagal dimuat (`onError`).
2. Membuat komponen `NavbarSearch.tsx` sebagai **satu-satunya** search bar utama di header global dengan:
   * Dropdown otomatis muncul saat input $\ge 2$ karakter.
   * Maksimal **3 saran kata kunci/kategori** dan maksimal **4 pratinjau produk** (thumbnail/placeholder, nama, kategori, harga `tabular-nums`).
   * Dukungan navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), tombol clear `×`, dan penutupan otomatis saat klik di luar area (*click outside*).
3. Membuat komponen `Navbar.tsx` yang *sticky* (`h-16`, latar blur `bg-white/95`), memuat Logo Calosa Store, `NavbarSearch`, menu *Katalog*, dan tombol *Bandingkan* dengan *pill badge* interaktif (`0..3`).
4. Mengintegrasikan `Navbar.tsx` ke dalam `StoreLayout.tsx` sehingga aktif secara seragam di seluruh halaman rute (`/`, `/product/{slug}`, `/compare`).

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/components/ProductImageFallback.tsx` | Buat Baru | Komponen penampil gambar dengan penanganan *fallback* placeholder jika `imageUrl === null` atau error gambar rusak. |
| 2 | `resources/js/components/NavbarSearch.tsx` | Buat Baru | Unified search bar terpadu dengan autocomplete, saran kata kunci, pratinjau produk, keyboard nav, dan clear button. |
| 3 | `resources/js/components/Navbar.tsx` | Buat Baru | Header global sticky (`h-16`) dengan Logo Calosa, NavbarSearch, link Katalog, dan tombol Bandingkan + badge counter. |
| 4 | `resources/js/layouts/StoreLayout.tsx` | Modifikasi | Mengintegrasikan komponen `Navbar.tsx` tepat di atas slot konten utama. |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Membuat Komponen Gambar & Fallback (`resources/js/components/ProductImageFallback.tsx`)
Komponen ini menjawab temuan responden terkait gambar produk yang rusak atau kosong (aturan *Honest Missing-Data UX* pada `UX-SPEC.md` dan kriteria **AC-09**, **TC-01**).

**Instruksi:**
Buat berkas `resources/js/components/ProductImageFallback.tsx`:

```tsx
import React, { useState } from 'react';
import { ProductCategory } from '@/types/catalog';

interface ProductImageFallbackProps {
  src: string | null;
  alt: string;
  category?: ProductCategory;
  className?: string;
  imgClassName?: string;
}

export const ProductImageFallback: React.FC<ProductImageFallbackProps> = ({
  src,
  alt,
  category,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  // Ikon SVG Kategori representatif untuk placeholder
  const renderCategoryIcon = () => {
    switch (category) {
      case 'Laptop':
        return (
          <svg className="w-8 h-8 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      case 'Komponen PC':
        return (
          <svg className="w-8 h-8 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
          </svg>
        );
      case 'Aksesoris':
        return (
          <svg className="w-8 h-8 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
      case 'Tablet & Wearable':
        return (
          <svg className="w-8 h-8 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
    }
  };

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 select-none p-2 ${className}`}
        aria-label="Gambar belum tersedia"
      >
        {renderCategoryIcon()}
        <span className="text-[11px] font-medium text-slate-500 text-center leading-tight">
          Gambar belum tersedia
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden relative ${className}`}>
      <img
        src={src}
        alt={alt}
        className={imgClassName}
        onError={() => setHasError(true)}
        loading="lazy"
      />
    </div>
  );
};

export default ProductImageFallback;
```

---

### Langkah 2: Membuat Unified Search Bar & Autocomplete (`resources/js/components/NavbarSearch.tsx`)
Komponen ini menjadi satu-satunya tempat pencarian global. Memenuhi **AC-01**, **AC-02**, serta aturan keyboard navigation (`INTERACTION.md` Sec 2.1).

**Fitur Utama:**
* Menampilkan dropdown saat input memiliki $\ge 2$ karakter aktif.
* Menampilkan maksimal 3 saran kata kunci/kategori dan maksimal 4 pratinjau produk.
* Navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`).
* Tombol clear `×` untuk mengosongkan input seketika.
* Tombol CTA *"Lihat semua hasil pencarian untuk '{query}'"*.

**Instruksi:**
Buat berkas `resources/js/components/NavbarSearch.tsx`:

```tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { formatRupiah, normalizeText } from '@/utils/formatters';
import { ProductImageFallback } from '@/components/ProductImageFallback';
import { Product } from '@/types/catalog';

export const NavbarSearch: React.FC = () => {
  const { filters, setSearchQuery } = useCatalog();
  const [inputValue, setInputValue] = useState(filters.searchQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sinkronkan input lokal saat filter searchQuery berubah dari luar (misal tombol reset)
  useEffect(() => {
    setInputValue(filters.searchQuery);
  }, [filters.searchQuery]);

  // Ekstraksi saran kata kunci dan pratinjau produk
  const { keywordSuggestions, productPreviews } = useMemo(() => {
    const query = normalizeText(inputValue);
    if (query.length < 2) {
      return { keywordSuggestions: [], productPreviews: [] };
    }

    // 1. Ekstraksi pratinjau produk (maksimal 4 item)
    const matchedProducts: Product[] = [];
    const matchedKeywordsSet = new Set<string>();

    for (const product of PRODUCTS) {
      const matchName = normalizeText(product.name).includes(query);
      const matchBrand = normalizeText(product.brand).includes(query);
      const matchCat = normalizeText(product.category).includes(query);
      const matchSubCat = normalizeText(product.subCategory).includes(query);

      if (matchName || matchBrand || matchCat || matchSubCat) {
        if (matchedProducts.length < 4) {
          matchedProducts.push(product);
        }

        // Kumpulkan saran kata kunci yang relevan
        if (matchBrand && matchedKeywordsSet.size < 3) {
          matchedKeywordsSet.add(product.brand);
        }
        if (matchCat && matchedKeywordsSet.size < 3) {
          matchedKeywordsSet.add(product.category);
        }
        if (matchSubCat && matchedKeywordsSet.size < 3) {
          matchedKeywordsSet.add(product.subCategory);
        }
      }
    }

    return {
      keywordSuggestions: Array.from(matchedKeywordsSet).slice(0, 3),
      productPreviews: matchedProducts,
    };
  }, [inputValue]);

  const hasResults = keywordSuggestions.length > 0 || productPreviews.length > 0;

  // Tutup dropdown jika klik di luar komponen
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Total elemen yang dapat dinavigasi keyboard:
  // [0..k-1] : saran kata kunci
  // [k..k+p-1] : pratinjau produk
  // [k+p] : tombol "Lihat semua hasil"
  const totalNavItems = keywordSuggestions.length + productPreviews.length + (hasResults ? 1 : 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || totalNavItems === 0) {
      if (e.key === 'Enter') {
        e.preventDefault();
        executeSearch(inputValue);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1 >= totalNavItems ? 0 : prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 < 0 ? totalNavItems - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setFocusedIndex(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex === -1) {
        executeSearch(inputValue);
      } else if (focusedIndex < keywordSuggestions.length) {
        // Klik kata kunci
        handleSelectKeyword(keywordSuggestions[focusedIndex]);
      } else if (focusedIndex < keywordSuggestions.length + productPreviews.length) {
        // Klik produk
        const prodIndex = focusedIndex - keywordSuggestions.length;
        handleSelectProduct(productPreviews[prodIndex]);
      } else {
        // Klik tombol "Lihat semua hasil"
        executeSearch(inputValue);
      }
    }
  };

  const executeSearch = (query: string) => {
    setSearchQuery(query);
    setIsOpen(false);
    setFocusedIndex(-1);
    // Navigasi ke katalog jika belum di katalog
    if (window.location.pathname !== '/') {
      router.visit('/');
    }
  };

  const handleSelectKeyword = (keyword: string) => {
    setInputValue(keyword);
    executeSearch(keyword);
  };

  const handleSelectProduct = (product: Product) => {
    setIsOpen(false);
    setFocusedIndex(-1);
    router.visit(`/product/${product.slug}`);
  };

  const handleClear = () => {
    setInputValue('');
    setSearchQuery('');
    setIsOpen(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      {/* Input Field */}
      <div className="relative flex items-center">
        <div className="absolute left-3.5 pointer-events-none text-slate-400 flex items-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
            setFocusedIndex(-1);
          }}
          onFocus={() => {
            if (inputValue.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Cari laptop, komponen PC, mouse, atau merek..."
          className="w-full h-10 pl-10 pr-10 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none placeholder:text-slate-400"
          aria-label="Pencarian terpadu katalog Calosa"
          autoComplete="off"
        />

        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
            aria-label="Kosongkan pencarian"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && inputValue.trim().length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden divide-y divide-slate-100 animate-in fade-in-50 duration-150">
          {hasResults ? (
            <>
              {/* Grup 1: Saran Kata Kunci */}
              {keywordSuggestions.length > 0 && (
                <div className="p-2">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                    Saran Pencarian
                  </div>
                  <div className="space-y-0.5">
                    {keywordSuggestions.map((keyword, idx) => {
                      const isFocused = focusedIndex === idx;
                      return (
                        <button
                          key={keyword}
                          type="button"
                          onClick={() => handleSelectKeyword(keyword)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-left transition-colors ${
                            isFocused ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          <span>{keyword}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Grup 2: Pratinjau Produk (Maks 4 Produk) */}
              {productPreviews.length > 0 && (
                <div className="p-2">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                    Produk Terkait ({productPreviews.length})
                  </div>
                  <div className="space-y-1">
                    {productPreviews.map((product, idx) => {
                      const itemIndex = keywordSuggestions.length + idx;
                      const isFocused = focusedIndex === itemIndex;

                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleSelectProduct(product)}
                          className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors ${
                            isFocused ? 'bg-blue-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <ProductImageFallback
                            src={product.imageUrl}
                            alt={product.name}
                            category={product.category}
                            className="w-10 h-10 rounded-lg shrink-0 border border-slate-200"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                                {product.category}
                              </span>
                              <span className="text-[11px] text-slate-400">•</span>
                              <span className="text-[11px] text-slate-500 font-medium">
                                {product.brand}
                              </span>
                            </div>
                            <h4 className="text-xs font-semibold text-slate-900 truncate">
                              {product.name}
                            </h4>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-slate-900 tabular-nums">
                              {formatRupiah(product.price)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer Dropdown: Tombol Lihat Semua Hasil */}
              <div className="p-2 bg-slate-50">
                <button
                  type="button"
                  onClick={() => executeSearch(inputValue)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5 ${
                    focusedIndex === totalNavItems - 1
                      ? 'bg-blue-700 text-white'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  <span>Lihat semua hasil untuk "{inputValue}"</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-xs font-medium text-slate-500">
                Tidak ada produk atau kata kunci yang cocok dengan "{inputValue}".
              </p>
              <button
                type="button"
                onClick={() => executeSearch(inputValue)}
                className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                Cari di seluruh katalog &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NavbarSearch;
```

---

### Langkah 3: Membuat Komponen Global Navbar (`resources/js/components/Navbar.tsx`)
Header yang konsisten dan stabil (`h-16`, sticky) di seluruh halaman untuk mengatasi keluhan Persona Tony terkait menu yang berubah-ubah.

**Fitur Utama:**
* Logo Calosa Store dengan tautan ke halaman katalog `/`.
* `NavbarSearch` terintegrasi di bagian tengah (`max-w-2xl`).
* Tautan Navigasi:
  * **Katalog** (link ke `/`).
  * **Bandingkan** (link ke `/compare`) dengan *pill badge* aktif `0..3` (`bg-blue-600 text-white` jika ada produk dipilih).

**Instruksi:**
Buat berkas `resources/js/components/Navbar.tsx`:

```tsx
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
            className={`text-xs font-semibold px-3 py-2 rounded-xl transition-colors ${
              isCatalog
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Katalog
          </Link>

          <Link
            href="/compare"
            className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border transition-all ${
              isCompare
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
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums transition-colors ${
                isCompare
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
```

---

### Langkah 4: Memperbarui Master Layout (`resources/js/layouts/StoreLayout.tsx`)
Sisipkan komponen `Navbar` ke dalam master layout agar aktif secara konsisten di seluruh halaman.

**Instruksi:**
Perbarui isi berkas `resources/js/layouts/StoreLayout.tsx` menjadi:

```tsx
import React, { ReactNode } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';
import { Navbar } from '@/components/Navbar';

interface StoreLayoutProps {
  children: ReactNode;
  initialQuery?: string;
}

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

      {/* Main Content Slot */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer Sederhana */}
      <footer className="w-full border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Calosa Laptop & Gadget Store. Katalog & Pengalaman Perbandingan Produk.</p>
          <p>Malang Pusat • Malang Suhat • Surabaya Hi-Tech Mall</p>
        </div>
      </footer>
    </div>
  );
};

export const StoreLayout: React.FC<StoreLayoutProps> = ({ children, initialQuery }) => {
  return (
    <CatalogProvider initialQuery={initialQuery}>
      <StoreLayoutContent>{children}</StoreLayoutContent>
    </CatalogProvider>
  );
};

export default StoreLayout;
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Fase 2

Sebelum menyatakan Fase 2 selesai dan siap melanjutkan ke Fase 3, lakukan pengujian berikut:

- [ ] **Pemeriksaan Kompilasi TypeScript:**
  Jalankan di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Tidak ada error TypeScript (`Zero TypeScript Errors`).
- [ ] **Verifikasi AC-01 (Pusat Pencarian Tunggal & Relevansi):**
  * Hanya ada satu *search bar* di header atas (`NavbarSearch`).
  * Ketik kata kunci (misal `"ASUS"`, `"Kingston"`, `"RAM"`), hanya produk yang berkaitan yang muncul di pratinjau.
- [ ] **Verifikasi AC-02 (Autocomplete & Pratinjau Instan):**
  * Ketik minimal 2 karakter (misal `"ss"`), dropdown muncul seketika tanpa jeda jaringan.
  * Menampilkan maksimal 3 saran kata kunci/kategori.
  * Menampilkan maksimal 4 pratinjau produk lengkap dengan *thumbnail/fallback*, nama, kategori, dan harga Rupiah.
  * Mengklik salah satu kartu pratinjau produk mengarahkan langsung ke rute `/product/:slug`.
  * Menekan `Enter` atau tombol *"Lihat semua hasil"* menerapkan pencarian ke katalog utama.
- [ ] **Verifikasi Interaksi Keyboard & Dismissal:**
  * Tombol panah bawah/atas (`ArrowDown` / `ArrowUp`) memindahkan sorotan item dropdown.
  * Tombol `Escape` atau klik di luar dropdown menutup panel autocomplete.
  * Tombol silang `×` di dalam input mengosongkan kata kunci seketika.
- [ ] **Verifikasi Komponen Gambar Fallback (TC-01):**
  * Produk dengan `imageUrl: null` (seperti *Acer Aspire Lite* atau *MSI RTX 4060*) menampilkan kotak *placeholder* dengan ikon kategori dan teks `"Gambar belum tersedia"`.
- [ ] **Verifikasi Pill Badge Perbandingan:**
  * Badge perbandingan pada Navbar menampilkan jumlah produk terpilih yang sesuai (`0/3`, `1/3`, dst.) dan berubah warna saat ada item aktif.
