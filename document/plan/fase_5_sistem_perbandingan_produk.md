# Rencana Implementasi: Fase 5 — Sistem Perbandingan Produk (Floating Bar & Side-by-Side Compare)

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/UX-SPEC.md` (Flow D & Sec 4)
* `document/DESIGN-SYS.md` (Sec 4.5 — Anatomi Floating Bar & Compare Table)
* `document/INTERACTION.md` (Sec 2.3 — Mekanisme Compare Product)
* `document/ACCEPTANCE.md` (AC-10, AC-11, AC-12, TC-04)
* `document/AGENTs.md` (Sec 3, Rule 1, Rule 3)

---

## 1. Tujuan Fase 5

Fase 5 bertujuan menyelesaikan **titik nyeri terbesar responden (R1, R3, R4)** terkait fitur perbandingan produk yang sebelumnya kosong dan tidak berfungsi. 

Pada fase ini, kita akan:
1. Membuat komponen `FloatingCompareBar.tsx` yang melayang di bagian bawah layar (`fixed bottom-4 left-1/2 -translate-x-1/2`) dan muncul secara otomatis saat ada $\ge 1$ produk terpilih (`compareIds.length >= 1`).
   * Menampilkan maksimal 3 slot produk terpilih (thumbnail/placeholder, nama produk ringkas, dan tombol hapus `×`).
   * Menampilkan slot kosong dengan garis putus-putus (`Slot Kosong`) jika item terpilih masih `< 3`.
   * Menyediakan tombol `Reset` untuk mengosongkan perbandingan dan tombol aksi utama **`Bandingkan ({count}/3)`** yang mengarahkan pengguna ke halaman `/compare`.
2. Menyematkan `FloatingCompareBar` ke dalam `StoreLayout.tsx` secara global sehingga tetap terlihat lintas navigasi, namun otomatis disembunyikan saat pengguna sedang berada di halaman `/compare`.
3. Membuat komponen `CompareTable.tsx` yang menyajikan perbandingan horizontal berdampingan (*Side-by-Side*):
   * Kolom pertama *sticky* di sisi kiri berisi nama atribut spesifikasi.
   * Maksimal 3 kolom produk sejajar dengan header kartu produk (gambar/placeholder, kategori, brand, nama, harga tebal tabular-nums, tombol ke halaman detail, dan tombol hapus).
   * Menyatukan seluruh atribut `specs` dari produk-produk yang dibandingkan secara cerdas (mengisi tanda strip `—` jika ada atribut yang tidak dimiliki salah satu produk / **TC-04**).
   * Fitur sakelar interaktif **`"Soroti Perbedaan"`** (*Highlight Differences*) yang secara otomatis memberi aksen latar `bg-blue-50/80` dan teks tebal pada baris spesifikasi yang nilainya berbeda antarproduk.
   * Slot kosong interaktif **`+ Tambah Produk Pembanding`** apabila produk yang dibandingkan masih `< 3` untuk mengarahkan pengguna kembali ke katalog.
4. Memperbarui halaman `resources/js/pages/compare.tsx` untuk menampilkan `CompareTable` saat terdapat produk terpilih, atau menampilkan *Empty State* informatif sesuai **AC-12** lengkap dengan ilustrasi dan tombol CTA **`Jelajahi Katalog Produk`** saat `compareIds.length === 0`.

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/components/FloatingCompareBar.tsx` | Buat Baru | Bilah mengambang persisten di bawah layar dengan 3 slot mini, tombol hapus per item, reset, dan tombol CTA ke halaman `/compare`. |
| 2 | `resources/js/layouts/StoreLayout.tsx` | Modifikasi | Menyematkan `FloatingCompareBar` secara global (otomatis tersembunyi saat di halaman `/compare`). |
| 3 | `resources/js/components/CompareTable.tsx` | Buat Baru | Tabel perbandingan berdampingan (side-by-side) dengan kolom atribut sticky, penggabungan atribut cerdas, toggle "Soroti Perbedaan", dan slot kosong interaktif. |
| 4 | `resources/js/pages/compare.tsx` | Modifikasi | Halaman perbandingan utama yang mengintegrasikan `CompareTable` serta menampilkan *Empty State* informatif saat `0` produk terpilih. |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Membuat Komponen Floating Compare Bar (`resources/js/components/FloatingCompareBar.tsx`)
Bilah mengambang ini menjawab kriteria **AC-10** dan spesifikasi `DESIGN-SYS.md` Sec 4.5.

