
export const CONTENT_CONFIG_VERSION = 2;

// ==========================================
// GENERAL HELPERS
// ==========================================

function createId(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

/**
 * Membuat salinan data tanpa mempertahankan referensi asli.
 */
function clone(value) {
  if (value === undefined) return undefined;

  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Gunakan fallback JSON jika structuredClone gagal.
    }
  }

  return JSON.parse(JSON.stringify(value));
}

function isObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

function cleanString(value) {
  return typeof value === 'string' ? value : '';
}

/**
 * Mengubah nilai statistik menjadi string.
 *
 * Nilai statistik boleh berupa angka atau teks agar
 * format seperti 1.200+, 4.9/5, dan 24/7 didukung.
 */
function normalizeStatValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  return cleanString(value);
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Mengambil nilai pertama yang tersedia.
 *
 * String kosong tetap dianggap sebagai nilai yang valid.
 * Ini penting agar konten yang sengaja dikosongkan pemilik
 * tidak kembali mengambil nilai dari alias lama.
 */
function firstDefined(...values) {
  return values.find(
    (value) => value !== undefined && value !== null
  );
}

/**
 * Mengambil string pertama yang tidak kosong.
 *
 * Digunakan untuk pemetaan sumber data bisnis,
 * bukan untuk menentukan apakah konten editor sengaja dikosongkan.
 */
function firstNonEmptyString(...values) {
  return values.find(
    (value) =>
      typeof value === 'string' &&
      value.trim().length > 0
  ) || '';
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(
    object,
    key
  );
}

/**
 * Membuat ID fallback deterministik untuk item lama.
 *
 * ID tidak dibuat menggunakan Math.random() saat render
 * agar React key tidak berubah pada setiap render.
 */
function createLegacyItemId(prefix, index) {
  return `${prefix}-legacy-${index + 1}`;
}

// ==========================================
// NORMALIZE GENERIC ITEMS
// ==========================================

function normalizeItems(items, prefix = 'item') {
  return normalizeArray(items).map((item, index) => {
    const fallbackId = createLegacyItemId(prefix, index);

    if (!isObject(item)) {
      return {
        id: fallbackId,
        value: cleanString(item),
      };
    }

    return {
      ...item,
      id:
        firstNonEmptyString(item.id, item._id) ||
        fallbackId,
    };
  });
}

// ==========================================
// NORMALIZE STATS ITEMS
// ==========================================

/**
 * Normalisasi satu item statistik.
 *
 * Struktur item:
 * {
 *   id: string,
 *   icon: string,
 *   value: string,
 *   label: string,
 *   description: string
 * }
 *
 * Nilai statistik disimpan sebagai string supaya
 * pemilik usaha bebas menentukan format tampilannya.
 */
function normalizeStatItem(item, index = 0) {
  const source = isObject(item) ? item : {};

  const fallbackId = createLegacyItemId(
    'stat',
    index
  );

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    // Nama ikon Lucide, misalnya users, package, star.
    icon: cleanString(
      firstDefined(
        source.icon,
        source.iconName,
        'users'
      )
    ),

    // Angka dapat berupa teks atau angka asli.
    value: normalizeStatValue(
      firstDefined(
        source.value,
        source.number,
        source.stat,
        ''
      )
    ),

    // Label utama statistik.
    label: cleanString(
      firstDefined(
        source.label,
        source.title,
        source.name,
        ''
      )
    ),

    // Keterangan tambahan bersifat opsional.
    description: cleanString(
      firstDefined(
        source.description,
        source.caption,
        ''
      )
    ),
  };
}

function normalizeStatsItems(items) {
  return normalizeArray(items).map(
    normalizeStatItem
  );
}

// ==========================================
// NORMALIZE FEATURES / SERVICES ITEMS
// ==========================================

/**
 * Normalisasi satu item fitur atau layanan.
 *
 * Struktur item:
 * {
 *   id: string,
 *   icon: string,
 *   title: string,
 *   description: string,
 *   badge: string
 * }
 *
 * Contoh:
 * {
 *   id: 'feature-1',
 *   icon: 'shield-check',
 *   title: 'Pembayaran Aman',
 *   description: 'Transaksi mudah dan aman.',
 *   badge: 'Keunggulan'
 * }
 *
 * Field title menjadi judul utama item.
 * Description dan badge bersifat opsional.
 */
function normalizeFeatureItem(item, index = 0) {
  const source = isObject(item) ? item : {};

  const fallbackId = createLegacyItemId(
    'feature',
    index
  );

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    // Nama ikon Lucide.
    icon: cleanString(
      firstDefined(
        source.icon,
        source.iconName,
        'sparkles'
      )
    ),

    // Judul utama fitur atau layanan.
    title: cleanString(
      firstDefined(
        source.title,
        source.name,
        source.label,
        ''
      )
    ),

    // Deskripsi fitur atau layanan.
    description: cleanString(
      firstDefined(
        source.description,
        source.subtitle,
        source.text,
        ''
      )
    ),

    // Badge opsional, misalnya:
    // Populer, Gratis, Premium, atau Unggulan.
    badge: cleanString(
      firstDefined(
        source.badge,
        source.tag,
        ''
      )
    ),
  };
}

function normalizeFeatureItems(items) {
  return normalizeArray(items).map(
    normalizeFeatureItem
  );
}

// ==========================================
// NORMALIZE HERO OFFER ITEMS
// ==========================================

/**
 * Normalisasi satu item penawaran pada Hero.
 *
 * Struktur item:
 * {
 *   id: string,
 *   badge: string,
 *   title: string,
 *   description: string,
 *   image: string,
 *   imageAlt: string,
 *   price: string,
 *   originalPrice: string,
 *   buttonText: string,
 *   buttonUrl: string
 * }
 *
 * Contoh:
 * {
 *   id: 'offer-1',
 *   badge: 'PROMO',
 *   title: 'Paket Spesial',
 *   description: 'Penawaran khusus untuk pelanggan.',
 *   image: '/uploads/paket-spesial.webp',
 *   imageAlt: 'Gambar paket spesial',
 *   price: '50000',
 *   originalPrice: '75000',
 *   buttonText: 'Lihat Penawaran',
 *   buttonUrl: 'https://example.com/promo'
 * }
 *
 * Harga disimpan sebagai string agar data tetap fleksibel.
 * Format rupiah ditangani oleh komponen tampilan.
 *
 * Item tetap dipertahankan meskipun beberapa field kosong,
 * sehingga pemilik bisa mengisinya secara bertahap.
 */
