
/**
 * LinkUsaha — Content Configuration
 * Phase 04: Website Editor
 *
 * Mengelola konten setiap section website.
 * Belum terhubung ke database.
 */

export const DEFAULT_CONTENT_CONFIG = {
  version: 1,

  business: {
    name: 'Nama Usaha Anda',
    tagline: 'Website usaha sendiri, tanpa ribet.',
    description: '',
    logo: null,
    cover: null,
    whatsapp: '',
    address: '',
    googleMapsUrl: '',
    instagramUrl: '',
    facebookUrl: '',
    tiktokUrl: '',
  },

  sections: {
    hero: {
      title: 'Selamat Datang di Usaha Kami',
      description:
        'Temukan produk berkualitas dengan pelayanan terbaik untuk Anda.',
      buttonText: 'Hubungi Kami',
      image: null,
    },

    about: {
      title: 'Tentang Kami',
      description:
        'Kami hadir untuk memberikan produk dan pelayanan terbaik bagi pelanggan.',
      image: null,
    },

    products: {
      title: 'Produk Unggulan',
      description: 'Temukan produk pilihan dari usaha kami.',
      items: [
        {
          id: 'product-1',
          name: 'Produk Unggulan',
          description: 'Deskripsi produk.',
          price: 35000,
          image: null,
          isActive: true,
        },
        {
          id: 'product-2',
          name: 'Produk Favorit',
          description: 'Deskripsi produk.',
          price: 45000,
          image: null,
          isActive: true,
        },
        {
          id: 'product-3',
          name: 'Produk Terbaru',
          description: 'Deskripsi produk.',
          price: 25000,
          image: null,
          isActive: true,
        },
      ],
    },

    categories: {
      title: 'Kategori Produk',
      items: [
        {
          id: 'category-1',
          name: 'Kategori 1',
        },
        {
          id: 'category-2',
          name: 'Kategori 2',
        },
      ],
    },

    gallery: {
      title: 'Galeri Usaha',
      description: 'Lihat aktivitas dan koleksi usaha kami.',
      images: [],
    },

    testimonials: {
      title: 'Apa Kata Pelanggan?',
      items: [
        {
          id: 'testimonial-1',
          name: 'Pelanggan',
          message: 'Pelayanan ramah dan produk berkualitas.',
          rating: 5,
        },
      ],
    },

    location: {
      title: 'Lokasi Usaha',
      address: '',
      googleMapsUrl: '',
      description: '',
    },

    contact: {
      title: 'Hubungi Kami',
      description:
        'Hubungi kami untuk informasi dan pemesanan.',
      buttonText: 'Hubungi WhatsApp',
      whatsapp: '',
    },

    footer: {
      description: 'Terima kasih telah mengunjungi website kami.',
      copyright: '',
    },
  },
};

// ==========================================
// CLONE CONFIGURATION
// ==========================================

export function createDefaultContentConfig() {
  return JSON.parse(
    JSON.stringify(DEFAULT_CONTENT_CONFIG)
  );
}

// ==========================================
// UPDATE BUSINESS DATA
// ==========================================

export function updateBusinessContent(
  config,
  field,
  value
) {
  if (!config || !config.business) {
    return config;
  }

  return {
    ...config,
    business: {
      ...config.business,
      [field]: value,
    },
  };
}

// ==========================================
// UPDATE SECTION DATA
// ==========================================

export function updateSectionContent(
  config,
  sectionId,
  field,
  value
) {
  if (
    !config ||
    !config.sections ||
    !config.sections[sectionId]
  ) {
    return config;
  }

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...config.sections[sectionId],
        [field]: value,
      },
    },
  };
}

// ==========================================
// ADD ITEM TO SECTION
// ==========================================

export function addSectionItem(
  config,
  sectionId,
  item
) {
  const section = config?.sections?.[sectionId];

  if (!section) return config;

  const collectionField =
    sectionId === 'products'
      ? 'items'
      : sectionId === 'categories'
        ? 'items'
        : sectionId === 'testimonials'
          ? 'items'
          : sectionId === 'gallery'
            ? 'images'
            : null;

  if (!collectionField) return config;

  const currentItems = section[collectionField] || [];

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        [collectionField]: [
          ...currentItems,
          item,
        ],
      },
    },
  };
}

// ==========================================
// UPDATE ITEM
// ==========================================

export function updateSectionItem(
  config,
  sectionId,
  itemId,
  updates
) {
  const section = config?.sections?.[sectionId];

  if (!section || !Array.isArray(section.items)) {
    return config;
  }

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        items: section.items.map((item) =>
          item.id === itemId
            ? { ...item, ...updates }
            : item
        ),
      },
    },
  };
}

// ==========================================
// REMOVE ITEM
// ==========================================

export function removeSectionItem(
  config,
  sectionId,
  itemId
) {
  const section = config?.sections?.[sectionId];

  if (!section) return config;

  const collectionField =
    sectionId === 'gallery' ? 'images' : 'items';

  const currentItems = section[collectionField];

  if (!Array.isArray(currentItems)) {
    return config;
  }

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        [collectionField]: currentItems.filter(
          (item) =>
            typeof item === 'object'
              ? item.id !== itemId
              : item !== itemId
        ),
      },
    },
  };
}

// ==========================================
// VALIDATION
// ==========================================

export function validateContentConfig(config) {
  if (!config || typeof config !== 'object') {
    return false;
  }

  if (config.version !== 1) {
    return false;
  }

  if (
    !config.business ||
    typeof config.business !== 'object'
  ) {
    return false;
  }

  if (
    !config.sections ||
    typeof config.sections !== 'object'
  ) {
    return false;
  }

  const requiredSections = [
    'hero',
    'about',
    'products',
    'categories',
    'gallery',
    'testimonials',
    'location',
    'contact',
    'footer',
  ];

  return requiredSections.every(
    (sectionId) =>
      config.sections[sectionId] &&
      typeof config.sections[sectionId] === 'object'
  );
}
