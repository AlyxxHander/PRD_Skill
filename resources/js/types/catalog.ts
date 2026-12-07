export type ProductCategory =
  | 'Notebook'
  | 'Smartphone'
  | 'Printer'
  | 'Projector'
  | 'Flashdisk'
  | 'Tablet'
  | 'Webcam'
  | 'Smartwatch'
  | 'Accessories'
  | 'Mouse'
  | 'Keyboard'
  | 'Monitor'
  | 'Camera'
  | 'Keyboard Mouse'
  | 'Mousepad';

export type StoreBranch =
  | 'Calosa Laptop & Gadget Store Gajayana'
  | 'Calosa Laptop & Gadget Store Panjaitan'
  | 'Calosa Laptop & Gadget Store Dharmahusada'

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  subCategory: string;
  price: number;
  branches: StoreBranch[];
  imageUrl: string | null;       // null wajib memicu fallback
  warranty: string | null;       // null wajib menampilkan label status jujur
  description: string | null;    // null wajib menampilkan catatan belum tersedia
  highlightSpecs: [string, string, string]; // Tepat 3 poin ringkas
  specs: Record<string, string>; // Key-value spesifikasi terstruktur
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc';

export interface FilterState {
  searchQuery: string;
  selectedCategories: ProductCategory[];
  selectedBranches: StoreBranch[];
  selectedBrands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'info' | 'warning' | 'success';
}

export interface CatalogContextType {
  // State Filter & Search
  filters: FilterState;
  setSearchQuery: (query: string) => void;
  toggleCategory: (category: ProductCategory) => void;
  toggleBranch: (branch: StoreBranch) => void;
  toggleBrand: (brand: string) => void;
  setMinPrice: (price: number | null) => void;
  setMaxPrice: (price: number | null) => void;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
  removeFilterChip: (type: 'category' | 'branch' | 'brand' | 'minPrice' | 'maxPrice', value?: string) => void;

  // State Perbandingan (Compare)
  compareIds: number[];
  addToCompare: (productId: number) => boolean;
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
  isComparing: (productId: number) => boolean;

  // Sistem Toast
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'info' | 'warning' | 'success') => void;
  dismissToast: () => void;

  // State Pagination
  currentPage: number;
  setCurrentPage: (page: number) => void;
}