function normalizeHeroOffer(item, index = 0) {
  const source = isObject(item) ? item : {};

  const fallbackId = createLegacyItemId(
    'hero-offer',
    index
  );

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    // Label promo opsional, misalnya:
    // PROMO, HOT, DISKON, atau TERBATAS.
    badge: cleanString(
      firstDefined(
        source.badge,
        source.tag,
        source.label,
        ''
      )
    ),

    // Judul penawaran.
    title: cleanString(
      firstDefined(
        source.title,
        source.name,
        source.heading,
        ''
      )
    ),

    // Deskripsi penawaran.
    description: cleanString(
      firstDefined(
        source.description,
        source.subtitle,
        source.text,
        ''
      )
    ),

    // Gambar penawaran.
    image: cleanString(
      firstDefined(
        source.image,
        source.image_path,
        source.image_url,
        source.url,
        ''
      )
    ),

    // Teks alternatif gambar.
    imageAlt: cleanString(
      firstDefined(
        source.imageAlt,
        source.alt,
        source.altText,
        ''
      )
    ),

    // Harga saat ini.
    price: cleanString(
      firstDefined(
        source.price,
        source.currentPrice,
        source.current_price,
        ''
      )
    ),

    // Harga sebelum diskon.
    originalPrice: cleanString(
      firstDefined(
        source.originalPrice,
        source.original_price,
        source.previousPrice,
        source.previous_price,
        ''
      )
    ),

    // Label tombol CTA.
    buttonText: cleanString(
      firstDefined(
        source.buttonText,
        source.ctaText,
        source.button_label,
        ''
      )
    ),

    // Tujuan tombol CTA.
    buttonUrl: cleanString(
      firstDefined(
        source.buttonUrl,
        source.ctaUrl,
        source.button_url,
        ''
      )
    ),
  };
}

function normalizeHeroOffers(items) {
  return normalizeArray(items).map(
    normalizeHeroOffer
  );
}

// ==========================================
// NORMALIZE FAQ ITEMS
// ==========================================

/**
 * Normalisasi satu item FAQ.
 *
 * Struktur item:
 * {
 *   id: string,
 *   question: string,
 *   answer: string
 * }
 *
 * Alias lama yang didukung:
 * - question: title, name
 * - answer: description, content
 *
 * Item yang belum lengkap tetap dipertahankan.
 * Ini memungkinkan pemilik usaha menyimpan pertanyaan
 * terlebih dahulu dan melengkapi jawabannya kemudian.
 */
function normalizeFaqItem(item, index = 0) {
  const source = isObject(item) ? item : {};

  const fallbackId = createLegacyItemId(
    'faq',
    index
  );

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    // Pertanyaan yang ditampilkan.
    question: cleanString(
      firstDefined(
        source.question,
        source.title,
        source.name,
        ''
      )
    ),

    // Jawaban untuk pertanyaan.
    answer: cleanString(
      firstDefined(
        source.answer,
        source.description,
        source.content,
        ''
      )
    ),
  };
}

function normalizeFaqItems(items) {
  return normalizeArray(items).map(
    normalizeFaqItem
  );
}

// ==========================================
// NORMALIZE PROMO BANNER REFERENCES
// ==========================================

/**
 * Menormalisasi referensi banner yang dipilih pemilik usaha.
 *
 * Format utama:
 * bannerIds: ['uuid-1', 'uuid-2']
 *
 * Format object juga didukung untuk kompatibilitas:
 * bannerIds: [
 *   { id: 'uuid-1' },
 *   { bannerId: 'uuid-2' }
 * ]
 *
 * ID duplikat dihapus tanpa mengubah urutan pilihan.
 *
 * Fungsi ini hanya mengelola referensi banner.
 * Data gambar, URL, status, dan jadwal tetap berasal
 * dari tabel business_banners.
 */
function normalizeBannerIds(items) {
  const normalized = normalizeArray(items)
    .map((item) => {
      if (typeof item === 'string') {
        return item.trim();
      }

      if (isObject(item)) {
        return firstNonEmptyString(
          item.bannerId,
          item.banner_id,
          item.id
        );
      }

      return '';
    })
    .filter(Boolean);

  return [...new Set(normalized)];
}

// ==========================================
// NORMALIZE IMAGE CONTENT
// ==========================================

function normalizeImageItem(item, index = 0) {
  const fallbackId = createLegacyItemId('gallery', index);

  if (typeof item === 'string') {
    return {
      id: fallbackId,
      image: item,
      alt: '',
      caption: '',
    };
  }

  const source = isObject(item) ? item : {};

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    // Jika image sengaja dikosongkan, jangan mengambil
    // kembali image_path atau image_url.
    image: cleanString(
      firstDefined(
        source.image,
        source.image_path,
        source.image_url,
        source.url,
        ''
      )
    ),

    alt: cleanString(
      firstDefined(
        source.alt,
        source.imageAlt,
        source.altText,
        ''
      )
    ),

    caption: cleanString(
      firstDefined(
        source.caption,
        source.description,
        ''
      )
    ),
  };
}

function normalizeGalleryImages(images) {
  return normalizeArray(images).map(normalizeImageItem);
}

// ==========================================
// NORMALIZE TESTIMONIAL CONTENT
// ==========================================

function normalizeTestimonialItem(item, index = 0) {
  const source = isObject(item) ? item : {};

  const fallbackId = createLegacyItemId(
    'testimonial',
    index
  );

  const ratingValue = firstDefined(
    source.rating,
    5
  );

  const numericRating = Number(ratingValue);

  return {
    ...source,

    id:
      firstNonEmptyString(source.id, source._id) ||
      fallbackId,

    name: cleanString(source.name),

    role: cleanString(source.role),

    // String kosong harus tetap kosong.
    message: cleanString(
      firstDefined(
        source.message,
        source.content,
        source.description,
        ''
      )
    ),

    rating: Number.isFinite(numericRating)
      ? Math.min(5, Math.max(0, numericRating))
      : 5,

    avatar: cleanString(
      firstDefined(
        source.avatar,
        source.image,
        source.image_path,
        source.image_url,
        ''
      )
    ),

    avatarAlt: cleanString(
      firstDefined(
        source.avatarAlt,
        source.imageAlt,
        source.alt,
        ''
      )
    ),
  };
}

function normalizeTestimonials(items) {
  return normalizeArray(items).map(
    normalizeTestimonialItem
  );
}

// ==========================================
// DEFAULT BUSINESS CONTENT
// ==========================================

export const DEFAULT_BUSINESS_CONTENT = {
  name: '',
  description: '',
  tagline: '',

  logo: '',
  cover: '',

  whatsappNumber: '',
  phoneNumber: '',
  email: '',

  address: '',
  googleMapsUrl: '',

  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
  shopeeUrl: '',
  tokopediaUrl: '',

  additionalContact: '',
};

// ==========================================
// DEFAULT SECTION CONTENT
// ==========================================

