
/**
 * LinkUsaha — Content Configuration
 * Phase 04: Website Editor
 *
 * Mengelola konten setiap section website.
 * Mendukung Galeri dan Testimoni.
 */

// ==========================================
// DEFAULT CONFIGURATION
// ==========================================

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
      items: [],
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
// ID GENERATOR
// ==========================================

function createItemId(prefix = 'item') {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

// ==========================================
// NORMALIZE GALLERY ITEM
// ==========================================

export function normalizeGalleryItem(item = {}) {
  if (typeof item === 'string') {
    return {
      id: createItemId('gallery'),
      image: item,
      caption: '',
      isActive: true,
    };
  }

  return {
    id: item.id || createItemId('gallery'),
    image:
      item.image ??
      item.image_path ??
      item.imagePath ??
      item.url ??
      null,
    caption: String(item.caption || ''),
    isActive: item.isActive !== false,
  };
}

// ==========================================
// NORMALIZE TESTIMONIAL ITEM
// ==========================================

export function normalizeTestimonialItem(item = {}) {
  return {
    id: item.id || createItemId('testimonial'),
    name: String(item.name || ''),
    message: String(item.message || ''),
    rating: Math.min(
      5,
      Math.max(1, Number(item.rating) || 5)
    ),
    image:
      item.image ??
      item.image_path ??
      item.imagePath ??
      null,
    isActive: item.isActive !== false,
  };
}

// ==========================================
// NORMALIZE CONTENT CONFIG
// ==========================================

export function normalizeContentConfig(config) {
  const defaults = createDefaultContentConfig();

  if (!config || typeof config !== 'object') {
    return defaults;
  }

  const sections = config.sections || {};

  const gallery = sections.gallery || {};
  const testimonials = sections.testimonials || {};

  return {
    ...defaults,
    ...config,

    business: {
      ...defaults.business,
      ...(config.business || {}),
    },

    sections: {
      ...defaults.sections,
      ...sections,

      gallery: {
        ...defaults.sections.gallery,
        ...gallery,
        images: Array.isArray(gallery.images)
          ? gallery.images.map(normalizeGalleryItem)
          : Array.isArray(gallery.items)
            ? gallery.items.map(normalizeGalleryItem)
            : [],
      },

      testimonials: {
        ...defaults.sections.testimonials,
        ...testimonials,
        items: Array.isArray(testimonials.items)
          ? testimonials.items.map(normalizeTestimonialItem)
          : [],
      },
    },
  };
}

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
// SECTION COLLECTION FIELD
// ==========================================

function getCollectionField(sectionId) {
  if (sectionId === 'gallery') return 'images';

  if (
    sectionId === 'products' ||
    sectionId === 'categories' ||
    sectionId === 'testimonials'
  ) {
    return 'items';
  }

  return null;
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
  const collectionField = getCollectionField(sectionId);

  if (!section || !collectionField) {
    return config;
  }

  let normalizedItem = item;

  if (sectionId === 'gallery') {
    normalizedItem = normalizeGalleryItem(item);
  }

  if (sectionId === 'testimonials') {
    normalizedItem = normalizeTestimonialItem(item);
  }

  const currentItems = Array.isArray(section[collectionField])
    ? section[collectionField]
    : [];

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        [collectionField]: [
          ...currentItems,
          normalizedItem,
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
  const collectionField = getCollectionField(sectionId);

  if (!section || !collectionField) {
    return config;
  }

  const currentItems = section[collectionField];

  if (!Array.isArray(currentItems)) {
    return config;
  }

  const updatedItems = currentItems.map((item) => {
    if (item.id !== itemId) return item;

    const updatedItem = {
      ...item,
      ...updates,
    };

    if (sectionId === 'gallery') {
      return normalizeGalleryItem(updatedItem);
    }

    if (sectionId === 'testimonials') {
      return normalizeTestimonialItem(updatedItem);
    }

    return updatedItem;
  });

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        [collectionField]: updatedItems,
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
  const collectionField = getCollectionField(sectionId);

  if (!section || !collectionField) {
    return config;
  }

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
// REORDER SECTION ITEMS
// ==========================================

export function reorderSectionItems(
  config,
  sectionId,
  orderedIds
) {
  const section = config?.sections?.[sectionId];
  const collectionField = getCollectionField(sectionId);

  if (
    !section ||
    !collectionField ||
    !Array.isArray(section[collectionField]) ||
    !Array.isArray(orderedIds)
  ) {
    return config;
  }

  const currentItems = section[collectionField];

  const itemMap = new Map(
    currentItems.map((item) => [item.id, item])
  );

  const reorderedItems = orderedIds
    .map((id) => itemMap.get(id))
    .filter(Boolean);

  const includedIds = new Set(orderedIds);

  const remainingItems = currentItems.filter(
    (item) => !includedIds.has(item.id)
  );

  return {
    ...config,
    sections: {
      ...config.sections,
      [sectionId]: {
        ...section,
        [collectionField]: [
          ...reorderedItems,
          ...remainingItems,
        ],
      },
    },
  };
}

// ==========================================
// VALIDATION HELPERS
// ==========================================

function isValidText(value, maxLength) {
  return (
    typeof value === 'string' &&
    value.length <= maxLength
  );
}

function isValidImageValue(value) {
  return (
    value === null ||
    value === undefined ||
    typeof value === 'string'
  );
}

// ==========================================
// VALIDATE GALLERY
// ==========================================

function validateGallery(section) {
  if (!Array.isArray(section.images)) {
    return false;
  }

  return section.images.every((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }

    return (
      typeof item.id === 'string' &&
      item.id.length > 0 &&
      isValidImageValue(item.image) &&
      isValidText(item.caption, 300) &&
      typeof item.isActive === 'boolean'
    );
  });
}

// ==========================================
// VALIDATE TESTIMONIALS
// ==========================================

function validateTestimonials(section) {
  if (!Array.isArray(section.items)) {
    return false;
  }

  return section.items.every((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }

    return (
      typeof item.id === 'string' &&
      item.id.length > 0 &&
      isValidText(item.name, 120) &&
      isValidText(item.message, 1000) &&
      Number.isInteger(item.rating) &&
      item.rating >= 1 &&
      item.rating <= 5 &&
      isValidImageValue(item.image) &&
      typeof item.isActive === 'boolean'
    );
  });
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

  const hasRequiredSections = requiredSections.every(
    (sectionId) =>
      config.sections[sectionId] &&
      typeof config.sections[sectionId] === 'object'
  );

  if (!hasRequiredSections) {
    return false;
  }

  if (!validateGallery(config.sections.gallery)) {
    return false;
  }

  if (!validateTestimonials(config.sections.testimonials)) {
    return false;
  }

  return true;
}
