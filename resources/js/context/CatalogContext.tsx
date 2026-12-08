import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  CatalogContextType,
  FilterState,
  ProductCategory,
  StoreBranch,
  SortOption,
  ToastMessage,
} from '@/types/catalog';

const STORAGE_KEY_COMPARE = 'calosa_compare_ids';

const initialFilters: FilterState = {
  searchQuery: '',
  selectedCategories: [],
  selectedBranches: [],
  selectedBrands: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
};

// Helper: Membaca filter awal dari URL Query Parameters
const parseFiltersFromURL = (defaultQuery = ''): FilterState => {
  if (typeof window === 'undefined') {
    return { ...initialFilters, searchQuery: defaultQuery };
  }

  const params = new URLSearchParams(window.location.search);

  const parseArrayParam = (key: string): string[] => {
    const raw = params.get(key);
    if (!raw) return [];
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const parseNumberParam = (key: string): number | null => {
    const raw = params.get(key);
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return !isNaN(parsed) && parsed >= 0 ? parsed : null;
  };

  return {
    searchQuery: params.get('q') ?? defaultQuery,
    selectedCategories: parseArrayParam('categories') as ProductCategory[],
    selectedBranches: parseArrayParam('branches') as StoreBranch[],
    selectedBrands: parseArrayParam('brands'),
    minPrice: parseNumberParam('minPrice'),
    maxPrice: parseNumberParam('maxPrice'),
    sortBy: (params.get('sort') as SortOption) || 'relevance',
  };
};

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: ReactNode; initialQuery?: string }> = ({
  children,
  initialQuery = '',
}) => {
  // Inisialisasi State Filter langsung dari URL Query Parameters
  const [filters, setFilters] = useState<FilterState>(() =>
    parseFiltersFromURL(initialQuery)
  );

  // Sinkronkan setiap perubahan filter ke URL Query Parameters dengan hierarki: Search -> Filter -> Sort
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const currentParams = new URLSearchParams(window.location.search);
    const orderedParams = new URLSearchParams();

    // 1. SEARCH
    if (filters.searchQuery.trim()) {
      orderedParams.set('q', filters.searchQuery.trim());
    }

    // 2. FILTER
    if (filters.selectedCategories.length > 0) {
      orderedParams.set('categories', filters.selectedCategories.join(','));
    }

    if (filters.selectedBranches.length > 0) {
      orderedParams.set('branches', filters.selectedBranches.join(','));
    }

    if (filters.selectedBrands.length > 0) {
      orderedParams.set('brands', filters.selectedBrands.join(','));
    }

    if (filters.minPrice !== null) {
      orderedParams.set('minPrice', String(filters.minPrice));
    }

    if (filters.maxPrice !== null) {
      orderedParams.set('maxPrice', String(filters.maxPrice));
    }

    // 3. SORT
    if (filters.sortBy && filters.sortBy !== 'relevance') {
      orderedParams.set('sort', filters.sortBy);
    }

    // Pertahankan parameter lain di luar katalog jika ada (misalnya UTM/tracking)
    const managedKeys = new Set([
      'q',
      'categories',
      'branches',
      'brands',
      'minPrice',
      'maxPrice',
      'sort',
    ]);
    currentParams.forEach((value, key) => {
      if (!managedKeys.has(key)) {
        orderedParams.set(key, value);
      }
    });

    const queryString = orderedParams.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;

    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (newUrl !== currentUrl) {
      window.history.replaceState(null, '', newUrl);
    }
  }, [filters]);

  // Dengarkan tombol Back / Forward pada browser
  useEffect(() => {
    const handlePopState = () => {
      setFilters(parseFiltersFromURL(initialQuery));
      setCurrentPage(1);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [initialQuery]);

  // State Perbandingan (Compare IDs) dengan sinkronisasi sessionStorage
  const [compareIds, setCompareIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY_COMPARE);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.slice(0, 3);
        }
      }
    } catch {
      // Abaikan jika sessionStorage gagal diparse
    }
    return [];
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY_COMPARE, JSON.stringify(compareIds));
    } catch {
      // Fallback diam jika sessionStorage dibatasi browser
    }
  }, [compareIds]);

  // State Toast Notification
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'info' | 'warning' | 'success' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToast({ id, text, type });
  };

  const dismissToast = () => {
    setToast(null);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // State Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Handler Modifikasi Filter
  const setSearchQuery = (query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }));
    setCurrentPage(1);
  };

  const toggleCategory = (category: ProductCategory) => {
    setFilters((prev) => {
      const exists = prev.selectedCategories.includes(category);
      return {
        ...prev,
        selectedCategories: exists
          ? prev.selectedCategories.filter((c) => c !== category)
          : [...prev.selectedCategories, category],
      };
    });
    setCurrentPage(1);
  };

  const toggleBranch = (branch: StoreBranch) => {
    setFilters((prev) => {
      const exists = prev.selectedBranches.includes(branch);
      return {
        ...prev,
        selectedBranches: exists
          ? prev.selectedBranches.filter((b) => b !== branch)
          : [...prev.selectedBranches, branch],
      };
    });
    setCurrentPage(1);
  };

  const toggleBrand = (brand: string) => {
    setFilters((prev) => {
      const exists = prev.selectedBrands.includes(brand);
      return {
        ...prev,
        selectedBrands: exists
          ? prev.selectedBrands.filter((b) => b !== brand)
          : [...prev.selectedBrands, brand],
      };
    });
    setCurrentPage(1);
  };

  const setMinPrice = (price: number | null) => {
    setFilters((prev) => ({ ...prev, minPrice: price }));
    setCurrentPage(1);
  };

  const setMaxPrice = (price: number | null) => {
    setFilters((prev) => ({ ...prev, maxPrice: price }));
    setCurrentPage(1);
  };

  const setSortBy = (sort: SortOption) => {
    setFilters((prev) => ({ ...prev, sortBy: sort }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters({
      ...initialFilters,
      searchQuery: '',
    });
    setCurrentPage(1);
  };

  const removeFilterChip = (
    type: 'category' | 'branch' | 'brand' | 'minPrice' | 'maxPrice',
    value?: string
  ) => {
    setFilters((prev) => {
      switch (type) {
        case 'category':
          return {
            ...prev,
            selectedCategories: prev.selectedCategories.filter((c) => c !== value),
          };
        case 'branch':
          return {
            ...prev,
            selectedBranches: prev.selectedBranches.filter((b) => b !== value),
          };
        case 'brand':
          return {
            ...prev,
            selectedBrands: prev.selectedBrands.filter((b) => b !== value),
          };
        case 'minPrice':
          return { ...prev, minPrice: null };
        case 'maxPrice':
          return { ...prev, maxPrice: null };
        default:
          return prev;
      }
    });
    setCurrentPage(1);
  };

  // Handler Compare (Maksimal 3 Produk)
  const addToCompare = (productId: number): boolean => {
    if (compareIds.includes(productId)) {
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      return false;
    }

    if (compareIds.length >= 3) {
      showToast(
        'Maksimal 3 produk dapat dibandingkan sekaligus. Hapus salah satu produk pada bilah perbandingan terlebih dahulu.',
        'warning'
      );
      return false;
    }

    setCompareIds((prev) => [...prev, productId]);
    return true;
  };

  const removeFromCompare = (productId: number) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const clearCompare = () => {
    setCompareIds([]);
  };

  const isComparing = (productId: number) => {
    return compareIds.includes(productId);
  };

  return (
    <CatalogContext.Provider
      value={{
        filters,
        setSearchQuery,
        toggleCategory,
        toggleBranch,
        toggleBrand,
        setMinPrice,
        setMaxPrice,
        setSortBy,
        resetFilters,
        removeFilterChip,
        compareIds,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,
        toast,
        showToast,
        dismissToast,
        setCurrentPage,
        currentPage,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = (): CatalogContextType => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog harus digunakan di dalam CatalogProvider');
  }
  return context;
};