/**
 * Default teks adalah titik awal yang dapat diedit
 * oleh pemilik usaha.
 *
 * Nilai yang sengaja dikosongkan harus tetap kosong.
 * Komponen section tidak boleh membuat teks promosi
 * sendiri ketika field konten kosong.
 */

export const DEFAULT_SECTION_CONTENT = {
  header: {
    businessName: '',
    tagline: '',
    logo: '',

    navigation: [],

    showBusinessName: true,
    showTagline: true,
    showLogo: true,

    buttonText: 'Hubungi Kami',
    buttonUrl: '',
    showButton: true,
  },

  hero: {
    eyebrow: 'Selamat Datang',

    title: '',
    subtitle: '',
    description: '',

    image: '',
    imageAlt: '',
    imageCaption: '',

    buttonText: 'Hubungi Kami',
    buttonUrl: '',

    secondaryButtonText: '',
    secondaryButtonUrl: '',

    showPrimaryButton: true,
    showSecondaryButton: false,

    textAlignment: 'left',

    // Kartu penawaran untuk variant offer-cards.
    // Setiap Hero mempunyai daftar offers sendiri.
    offers: [],
  },

  // ========================================
  // PROMO BANNER
  // ========================================

  'promo-banner': {
    // Konten heading section.
    eyebrow: 'Penawaran',
    title: 'Promo Spesial',
    description: '',

    // Referensi banner dari Galeri Banner bisnis.
    // Urutan array menjadi urutan pilihan banner.
    bannerIds: [],

    // Pengaturan teks yang ditampilkan pada banner.
    // Judul banner utama berasal dari business_banners.title.
    showBannerTitle: true,

    // Tombol opsional pada tampilan Promo Slide.
    buttonText: 'Lihat Promo',
    showButton: false,

    // Heading section dapat diaktifkan pemilik.
    // Secara default disembunyikan agar banner dapat
    // tampil langsung tanpa judul tambahan.
    showSectionHeading: false,
  },

  about: {
    eyebrow: 'Tentang Kami',

    title: 'Mengenal Usaha Kami',
    heading: '',

    description: '',

    image: '',
    imageAlt: '',
    imageCaption: '',

    highlights: [],

    showImage: true,
  },

  products: {
    eyebrow: 'Produk Kami',

    title: 'Pilihan Produk',

    description:
      'Temukan produk yang sesuai dengan kebutuhan Anda.',

    allCategoriesLabel: 'Semua',

    orderButtonText: 'Pesan',
    addToCartButtonText: 'Tambah',

    unavailableLabel: 'Tidak tersedia',

    emptyStateTitle: 'Produk belum tersedia',
    emptyStateDescription: '',

    showPrice: true,
    showDescription: true,
    showCategoryFilter: true,
    showAvailability: true,
    showOrderButton: true,
  },

  categories: {
    eyebrow: 'Kategori',
    title: 'Jelajahi Kategori',
    description: '',
    showDescription: true,
  },

  gallery: {
    eyebrow: 'Galeri',
    title: 'Galeri Usaha Kami',
    description: '',

    images: [],

    showCaptions: true,
  },

  // ========================================
  // STATS
  // ========================================

  stats: {
    eyebrow: 'Statistik',
    title: 'Pencapaian Usaha',
    description: '',

    // Tidak membuat angka statistik otomatis.
    // Pemilik usaha harus mengisi data yang benar.
    items: [],

    showSectionHeading: true,
    showDescriptions: true,
    showIcons: true,
  },

  // ========================================
  // FEATURES / SERVICES
  // ========================================

  features: {
    eyebrow: 'Keunggulan Kami',
    title: 'Mengapa Memilih Kami?',
    description: '',

    // Item fitur dan layanan diisi oleh pemilik usaha.
    // Tidak membuat klaim keunggulan secara otomatis.
    items: [],

    showSectionHeading: true,
    showIcons: true,
    showDescriptions: true,
    showBadges: true,
    showNumbers: true,
  },

  testimonials: {
    eyebrow: 'Testimoni',
    title: 'Apa Kata Pelanggan',
    description: '',

    items: [],

    showRating: true,
  },

  // ========================================
  // FAQ
  // ========================================

  faq: {
    eyebrow: 'Pertanyaan Umum',
    title: 'Pertanyaan yang Sering Diajukan',
    description: '',

    // Pertanyaan dan jawaban diisi oleh pemilik usaha.
    // Tidak membuat informasi atau jawaban otomatis.
    items: [],

    showSectionHeading: true,
    showQuestionIcons: true,
    showSectionIcon: true,
  },

  location: {
    eyebrow: 'Lokasi Kami',
    title: 'Kunjungi Tempat Kami',
    description: '',

    address: '',
    addressLabel: 'Alamat',

    googleMapsUrl: '',
    mapEmbedUrl: '',

    mapTitle: 'Peta lokasi usaha',

    buttonText: 'Lihat Petunjuk Arah',
  },

  contact: {
    eyebrow: 'Hubungi Kami',
    title: 'Kami Siap Membantu Anda',
    description: '',

    whatsappNumber: '',
    whatsappLabel: 'WhatsApp',
    whatsappMessage: '',

    phoneNumber: '',
    phoneLabel: 'Telepon',

    email: '',
    emailLabel: 'Email',

    address: '',
    addressLabel: 'Alamat',

    buttonText: 'Hubungi Sekarang',
    buttonUrl: '',

    socialLinks: [],
  },

  footer: {
    businessName: '',
    description: '',

    logoUrl: '',

    columns: [],
    links: [],
    socialLinks: [],

    copyrightPrefix: '©',
    copyright: '',

    showYear: true,

    backToTopText: 'Kembali ke atas',
  },
};

// ==========================================
// BUSINESS NORMALIZATION
// ==========================================

function normalizeBusinessContent(rawBusiness = {}) {
  const source = isObject(rawBusiness)
    ? rawBusiness
    : {};

  return {
    ...clone(DEFAULT_BUSINESS_CONTENT),
    ...source,
  };
}

// ==========================================
// SECTION NORMALIZATION
// ==========================================

/**
 * Menormalisasi konten sebuah section.
 *
 * Default dan data tersimpan digabung pada level field.
 * Nilai kosong dari data tersimpan tetap dipertahankan.
 */
