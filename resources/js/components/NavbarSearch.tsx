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
            className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors cursor-pointer"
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
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-left transition-colors cursor-pointer ${isFocused ? 'bg-white text-blue-700' : 'text-slate-700 hover:bg-blue-100/60'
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
                          className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors cursor-pointer ${isFocused ? 'bg-white' : 'hover:bg-blue-100/60'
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
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${focusedIndex === totalNavItems - 1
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