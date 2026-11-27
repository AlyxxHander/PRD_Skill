# Rencana Implementasi: Fase 4 — Halaman Detail Produk Terstruktur & Penanganan Data Tidak Lengkap

**Proyek:** Calosa Laptop & Gadget Store (Web Catalog & Comparison Experience)  
**Dokumen Referensi Utama:**
* `document/UX-SPEC.md` (Flow C & Sec 4 — Honest Missing-Data UX)
* `document/DESIGN-SYS.md` (Sec 4.4 — Anatomi Product Detail)
* `document/INTERACTION.md` (Sec 2.3 — Mekanisme Toggle Compare & Limit 3)
* `document/ACCEPTANCE.md` (AC-08, AC-09, AC-10, TC-02, TC-03, TC-06)
* `document/AGENTs.md` (Rule 1, Rule 3, Rule 4)

---

## 1. Tujuan Fase 4

Fase 4 bertujuan membangun halaman detail produk (`/product/{slug}`) secara terstruktur, transparan, dan kaya informasi teknis guna menjawab titik nyeri Persona **Jack** (*Tech-Oriented Buyer*) dan **Tony** (*Clarity-Oriented Buyer*).

Pada fase ini, kita akan:
1. Menyempurnakan halaman `resources/js/pages/product-detail.tsx` dengan hierarki visual yang jelas:
   * *Breadcrumb* navigasi aktif (`Katalog > Kategori > Nama Produk`).
   * Bagian ikhtisar atas (*Top Overview*): gambar produk / *placeholder fallback* besar (`ProductImageFallback`), badge kategori & merek, judul lengkap, harga utama (`text-3xl sm:text-4xl font-extrabold text-blue-700 tabular-nums`), kartu garansi jujur, dan daftar cabang toko yang memiliki stok.
   * Tombol CTA perbandingan langsung dari halaman detail (**AC-10**): tombol **`+ Tambah ke Perbandingan`** / **`✓ Terpilih di Perbandingan`** dengan batasan maksimal 3 produk dan tombol tautan cepat ke `/compare`.
2. Menghadirkan tabel spesifikasi teknis terstruktur *zebra-striped* (`key-value`) di sisi kiri yang menyajikan seluruh rincian atribut teknis perangkat.
3. Mengimplementasikan aturan *Honest Missing-Data UX* (**AC-09**, **TC-02**, **TC-03**):
   * Produk tanpa gambar (`imageUrl: null`) menampilkan *placeholder* elegan dengan ikon kategori dan teks *"Gambar belum tersedia"*.
   * Produk tanpa info garansi (`warranty: null`) menampilkan penjelasan *"Informasi garansi belum dicantumkan"* disertai saran kontak cabang.
   * Produk tanpa deskripsi (`description: null`) menampilkan catatan jujur bahwa deskripsi naratif belum tersedia dan mengarahkan pembeli membaca tabel spesifikasi teknis.
4. Menyediakan penanganan tautan slug tidak valid (**TC-06**) dengan tampilan *Not Found* informatif dan tombol kembali ke katalog.

---

## 2. Daftar Perubahan Berkas (File Inventory)

| No | Lokasi Berkas | Aksi | Peran & Deskripsi |
|---|---|---|---|
| 1 | `resources/js/pages/product-detail.tsx` | Modifikasi / Lengkapi | Halaman detail produk terstruktur lengkap: Breadcrumb, Top Overview (media, harga, garansi, cabang, compare CTA), Tabel spesifikasi *zebra-striped*, deskripsi dengan penanganan *missing data* jujur, dan penanganan slug tidak valid (TC-06). |

---

## 3. Langkah-Langkah & Instruksi Implementasi

### Langkah 1: Membangun Struktur Halaman Detail Produk (`resources/js/pages/product-detail.tsx`)
Halaman ini menerima properti `slug` dari rute Laravel `routes/web.php` dan mencocokkannya ke dataset statis `PRODUCTS`.

**Instruksi:**
Pastikan isi berkas `resources/js/pages/product-detail.tsx` tersusun sebagai berikut:

```tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { PRODUCTS } from '@/data/products';
import { formatRupiah } from '@/utils/formatters';
import { useCatalog } from '@/context/CatalogContext';
import { ProductImageFallback } from '@/components/ProductImageFallback';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetail({ slug }: ProductDetailPageProps) {
  const { isComparing, addToCompare, compareIds } = useCatalog();

  // Mencari produk di dataset statis berdasarkan slug URL
  const product = PRODUCTS.find((p) => p.slug === slug);

  // Skenario TC-06: Slug tidak valid / Produk tidak ditemukan
  if (!product) {
    return (
      <StoreLayout>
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
      </StoreLayout>
    );
  }

  const comparing = isComparing(product.id);

  return (
    <StoreLayout>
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
    </StoreLayout>
  );
}
```

---

## 4. Kriteria Kelulusan & Checklist Verifikasi Fase 4

Sebelum menyatakan Fase 4 selesai dan siap melanjutkan ke Fase 5, lakukan pengujian berikut:

- [ ] **Pemeriksaan Strict TypeScript:**
  Jalankan di terminal:
  ```powershell
  npx tsc --noEmit
  ```
  *Hasil:* Tidak ada error TypeScript (`Zero TypeScript Errors`).
- [ ] **Verifikasi AC-08 (Hierarki Detail Produk Terstruktur):**
  * Akses produk normal, misal `/product/asus-rog-zephyrus-g14-ga403` atau `/product/kingston-fury-beast-ddr4-16gb-kit`.
  * Pastikan seluruh elemen tersaji runtut: breadcrumb navigasi, gambar produk besar, badge kategori/merek, harga utama `text-3xl sm:text-4xl tabular-nums`, kartu info garansi, daftar cabang tersedia, tombol perbandingan, tabel spesifikasi teknis *zebra-striped*, dan deskripsi produk.
- [ ] **Verifikasi AC-09 & TC-02 (Simulasi Produk Tanpa Gambar):**
  * Buka produk dengan `imageUrl: null` (misal: `/product/acer-aspire-lite-14-al14-31p` atau `/product/msi-geforce-rtx-4060-ventus-2x-black`).
  * Tampil kotak placeholder rapi dengan ikon kategori dan tulisan *"Gambar belum tersedia"*, tanpa gambar rusak bawaan browser.
- [ ] **Verifikasi AC-09 & TC-03 (Simulasi Produk Tanpa Garansi / Tanpa Deskripsi):**
  * Buka produk tanpa garansi (`warranty: null`), misal: `/product/apple-macbook-air-m3-13-inch` atau `/product/ugreen-nexode-65w-gan-fast-charger`.
    * *Hasil:* Tampil keterangan jujur *"Informasi garansi belum dicantumkan"* dengan saran konfirmasi ke cabang.
  * Buka produk tanpa deskripsi (`description: null`), misal: `/product/acer-aspire-lite-14-al14-31p` atau `/product/corsair-rm750e-750w-gold-modular`.
    * *Hasil:* Tampil kotak amber informatif bahwa deskripsi naratif belum tersedia dan mengarahkan pembaca ke tabel spesifikasi teknis di sisi kiri.
- [ ] **Verifikasi AC-10 (Aksi Tambah/Hapus Perbandingan Langsung dari Detail):**
  * Klik tombol **`Tambah ke Perbandingan`** pada halaman detail produk $\rightarrow$ tombol berubah menjadi **`✓ Terpilih di Perbandingan (x/3)`** dan counter pada Navbar ikut bertambah.
  * Klik tombol sekali lagi $\rightarrow$ produk berhasil dikeluarkan dari daftar perbandingan (*toggle off*).
  * Jika sudah ada 3 produk di daftar compare dan pengguna menekan tambah pada produk ke-4 $\rightarrow$ penambahan dicegah dan notifikasi *toast* peringatan muncul di kanan atas layar.
- [ ] **Verifikasi TC-06 (Penanganan Slug URL Tidak Valid):**
  * Buka rute dengan slug acak: `/product/produk-fiktif-tidak-ada`.
  * *Hasil:* Tampil halaman penanganan *"Produk Tidak Ditemukan"* yang ramah beserta tombol *"Kembali ke Katalog Produk"*, tanpa memicu crash aplikasi.