function normalizeSectionContent(rawContent, type) {
  const defaults = DEFAULT_SECTION_CONTENT[type] || {};

  const raw = isObject(rawContent)
    ? rawContent
    : {};

  const result = {
    ...clone(defaults),
    ...clone(raw),
  };

  // ----------------------------------------
  // HEADER
  // ----------------------------------------

  if (type === 'header') {
    result.navigation = normalizeItems(
      firstDefined(
        raw.navigation,
        defaults.navigation
      ),
      'navigation'
    );

    result.logo = cleanString(result.logo);
  }

  // ----------------------------------------
  // ABOUT
  // ----------------------------------------

  if (type === 'about') {
    result.highlights = normalizeItems(
      firstDefined(
        raw.highlights,
        defaults.highlights
      ),
      'highlight'
    );

    result.image = cleanString(result.image);
    result.imageAlt = cleanString(result.imageAlt);
    result.imageCaption = cleanString(result.imageCaption);
  }

  // ----------------------------------------
  // HERO
  // ----------------------------------------

  if (type === 'hero') {
    result.image = cleanString(result.image);
    result.imageAlt = cleanString(result.imageAlt);
    result.imageCaption = cleanString(result.imageCaption);

    /*
     * Penawaran disimpan per instance Hero.
     *
     * Setiap item mempunyai ID stabil agar:
     * - Bisa diedit secara individual.
     * - Bisa dihapus tanpa memengaruhi item lain.
     * - Bisa diurutkan dari editor.
     * - Bisa diduplikasi bersama instance Hero.
     *
     * Array kosong yang disimpan pemilik tetap kosong.
     * Sistem tidak membuat kartu promosi otomatis.
     */
    result.offers = normalizeHeroOffers(
      firstDefined(
        raw.offers,
        defaults.offers
      )
    );
  }

  // ----------------------------------------
  // PROMO BANNER
  // ----------------------------------------

  if (type === 'promo-banner') {
    /*
     * Referensi banner disimpan per instanceId.
     *
     * Array ini tidak menyimpan salinan file gambar.
     * Data gambar dan URL selalu diambil dari
     * business_banners berdasarkan ID.
     */

    result.bannerIds = normalizeBannerIds(
      firstDefined(
        raw.bannerIds,
        defaults.bannerIds
      )
    );

    // Heading section.
    result.eyebrow = cleanString(
      result.eyebrow
    );

    result.title = cleanString(
      result.title
    );

    result.description = cleanString(
      result.description
    );

    // Teks tombol untuk Promo Slide.
    result.buttonText = cleanString(
      result.buttonText
    );

    // Pastikan pengaturan visibility berupa boolean.
    result.showSectionHeading =
      typeof result.showSectionHeading === 'boolean'
        ? result.showSectionHeading
        : false;

    result.showBannerTitle =
      typeof result.showBannerTitle === 'boolean'
        ? result.showBannerTitle
        : true;

    result.showButton =
      typeof result.showButton === 'boolean'
        ? result.showButton
        : false;
  }

  // ----------------------------------------
  // GALLERY
  // ----------------------------------------

  if (type === 'gallery') {
    result.images = normalizeGalleryImages(
      firstDefined(
        raw.images,
        defaults.images
      )
    );
  }

  // ----------------------------------------
  // STATS
  // ----------------------------------------

  if (type === 'stats') {
    /*
     * Statistik disimpan per instance section.
     *
     * Nilai statistik berasal dari input pemilik usaha.
     * Sistem tidak membuat angka atau klaim secara otomatis.
     */
    result.items = normalizeStatsItems(
      firstDefined(
        raw.items,
        defaults.items
      )
    );

    result.eyebrow = cleanString(
      result.eyebrow
    );

    result.title = cleanString(
      result.title
    );

    result.description = cleanString(
      result.description
    );

    result.showSectionHeading =
      typeof result.showSectionHeading === 'boolean'
        ? result.showSectionHeading
        : true;

    result.showDescriptions =
      typeof result.showDescriptions === 'boolean'
        ? result.showDescriptions
        : true;

    result.showIcons =
      typeof result.showIcons === 'boolean'
        ? result.showIcons
        : true;
  }

  // ----------------------------------------
  // FEATURES / SERVICES
  // ----------------------------------------

  if (type === 'features') {
    /*
     * Fitur dan layanan disimpan per instance section.
     *
     * Pemilik usaha mengisi judul, ikon, deskripsi,
     * dan badge sesuai informasi usaha sebenarnya.
     *
     * Sistem tidak membuat klaim atau layanan otomatis.
     */
    result.items = normalizeFeatureItems(
      firstDefined(
        raw.items,
        defaults.items
      )
    );

    result.eyebrow = cleanString(
      result.eyebrow
    );

    result.title = cleanString(
      result.title
    );

    result.description = cleanString(
      result.description
    );

    result.showSectionHeading =
      typeof result.showSectionHeading === 'boolean'
        ? result.showSectionHeading
        : true;

    result.showIcons =
      typeof result.showIcons === 'boolean'
        ? result.showIcons
        : true;

    result.showDescriptions =
      typeof result.showDescriptions === 'boolean'
        ? result.showDescriptions
        : true;

    result.showBadges =
      typeof result.showBadges === 'boolean'
        ? result.showBadges
        : true;

    result.showNumbers =
      typeof result.showNumbers === 'boolean'
        ? result.showNumbers
        : true;
  }

  // ----------------------------------------
  // TESTIMONIALS
  // ----------------------------------------

  if (type === 'testimonials') {
    result.items = normalizeTestimonials(
      firstDefined(
        raw.items,
        defaults.items
      )
    );
  }

  // ----------------------------------------
  // FAQ
  // ----------------------------------------

  if (type === 'faq') {
    /*
     * FAQ disimpan per instance section.
     *
     * Pertanyaan dan jawaban sepenuhnya berasal dari
     * input pemilik usaha.
     *
     * Item yang belum lengkap tetap dipertahankan
     * agar dapat dilanjutkan melalui editor.
     */
    result.items = normalizeFaqItems(
      firstDefined(
        raw.items,
        defaults.items
      )
    );

    result.eyebrow = cleanString(
      result.eyebrow
    );

    result.title = cleanString(
      result.title
    );

    result.description = cleanString(
      result.description
    );

    result.showSectionHeading =
      typeof result.showSectionHeading === 'boolean'
        ? result.showSectionHeading
        : true;

    result.showQuestionIcons =
      typeof result.showQuestionIcons === 'boolean'
        ? result.showQuestionIcons
        : true;

    result.showSectionIcon =
      typeof result.showSectionIcon === 'boolean'
        ? result.showSectionIcon
        : true;
  }

  // ----------------------------------------
  // CONTACT
  // ----------------------------------------

  if (type === 'contact') {
    result.socialLinks = normalizeItems(
      firstDefined(
        raw.socialLinks,
        defaults.socialLinks
      ),
      'social'
    );
  }

  // ----------------------------------------
  // FOOTER
  // ----------------------------------------

  if (type === 'footer') {
    result.logoUrl = cleanString(result.logoUrl);

    result.columns = normalizeItems(
      firstDefined(
        raw.columns,
        defaults.columns
      ),
      'footer-column'
    ).map((column, index) => {
      const source = isObject(column)
        ? column
        : {};

      return {
        ...source,

        id:
          firstNonEmptyString(source.id, source._id) ||
          createLegacyItemId('footer-column', index),

        links: normalizeItems(
          source.links,
          'footer-link'
        ),
      };
    });

    result.links = normalizeItems(
      firstDefined(
        raw.links,
        defaults.links
      ),
      'footer-link'
    );

    result.socialLinks = normalizeItems(
      firstDefined(
        raw.socialLinks,
        defaults.socialLinks
      ),
      'social'
    );
  }

  return result;
}

