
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
      { id: 'grid-rounded', name: 'Rounded Grid', description: 'Kartu produk dengan sudut membulat.' },
      { id: 'grid-standard', name: 'Standard Grid', description: 'Grid produk standar.' },
      { id: 'editorial-grid', name: 'Editorial Grid', description: 'Tampilan produk bergaya editorial.' },
      { id: 'minimal-grid', name: 'Minimal Grid', description: 'Kartu produk minimalis.' },
      { id: 'simple-grid', name: 'Simple Grid', description: 'Grid sederhana dan rapi.' },
      { id: 'compact-grid', name: 'Compact Grid', description: 'Menampilkan lebih banyak produk.' },
      { id: 'colorful-grid', name: 'Colorful Grid', description: 'Kartu produk dengan aksen kreatif.' },
      { id: 'masonry', name: 'Masonry', description: 'Susunan kartu dengan tinggi bervariasi.' },
      { id: 'game-cards', name: 'Gaming Cards', description: 'Kartu game dan produk digital dengan aksen neon.' },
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
