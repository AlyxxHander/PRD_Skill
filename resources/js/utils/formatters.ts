/**
 * Memformat angka numerik menjadi format mata uang Rupiah standar
 * Contoh: 14999000 -> "Rp 14.999.000"
 */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\s+/g, ' ');
}

/**
 * Menghapus spasi berlebih dan mengubah teks menjadi huruf kecil untuk pencarian
 */
export function normalizeText(text: string): string {
  return text.trim().toLowerCase();
}