// ==========================================
// DESIGN HELPERS
// ==========================================

/**
 * Membaca type section dari struktur V2
 * maupun struktur legacy.
 */
function getSectionType(section) {
  return (
    section?.type ||
    section?.sectionType ||
    section?.id ||
    ''
  );
}

/**
 * Membaca identitas instance section.
 *
 * id legacy hanya dipakai sebagai instance ID jika
 * nilainya bukan nama type section itu sendiri.
 */
function getSectionInstanceId(section) {
  const directId =
    section?.instanceId ||
    section?.instance_id;

  if (
    directId !== undefined &&
    directId !== null &&
    String(directId).trim()
  ) {
    return String(directId);
  }

  const legacyId = section?.id;
  const type = getSectionType(section);

  if (
    legacyId !== undefined &&
    legacyId !== null &&
    String(legacyId).trim() &&
    String(legacyId) !== String(type)
  ) {
    return String(legacyId);
  }

  return '';
}

function getDesignSections(designConfig) {
  return Array.isArray(designConfig?.sections)
    ? designConfig.sections
    : [];
}

/**
 * Membuat peta konten berdasarkan instanceId.
 *
 * Section dengan type sama tetap mempunyai konten berbeda.
 */
function createSectionMap(
  designConfig,
  existingSections = {}
) {
  const result = {};

  const sourceSections = isObject(existingSections)
    ? existingSections
    : {};

  const usedIds = new Set();

  for (const section of getDesignSections(designConfig)) {
    const instanceId = getSectionInstanceId(section);
    const type = getSectionType(section);

    if (!instanceId || !type) {
      continue;
    }

    if (usedIds.has(instanceId)) {
      continue;
    }

    usedIds.add(instanceId);

    result[instanceId] = normalizeSectionContent(
      sourceSections[instanceId],
      type
    );
  }

  return result;
}

// ==========================================
// CREATE DEFAULT CONTENT
// ==========================================

/**
 * Membuat konfigurasi konten awal.
 *
 * Data bisnis menjadi nilai awal untuk profil usaha.
 * Konten setiap section dibuat terpisah berdasarkan instanceId.
 */
export function createDefaultContentConfig(
  business = {},
  designConfig = null
) {
  const sourceBusiness = isObject(business)
    ? business
    : {};

  const businessContent = {
    ...clone(DEFAULT_BUSINESS_CONTENT),

    name: cleanString(
      firstNonEmptyString(
        sourceBusiness.name,
        sourceBusiness.business_name
      )
    ),

    description: cleanString(
      sourceBusiness.description
    ),

    tagline: cleanString(
      sourceBusiness.tagline
    ),

    logo: cleanString(
      firstNonEmptyString(
        sourceBusiness.logo_url,
        sourceBusiness.logo_path,
        sourceBusiness.logo
      )
    ),

    cover: cleanString(
      firstNonEmptyString(
        sourceBusiness.cover_url,
        sourceBusiness.cover_path,
        sourceBusiness.cover
      )
    ),

    whatsappNumber: cleanString(
      firstNonEmptyString(
        sourceBusiness.whatsapp_number,
        sourceBusiness.whatsappNumber
      )
    ),

    phoneNumber: cleanString(
      firstNonEmptyString(
        sourceBusiness.phone_number,
        sourceBusiness.phone
      )
    ),

    email: cleanString(
      sourceBusiness.email
    ),

    address: cleanString(
      sourceBusiness.address
    ),

    googleMapsUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.google_maps_url,
        sourceBusiness.googleMapsUrl
      )
    ),

    instagramUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.instagram_url,
        sourceBusiness.instagramUrl
      )
    ),

    facebookUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.facebook_url,
        sourceBusiness.facebookUrl
      )
    ),

    tiktokUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.tiktok_url,
        sourceBusiness.tiktokUrl
      )
    ),

    shopeeUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.shopee_url,
        sourceBusiness.shopeeUrl
      )
    ),

    tokopediaUrl: cleanString(
      firstNonEmptyString(
        sourceBusiness.tokopedia_url,
        sourceBusiness.tokopediaUrl
      )
    ),

    additionalContact: cleanString(
      sourceBusiness.additional_contact ||
      sourceBusiness.additionalContact
    ),
  };

  const sections = createSectionMap(
    designConfig
  );

  return {
    version: CONTENT_CONFIG_VERSION,
    business: businessContent,
    sections,
  };
}

// ==========================================
// MIGRATION V1 TO V2
// ==========================================

/**
 * Migrasi konten V1 ke struktur V2.
 *
 * Pada V1, konten biasanya menggunakan type sebagai key.
 * Pada V2, konten menggunakan instanceId.
 *
 * Jika ada beberapa section dengan type sama:
 * - Instance pertama menerima konten legacy.
 * - Instance berikutnya menggunakan default.
 *
 * Konten lama yang tidak terpetakan tetap dipertahankan.
 */
export function migrateContentConfigV1ToV2(
  legacyContent = {},
  designConfig = null
) {
  const legacy = isObject(legacyContent)
    ? legacyContent
    : {};

  const legacySections = isObject(legacy.sections)
    ? legacy.sections
    : {};

  const newSections = {};

  const firstInstanceByType = new Set();

  for (const section of getDesignSections(designConfig)) {
    const instanceId = getSectionInstanceId(section);
    const type = getSectionType(section);

    if (!instanceId || !type) {
      continue;
    }

    const useLegacyContent =
      !firstInstanceByType.has(type);

    const legacySection = firstDefined(
      legacySections[type],
      legacy[type],
      {}
    );

    newSections[instanceId] = normalizeSectionContent(
      useLegacyContent ? legacySection : {},
      type
    );

    firstInstanceByType.add(type);
  }

  // ----------------------------------------
  // PRESERVE ORPHAN CONTENT
  // ----------------------------------------

  /**
   * Konten lama yang tidak cocok dengan desain saat ini
   * tetap disimpan agar tidak hilang.
   */
  for (const [key, value] of Object.entries(legacySections)) {
    if (hasOwn(newSections, key)) {
      continue;
    }

    if (isObject(value)) {
      newSections[key] = clone(value);
    }
  }

  const business = normalizeBusinessContent(
    legacy.business
  );

  return {
    version: CONTENT_CONFIG_VERSION,
    business,
    sections: newSections,
  };
}

// ==========================================
// NORMALIZE CONTENT CONFIG
// ==========================================

