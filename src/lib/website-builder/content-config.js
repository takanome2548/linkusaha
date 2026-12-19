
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

  testimonials: {
    eyebrow: 'Testimoni',
    title: 'Apa Kata Pelanggan',
    description: '',

    items: [],

    showRating: true,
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
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
