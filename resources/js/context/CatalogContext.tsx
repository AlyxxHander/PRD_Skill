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

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: ReactNode; initialQuery?: string }> = ({
  children,
  initialQuery = '',
}) => {
  // State Filter
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilters,
    searchQuery: initialQuery,
  }));

  // State Perbandingan (Compare IDs) dengan sinkronisasi sessionStorage
  const [compareIds, setCompareIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY_COMPARE);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.slice(0, 3); // Pastikan tidak melebihi 3 item
        }
      }
    } catch {
      // Abaikan jika sessionStorage gagal diparse
    }
    return [];
  });

  // Simpan ke sessionStorage setiap kali compareIds berubah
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

  // Hilangkan toast otomatis setelah 3500ms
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
      // Jika sudah ada, toggle off (hapus)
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
        currentPage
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