**Fitur Utama:**
* Muncul dengan transisi meluncur halus saat `compareIds.length >= 1`.
* Menampilkan 3 slot (`Slot 1`, `Slot 2`, `Slot 3`).
* Slot terisi: Gambar mini (`ProductImageFallback`), nama produk terpotong rapi, dan tombol `×` untuk menghapus.
* Slot kosong: Tampilan bergaris putus-putus (`border-dashed border-slate-700`).
* Tombol aksi: `Reset` dan tombol biru utama **`Bandingkan ({count}/3)`**.

**Instruksi:**
Buat berkas `resources/js/components/FloatingCompareBar.tsx`:

```tsx
import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { ProductImageFallback } from '@/components/ProductImageFallback';
import { formatRupiah } from '@/utils/formatters';

export const FloatingCompareBar: React.FC = () => {
  const { compareIds, removeFromCompare, clearCompare } = useCatalog();
  const { url } = usePage();

  // Sembunyikan floating bar jika sedang di halaman compare atau tidak ada produk yang dibandingkan
  if (url === '/compare' || compareIds.length === 0) {
    return null;
  }

  // Ambil data produk terpilih sesuai urutan compareIds
  const selectedProducts = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const totalSlots = 3;

  return (
    <aside
      aria-label="Bilah Perbandingan Mengambang"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-4xl bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-slate-700/80 p-3 sm:p-4 z-40 transition-all duration-300 ease-out animate-in slide-in-from-bottom-5"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Sisi Kiri: 3 Slot Produk Perbandingan */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-1 w-full sm:w-auto">
          {Array.from({ length: totalSlots }).map((_, index) => {
            const product = selectedProducts[index];

            if (product) {
              return (
                <div
                  key={product.id}
                  className="relative flex items-center gap-2 p-1.5 sm:p-2 bg-slate-800/90 rounded-xl border border-slate-700 group overflow-hidden"
                >
                  <ProductImageFallback
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 border border-slate-700/60"
                  />
                  <div className="flex-1 min-w-0 pr-4 sm:pr-5">
                    <p className="text-[11px] sm:text-xs font-semibold text-white truncate" title={product.name}>
                      {product.name}
                    </p>
                    <p className="text-[10px] sm:text-[11px] font-bold text-blue-400 tabular-nums">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                  {/* Tombol Hapus per slot */}
                  <button
                    type="button"
                    onClick={() => removeFromCompare(product.id)}
                    className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 p-1 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-md transition-colors"
                    title={`Hapus ${product.name} dari perbandingan`}
                    aria-label={`Hapus ${product.name}`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              );
            }

            // Slot Kosong (Placeholder)
            return (
              <div
                key={`empty-slot-${index}`}
                className="flex items-center justify-center p-2 sm:p-2.5 rounded-xl border-2 border-dashed border-slate-700/80 text-slate-500 bg-slate-800/30 text-center"
              >
                <span className="text-[10px] sm:text-xs font-medium">
                  + Slot {index + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Sisi Kanan: Aksi Reset & Tombol Utama Bandingkan */}
        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors underline-offset-4 hover:underline px-2"
          >
            Reset
          </button>

          <Link
            href="/compare"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Bandingkan</span>
            <span className="px-1.5 py-0.5 rounded-full bg-blue-800 text-white text-[10px] font-extrabold tabular-nums">
              {compareIds.length}/3
            </span>
            <span>&rarr;</span>
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default FloatingCompareBar;
```

---

### Langkah 2: Menyematkan Floating Compare Bar di `resources/js/layouts/StoreLayout.tsx`
Pasang `FloatingCompareBar` ke dalam layout agar selalu dapat diakses dari halaman manapun (katalog maupun detail produk).

**Instruksi:**
Perbarui berkas `resources/js/layouts/StoreLayout.tsx`:

```tsx
import React, { ReactNode } from 'react';
import { CatalogProvider, useCatalog } from '@/context/CatalogContext';
import { Navbar } from '@/components/Navbar';
import { FloatingCompareBar } from '@/components/FloatingCompareBar';

interface StoreLayoutProps {
  children: ReactNode;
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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white pb-20 sm:pb-24">
      {/* Toast Notification Container */}
      <ToastContainer />

      {/* Global Sticky Header Navbar */}
      <Navbar />

      {/* Main Content Slot (Children dari Tiap Page) */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Persistent Floating Compare Bar (Muncul otomatis saat compareIds >= 1) */}
      <FloatingCompareBar />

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

### Langkah 3: Membuat Komponen Tabel Perbandingan Berdampingan (`resources/js/components/CompareTable.tsx`)
Komponen ini memenuhi spesifikasi inti **AC-11** dan skenario **TC-04**.

**Fitur Utama:**
* **Kolom Pertama Sticky:** Menampilkan label atribut spesifikasi di sisi kiri dengan latar belakang tetap (`sticky left-0 z-20`).
* **Header Produk Kolom:** Menampilkan foto produk / *fallback*, badge kategori & merek, nama produk, harga Rupiah tebal, tombol ke halaman detail, dan tombol hapus produk dari perbandingan.
* **Penggabungan Atribut Spesifikasi Cerdas (TC-04):** Mengumpulkan seluruh kunci (*keys*) unik dari objek `specs` milik semua produk terpilih. Jika salah satu produk tidak memiliki atribut tersebut (misalnya membandingkan laptop dengan kartu grafis), sel produk terkait menampilkan strip panjang `—`.
* **Fitur Switch "Soroti Perbedaan" (Highlight Differences):** Saat diaktifkan, baris spesifikasi yang nilainya berbeda di antara produk-produk yang dibandingkan akan diberi sorotan latar belakang `bg-blue-50/80` dan teks nilai yang ditebalkan.
* **Slot Kosong Interaktif:** Jika jumlah produk masih `< 3`, kolom terakhir menampilkan slot interaktif **`+ Tambah Produk Pembanding`** dengan tombol kembali ke katalog.

**Instruksi:**
Buat berkas `resources/js/components/CompareTable.tsx`:

```tsx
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
            <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </div>
        </label>
      </div>

      {/* Tabel Komparasi Horizontal dengan Kolom Kiri Sticky */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            {/* Header Produk (Maksimal 3 Kolom + 1 Slot Kosong jika < 3) */}
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="sticky left-0 bg-slate-50/95 backdrop-blur-sm p-5 w-56 sm:w-64 z-20 border-r border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Parameter Produk
                </th>

                {products.map((product) => (
                  <th key={product.id} className="p-5 w-72 sm:w-80 min-w-[260px] align-top border-r border-slate-100 last:border-r-0">
                    <div className="space-y-3">
                      {/* Tombol Hapus & Kategori */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {product.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(product.id)}
                          className="text-xs font-semibold text-slate-400 hover:text-red-600 flex items-center gap-1 transition-colors"
                          title="Hapus dari perbandingan"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Hapus</span>
                        </button>
                      </div>

                      {/* Foto Produk */}
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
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
                          className="inline-block w-full py-2 px-3 text-center text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition-colors"
                        >
                          Lihat Detail Lengkap &rarr;
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}

                {/* Slot Tambah Produk Pembanding jika < 3 */}
                {products.length < 3 && (
                  <th className="p-5 w-72 sm:w-80 min-w-[260px] align-middle text-center bg-slate-50/30">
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
              <tr className={highlightDifferences && isPriceDifferent() ? 'bg-blue-50/80 font-semibold' : ''}>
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
              <tr>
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
              <tr className={highlightDifferences && isWarrantyDifferent() ? 'bg-blue-50/80 font-semibold' : ''}>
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
              <tr>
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
                const rowClass = highlightDifferences && different ? 'bg-blue-50/80' : '';

                return (
                  <tr key={key} className={rowClass}>
                    <td className="sticky left-0 bg-inherit p-4 font-semibold text-slate-600 border-r border-slate-200">
                      {key}
                    </td>
                    {products.map((product) => {
                      const specVal = product.specs[key];
                      return (
                        <td
                          key={product.id}
                          className={`p-4 border-r border-slate-100 last:border-r-0 leading-relaxed ${
                            highlightDifferences && different ? 'font-semibold text-slate-900' : 'text-slate-700'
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
```

---

### Langkah 4: Memperbarui Halaman Compare (`resources/js/pages/compare.tsx`)
Perbarui halaman perbandingan agar menampilkan `CompareTable` saat ada produk yang dibandingkan, atau menyajikan *Empty State* informatif sesuai **AC-12** jika `compareIds.length === 0`.

**Instruksi:**
Perbarui isi berkas `resources/js/pages/compare.tsx`:

```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { useCatalog } from '@/context/CatalogContext';
import { PRODUCTS } from '@/data/products';
import { CompareTable } from '@/components/CompareTable';

export default function Compare() {
  const { compareIds, clearCompare } = useCatalog();

  // Ambil data produk terpilih sesuai id yang tersimpan di compareIds
  const comparedProducts = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  return (
    <>
      <Head title="Perbandingan Produk - Calosa Store" />

      <div className="space-y-6">
        {/* Header Halaman Perbandingan */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Link href="/" className="hover:underline">
                Katalog
              </Link>
              <span>/</span>
              <span>Perbandingan Produk</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              Perbandingan Spesifikasi Produk
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Bandingkan fitur, ketersediaan cabang, garansi resmi, dan spesifikasi teknis hingga 3 produk secara berdampingan.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="px-4 py-2.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Ke Katalog</span>
            </Link>

            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="px-4 py-2.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors"
              >
                Reset Semua
              </button>
            )}
          </div>
        </div>

        {/* Konten Utama: Tabel Perbandingan atau Empty State (AC-12) */}
        {comparedProducts.length > 0 ? (
          <CompareTable products={comparedProducts} />
        ) : (
          /* Empty State Informatif AC-12 */
          <div className="bg-white rounded-3xl border border-slate-200 p-12 sm:p-16 text-center max-w-xl mx-auto shadow-sm space-y-5 my-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">
                Belum Ada Produk yang Dipilih
              </h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Anda belum memilih produk untuk dibandingkan. Jelajahi katalog Calosa dan klik tombol <strong>"+ Bandingkan"</strong> pada kartu produk.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-700/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Jelajahi Katalog Produk</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Fase 5

Sebelum menyatakan Fase 5 selesai dan siap melanjutkan ke Fase 6 (QA Final), lakukan checklist pengujian berikut:

- [ ] **Pemeriksaan Strict TypeScript:**
  Jalankan di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Bebas error TypeScript (`Zero TypeScript Errors`).
- [ ] **Verifikasi AC-10 (Floating Compare Bar):**
  * Klik `+ Bandingkan` pada 1 produk di katalog $\rightarrow$ `FloatingCompareBar` meluncur dari bawah layar menampilkan 1 produk dan 2 slot kosong.
  * Tambahkan produk ke-2 dan ke-3 $\rightarrow$ slot 2 dan slot 3 terisi.
  * Klik tombol `+ Bandingkan` pada produk ke-4 $\rightarrow$ penambahan dicegah, toast notifikasi muncul: *"Maksimal 3 produk dapat dibandingkan sekaligus..."*.
  * Buka halaman `/compare` $\rightarrow$ floating bar otomatis disembunyikan agar tidak menumpuk antarmuka.
- [ ] **Verifikasi AC-11 (Side-by-Side Compare & Soroti Perbedaan):**
  * Buka `/compare` dengan 2 atau 3 produk terpilih.
  * Kolom parameter spesifikasi di sisi kiri tetap berada di posisinya (*sticky*) saat tabel di-scroll horizontal.
  * Aktifkan toggle switch **`Soroti Perbedaan`** $\rightarrow$ baris atribut dengan nilai yang berbeda antarproduk langsung berubah latar belakang menjadi aksen biru lembut (`bg-blue-50/80`) dan teks menjadi lebih tebal.
  * Nonaktifkan toggle $\rightarrow$ warna baris kembali normal.
- [ ] **Verifikasi TC-04 (Perbandingan Lintas Kategori):**
  * Bandingkan produk dari kategori berbeda, misalnya **Laptop (ASUS ROG)** dengan **Komponen PC (Kingston RAM atau Samsung SSD)**.
  * Seluruh kunci spesifikasi dari kedua produk digabungkan secara utuh.
  * Untuk atribut yang tidak dimiliki salah satu produk (misalnya atribut *"Layar"* atau *"Bobot"* pada RAM), sel terisi tanda strip `—` dengan rapi tanpa memicu error Javascript/React.
- [ ] **Verifikasi AC-12 (Empty State Perbandingan):**
  * Klik tombol **`Reset Semua`** pada halaman `/compare` $\rightarrow$ tabel hilang dan digantikan oleh *Empty State* informatif *"Belum Ada Produk yang Dipilih"* serta tombol CTA **`Jelajahi Katalog Produk`**.
- [ ] **Verifikasi Interaksi Hapus Produk:**
  * Klik tombol `Hapus` pada salah satu kolom produk di tabel $\rightarrow$ produk tersebut langsung keluar dari tabel, counter berkurang, dan slot kosong interaktif muncul kembali.