/**
 * Normalisasi konfigurasi konten.
 *
 * Versi yang didukung:
 * - V1
 * - V2
 * - Data lama tanpa version.
 */
export function normalizeContentConfig(
  rawContent = {},
  designConfig = null
) {
  const raw = isObject(rawContent)
    ? rawContent
    : {};

  const rawVersion = Number(raw.version);

  const isLegacyVersion =
    raw.version === undefined ||
    raw.version === null ||
    !Number.isFinite(rawVersion) ||
    rawVersion < CONTENT_CONFIG_VERSION;

  if (isLegacyVersion) {
    return migrateContentConfigV1ToV2(
      raw,
      designConfig
    );
  }

  const existingSections = isObject(raw.sections)
    ? raw.sections
    : {};

  const sections = createSectionMap(
    designConfig,
    existingSections
  );

  // ----------------------------------------
  // PRESERVE ORPHAN CONTENT
  // ----------------------------------------

  /**
   * Konten dari section yang sudah dihapus
   * tidak langsung dibuang.
   *
   * Ini membantu menjaga data jika section
   * ditambahkan kembali melalui editor.
   */
  for (const [instanceId, content] of Object.entries(
    existingSections
  )) {
    if (
      !hasOwn(sections, instanceId) &&
      isObject(content)
    ) {
      sections[instanceId] = clone(content);
    }
  }

  return {
    version: CONTENT_CONFIG_VERSION,

    business: normalizeBusinessContent(
      raw.business
    ),

    sections,
  };
}

// ==========================================
// GET SECTION CONTENT
// ==========================================

/**
 * Mengambil konten section berdasarkan instanceId.
 *
 * Default digunakan apabila field belum pernah disimpan.
 * Field dengan nilai string kosong tetap kosong.
 */
export function getSectionContent(
  contentConfig,
  instanceId,
  type
) {
  if (!instanceId || !type) {
    return {};
  }

  const sections = isObject(contentConfig?.sections)
    ? contentConfig.sections
    : {};

  const rawContent = sections[instanceId];

  return normalizeSectionContent(
    rawContent,
    type
  );
}

// ==========================================
// UPDATE BUSINESS CONTENT
// ==========================================

export function updateBusinessContent(
  contentConfig,
  updates = {}
) {
  const source = isObject(contentConfig)
    ? contentConfig
    : {};

  const currentBusiness = isObject(source.business)
    ? source.business
    : {};

  const businessUpdates = isObject(updates)
    ? clone(updates)
    : {};

  return {
    ...source,

    version: CONTENT_CONFIG_VERSION,

    business: {
      ...clone(DEFAULT_BUSINESS_CONTENT),
      ...clone(currentBusiness),
      ...businessUpdates,
    },

    sections: isObject(source.sections)
      ? { ...source.sections }
      : {},
  };
}

// ==========================================
// UPDATE SECTION CONTENT
// ==========================================

export function updateSectionContent(
  contentConfig,
  instanceId,
  updates = {},
  type = null
) {
  if (!instanceId) {
    return contentConfig;
  }

  const source = isObject(contentConfig)
    ? contentConfig
    : {};

  const sourceSections = isObject(source.sections)
    ? source.sections
    : {};

  const existing = isObject(sourceSections[instanceId])
    ? sourceSections[instanceId]
    : {};

  const sectionUpdates = isObject(updates)
    ? clone(updates)
    : {};

  const merged = {
    ...clone(existing),
    ...sectionUpdates,
  };

  return {
    ...source,

    version: CONTENT_CONFIG_VERSION,

    sections: {
      ...sourceSections,

      [instanceId]: type
        ? normalizeSectionContent(merged, type)
        : merged,
    },
  };
}

// ==========================================
// ADD SECTION CONTENT
// ==========================================

export function addSectionContent(
  contentConfig,
  instanceId,
  type,
  initialContent = {}
) {
  if (!instanceId || !type) {
    return contentConfig;
  }

  const source = isObject(contentConfig)
    ? contentConfig
    : {};

  const sourceSections = isObject(source.sections)
    ? source.sections
    : {};

  // Jangan menimpa konten instance yang sudah ada.
  if (hasOwn(sourceSections, instanceId)) {
    return contentConfig;
  }

  return {
    ...source,

    version: CONTENT_CONFIG_VERSION,

    sections: {
      ...sourceSections,

      [instanceId]: normalizeSectionContent(
        initialContent,
        type
      ),
    },
  };
}

// ==========================================
// DUPLICATE SECTION CONTENT
// ==========================================

/**
 * Menyalin konten dari instance asal ke instance baru.
 *
 * Konten asal tidak dimutasi.
 * Konten instance lain tidak ditimpa.
 *
 * Untuk promo-banner, referensi bannerIds ikut disalin.
 * Salinan section tetap memiliki objek konten independen,
 * meskipun menggunakan materi banner yang sama.
 *
 * Untuk Hero, daftar offers ikut disalin sebagai
 * item independen pada instance yang baru.
 *
 * Untuk Stats, Features, dan FAQ, item juga disalin
 * sebagai salinan independen pada instance baru.
 */
export function duplicateSectionContent(
  contentConfig,
  sourceInstanceId,
  newInstanceId,
  type
) {
  if (
    !sourceInstanceId ||
    !newInstanceId ||
    !type
  ) {
    return contentConfig;
  }

  if (
    String(sourceInstanceId) === String(newInstanceId)
  ) {
    return contentConfig;
  }

  const source = isObject(contentConfig)
    ? contentConfig
    : {};

  const sourceSections = isObject(source.sections)
    ? source.sections
    : {};

  // Jangan menimpa konten instance lain jika ID bentrok.
  if (hasOwn(sourceSections, newInstanceId)) {
    return contentConfig;
  }

  const sourceContent = getSectionContent(
    source,
    sourceInstanceId,
    type
  );

  return addSectionContent(
    source,
    newInstanceId,
    type,
    clone(sourceContent)
  );
}

// ==========================================
// REMOVE SECTION CONTENT
// ==========================================

export function removeSectionContent(
  contentConfig,
  instanceId
) {
  if (!instanceId) {
    return contentConfig;
  }

  const source = isObject(contentConfig)
    ? contentConfig
    : {};

  const sections = {
    ...(isObject(source.sections)
      ? source.sections
      : {}),
  };

  delete sections[instanceId];

  return {
    ...source,
    version: CONTENT_CONFIG_VERSION,
    sections,
  };
}

// ==========================================
// ADD SECTION ITEM
// ==========================================

