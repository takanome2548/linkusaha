
/**
 * LinkUsaha — Section Catalog
 * Phase 02: Design System
 *
 * Section = bagian penyusun website.
 * Preset = variasi desain siap pakai.
 */

export const sectionCatalog = [
  // ==========================================
  // HEADER
  // ==========================================
  {
    id: 'header',
    name: 'Header',
    description: 'Logo, identitas usaha, dan navigasi.',
    icon: 'panel-top',
    required: true,
    defaultVisible: true,
    presets: [
      { id: 'clean', name: 'Clean Header', description: 'Navigasi sederhana.' },
      { id: 'floating', name: 'Floating Header', description: 'Header dengan tampilan mengambang.' },
      { id: 'classic', name: 'Classic Header', description: 'Navigasi klasik dan elegan.' },
      { id: 'overlay', name: 'Overlay Header', description: 'Header di atas gambar hero.' },
      { id: 'gaming-dark', name: 'Gaming Dark Header', description: 'Header gelap dengan navigasi bergaya gaming.' },
    ],
  },

  // ==========================================
  // HERO
  // ==========================================
  {
    id: 'hero',
    name: 'Hero',
    description: 'Bagian utama yang pertama dilihat pengunjung.',
    icon: 'image',
    required: true,
    defaultVisible: true,
    presets: [
      { id: 'split-image', name: 'Split Image', description: 'Teks dan gambar berdampingan.' },
      { id: 'full-image', name: 'Full Image', description: 'Gambar memenuhi area utama.' },
      { id: 'centered', name: 'Centered', description: 'Judul dan gambar di tengah.' },
      { id: 'split-editorial', name: 'Editorial Split', description: 'Komposisi teks dan gambar elegan.' },
      { id: 'minimal-centered', name: 'Minimal Centered', description: 'Hero sederhana dan bersih.' },
      { id: 'product-focus', name: 'Product Focus', description: 'Produk menjadi fokus utama.' },
      { id: 'shape-image', name: 'Shape Image', description: 'Gambar dengan bentuk dekoratif.' },
      { id: 'layered-image', name: 'Layered Image', description: 'Komposisi gambar bertumpuk.' },
      { id: 'gaming-banner', name: 'Gaming Promo Banner', description: 'Banner promosi untuk game dan top-up digital.' },
      {
        id: 'gaming-store-hero',
        name: 'Gaming Store Hero',
        description: 'Hero bergaya toko game digital dengan tampilan gaming yang lebih modern.',
      },
            {
        id: 'floating-stack',
        name: 'Floating Stack',
        description: 'Hero gaming dengan komposisi gambar dan kartu produk yang bertumpuk secara dinamis.',
      },
      {
        id: 'product-grid',
        name: 'Product Grid Hero',
        description: 'Hero gaming dengan produk unggulan ditampilkan dalam susunan grid.',
      },
      {
        id: 'product-carousel',
        name: 'Product Carousel Hero',
        description: 'Hero gaming dengan deretan produk unggulan yang dapat digeser secara horizontal.',
      },
      {
        id: 'full-image-carousel',
        name: 'Full Image Carousel',
        description: 'Hero gaming dengan gambar promosi berukuran besar dalam format carousel.',
      },
      {
        id: 'offer-cards',
        name: 'Offer Cards',
        description: 'Hero dengan beberapa kartu penawaran yang dapat menonjolkan promo dan produk unggulan.',
      },
    ],
  },

  // ==========================================
  // PROMO BANNER
  // ==========================================
  {
    id: 'promo-banner',
    name: 'Banner Promosi',
    description: 'Menampilkan banner iklan, promo, dan kampanye usaha dari Galeri Banner.',
    icon: 'images',
    required: false,
    defaultVisible: false,
    presets: [
      {
        id: 'single',
        name: 'Single Banner',
        description: 'Satu banner promosi dengan ukuran dan posisi gambar yang dapat disesuaikan.',
      },
      {
        id: 'slider',
        name: 'Banner Slider',
        description: 'Beberapa banner dalam slider dengan navigasi dan indikator.',
      },
      {
        id: 'promo-slide',
        name: 'Promo Slide',
        description: 'Slide promosi dengan gambar, judul, deskripsi, badge, dan tombol CTA.',
      },
      {
        id: 'coverflow',
        name: 'Coverflow / Side Peek',
        description: 'Banner utama di tengah dengan banner berikutnya terlihat di sisi.',
      },
      {
        id: 'grid',
        name: 'Banner Grid',
        description: 'Beberapa banner promosi ditampilkan dalam susunan grid.',
      },
      {
        id: 'strip',
        name: 'Promo Strip',
        description: 'Banner horizontal ringkas untuk pengumuman atau penawaran khusus.',
      },
    ],
  },

  // ==========================================
  // ABOUT
  // ==========================================
  {
    id: 'about',
    name: 'Tentang Usaha',
    description: 'Cerita dan informasi usaha.',
    icon: 'store',
    required: false,
    defaultVisible: true,
    presets: [
      { id: 'text-image', name: 'Text & Image', description: 'Teks dengan gambar pendamping.' },
      { id: 'centered-story', name: 'Centered Story', description: 'Cerita di tengah halaman.' },
      { id: 'split-story', name: 'Split Story', description: 'Cerita dengan layout dua kolom.' },
    ],
  },

  // ==========================================
  // PRODUCTS
  // ==========================================
  {
    id: 'products',
    name: 'Produk',
    description: 'Menampilkan produk dan harga.',
    icon: 'package',
    required: true,
    defaultVisible: true,
    presets: [
      {
        id: 'grid-rounded',
        name: 'Rounded Grid',
        description: 'Kartu produk dengan sudut membulat.',
      },
      {
        id: 'grid-standard',
        name: 'Standard Grid',
        description: 'Grid produk standar.',
      },
      {
        id: 'editorial-grid',
        name: 'Editorial Grid',
        description: 'Tampilan produk bergaya editorial.',
      },
      {
        id: 'minimal-grid',
        name: 'Minimal Grid',
        description: 'Kartu produk minimalis.',
      },
      {
        id: 'simple-grid',
        name: 'Simple Grid',
        description: 'Grid sederhana dan rapi.',
      },
      {
        id: 'compact-grid',
        name: 'Compact Grid',
        description: 'Menampilkan lebih banyak produk.',
      },
      {
        id: 'colorful-grid',
        name: 'Colorful Grid',
        description: 'Kartu produk dengan aksen kreatif.',
      },
      {
        id: 'masonry',
        name: 'Masonry',
        description: 'Susunan kartu dengan tinggi bervariasi.',
      },
      {
        id: 'game-cards',
        name: 'Gaming Cards',
        description: 'Kartu game dan produk digital dengan aksen neon.',
      },
      {
        id: 'card-slider',
        name: 'Card Slider',
        description: 'Kartu produk berjajar horizontal yang dapat digeser dan di-scroll.',
      },
    ],
  },

  // ==========================================
  // CATEGORIES
  // ==========================================
  {
    id: 'categories',
    name: 'Kategori Produk',
    description: 'Mengelompokkan produk berdasarkan jenis.',
    icon: 'tags',
    required: false,
    defaultVisible: true,
    presets: [
      { id: 'category-pills', name: 'Category Pills', description: 'Kategori berbentuk label.' },
      { id: 'category-cards', name: 'Category Cards', description: 'Kategori berupa kartu.' },
      { id: 'category-list', name: 'Category List', description: 'Daftar kategori sederhana.' },
    ],
  },

  // ==========================================
  // GALLERY
  // ==========================================
  {
    id: 'gallery',
    name: 'Galeri',
    description: 'Foto produk, tempat, dan aktivitas usaha.',
    icon: 'images',
    required: false,
    defaultVisible: true,
    presets: [
      { id: 'gallery-grid', name: 'Gallery Grid', description: 'Galeri berbentuk grid.' },
      { id: 'gallery-masonry', name: 'Gallery Masonry', description: 'Galeri dengan ukuran bervariasi.' },
      { id: 'gallery-slider', name: 'Gallery Slider', description: 'Galeri berbentuk slider.' },
    ],
  },

  // ==========================================
  // STATS
  // ==========================================
  {
    id: 'stats',
    name: 'Statistik',
    description: 'Menampilkan angka pencapaian, statistik usaha, dan social proof.',
    icon: 'activity',
    required: false,
    defaultVisible: false,
    presets: [
      {
        id: 'stats-cards',
        name: 'Stats Cards',
        description: 'Statistik ditampilkan dalam kartu-kartu terpisah dengan angka yang menonjol.',
      },
      {
        id: 'stats-horizontal',
        name: 'Stats Horizontal',
        description: 'Statistik berjajar horizontal untuk menampilkan beberapa pencapaian usaha.',
      },
      {
        id: 'stats-compact',
        name: 'Stats Compact',
        description: 'Statistik ringkas dengan ikon, angka, dan label.',
      },
    ],
  },

  // ==========================================
  // FEATURES / SERVICES
  // ==========================================
  {
    id: 'features',
    name: 'Fitur & Layanan',
    description: 'Menampilkan keunggulan usaha, layanan, fasilitas, dan langkah pemesanan.',
    icon: 'sparkles',
    required: false,
    defaultVisible: false,
    presets: [
      {
        id: 'features-cards',
        name: 'Features Cards',
        description: 'Menampilkan keunggulan dan nilai tambah usaha dalam kartu dengan ikon.',
      },
      {
        id: 'services-grid',
        name: 'Services Grid',
        description: 'Menampilkan daftar layanan atau jasa dalam susunan kartu.',
      },
      {
        id: 'order-steps',
        name: 'Order Steps',
        description: 'Menampilkan tahapan pemesanan agar pelanggan mudah memahami cara membeli.',
      },
    ],
  },

  // ==========================================
  // TESTIMONIALS
  // ==========================================
  {
    id: 'testimonials',
    name: 'Testimoni',
    description: 'Ulasan dan pengalaman pelanggan.',
    icon: 'message-circle',
    required: false,
    defaultVisible: false,
    presets: [
      { id: 'testimonial-cards', name: 'Testimonial Cards', description: 'Ulasan dalam bentuk kartu.' },
      { id: 'testimonial-slider', name: 'Testimonial Slider', description: 'Ulasan berbentuk slider.' },
      { id: 'testimonial-quote', name: 'Featured Quote', description: 'Satu kutipan unggulan.' },
    ],
  },

  // ==========================================
  // FAQ
  // ==========================================
  {
    id: 'faq',
    name: 'FAQ',
    description: 'Menampilkan pertanyaan umum dan jawaban seputar produk, layanan, dan pemesanan.',
    icon: 'circle-help',
    required: false,
    defaultVisible: false,
    presets: [
      {
        id: 'faq-accordion',
        name: 'FAQ Accordion',
        description: 'Daftar pertanyaan yang dapat dibuka dan ditutup satu per satu.',
      },
      {
        id: 'faq-cards',
        name: 'FAQ Cards',
        description: 'Pertanyaan dan jawaban ditampilkan dalam kartu terpisah.',
      },
      {
        id: 'faq-two-column',
        name: 'FAQ Two Column',
        description: 'Daftar pertanyaan dan jawaban dalam dua kolom.',
      },
    ],
  },

  // ==========================================
  // LOCATION
  // ==========================================
  {
    id: 'location',
    name: 'Lokasi',
    description: 'Alamat dan peta lokasi usaha.',
    icon: 'map-pin',
    required: false,
    defaultVisible: true,
    presets: [
      { id: 'map-split', name: 'Map Split', description: 'Alamat dan peta berdampingan.' },
      { id: 'map-centered', name: 'Map Centered', description: 'Peta di tengah halaman.' },
      { id: 'address-card', name: 'Address Card', description: 'Informasi alamat dalam kartu.' },
    ],
  },

  // ==========================================
  // CONTACT
  // ==========================================
  {
    id: 'contact',
    name: 'Kontak',
    description: 'WhatsApp dan media sosial usaha.',
    icon: 'phone',
    required: true,
    defaultVisible: true,
    presets: [
      { id: 'contact-simple', name: 'Simple Contact', description: 'Informasi kontak sederhana.' },
      { id: 'contact-card', name: 'Contact Card', description: 'Kontak dalam kartu.' },
      { id: 'contact-banner', name: 'Contact Banner', description: 'Banner ajakan menghubungi usaha.' },
    ],
  },

  // ==========================================
  // FOOTER
  // ==========================================
  {
    id: 'footer',
    name: 'Footer',
    description: 'Informasi penutup website.',
    icon: 'panel-bottom',
    required: true,
    defaultVisible: true,
    presets: [
      { id: 'footer-simple', name: 'Simple Footer', description: 'Footer sederhana.' },
      { id: 'footer-columns', name: 'Columns Footer', description: 'Footer dengan beberapa kolom.' },
      { id: 'footer-centered', name: 'Centered Footer', description: 'Footer dengan konten di tengah.' },
    ],
  },
];

// ==========================================
// SECTION HELPERS
// ==========================================

export function getSection(sectionId) {
  return sectionCatalog.find(
    (section) => section.id === sectionId
  ) || null;
}

export function getSectionPresets(sectionId) {
  return getSection(sectionId)?.presets || [];
}

export function getDefaultSections() {
  return sectionCatalog.map((section, index) => ({
    id: section.id,
    visible: section.defaultVisible,
    preset: section.presets[0]?.id || null,
    sortOrder: index,
  }));
}

export function validateSectionPreset(sectionId, presetId) {
  const section = getSection(sectionId);

  if (!section) return false;

  return section.presets.some(
    (preset) => preset.id === presetId
  );
}

export default sectionCatalog;
