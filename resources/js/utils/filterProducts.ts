import { Product, FilterState } from '@/types/catalog';
import { normalizeText } from '@/utils/formatters';

/**
 * Menyaring dan mengurutkan daftar produk berdasarkan FilterState aktif.
 */
export function filterProducts(products: Product[], filters: FilterState): Product[] {
  const {
    searchQuery,
    selectedCategories,
    selectedBranches,
    selectedBrands,
    minPrice,
    maxPrice,
    sortBy,
  } = filters;

  const normalizedQuery = normalizeText(searchQuery);

  // 1. Eksekusi Penyaringan Simultan
  const filtered = products.filter((product) => {
    // A. Filter Kata Kunci Pencarian (Search Query)
    if (normalizedQuery) {
      const matchName = normalizeText(product.name).includes(normalizedQuery);
      const matchBrand = normalizeText(product.brand).includes(normalizedQuery);
      const matchCat = normalizeText(product.category).includes(normalizedQuery);
      const matchSubCat = normalizeText(product.subCategory).includes(normalizedQuery);
      const matchSpecs = Object.values(product.specs).some((val) =>
        normalizeText(val).includes(normalizedQuery)
      );

      if (!matchName && !matchBrand && !matchCat && !matchSubCat && !matchSpecs) {
        return false;
      }
    }

    // B. Filter Kategori Ketat (AC-03)
    if (selectedCategories.length > 0) {
      if (!selectedCategories.includes(product.category)) {
        return false;
      }
    }

    // C. Filter Ketersediaan Cabang Toko (AC-04)
    if (selectedBranches.length > 0) {
      const hasBranch = selectedBranches.some((branch) =>
        product.branches.includes(branch)
      );
      if (!hasBranch) {
        return false;
      }
    }

    // D. Filter Merek (Brand)
    if (selectedBrands.length > 0) {
      if (!selectedBrands.includes(product.brand)) {
        return false;
      }
    }

    // E. Filter Rentang Harga (AC-05, TC-05)
    // Jika minPrice > maxPrice, kita tetap evaluasi rentang secara aman tanpa error
    const effectiveMin = minPrice !== null && minPrice > 0 ? minPrice : null;
    const effectiveMax = maxPrice !== null && maxPrice > 0 ? maxPrice : null;

    if (effectiveMin !== null && effectiveMax !== null && effectiveMin <= effectiveMax) {
      if (product.price < effectiveMin || product.price > effectiveMax) {
        return false;
      }
    } else {
      if (effectiveMin !== null && product.price < effectiveMin) {
        return false;
      }
      if (effectiveMax !== null && product.price > effectiveMax) {
        return false;
      }
    }

    return true;
  });

  // 2. Eksekusi Pengurutan (Sorting)
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.price - b.price;
    }
    if (sortBy === 'price-desc') {
      return b.price - a.price;
    }
    // Default: 'relevance' (berdasarkan ID atau urutan asli)
    return a.id - b.id;
  });
}

/**
 * Menghitung jumlah produk per kategori dari dataset
 */
export function getCategoryCounts(products: Product[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const product of products) {
    counts[product.category] = (counts[product.category] || 0) + 1;
  }
  return counts;
}

/**
 * Mengambil daftar merek unik yang tersedia di dataset
 */
export function getUniqueBrands(products: Product[]): string[] {
  const brands = Array.from(new Set(products.map((p) => p.brand)));
  return brands.sort((a, b) => a.localeCompare(b));
}