export function addSectionItem(
  contentConfig,
  instanceId,
  field,
  item,
  type = null
) {
  if (!instanceId || !field) {
    return contentConfig;
  }

  const existing =
    contentConfig?.sections?.[instanceId] || {};

  const currentItems = normalizeItems(
    existing[field],
    field
  );

  const sourceItem = isObject(item)
    ? clone(item)
    : {
        value: item,
      };

  const newItem = {
    ...sourceItem,

    id:
      firstNonEmptyString(
        sourceItem.id,
        sourceItem._id
      ) ||
      createId(field),
  };

  return updateSectionContent(
    contentConfig,
    instanceId,
    {
      [field]: [
        ...currentItems,
        newItem,
      ],
    },
    type
  );
}

// ==========================================
// UPDATE SECTION ITEM
// ==========================================

export function updateSectionItem(
  contentConfig,
  instanceId,
  field,
  itemId,
  updates,
  type = null
) {
  if (
    !instanceId ||
    !field ||
    !itemId
  ) {
    return contentConfig;
  }

  const existing =
    contentConfig?.sections?.[instanceId] || {};

  const currentItems = normalizeItems(
    existing[field],
    field
  );

  const itemUpdates = isObject(updates)
    ? clone(updates)
    : {};

  const nextItems = currentItems.map((item) => {
    if (
      String(item.id) !== String(itemId)
    ) {
      return item;
    }

    return {
      ...item,
      ...itemUpdates,

      // ID item tidak boleh berubah melalui update biasa.
      id: item.id,
    };
  });

  return updateSectionContent(
    contentConfig,
    instanceId,
    {
      [field]: nextItems,
    },
    type
  );
}

// ==========================================
// REMOVE SECTION ITEM
// ==========================================

export function removeSectionItem(
  contentConfig,
  instanceId,
  field,
  itemId,
  type = null
) {
  if (
    !instanceId ||
    !field ||
    !itemId
  ) {
    return contentConfig;
  }

  const existing =
    contentConfig?.sections?.[instanceId] || {};

  const currentItems = normalizeItems(
    existing[field],
    field
  );

  return updateSectionContent(
    contentConfig,
    instanceId,
    {
      [field]: currentItems.filter(
        (item) =>
          String(item.id) !== String(itemId)
      ),
    },
    type
  );
}

// ==========================================
// REORDER SECTION ITEMS
// ==========================================

export function reorderSectionItems(
  contentConfig,
  instanceId,
  field,
  orderedItemIds,
  type = null
) {
  if (
    !instanceId ||
    !field ||
    !Array.isArray(orderedItemIds)
  ) {
    return contentConfig;
  }

  const existing =
    contentConfig?.sections?.[instanceId] || {};

  const currentItems = normalizeItems(
    existing[field],
    field
  );

  const itemMap = new Map(
    currentItems.map((item) => [
      String(item.id),
      item,
    ])
  );

  const reordered = orderedItemIds
    .map((id) => itemMap.get(String(id)))
    .filter(Boolean);

  const usedIds = new Set(
    reordered.map((item) => String(item.id))
  );

  // Item yang tidak dikirim tetap dipertahankan.
  for (const item of currentItems) {
    if (!usedIds.has(String(item.id))) {
      reordered.push(item);
    }
  }

  return updateSectionContent(
    contentConfig,
    instanceId,
    {
      [field]: reordered,
    },
    type
  );
}

// ==========================================
// VALIDATE CONTENT CONFIG
// ==========================================

