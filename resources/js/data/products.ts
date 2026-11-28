import { Product } from '@/types/catalog';

export const BRANCH_PUSAAT = 'Calosa Laptop & Gadget Store Gajayana';
export const BRANCH_SUHAT = 'Calosa Laptop & Gadget Store Panjaitan';
export const BRANCH_SURABAYA = 'Calosa Laptop & Gadget Store Dharmahusada';

export const PRODUCTS: Product[] = [
  // ==========================================
  // 1. KATEGORI: NOTEBOOK (4 Produk)
  // ==========================================
  {
    id: 1,
    slug: 'asus-rog-zephyrus-g14-ga403',
    name: 'ASUS ROG Zephyrus G14 OLED GA403UI',
    brand: 'ASUS',
    category: 'Notebook',
    subCategory: 'Gaming Laptop',
    price: 33999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi ASUS Indonesia + 1 Tahun ASUS Perfect Warranty',
    description: 'Laptop gaming ultra tipis dengan layar OLED 3K 120Hz dan prosesor AMD Ryzen 9 8945HS serta NVIDIA GeForce RTX 4070.',
    highlightSpecs: ['Ryzen 9 8945HS', 'RTX 4070 8GB', '32GB LPDDR5X / 1TB SSD'],
    specs: {
      'Prosesor': 'AMD Ryzen 9 8945HS (8 Core, hingga 5.2 GHz)',
      'Kartu Grafis': 'NVIDIA GeForce RTX 4070 Laptop GPU 8GB GDDR6',
      'Memori RAM': '32GB LPDDR5X 6400MHz',
      'Penyimpanan': '1TB PCIe 4.0 NVMe M.2 SSD',
      'Layar': '14 inci 3K (2880 x 1800) OLED 120Hz 0.2ms',
      'Bobot': '1.50 kg',
      'Baterai': '73WHrs 4-cell Li-ion',
    },
  },
  {
    id: 2,
    slug: 'lenovo-loq-15iax9-intel-i5',
    name: 'Lenovo LOQ 15IAX9 Intel Core i5-12450HX',
    brand: 'Lenovo',
    category: 'Notebook',
    subCategory: 'Gaming Laptop',
    price: 11499000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Lenovo Premium Care',
    description: 'Laptop gaming entry-level bertenaga Intel Core Gen 12 dengan kartu grafis RTX 3050 6GB GDDR6 untuk kebutuhan produktivitas dan gaming.',
    highlightSpecs: ['Core i5-12450HX', 'RTX 3050 6GB', '12GB DDR5 / 512GB SSD'],
    specs: {
      'Prosesor': 'Intel Core i5-12450HX (8 Core, 12 Thread, hingga 4.4 GHz)',
      'Kartu Grafis': 'NVIDIA GeForce RTX 3050 6GB GDDR6',
      'Memori RAM': '12GB SO-DIMM DDR5-4800',
      'Penyimpanan': '512GB SSD M.2 2242 PCIe 4.0x4 NVMe',
      'Layar': '15.6 inci FHD (1920x1080) IPS 144Hz 100% sRGB',
      'Bobot': '2.38 kg',
      'Baterai': '60Wh',
    },
  },
  {
    id: 3,
    slug: 'acer-aspire-lite-14-al14-31p',
    name: 'Acer Aspire Lite 14 AL14-31P Intel N100',
    brand: 'Acer',
    category: 'Notebook',
    subCategory: 'Ultrabook',
    price: 4999000,
    branches: [BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: null, // TC-01: Null Image (Placeholder Fallback)
    warranty: '1 Tahun Garansi Resmi Acer Indonesia',
    description: null, // TC-03: Null Description
    highlightSpecs: ['Intel N100', '8GB DDR5', '512GB NVMe SSD'],
    specs: {
      'Prosesor': 'Intel Processor N100 (4 Core, 4 Thread, hingga 3.4 GHz)',
      'Kartu Grafis': 'Intel UHD Graphics',
      'Memori RAM': '8GB DDR5 (Single slot, upgradeable)',
      'Penyimpanan': '512GB NVMe SSD',
      'Layar': '14.0 inci WUXGA (1920 x 1200) IPS Acer ComfyView',
      'Bobot': '1.35 kg',
      'Baterai': '45.6 Wh 2-cell',
    },
  },
  {
    id: 4,
    slug: 'apple-macbook-air-m3-13-inch',
    name: 'Apple MacBook Air 13 inci M3 Chip 2024',
    brand: 'Apple',
    category: 'Notebook',
    subCategory: 'Ultrabook',
    price: 17999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80',
    warranty: null, // TC-02: Null Warranty
    description: 'Laptop super tipis dan cepat dengan chip Apple M3, daya tahan baterai hingga 18 jam, dan layar Liquid Retina memukau.',
    highlightSpecs: ['Apple M3 8-Core', '8GB Unified Memory', '256GB SSD Storage'],
    specs: {
      'Prosesor': 'Apple M3 chip (8-core CPU, 16-core Neural Engine)',
      'Kartu Grafis': '8-core GPU hardware-accelerated ray tracing',
      'Memori RAM': '8GB Unified Memory',
      'Penyimpanan': '256GB SSD',
      'Layar': '13.6 inci Liquid Retina 2560 x 1664 True Tone',
      'Bobot': '1.24 kg',
      'Baterai': '52.6 watt-hour lithium-polymer',
    },
  },

  // ==========================================
  // 2. KATEGORI: SMARTPHONE (2 Produk)
  // ==========================================
  {
    id: 5,
    slug: 'samsung-galaxy-s24-ultra-12gb-256gb',
    name: 'Samsung Galaxy S24 Ultra 5G 12GB/256GB Titanium Gray',
    brand: 'Samsung',
    category: 'Smartphone',
    subCategory: 'Flagship Smartphone',
    price: 19999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi SEIN (Samsung Electronics Indonesia)',
    description: 'Smartphone flagship dengan rangka titanium, S Pen terintegrasi, Galaxy AI, kamera utama 200MP, dan prosesor Snapdragon 8 Gen 3 for Galaxy.',
    highlightSpecs: ['Snapdragon 8 Gen 3', 'Kamera 200MP + S Pen', 'Layar 6.8" QHD+ Dynamic AMOLED 2X'],
    specs: {
      'Prosesor': 'Qualcomm Snapdragon 8 Gen 3 for Galaxy (4nm)',
      'Memori & Storage': '12GB RAM / 256GB UFS 4.0',
      'Layar': '6.8 inci Dynamic AMOLED 2X QHD+ 120Hz Gorilla Armor',
      'Kamera Belakang': '200MP Wide + 50MP Periscope 5x + 10MP Telephoto 3x + 12MP Ultrawide',
      'Baterai': '5000 mAh (45W Wired, 15W Wireless)',
      'Ketahanan': 'IP68 Tahan Air & Debu',
    },
  },
  {
    id: 6,
    slug: 'xiaomi-14t-pro-12gb-512gb',
    name: 'Xiaomi 14T Pro 5G 12GB/512GB Leica Camera',
    brand: 'Xiaomi',
    category: 'Smartphone',
    subCategory: 'Android Smartphone',
    price: 8999000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
    warranty: '24 Bulan Garansi Resmi Xiaomi Indonesia',
    description: 'Smartphone fotografi kolaborasi Leica Summilux dengan chipset Dimensity 9300+, layar AMOLED 144Hz, dan pengisian super cepat 120W HyperCharge.',
    highlightSpecs: ['MediaTek Dimensity 9300+', 'Lensa Optik Leica Summilux', '120W HyperCharge 5000mAh'],
    specs: {
      'Prosesor': 'MediaTek Dimensity 9300+ (4nm)',
      'Memori & Storage': '12GB LPDDR5X / 512GB UFS 4.0',
      'Layar': '6.67 inci CrystalRes AMOLED 1.5K 144Hz (4000 nits)',
      'Kamera': '50MP Leica Main + 50MP Telephoto + 12MP Ultrawide',
      'Baterai': '5000 mAh (120W Wired, 50W Wireless)',
      'Ketahanan': 'IP68 Tahan Air & Debu',
    },
  },

  // ==========================================
  // 3. KATEGORI: TABLET (2 Produk)
  // ==========================================
  {
    id: 7,
    slug: 'xiaomi-pad-6-8gb-256gb-gravity-gray',
    name: 'Xiaomi Pad 6 8GB/256GB Snapdragon 870',
    brand: 'Xiaomi',
    category: 'Tablet',
    subCategory: 'Tablet Android',
    price: 4999000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
    warranty: '15 Bulan Garansi Resmi Xiaomi Indonesia',
    description: 'Tablet kerja dan hiburan dengan layar 11 inci WQHD+ 144Hz, prosesor kencang Snapdragon 870, dan 4 speaker stereo Dolby Atmos.',
    highlightSpecs: ['Snapdragon 870 5G', 'Layar 11" 144Hz 2.8K', 'Baterai 8840mAh 33W Fast Charge'],
    specs: {
      'Prosesor': 'Qualcomm Snapdragon 870 (Octa-core hingga 3.2 GHz)',
      'Memori & Storage': '8GB RAM LPDDR5 / 256GB UFS 3.1',
      'Layar': '11 inci LCD 2880 x 1800 (309 ppi) 144Hz HDR10 Dolby Vision',
      'Kamera': 'Belakang 13MP / Depan 8MP',
      'Kapasitas Baterai': '8840 mAh (Pengisian daya 33 Watt)',
      'Bobot': '490 gram',
    },
  },
  {
    id: 8,
    slug: 'apple-ipad-10th-generation-wi-fi-64gb',
    name: 'Apple iPad Generasi ke-10 Wi-Fi 64GB',
    brand: 'Apple',
    category: 'Tablet',
    subCategory: 'Tablet iOS',
    price: 5899000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Apple Indonesia',
    description: 'iPad all-screen berlayar Liquid Retina 10.9 inci bertenaga chip A14 Bionic dengan konektivitas USB-C cepat dan kamera depan lanskap 12MP.',
    highlightSpecs: ['A14 Bionic Chip', 'Layar Liquid Retina 10.9"', 'Port USB Type-C'],
    specs: {
      'Chipset': 'Apple A14 Bionic (6-core CPU, 4-core GPU, 16-core Neural Engine)',
      'Penyimpanan': '64GB',
      'Layar': '10.9 inci Liquid Retina LED IPS 2360 x 1640 piksel',
      'Kamera': 'Kamera Depan Ultra Wide 12MP Lanskap / Belakang 12MP Wide',
      'Keamanan': 'Touch ID pada tombol atas',
      'Dukungan Stylus': 'Apple Pencil (generasi ke-1 via adaptor / USB-C)',
    },
  },

  // ==========================================
  // 4. KATEGORI: SMARTWATCH (2 Produk)
  // ==========================================
  {
    id: 9,
    slug: 'samsung-galaxy-watch-6-40mm-bluetooth',
    name: 'Samsung Galaxy Watch6 40mm Bluetooth Smartwatch',
    brand: 'Samsung',
    category: 'Smartwatch',
    subCategory: 'Smartwatch',
    price: 3299000,
    branches: [BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Samsung Electronics Indonesia',
    description: 'Jam tangan pintar pendamping kesehatan harian dengan bezel lebih tipis, layar Sapphire Crystal tahan gores, dan pemantau kualitas tidur canggih.',
    highlightSpecs: ['Layar Sapphire Crystal Super AMOLED', 'Sensor BioActive 3-in-1', 'Sistem Operasi Wear OS Powered by Samsung'],
    specs: {
      'Ukuran Case': '40mm Armor Aluminum case',
      'Layar': '1.3 inci Super AMOLED (432 x 432 piksel)',
      'Ketahanan Air': '5ATM + IP68 / MIL-STD-810H',
      'Kapasitas Baterai': '300 mAh (Pengisian Cepat Nirkabel)',
      'Konektivitas': 'Bluetooth 5.3, Wi-Fi 2.4GHz & 5GHz, NFC, GPS',
    },
  },
  {
    id: 10,
    slug: 'huawei-band-9-smartband-lightweight',
    name: 'HUAWEI Band 9 Smartband Ultra-Thin Design',
    brand: 'Huawei',
    category: 'Smartwatch',
    subCategory: 'Smartband',
    price: 499000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Huawei Indonesia',
    description: 'Gelang pintar super ringan dan tipis dengan layar AMOLED 1.47 inci, pemantauan tidur TruSleep 4.0 yang ditingkatkan, serta baterai tahan hingga 14 hari.',
    highlightSpecs: ['Bodi Tipis 8.99mm & 14 gram', 'Layar AMOLED 1.47"', 'Baterai Tahan Hingga 14 Hari'],
    specs: {
      'Dimensi & Bobot': '43.45 x 24.86 x 8.99 mm, bobot 14 gram (tanpa strap)',
      'Layar': '1.47 inci AMOLED 194 x 368 piksel',
      'Tahan Air': '5 ATM (Tahan air hingga kedalaman 50 meter)',
      'Kompatibilitas': 'Android 8.0+ atau iOS 13.0+',
      'Pengisian Daya': 'Port pengisian daya magnetik (Fast Charging)',
    },
  },

  // ==========================================
  // 5. KATEGORI: MONITOR (2 Produk)
  // ==========================================
  {
    id: 11,
    slug: 'asus-tuf-gaming-vg249q3a-24-inch-180hz',
    name: 'ASUS TUF Gaming VG249Q3A 23.8" FHD Fast IPS 180Hz',
    brand: 'ASUS',
    category: 'Monitor',
    subCategory: 'Gaming Monitor',
    price: 2199000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80',
    warranty: '3 Tahun Garansi Resmi ASUS Indonesia',
    description: 'Monitor gaming esports 23.8 inci Full HD panel Fast IPS dengan refresh rate 180Hz, response time 1ms (GTG), dan dukungan FreeSync Premium.',
    highlightSpecs: ['Fast IPS 180Hz 1ms', '99% sRGB Color Gamut', 'FreeSync Premium & ELMB'],
    specs: {
      'Ukuran & Panel': '23.8 inci Fast IPS Non-Glare',
      'Resolusi': '1920 x 1080 (Full HD)',
      'Refresh Rate & Respon': '180Hz / 1ms (GTG)',
      'Akurasi Warna': '99% sRGB',
      'Port Konektivitas': '2x HDMI 2.0, 1x DisplayPort 1.2, Earphone Jack',
      'VESA Mount': '100 x 100 mm',
    },
  },
  {
    id: 12,
    slug: 'lg-ultrafine-27up650-w-4k-uhd-ips',
    name: 'LG 27UP650-W 27" 4K UHD IPS VESA DisplayHDR 400',
    brand: 'LG',
    category: 'Monitor',
    subCategory: 'Productivity Monitor',
    price: 4650000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?w=600&q=80',
    warranty: '3 Tahun Garansi Resmi LG Electronics Indonesia',
    description: 'Monitor 27 inci beresolusi 4K UHD dengan cakupan warna DCI-P3 95%, sertifikasi VESA DisplayHDR 400, dan stand ergonomis adjustable.',
    highlightSpecs: ['27" 4K UHD (3840x2160)', 'DCI-P3 95% & HDR400', 'Height, Pivot & Tilt Stand'],
    specs: {
      'Ukuran & Panel': '27 inci IPS 3-Side Virtually Borderless',
      'Resolusi': '3840 x 2160 (4K UHD)',
      'Refresh Rate & Respon': '60Hz / 5ms (GtG at Faster)',
      'Akurasi Warna': 'DCI-P3 95% (Typ.), VESA DisplayHDR 400',
      'Port Konektivitas': '2x HDMI, 1x DisplayPort 1.4, Headphone Out',
    },
  },

  // ==========================================
  // 6. KATEGORI: PRINTER (2 Produk)
  // ==========================================
  {
    id: 13,
    slug: 'epson-ecotank-l3250-wi-fi-all-in-one',
    name: 'Epson EcoTank L3250 Wi-Fi All-in-One Ink Tank Printer',
    brand: 'Epson',
    category: 'Printer',
    subCategory: 'Ink Tank Printer',
    price: 2799000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&q=80',
    warranty: '2 Tahun atau 30.000 Lembar Garansi Resmi Epson Indonesia',
    description: 'Printer multifungsi (Print, Scan, Copy) hemat tinta dengan tangki terintegrasi, konektivitas Wi-Fi Direct, dan dukungan aplikasi Epson Smart Panel.',
    highlightSpecs: ['Print, Scan, Copy + Wi-Fi', 'Botol Tinta 003 Anti-Tumpah', 'Cetak hingga 4.500 Halaman Hitam'],
    specs: {
      'Fungsi': 'Print, Scan, Copy',
      'Resolusi Cetak': '5760 x 1440 dpi (Variable-Sized Droplet)',
      'Kecepatan Cetak': 'Hingga 10.0 ipm (Hitam) / 5.0 ipm (Warna)',
      'Konektivitas': 'USB 2.0, Wi-Fi IEEE 802.11b/g/n, Wi-Fi Direct',
      'Tipe Tinta': 'Epson 003 (Black, Cyan, Magenta, Yellow)',
    },
  },
  {
    id: 14,
    slug: 'canon-pixma-g2010-all-in-one-ink-tank',
    name: 'Canon PIXMA G2010 All-in-One Ink Tank Printer',
    brand: 'Canon',
    category: 'Printer',
    subCategory: 'Ink Tank Printer',
    price: 1985000,
    branches: [BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: null, // TC-01: Null Image (Placeholder Fallback)
    warranty: '2 Tahun Garansi Resmi Canon Datascrip Indonesia',
    description: 'Printer tangki tinta isi ulang berkapasitas tinggi dengan layar LCD 1.2 inci untuk kemudahan fotokopi dan pencetakan dokumen volume besar.',
    highlightSpecs: ['Print, Scan, Copy', 'LCD Mono 1.2 Segmen', 'Cetak Borderless hingga A4'],
    specs: {
      'Fungsi': 'Print, Scan, Copy',
      'Resolusi Cetak': '4800 x 1200 dpi',
      'Kecepatan Cetak': '8.8 ipm (Hitam) / 5.0 ipm (Warna)',
      'Konektivitas': 'Hi-Speed USB 2.0',
      'Tipe Tinta': 'GI-790 (Black, Cyan, Magenta, Yellow)',
    },
  },

  // ==========================================
  // 7. KATEGORI: PROJECTOR (1 Produk)
  // ==========================================
  {
    id: 15,
    slug: 'epson-eb-e01-xga-3300-lumens-3lcd-projector',
    name: 'Epson EB-E01 XGA 3300 Lumens 3LCD Projector',
    brand: 'Epson',
    category: 'Projector',
    subCategory: 'Business & Education Projector',
    price: 5450000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Epson Indonesia (Lampu 1 Tahun / 1000 Jam)',
    description: 'Proyektor presentasi 3LCD dengan tingkat kecerahan tinggi 3.300 lumens, kontras 15.000:1, dan umur lampu hingga 12.000 jam dalam mode Eco.',
    highlightSpecs: ['3.300 Lumens 3LCD', 'Resolusi Native XGA (1024x768)', 'Umur Lampu 12.000 Jam (Eco)'],
    specs: {
      'Teknologi Proyeksi': '3LCD Technology (RGB liquid crystal shutter)',
      'Resolusi Native': 'XGA (1024 x 768), Aspek Rasio 4:3',
      'Kecerahan': '3.300 Lumens (White & Colour Light Output)',
      'Rasio Kontras': '15.000 : 1',
      'Konektivitas': '1x HDMI, 1x VGA (D-Sub 15pin), 1x USB Type-B',
    },
  },

  // ==========================================
  // 8. KATEGORI: MOUSE (2 Produk)
  // ==========================================
  {
    id: 16,
    slug: 'logitech-g502-hero-high-performance-mouse',
    name: 'Logitech G502 HERO High Performance Gaming Mouse',
    brand: 'Logitech',
    category: 'Mouse',
    subCategory: 'Gaming Mouse',
    price: 689000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Logitech Indonesia',
    description: 'Mouse gaming legendaris dengan sensor presisi optik HERO 25K, 11 tombol yang dapat diprogram, dan bobot pemberat yang dapat disesuaikan.',
    highlightSpecs: ['Sensor HERO 25.600 DPI', '11 Tombol Program', 'Sistem Pemberat 5x 3.6g'],
    specs: {
      'Sensor': 'HERO 25K (Optik)',
      'Resolusi': '100 – 25.600 DPI',
      'Koneksi': 'Kabel USB Braided (2.1 meter)',
      'Pencahayaan': 'RGB LIGHTSYNC 1 Zona',
      'Berat Fisik': '121 gram (mouse saja)',
    },
  },
  {
    id: 17,
    slug: 'logitech-mx-master-3s-wireless-mouse',
    name: 'Logitech MX Master 3S Performance Wireless Mouse',
    brand: 'Logitech',
    category: 'Mouse',
    subCategory: 'Wireless Office Mouse',
    price: 1589000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Logitech Indonesia',
    description: 'Mouse produktivitas nirkabel ergonomis dengan klik senyap Quiet Clicks, sensor 8.000 DPI yang bekerja di atas kaca, dan roda gulir MagSpeed elektromagnetik.',
    highlightSpecs: ['Sensor 8.000 DPI Track-on-Glass', 'MagSpeed Scroll Wheel', 'Multi-Device Bluetooth & Logi Bolt'],
    specs: {
      'Sensor': 'Darkfield High Precision (200 – 8.000 DPI)',
      'Konektivitas': 'Bluetooth Low Energy & Logi Bolt USB Receiver',
      'Baterai': 'Li-Po 500 mAh (Hingga 70 hari penggunaan penuh)',
      'Pengisian Daya': 'USB-C Quick Charge (1 menit untuk 3 jam pakai)',
      'Berat Fisik': '141 gram',
    },
  },

  // ==========================================
  // 9. KATEGORI: KEYBOARD (2 Produk)
  // ==========================================
  {
    id: 18,
    slug: 'razer-blackwidow-v4-tenkeyless',
    name: 'Razer BlackWidow V4 X Mechanical Gaming Keyboard',
    brand: 'Razer',
    category: 'Keyboard',
    subCategory: 'Mechanical Keyboard',
    price: 1899000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Razer Distributor Indonesia',
    description: 'Keyboard mekanik bertenaga Razer Green Switch dengan umpan balik taktil clicky, 6 tombol makro khusus, dan pencahayaan Chroma RGB.',
    highlightSpecs: ['Razer Green Clicky Switch', '6 Tombol Makro Khusus', 'Chroma RGB Per-Key'],
    specs: {
      'Tipe Switch': 'Razer Green Mechanical Switches (Clicky)',
      'Ukuran': 'Full Size (104 Tombol + 6 Tombol Makro)',
      'Keycaps': 'Doubleshot ABS Keycaps',
      'Konektivitas': 'Kabel USB Terhubung',
      'Peredam Suara': 'Busa peredam suara PCB terpasang',
    },
  },
  {
    id: 19,
    slug: 'keychron-k2-pro-qmk-via-wireless-mechanical',
    name: 'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard 75%',
    brand: 'Keychron',
    category: 'Keyboard',
    subCategory: 'Wireless Mechanical Keyboard',
    price: 1650000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Keychron Indonesia',
    description: 'Keyboard mekanik custom layout 75% yang mendukung pemetaan tombol QMK/VIA, hot-swappable PCB, dan kompatibilitas penuh macOS serta Windows.',
    highlightSpecs: ['Layout 75% Hot-Swappable', 'Dukungan QMK/VIA Custom', 'Bluetooth 5.1 & Wired USB-C'],
    specs: {
      'Layout': '75% (84 Tombol) Mac & Windows',
      'Tipe Switch': 'Keychron K Pro Red / Brown (Hot-Swappable 3-pin & 5-pin)',
      'Keycaps': 'OSA Profile Double-Shot PBT',
      'Konektivitas': 'Bluetooth 5.1 (hingga 3 perangkat) & Kabel USB Type-C',
      'Baterai': '4000 mAh Rechargeable Li-polymer',
    },
  },

  // ==========================================
  // 10. KATEGORI: KEYBOARD MOUSE (1 Produk)
  // ==========================================
  {
    id: 20,
    slug: 'logitech-mk270r-wireless-keyboard-mouse-combo',
    name: 'Logitech MK270R Wireless Keyboard and Mouse Combo',
    brand: 'Logitech',
    category: 'Keyboard Mouse',
    subCategory: 'Wireless Combo',
    price: 339000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
    warranty: '3 Tahun Garansi Resmi Logitech Indonesia',
    description: 'Paket keyboard ukuran penuh tahan tumpahan cairan dan mouse optik ringkas dengan satu nano receiver USB 2.4GHz yang stabil hingga 10 meter.',
    highlightSpecs: ['1 Nano Receiver 2.4GHz', 'Keyboard Full-Size Tahan Tumpahan', 'Baterai Tahan Hingga 36 Bulan'],
    specs: {
      'Konektivitas': 'Wireless 2.4GHz (1x USB Nano Receiver)',
      'Jangkauan Nirkabel': 'Hingga 10 meter',
      'Layout Keyboard': 'Full-Size dengan Numpad & 8 Tombol Pintasan Media',
      'Baterai Keyboard': '2x AAA (hingga 36 bulan)',
      'Baterai Mouse': '1x AA (hingga 12 bulan)',
    },
  },

  // ==========================================
  // 11. KATEGORI: MOUSEPAD (1 Produk)
  // ==========================================
  {
    id: 21,
    slug: 'steelseries-qck-heavy-large-gaming-mousepad',
    name: 'SteelSeries QcK Heavy Large Gaming Mousepad (450x400x6mm)',
    brand: 'SteelSeries',
    category: 'Mousepad',
    subCategory: 'Gaming Mousepad',
    price: 425000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi SteelSeries Indonesia',
    description: 'Mousepad kain mikro-tenun ekstra tebal 6mm dengan alas karet anti-selip untuk kontrol sensor optik maupun laser yang presisi dan nyaman di pergelangan tangan.',
    highlightSpecs: ['Ukuran Large 450 x 400 mm', 'Ketebalan Ekstra 6 mm', 'Permukaan Micro-Woven Cloth'],
    specs: {
      'Dimensi': '450 mm x 400 mm x 6 mm',
      'Material Permukaan': 'Exclusive QcK Micro-Woven Cloth',
      'Material Alas': 'Non-Slip Natural Rubber Base',
      'Kompatibilitas Sensor': 'Optimal untuk sensor optik DPI rendah maupun tinggi',
    },
  },

  // ==========================================
  // 12. KATEGORI: WEBCAM (1 Produk)
  // ==========================================
  {
    id: 22,
    slug: 'logitech-c920-pro-hd-1080p-webcam',
    name: 'Logitech C920 Pro HD 1080p Full HD Streaming Webcam',
    brand: 'Logitech',
    category: 'Webcam',
    subCategory: 'Full HD Webcam',
    price: 1149000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=600&q=80',
    warranty: '2 Tahun Garansi Resmi Logitech Indonesia',
    description: 'Webcam Full HD 1080p dengan lensa kaca lima elemen, autofokus HD otomatis, koreksi cahaya RightLight 2, dan mikrofon stereo ganda untuk rapat online maupun streaming.',
    highlightSpecs: ['Full HD 1080p / 30fps', 'Lensa Kaca Autofokus HD', 'Mikrofon Stereo Ganda'],
    specs: {
      'Resolusi Maksimal': '1080p/30fps – 720p/30fps',
      'Jenis Fokus': 'Autofokus HD (Lensa kaca 5 elemen)',
      'Bidang Pandang (dFoV)': '78 derajat',
      'Mikrofon': 'Mikrofon stereo terintegrasi (jangkauan hingga 1 meter)',
      'Konektivitas': 'USB-A Plug-and-Play (panjang kabel 1.5 meter)',
    },
  },

  // ==========================================
  // 13. KATEGORI: CAMERA (1 Produk)
  // ==========================================
  {
    id: 23,
    slug: 'sony-zv-e10-kit-16-50mm-mirrorless-vlog-camera',
    name: 'Sony ZV-E10 Kit 16-50mm f/3.5-5.6 OSS Mirrorless Vlog Camera',
    brand: 'Sony',
    category: 'Camera',
    subCategory: 'Mirrorless Camera',
    price: 10499000,
    branches: [BRANCH_PUSAAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Sony Indonesia',
    description: 'Kamera mirrorless APS-C 24.2MP khusus pembuat konten dan vlog dengan fitur Background Defocus satu tombol, Product Showcase Setting, serta perekaman video 4K.',
    highlightSpecs: ['Sensor APS-C Exmor CMOS 24.2MP', 'Video 4K 30p & Real-Time Eye AF', 'Mikrofon Directional 3-Capsule'],
    specs: {
      'Sensor Gambar': 'APS-C (23.5 x 15.6 mm) Exmor CMOS 24.2 Megapiksel',
      'Mount Lensa': 'Sony E-Mount (Termasuk Lensa Kit E PZ 16-50mm OSS)',
      'Rekaman Video': '4K UHD hingga 30p, Full HD hingga 120p',
      'Layar': '3.0 inci TFT LCD Vari-Angle Touchscreen',
      'Konektivitas': 'USB-C (Webcam UVC/UAC), Micro HDMI, Wi-Fi, Bluetooth',
    },
  },

  // ==========================================
  // 14. KATEGORI: FLASHDISK (1 Produk)
  // ==========================================
  {
    id: 24,
    slug: 'sandisk-ultra-dual-drive-go-usb-type-c-128gb',
    name: 'SanDisk Ultra Dual Drive Go USB Type-C & Type-A 128GB',
    brand: 'SanDisk',
    category: 'Flashdisk',
    subCategory: 'Dual Drive USB-C',
    price: 175000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT, BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1618410320928-25228d811631?w=600&q=80',
    warranty: '5 Tahun Garansi Resmi SanDisk Indonesia (Datascrip / Astrindo)',
    description: null, // TC-03: Null Description
    highlightSpecs: ['Konektor Ganda USB-C & USB-A', 'Kecepatan Baca hingga 400MB/s', 'Desain Swivel 2-in-1'],
    specs: {
      'Kapasitas': '128GB',
      'Antarmuka': 'USB 3.2 Gen 1 (Type-C & Type-A)',
      'Kecepatan Baca': 'Hingga 400 MB/s',
      'Kompatibilitas': 'Smartphone USB-C, Tablet, Mac, dan PC Windows',
      'Dimensi': '44.41 x 12.10 x 8.60 mm',
    },
  },

  // ==========================================
  // 15. KATEGORI: ACCESSORIES (2 Produk)
  // ==========================================
  {
    id: 25,
    slug: 'ugreen-nexode-65w-gan-fast-charger',
    name: 'UGREEN Nexode 65W GaN Fast Charger 3-Port Type-C',
    brand: 'UGREEN',
    category: 'Accessories',
    subCategory: 'Charger & Power Adapter',
    price: 349000,
    branches: [BRANCH_SURABAYA],
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80',
    warranty: null, // TC-02: Null Warranty
    description: 'Kepala charger ringkas berteknologi GaN dengan output maksimal 65W, memiliki 2 port USB-C dan 1 port USB-A untuk mengisi daya laptop dan ponsel bersamaan.',
    highlightSpecs: ['Output Maksimal 65W', 'Teknologi GaN Fast Charge', '3 Port (2x USB-C + 1x USB-A)'],
    specs: {
      'Total Output': 'Maksimal 65 Watt',
      'Port': '2x USB Type-C, 1x USB Type-A',
      'Protokol Fast Charging': 'PD 3.0, PPS, QC 4.0+, SCP, AFC',
      'Dimensi': '66 x 40 x 31 mm',
      'Material': 'PC tahan api (Fireproof PC)',
    },
  },
  {
    id: 26,
    slug: 'fantech-sonar-gs202-rgb-gaming-speaker',
    name: 'Fantech Sonar GS202 Sakura Edition USB Speaker',
    brand: 'Fantech',
    category: 'Accessories',
    subCategory: 'Audio & Speaker',
    price: 115000,
    branches: [BRANCH_PUSAAT, BRANCH_SUHAT],
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80',
    warranty: '1 Tahun Garansi Resmi Fantech Indonesia',
    description: 'Speaker multimedia desktop dengan desain kompak, pencahayaan RGB dinamis, dan kontrol volume in-line yang mudah diakses.',
    highlightSpecs: ['Driver 45mm Stereo', 'Pencahayaan RGB Lighting', 'Koneksi 3.5mm AUX + USB Power'],
    specs: {
      'Driver Unit': '45mm x 2',
      'Respons Frekuensi': '130Hz - 20.000Hz',
      'Koneksi Daya': 'USB 5V',
      'Koneksi Audio': 'Jack Audio 3.5mm Stereo',
      'Panjang Kabel': '1.2 meter',
    },
  },
];