export function validateContentConfig(
  contentConfig,
  designConfig = null
) {
  const errors = [];

  if (!isObject(contentConfig)) {
    return {
      valid: false,
      errors: [
        'Konten website tidak valid.',
      ],
    };
  }

  if (!isObject(contentConfig.business)) {
    errors.push(
      'Data bisnis tidak valid.'
    );
  }

  if (!isObject(contentConfig.sections)) {
    errors.push(
      'Data section tidak valid.'
    );

    return {
      valid: false,
      errors,
    };
  }

  // Setiap instance pada desain harus memiliki
  // objek konten tersendiri.
  for (const section of getDesignSections(designConfig)) {
    const instanceId = getSectionInstanceId(section);
    const type = getSectionType(section);

    if (!instanceId || !type) {
      continue;
    }

    if (
      !isObject(contentConfig.sections[instanceId])
    ) {
      errors.push(
        `Konten untuk section ${type} (${instanceId}) belum tersedia.`
      );

      continue;
    }

    const sectionContent =
      contentConfig.sections[instanceId];

    // ======================================
    // VALIDATE HERO CONTENT
    // ======================================

    if (type === 'hero') {
      if (
        sectionContent.offers !== undefined &&
        !Array.isArray(sectionContent.offers)
      ) {
        errors.push(
          `Daftar penawaran Hero pada section ${instanceId} tidak valid.`
        );
      }

      if (Array.isArray(sectionContent.offers)) {
        const offerIds = new Set();

        sectionContent.offers.forEach((offer, index) => {
          if (!isObject(offer)) {
            errors.push(
              `Item penawaran ke-${index + 1} pada section ${instanceId} tidak valid.`
            );

            return;
          }

          if (
            typeof offer.id !== 'string' ||
            !offer.id.trim()
          ) {
            errors.push(
              `ID penawaran ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          } else if (offerIds.has(offer.id)) {
            errors.push(
              `ID penawaran ${offer.id} pada section ${instanceId} duplikat.`
            );
          } else {
            offerIds.add(offer.id);
          }

          const stringFields = [
            'badge',
            'title',
            'description',
            'image',
            'imageAlt',
            'price',
            'originalPrice',
            'buttonText',
            'buttonUrl',
          ];

          for (const field of stringFields) {
            if (
              offer[field] !== undefined &&
              typeof offer[field] !== 'string'
            ) {
              errors.push(
                `Field ${field} pada penawaran ke-${index + 1} di section ${instanceId} harus berupa teks.`
              );
            }
          }
        });
      }
    }

    // ======================================
    // VALIDATE PROMO BANNER CONTENT
    // ======================================

    if (type === 'promo-banner') {
      if (
        sectionContent.bannerIds !== undefined &&
        !Array.isArray(sectionContent.bannerIds)
      ) {
        errors.push(
          `Daftar banner pada section ${instanceId} tidak valid.`
        );
      }

      if (
        Array.isArray(sectionContent.bannerIds) &&
        sectionContent.bannerIds.some(
          (id) =>
            typeof id !== 'string' ||
            !id.trim()
        )
      ) {
        errors.push(
          `Referensi banner pada section ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showSectionHeading !== undefined &&
        typeof sectionContent.showSectionHeading !== 'boolean'
      ) {
        errors.push(
          `Pengaturan heading Promo Banner ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showBannerTitle !== undefined &&
        typeof sectionContent.showBannerTitle !== 'boolean'
      ) {
        errors.push(
          `Pengaturan judul banner ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showButton !== undefined &&
        typeof sectionContent.showButton !== 'boolean'
      ) {
        errors.push(
          `Pengaturan tombol Promo Banner ${instanceId} tidak valid.`
        );
      }
    }

    // ======================================
    // VALIDATE STATS CONTENT
    // ======================================

    if (type === 'stats') {
      if (
        sectionContent.items !== undefined &&
        !Array.isArray(sectionContent.items)
      ) {
        errors.push(
          `Daftar statistik pada section ${instanceId} tidak valid.`
        );
      }

      if (Array.isArray(sectionContent.items)) {
        const itemIds = new Set();

        sectionContent.items.forEach((item, index) => {
          if (!isObject(item)) {
            errors.push(
              `Item statistik ke-${index + 1} pada section ${instanceId} tidak valid.`
            );

            return;
          }

          if (
            typeof item.id !== 'string' ||
            !item.id.trim()
          ) {
            errors.push(
              `ID item statistik ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          } else if (itemIds.has(item.id)) {
            errors.push(
              `ID item statistik ${item.id} pada section ${instanceId} duplikat.`
            );
          } else {
            itemIds.add(item.id);
          }

          if (
            item.icon !== undefined &&
            typeof item.icon !== 'string'
          ) {
            errors.push(
              `Ikon statistik ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }

          if (
            item.value !== undefined &&
            typeof item.value !== 'string'
          ) {
            errors.push(
              `Nilai statistik ke-${index + 1} pada section ${instanceId} harus berupa teks.`
            );
          }

          if (
            item.label !== undefined &&
            typeof item.label !== 'string'
          ) {
            errors.push(
              `Label statistik ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }

          if (
            item.description !== undefined &&
            typeof item.description !== 'string'
          ) {
            errors.push(
              `Deskripsi statistik ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }
        });
      }

      if (
        sectionContent.showSectionHeading !== undefined &&
        typeof sectionContent.showSectionHeading !== 'boolean'
      ) {
        errors.push(
          `Pengaturan heading Stats ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showDescriptions !== undefined &&
        typeof sectionContent.showDescriptions !== 'boolean'
      ) {
        errors.push(
          `Pengaturan deskripsi Stats ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showIcons !== undefined &&
        typeof sectionContent.showIcons !== 'boolean'
      ) {
        errors.push(
          `Pengaturan ikon Stats ${instanceId} tidak valid.`
        );
      }
    }

    // ======================================
    // VALIDATE FEATURES / SERVICES CONTENT
    // ======================================

    if (type === 'features') {
      if (
        sectionContent.items !== undefined &&
        !Array.isArray(sectionContent.items)
      ) {
        errors.push(
          `Daftar fitur atau layanan pada section ${instanceId} tidak valid.`
        );
      }

      if (Array.isArray(sectionContent.items)) {
        const itemIds = new Set();

        sectionContent.items.forEach((item, index) => {
          if (!isObject(item)) {
            errors.push(
              `Item fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );

            return;
          }

          if (
            typeof item.id !== 'string' ||
            !item.id.trim()
          ) {
            errors.push(
              `ID item fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          } else if (itemIds.has(item.id)) {
            errors.push(
              `ID item fitur atau layanan ${item.id} pada section ${instanceId} duplikat.`
            );
          } else {
            itemIds.add(item.id);
          }

          if (
            item.icon !== undefined &&
            typeof item.icon !== 'string'
          ) {
            errors.push(
              `Ikon fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }

          if (
            item.title !== undefined &&
            typeof item.title !== 'string'
          ) {
            errors.push(
              `Judul fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }

          if (
            item.description !== undefined &&
            typeof item.description !== 'string'
          ) {
            errors.push(
              `Deskripsi fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }

          if (
            item.badge !== undefined &&
            typeof item.badge !== 'string'
          ) {
            errors.push(
              `Badge fitur atau layanan ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          }
        });
      }

      if (
        sectionContent.showSectionHeading !== undefined &&
        typeof sectionContent.showSectionHeading !== 'boolean'
      ) {
        errors.push(
          `Pengaturan heading Features ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showIcons !== undefined &&
        typeof sectionContent.showIcons !== 'boolean'
      ) {
        errors.push(
          `Pengaturan ikon Features ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showDescriptions !== undefined &&
        typeof sectionContent.showDescriptions !== 'boolean'
      ) {
        errors.push(
          `Pengaturan deskripsi Features ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showBadges !== undefined &&
        typeof sectionContent.showBadges !== 'boolean'
      ) {
        errors.push(
          `Pengaturan badge Features ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showNumbers !== undefined &&
        typeof sectionContent.showNumbers !== 'boolean'
      ) {
        errors.push(
          `Pengaturan nomor Features ${instanceId} tidak valid.`
        );
      }
    }

    // ======================================
    // VALIDATE FAQ CONTENT
    // ======================================

    if (type === 'faq') {
      if (
        sectionContent.items !== undefined &&
        !Array.isArray(sectionContent.items)
      ) {
        errors.push(
          `Daftar pertanyaan FAQ pada section ${instanceId} tidak valid.`
        );
      }

      if (Array.isArray(sectionContent.items)) {
        const itemIds = new Set();

        sectionContent.items.forEach((item, index) => {
          if (!isObject(item)) {
            errors.push(
              `Item FAQ ke-${index + 1} pada section ${instanceId} tidak valid.`
            );

            return;
          }

          if (
            typeof item.id !== 'string' ||
            !item.id.trim()
          ) {
            errors.push(
              `ID item FAQ ke-${index + 1} pada section ${instanceId} tidak valid.`
            );
          } else if (itemIds.has(item.id)) {
            errors.push(
              `ID item FAQ ${item.id} pada section ${instanceId} duplikat.`
            );
          } else {
            itemIds.add(item.id);
          }

          if (
            item.question !== undefined &&
            typeof item.question !== 'string'
          ) {
            errors.push(
              `Pertanyaan FAQ ke-${index + 1} pada section ${instanceId} harus berupa teks.`
            );
          }

          if (
            item.answer !== undefined &&
            typeof item.answer !== 'string'
          ) {
            errors.push(
              `Jawaban FAQ ke-${index + 1} pada section ${instanceId} harus berupa teks.`
            );
          }
        });
      }

      if (
        sectionContent.showSectionHeading !== undefined &&
        typeof sectionContent.showSectionHeading !== 'boolean'
      ) {
        errors.push(
          `Pengaturan heading FAQ ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showQuestionIcons !== undefined &&
        typeof sectionContent.showQuestionIcons !== 'boolean'
      ) {
        errors.push(
          `Pengaturan ikon pertanyaan FAQ ${instanceId} tidak valid.`
        );
      }

      if (
        sectionContent.showSectionIcon !== undefined &&
        typeof sectionContent.showSectionIcon !== 'boolean'
      ) {
        errors.push(
          `Pengaturan ikon heading FAQ ${instanceId} tidak valid.`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
