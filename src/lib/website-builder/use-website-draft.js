
'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { createClient } from '@/lib/supabase/client';

import {
  createDefaultDesignConfig,
  normalizeDesignConfig,
  validateDesignConfig,
} from '@/lib/website-builder/preset-engine';

import {
  createDefaultContentConfig,
  normalizeContentConfig,
  validateContentConfig,
} from '@/lib/website-builder/content-config';

const SAVE_DELAY = 1000;
const STORAGE_BUCKET = 'business-assets';
const DRAFT_VERSION = 2;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// ==========================================
// GENERAL HELPERS
// ==========================================

function isObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

function hasOwn(object, key) {
  return (
    object !== null &&
    typeof object === 'object' &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function cleanString(value) {
  return typeof value === 'string' ? value : '';
}

function firstNonEmptyString(...values) {
  return (
    values.find(
      (value) =>
        typeof value === 'string' &&
        value.trim().length > 0
    ) || ''
  );
}

function clone(value) {
  if (value === undefined) return undefined;

  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Gunakan fallback JSON.
    }
  }

  return JSON.parse(JSON.stringify(value));
}

function hasSeedValue(value) {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (isObject(value)) {
    return Object.keys(value).length > 0;
  }

  return value !== undefined && value !== null;
}

// ==========================================
// SECTION IDENTITY & VISIBILITY HELPERS
// ==========================================

function getSectionIdentity(section) {
  const value = section?.instanceId ?? section?.id;

  if (
    value === undefined ||
    value === null ||
    value === ''
  ) {
    return null;
  }

  return String(value);
}

/**
 * Mempertahankan visibility dari konfigurasi asli
 * setelah normalizeDesignConfig dijalankan.
 */
function preserveSectionVisibility(
  normalizedDesign,
  rawDesign
) {
  if (
    !normalizedDesign ||
    !Array.isArray(normalizedDesign.sections) ||
    !rawDesign ||
    !Array.isArray(rawDesign.sections)
  ) {
    return normalizedDesign;
  }

  const rawVisibilityById = new Map();

  rawDesign.sections.forEach((section) => {
    const identity = getSectionIdentity(section);

    if (
      identity &&
      typeof section?.visible === 'boolean'
    ) {
      rawVisibilityById.set(
        identity,
        section.visible
      );
    }
  });

  return {
    ...normalizedDesign,

    sections: normalizedDesign.sections.map(
      (section, index) => {
        const identity = getSectionIdentity(section);

        if (
          identity &&
          rawVisibilityById.has(identity)
        ) {
          return {
            ...section,
            visible: rawVisibilityById.get(identity),
          };
        }

        if (!identity) {
          const rawSection = rawDesign.sections[index];

          if (
            !getSectionIdentity(rawSection) &&
            typeof rawSection?.visible === 'boolean'
          ) {
            return {
              ...section,
              visible: rawSection.visible,
            };
          }
        }

        return section;
      }
    ),
  };
}

/**
 * Validasi struktur dilakukan tanpa membatasi visibility.
 *
 * Section required tetap harus ada, tetapi boleh
 * disembunyikan oleh pemilik usaha.
 */
function createDesignValidationInput(design) {
  if (
    !design ||
    !Array.isArray(design.sections)
  ) {
    return design;
  }

  return {
    ...design,

    sections: design.sections.map((section) => ({
      ...section,
      visible: true,
    })),
  };
}

function getSectionVisibilityErrors(design) {
  if (!Array.isArray(design?.sections)) {
    return [];
  }

  return design.sections.flatMap(
    (section, index) => {
      if (
        section?.visible === undefined ||
        typeof section.visible === 'boolean'
      ) {
        return [];
      }

      return [
        `Status visibility section ke-${index + 1} tidak valid.`,
      ];
    }
  );
}

// ==========================================
// VALIDATION
// ==========================================

function validateDraft(design, content) {
  const designValidationInput =
    createDesignValidationInput(design);

  const designResult = validateDesignConfig(
    designValidationInput
  );

  const contentResult = validateContentConfig(
    content,
    design
  );

  const visibilityErrors =
    getSectionVisibilityErrors(design);

  const errors = [
    ...(designResult.errors || []),
    ...visibilityErrors,
    ...(contentResult.errors || []),
  ];

  return {
    valid:
      designResult.valid &&
      contentResult.valid &&
      visibilityErrors.length === 0,

    errors,
  };
}

// ==========================================
// ERROR HELPERS
// ==========================================

function serializeError(error) {
  if (!error) return null;

  let raw = '';

  try {
    raw = JSON.stringify(
      error,
      Object.getOwnPropertyNames(error)
    );
  } catch {
    raw = String(error);
  }

  return {
    name: error.name,
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
    stack: error.stack,
    status: error.status,
    statusCode: error.statusCode,
    raw,
  };
}

function isRevisionConflict(error) {
  const message = [
    error?.message,
    error?.details,
    error?.hint,
    error?.code,
  ]
    .filter(Boolean)
    .join(' ');

  return message.includes('DRAFT_REVISION_CONFLICT');
}

function getErrorMessage(error) {
  if (isRevisionConflict(error)) {
    return (
      'Draft telah berubah di tempat lain. ' +
      'Muat ulang draft terbaru sebelum melanjutkan.'
    );
  }

  return (
    error?.message ||
    error?.details ||
    'Terjadi kesalahan saat menyimpan konfigurasi website.'
  );
}

// ==========================================
// STORAGE IMAGE HELPERS
// ==========================================

function isHttpUrl(value) {
  return (
    typeof value === 'string' &&
    /^https?:\/\//i.test(value.trim())
  );
}

function getStoragePublicUrl(supabase, path) {
  if (!path || typeof path !== 'string') return '';

  const cleanPath = path.trim();

  if (!cleanPath) return '';

  if (isHttpUrl(cleanPath)) {
    return cleanPath;
  }

  let storagePath = cleanPath.replace(/^\/+/, '');

  if (
    storagePath.startsWith(`${STORAGE_BUCKET}/`)
  ) {
    storagePath = storagePath.slice(
      STORAGE_BUCKET.length + 1
    );
  }

  if (
    storagePath.includes('/storage/v1/object/public/')
  ) {
    return cleanPath;
  }

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  return data?.publicUrl || '';
}

function resolveBusinessImages(supabase, business) {
  if (!business) return null;

  return {
    ...business,

    logo_url: getStoragePublicUrl(
      supabase,
      business.logo_path
    ),

    cover_url: getStoragePublicUrl(
      supabase,
      business.cover_path
    ),
  };
}

function resolveContentImage(
  supabase,
  value,
  fallback = ''
) {
  if (isHttpUrl(value)) {
    return value.trim();
  }

  if (value) {
    const resolved = getStoragePublicUrl(
      supabase,
      value
    );

    if (resolved) return resolved;
  }

  return fallback || '';
}

function sanitizeStorageSegment(value) {
  return String(value || '').replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
}

// ==========================================
// BUSINESS & SECTION FIELD ALIASES
// ==========================================

/**
 * Alias data bisnis lama ke nama field canonical.
 *
 * Field canonical yang sudah tersedia pada draft
 * tetap menjadi prioritas, termasuk string kosong.
 */
const BUSINESS_FIELD_ALIASES = {
  name: [
    'businessName',
    'business_name',
  ],

  description: [
    'businessDescription',
    'business_description',
  ],

  tagline: [],

  logo: [
    'logo_url',
    'logo_path',
  ],

  cover: [
    'cover_url',
    'cover_path',
  ],

  whatsappNumber: [
    'whatsapp_number',
    'whatsapp',
  ],

  phoneNumber: [
    'phone_number',
    'phone',
  ],

  email: [
    'emailAddress',
    'email_address',
  ],

  address: [],

  googleMapsUrl: [
    'google_maps_url',
    'googleMaps',
  ],

  instagramUrl: [
    'instagram_url',
    'instagram',
  ],

  facebookUrl: [
    'facebook_url',
    'facebook',
  ],

  tiktokUrl: [
    'tiktok_url',
    'tiktok',
  ],

  shopeeUrl: [
    'shopee_url',
    'shopee',
  ],

  tokopediaUrl: [
    'tokopedia_url',
    'tokopedia',
  ],

  additionalContact: [
    'additional_contact',
  ],
};

const SECTION_FIELD_ALIASES = {
  header: {
    businessName: [
      'business_name',
      'name',
    ],

    logo: [
      'logoUrl',
      'logo_url',
    ],
  },

  hero: {
    title: [
      'heading',
    ],

    description: [
      'subtitle',
      'text',
    ],

    image: [
      'heroImage',
      'hero_image',
    ],
  },

  about: {
    title: [
      'heading',
    ],

    description: [
      'subtitle',
      'text',
    ],

    image: [
      'aboutImage',
      'about_image',
    ],
  },

  location: {
    googleMapsUrl: [
      'google_maps_url',
      'googleMaps',
    ],

    mapEmbedUrl: [
      'map_embed_url',
    ],

    buttonText: [
      'mapButtonText',
      'map_button_text',
    ],
  },

  contact: {
    whatsappNumber: [
      'whatsapp',
      'whatsapp_number',
    ],

    phoneNumber: [
      'phone_number',
    ],

    email: [
      'emailAddress',
      'email_address',
    ],

    buttonText: [
      'ctaText',
      'cta_text',
    ],

    socialLinks: [
      'social_links',
    ],
  },

  footer: {
    businessName: [
      'business_name',
    ],

    description: [
      'businessDescription',
      'business_description',
    ],

    socialLinks: [
      'social_links',
    ],
  },
};

/**
 * Mengambil value asli dari raw object.
 * hasOwn diperlukan agar string kosong tetap dibedakan
 * dari field yang memang belum pernah disimpan.
 */
function getRawField(source, canonicalKey, aliases = []) {
  if (hasOwn(source, canonicalKey)) {
    return {
      found: true,
      key: canonicalKey,
      value: source[canonicalKey],
    };
  }

  for (const alias of aliases) {
    if (hasOwn(source, alias)) {
      return {
        found: true,
        key: alias,
        value: source[alias],
      };
    }
  }

  return {
    found: false,
    key: null,
    value: undefined,
  };
}

/**
 * Memetakan alias lama ke field canonical hanya
 * jika field canonical tidak ditemukan pada draft asli.
 */
function applyCanonicalAliases(
  target,
  rawSource,
  aliases = {}
) {
  if (!isObject(target) || !isObject(rawSource)) {
    return target;
  }

  Object.entries(aliases).forEach(
    ([canonicalKey, aliasKeys]) => {
      const rawField = getRawField(
        rawSource,
        canonicalKey,
        aliasKeys
      );

      if (
        rawField.found &&
        rawField.key !== canonicalKey
      ) {
        target[canonicalKey] = clone(rawField.value);
      }
    }
  );

  return target;
}

/**
 * Mengisi data awal hanya ketika field tidak pernah
 * disimpan pada draft asli.
 *
 * String kosong yang sudah disimpan tidak akan ditimpa.
 */
function applyMissingSeedValues(
  target,
  rawSource,
  seedValues,
  aliases = {}
) {
  if (!isObject(target) || !isObject(seedValues)) {
    return target;
  }

  const raw = isObject(rawSource)
    ? rawSource
    : {};

  Object.entries(seedValues).forEach(
    ([field, value]) => {
      const rawField = getRawField(
        raw,
        field,
        aliases[field] || []
      );

      if (rawField.found) {
        return;
      }

      if (!hasSeedValue(value)) {
        return;
      }

      target[field] = clone(value);
    }
  );

  return target;
}

// ==========================================
// BUSINESS PROFILE DATA
// ==========================================

function buildBusinessSocialLinks(business) {
  const source = business || {};

  const socialDefinitions = [
    {
      id: 'instagram',
      platform: 'instagram',
      label: 'Instagram',
      url: firstNonEmptyString(
        source.instagram_url,
        source.instagramUrl
      ),
    },

    {
      id: 'facebook',
      platform: 'facebook',
      label: 'Facebook',
      url: firstNonEmptyString(
        source.facebook_url,
        source.facebookUrl
      ),
    },

    {
      id: 'tiktok',
      platform: 'tiktok',
      label: 'TikTok',
      url: firstNonEmptyString(
        source.tiktok_url,
        source.tiktokUrl
      ),
    },

    {
      id: 'shopee',
      platform: 'shopee',
      label: 'Shopee',
      url: firstNonEmptyString(
        source.shopee_url,
        source.shopeeUrl
      ),
    },

    {
      id: 'tokopedia',
      platform: 'tokopedia',
      label: 'Tokopedia',
      url: firstNonEmptyString(
        source.tokopedia_url,
        source.tokopediaUrl
      ),
    },
  ];

  return socialDefinitions.filter(
    (item) => item.url
  );
}

function getBusinessProfileSeed(
  business,
  supabase
) {
  const source = business || {};

  const logoUrl = getStoragePublicUrl(
    supabase,
    source.logo_url ||
    source.logo_path ||
    source.logo
  );

  const coverUrl = getStoragePublicUrl(
    supabase,
    source.cover_url ||
    source.cover_path ||
    source.cover
  );

  return {
    name: firstNonEmptyString(
      source.name,
      source.business_name
    ),

    description: cleanString(source.description),

    tagline: cleanString(source.tagline),

    logo: logoUrl,
    cover: coverUrl,

    whatsappNumber: firstNonEmptyString(
      source.whatsapp_number,
      source.whatsappNumber
    ),

    phoneNumber: firstNonEmptyString(
      source.phone_number,
      source.phone
    ),

    email: cleanString(source.email),

    address: cleanString(source.address),

    googleMapsUrl: firstNonEmptyString(
      source.google_maps_url,
      source.googleMapsUrl
    ),

    instagramUrl: firstNonEmptyString(
      source.instagram_url,
      source.instagramUrl
    ),

    facebookUrl: firstNonEmptyString(
      source.facebook_url,
      source.facebookUrl
    ),

    tiktokUrl: firstNonEmptyString(
      source.tiktok_url,
      source.tiktokUrl
    ),

    shopeeUrl: firstNonEmptyString(
      source.shopee_url,
      source.shopeeUrl
    ),

    tokopediaUrl: firstNonEmptyString(
      source.tokopedia_url,
      source.tokopediaUrl
    ),

    additionalContact: firstNonEmptyString(
      source.additional_contact,
      source.additionalContact
    ),
  };
}

// ==========================================
// INITIAL SECTION SEEDS
// ==========================================

/**
 * Data profil bisnis dipakai sebagai nilai awal section.
 *
 * Setelah nilai ini masuk ke draft, pemilik tetap bebas
 * mengubah atau mengosongkannya tanpa fallback otomatis.
 */
function getInitialSectionSeed(
  type,
  business,
  supabase
) {
  const source = business || {};
  const profile = getBusinessProfileSeed(
    source,
    supabase
  );

  const socials = buildBusinessSocialLinks(source);

  const seeds = {
    header: {
      businessName: profile.name,
      tagline: profile.tagline,
      logo: profile.logo,
    },

    hero: {
      title: profile.name,
      description: profile.description,
      image: profile.cover,
      imageAlt: profile.name,
    },

    about: {
      description: profile.description,
    },

    location: {
      address: profile.address,
      googleMapsUrl: profile.googleMapsUrl,
    },

    contact: {
      whatsappNumber: profile.whatsappNumber,
      address: profile.address,
      socialLinks: socials,
    },

    footer: {
      businessName: profile.name,
      description: profile.description,
      socialLinks: socials,
    },
  };

  return seeds[type] || {};
}

// ==========================================
// INITIAL CONTENT
// ==========================================

function createInitialContent(
  business,
  supabase,
  design
) {
  const logoUrl = getStoragePublicUrl(
    supabase,
    business.logo_path
  );

  const coverUrl = getStoragePublicUrl(
    supabase,
    business.cover_path
  );

  const businessForContent = {
    ...business,
    logo_url: logoUrl,
    cover_url: coverUrl,
  };

  const content = createDefaultContentConfig(
    businessForContent,
    design
  );

  const sections = {
    ...content.sections,
  };

  design.sections.forEach((section) => {
    const sectionIdentity =
      getSectionIdentity(section);

    const type = section?.type;

    if (!sectionIdentity || !type) return;

    const existingContent =
      isObject(sections[sectionIdentity])
        ? sections[sectionIdentity]
        : {};

    const seed = getInitialSectionSeed(
      type,
      businessForContent,
      supabase
    );

    const sectionContent = {
      ...existingContent,
    };

    Object.entries(seed).forEach(
      ([field, value]) => {
        if (!hasSeedValue(value)) return;

        sectionContent[field] = clone(value);
      }
    );

    sections[sectionIdentity] = sectionContent;
  });

  return {
    ...content,
    sections,
  };
}

// ==========================================
// RAW SECTION CONTENT RESOLUTION
// ==========================================

/**
 * Mengambil sumber section dari konfigurasi asli.
 *
 * V2 memakai instanceId.
 * V1 dapat memakai section type sebagai key.
 */
function getRawSectionContent(
  rawContent,
  section,
  usedLegacyTypes
) {
  if (!isObject(rawContent)) return {};

  const sections = isObject(rawContent.sections)
    ? rawContent.sections
    : {};

  const instanceId = getSectionIdentity(section);
  const type = section?.type;

  if (
    instanceId &&
    hasOwn(sections, instanceId) &&
    isObject(sections[instanceId])
  ) {
    return sections[instanceId];
  }

  const rawVersion = Number(rawContent.version);
  const isLegacy =
    !Number.isFinite(rawVersion) ||
    rawVersion < CONTENT_CONFIG_VERSION;

  if (!isLegacy || !type) {
    return {};
  }

  // Legacy content berdasarkan type hanya dipakai
  // untuk instance pertama dari setiap type.
  if (usedLegacyTypes.has(type)) {
    return {};
  }

  usedLegacyTypes.add(type);

  if (
    hasOwn(sections, type) &&
    isObject(sections[type])
  ) {
    return sections[type];
  }

  if (
    hasOwn(rawContent, type) &&
    isObject(rawContent[type])
  ) {
    return rawContent[type];
  }

  return {};
}

// ==========================================
// HYDRATE EXISTING DRAFT
// ==========================================

/**
 * Memuat draft tanpa menghidupkan kembali data yang
 * sengaja dihapus atau dikosongkan pemilik.
 *
 * Urutan:
 * 1. Normalisasi struktur draft.
 * 2. Pulihkan alias field legacy.
 * 3. Isi field yang memang belum pernah disimpan.
 * 4. Jangan menimpa field yang sudah ada, termasuk ''.
 */
function hydrateDraftContent(
  rawContent,
  business,
  supabase,
  design
) {
  const raw = isObject(rawContent)
    ? rawContent
    : {};

  const normalizedContent = normalizeContentConfig(
    raw,
    design
  );

  const content = {
    ...normalizedContent,

    business: {
      ...normalizedContent.business,
    },

    sections: {
      ...normalizedContent.sections,
    },
  };

  const rawBusiness = isObject(raw.business)
    ? raw.business
    : {};

  const businessForContent = {
    ...business,

    logo_url: getStoragePublicUrl(
      supabase,
      business.logo_path
    ),

    cover_url: getStoragePublicUrl(
      supabase,
      business.cover_path
    ),
  };

  const businessSeed = getBusinessProfileSeed(
    businessForContent,
    supabase
  );

  // Pulihkan alias field bisnis lama.
  applyCanonicalAliases(
    content.business,
    rawBusiness,
    BUSINESS_FIELD_ALIASES
  );

  // Isi field bisnis yang memang belum pernah disimpan.
  applyMissingSeedValues(
    content.business,
    rawBusiness,
    businessSeed,
    BUSINESS_FIELD_ALIASES
  );

  // Konversi path Storage menjadi public URL.
  // Nilai kosong tetap kosong dan tidak memakai fallback DB.
  content.business.logo = resolveContentImage(
    supabase,
    content.business.logo,
    ''
  );

  content.business.cover = resolveContentImage(
    supabase,
    content.business.cover,
    ''
  );

  // ----------------------------------------
  // HYDRATE SECTION CONTENT
  // ----------------------------------------

  const usedLegacyTypes = new Set();

  design.sections.forEach((section) => {
    const sectionIdentity =
      getSectionIdentity(section);

    const type = section?.type;

    if (!sectionIdentity || !type) return;

    const rawSection = getRawSectionContent(
      raw,
      section,
      usedLegacyTypes
    );

    const currentSection = isObject(
      content.sections[sectionIdentity]
    )
      ? {
          ...content.sections[sectionIdentity],
        }
      : {};

    const aliases =
      SECTION_FIELD_ALIASES[type] || {};

    // Pulihkan alias sebelum memberi nilai awal.
    applyCanonicalAliases(
      currentSection,
      rawSection,
      aliases
    );

    const seed = getInitialSectionSeed(
      type,
      businessForContent,
      supabase
    );

    // Hanya field yang tidak ada pada raw draft
    // yang boleh menerima nilai awal bisnis.
    applyMissingSeedValues(
      currentSection,
      rawSection,
      seed,
      aliases
    );

    // Konversi path gambar section yang sudah tersimpan.
    // Field kosong tidak diisi kembali dari logo/cover bisnis.
    const imageFieldsByType = {
      header: ['logo'],
      hero: ['image'],
      about: ['image'],
      gallery: ['images'],
    };

    const imageFields =
      imageFieldsByType[type] || [];

    imageFields.forEach((field) => {
      if (field === 'images') {
        if (!Array.isArray(currentSection.images)) {
          return;
        }

        currentSection.images = currentSection.images.map(
          (item) => {
            if (!isObject(item)) return item;

            const nextItem = {
              ...item,
            };

            if (
              typeof nextItem.image === 'string' &&
              nextItem.image.trim()
            ) {
              nextItem.image = resolveContentImage(
                supabase,
                nextItem.image,
                ''
              );
            }

            return nextItem;
          }
        );

        return;
      }

      if (
        typeof currentSection[field] === 'string' &&
        currentSection[field].trim()
      ) {
        currentSection[field] = resolveContentImage(
          supabase,
          currentSection[field],
          ''
        );
      }
    });

    content.sections[sectionIdentity] =
      currentSection;
  });

  return content;
}

// ==========================================
// DRAFT PAYLOAD
// ==========================================

function createDraftPayload(design, content) {
  return {
    version: DRAFT_VERSION,
    design,
    content,
  };
}

// ==========================================
// PARSE & MIGRATE DRAFT
// ==========================================

function parseDraftConfig(rawConfig) {
  if (
    !rawConfig ||
    typeof rawConfig !== 'object' ||
    Array.isArray(rawConfig)
  ) {
    return {
      valid: false,
      error: 'Format draft website tidak valid.',
    };
  }

  if (![1, 2].includes(rawConfig.version)) {
    return {
      valid: false,
      error: 'Versi draft website tidak didukung.',
    };
  }

  if (
    !rawConfig.design ||
    typeof rawConfig.design !== 'object' ||
    Array.isArray(rawConfig.design)
  ) {
    return {
      valid: false,
      error:
        'Konfigurasi desain website tidak ditemukan.',
    };
  }

  if (
    !rawConfig.content ||
    typeof rawConfig.content !== 'object' ||
    Array.isArray(rawConfig.content)
  ) {
    return {
      valid: false,
      error:
        'Konfigurasi konten website tidak ditemukan.',
    };
  }

  try {
    const normalizedDesign = normalizeDesignConfig(
      rawConfig.design
    );

    const design = preserveSectionVisibility(
      normalizedDesign,
      rawConfig.design
    );

    const designValidationInput =
      createDesignValidationInput(design);

    const designValidation = validateDesignConfig(
      designValidationInput
    );

    const designErrors = [
      ...(designValidation.errors || []),
      ...getSectionVisibilityErrors(design),
    ];

    if (
      !designValidation.valid ||
      designErrors.length > 0
    ) {
      return {
        valid: false,
        error:
          'Migrasi desain gagal: ' +
          designErrors.join(' '),
      };
    }

    const content = normalizeContentConfig(
      rawConfig.content,
      design
    );

    const validation = validateDraft(
      design,
      content
    );

    if (!validation.valid) {
      return {
        valid: false,
        error:
          'Validasi draft gagal: ' +
          validation.errors.join(' '),
      };
    }

    return {
      valid: true,
      design,
      content,

      migrated:
        rawConfig.version !== DRAFT_VERSION ||
        rawConfig.design.version !== 2 ||
        rawConfig.content.version !== 2,
    };
  } catch (error) {
    console.error(
      'Draft migration error:',
      serializeError(error)
    );

    return {
      valid: false,
      error:
        error?.message ||
        'Terjadi kesalahan ketika memigrasikan draft.',
    };
  }
}

// ==========================================
// MAIN HOOK
// ==========================================

export function useWebsiteDraft() {
  const [designConfig, setDesignConfig] = useState(() =>
    createDefaultDesignConfig()
  );

  const [contentConfig, setContentConfig] = useState(() =>
    createDefaultContentConfig()
  );

  const [businessId, setBusinessId] = useState(null);
  const [businessRecord, setBusinessRecord] = useState(null);

  const [saveStatus, setSaveStatus] = useState('loading');
  const [publishStatus, setPublishStatus] = useState('idle');

  const [publishedAt, setPublishedAt] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [conflictError, setConflictError] = useState('');

  const saveTimerRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());

  const revisionRef = useRef(1);
  const conflictRef = useRef(false);

  const isMountedRef = useRef(false);
  const supabaseRef = useRef(null);

  if (!supabaseRef.current) {
    supabaseRef.current = createClient();
  }

  const supabase = supabaseRef.current;

  // ==========================================
  // UPLOAD SECTION IMAGE
  // ==========================================

  const uploadSectionImage = useCallback(
    async (
      file,
      sectionInstanceId,
      field = 'image'
    ) => {
      if (!businessId) {
        throw new Error(
          'Data bisnis belum tersedia.'
        );
      }

      if (!isLoaded) {
        throw new Error(
          'Draft website belum selesai dimuat.'
        );
      }

      if (conflictRef.current) {
        throw new Error(
          'Draft mengalami konflik. Muat ulang draft sebelum mengunggah gambar.'
        );
      }

      if (!file) {
        throw new Error(
          'Pilih gambar terlebih dahulu.'
        );
      }

      if (!ALLOWED_IMAGE_TYPES[file.type]) {
        throw new Error(
          'Format gambar harus JPG, PNG, atau WebP.'
        );
      }

      if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(
          'Ukuran gambar maksimal 5 MB.'
        );
      }

      if (!sectionInstanceId) {
        throw new Error(
          'Section tidak valid.'
        );
      }

      const safeBusinessId = sanitizeStorageSegment(
        businessId
      );

      const safeSectionId = sanitizeStorageSegment(
        sectionInstanceId
      );

      const safeField = sanitizeStorageSegment(
        field
      );

      if (
        !safeBusinessId ||
        !safeSectionId ||
        !safeField
      ) {
        throw new Error(
          'Lokasi penyimpanan gambar tidak valid.'
        );
      }

      const extension = ALLOWED_IMAGE_TYPES[file.type];

      const uniqueName =
        `${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const storagePath =
        `${safeBusinessId}/website-builder/` +
        `${safeSectionId}/${safeField}/${uniqueName}`;

      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, file, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const uploadedPath = data?.path || storagePath;

      const publicUrl = getStoragePublicUrl(
        supabase,
        uploadedPath
      );

      if (!publicUrl) {
        throw new Error(
          'Gambar berhasil diunggah, tetapi URL gambar tidak dapat dibuat.'
        );
      }

      return {
        path: uploadedPath,
        publicUrl,
        name: file.name,
        size: file.size,
        contentType: file.type,
      };
    },
    [
      businessId,
      isLoaded,
      supabase,
    ]
  );

  // ==========================================
  // DELETE SECTION IMAGE
  // ==========================================

  const deleteSectionImage = useCallback(
    async (storagePath) => {
      if (!businessId) {
        throw new Error(
          'Data bisnis belum tersedia.'
        );
      }

      if (!storagePath) return true;

      if (conflictRef.current) {
        throw new Error(
          'Draft mengalami konflik. Muat ulang draft sebelum menghapus gambar.'
        );
      }

      const cleanPath = String(storagePath).trim();

      if (
        isHttpUrl(cleanPath) ||
        cleanPath.includes('/storage/v1/object/')
      ) {
        throw new Error(
          'File ini bukan path Storage yang dapat dihapus.'
        );
      }

      const normalizedPath = cleanPath.replace(
        /^\/+/,
        ''
      );

      if (
        normalizedPath.startsWith(
          `${STORAGE_BUCKET}/`
        )
      ) {
        throw new Error(
          'Gunakan path relatif bucket, bukan nama bucket.'
        );
      }

      const expectedPrefix =
        `${businessId}/website-builder/`;

      if (
        !normalizedPath.startsWith(expectedPrefix)
      ) {
        throw new Error(
          'Tidak diizinkan menghapus gambar di luar folder bisnis ini.'
        );
      }

      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([normalizedPath]);

      if (error) {
        throw error;
      }

      return true;
    },
    [
      businessId,
      supabase,
    ]
  );

  // ==========================================
  // SAVE DRAFT
  // ==========================================

  const enqueueSave = useCallback(
    (payload, targetBusinessId) => {
      const savePromise = saveQueueRef.current
        .catch(() => {})
        .then(async () => {
          if (conflictRef.current) {
            throw new Error(
              'DRAFT_REVISION_CONFLICT'
            );
          }

          const expectedRevision =
            revisionRef.current;

          const { data, error } = await supabase.rpc(
            'save_business_website_draft',
            {
              target_business_id: targetBusinessId,
              expected_revision: expectedRevision,
              new_draft: payload,
            }
          );

          if (error) {
            throw error;
          }

          const newRevision = Number(data);

          if (
            !Number.isSafeInteger(newRevision) ||
            newRevision <= expectedRevision
          ) {
            throw new Error(
              `Revision draft dari server tidak valid. ` +
              `Expected: ${expectedRevision}, received: ${String(data)}`
            );
          }

          revisionRef.current = newRevision;

          return newRevision;
        });

      saveQueueRef.current = savePromise;

      return savePromise;
    },
    [supabase]
  );

  // ==========================================
  // LOAD BUSINESS & DRAFT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadDraft() {
      try {
        setSaveStatus('loading');
        setLoadError('');
        setConflictError('');
        setIsLoaded(false);

        conflictRef.current = false;
        revisionRef.current = 1;

        const {
          data: authData,
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) {
          throw new Error(
            'Sesi login tidak ditemukan. Silakan login kembali.'
          );
        }

        const {
          data: business,
          error: businessError,
        } = await supabase
          .from('businesses')
          .select(`
            id,
            name,
            description,
            logo_path,
            cover_path,
            whatsapp_number,
            address,
            google_maps_url,
            instagram_url,
            facebook_url,
            tiktok_url
          `)
          .eq('owner_id', user.id)
          .maybeSingle();

        if (businessError) throw businessError;

        if (!business) {
          throw new Error(
            'Bisnis belum ditemukan. Pastikan akun ini sudah memiliki bisnis.'
          );
        }

        if (cancelled) return;

        const enrichedBusiness = resolveBusinessImages(
          supabase,
          business
        );

        setBusinessId(business.id);
        setBusinessRecord(enrichedBusiness);

        // ======================================
        // EXISTING DRAFT
        // ======================================

        const {
          data: existingRow,
          error: selectError,
        } = await supabase
          .from('business_website_configs')
          .select(
            'id, draft_config, draft_revision, published_at'
          )
          .eq('business_id', business.id)
          .maybeSingle();

        if (selectError) throw selectError;

        if (cancelled) return;

        if (existingRow) {
          const rawDraft = existingRow.draft_config;

          const parsed = parseDraftConfig(rawDraft);

          revisionRef.current =
            Number(existingRow.draft_revision) || 1;

          if (!parsed.valid) {
            throw new Error(
              'Draft tersimpan tidak dapat dimigrasikan dengan aman. ' +
              parsed.error +
              ' Data lama tidak diubah.'
            );
          }

          const hydratedContent = hydrateDraftContent(
            rawDraft.content,
            business,
            supabase,
            parsed.design
          );

          const hydratedValidation = validateDraft(
            parsed.design,
            hydratedContent
          );

          if (!hydratedValidation.valid) {
            throw new Error(
              'Draft gagal divalidasi setelah proses pemuatan: ' +
              hydratedValidation.errors.join(' ')
            );
          }

          if (cancelled) return;

          setDesignConfig(parsed.design);
          setContentConfig(hydratedContent);

          setPublishedAt(
            existingRow.published_at || null
          );

          setIsLoaded(true);
          setSaveStatus('saved');

          return;
        }

        // ======================================
        // FIRST-TIME CONFIGURATION
        // ======================================

        const defaultDesign =
          createDefaultDesignConfig();

        const defaultContent = createInitialContent(
          business,
          supabase,
          defaultDesign
        );

        const initialValidation = validateDraft(
          defaultDesign,
          defaultContent
        );

        if (!initialValidation.valid) {
          throw new Error(
            'Konfigurasi awal tidak valid: ' +
            initialValidation.errors.join(' ')
          );
        }

        const initialDraft = createDraftPayload(
          defaultDesign,
          defaultContent
        );

        const {
          error: insertError,
        } = await supabase
          .from('business_website_configs')
          .insert({
            business_id: business.id,
            draft_config: initialDraft,
          });

        if (insertError) {
          // Kemungkinan draft dibuat oleh tab lain
          // ketika proses inisialisasi berlangsung.
          const {
            data: retryRow,
            error: retryError,
          } = await supabase
            .from('business_website_configs')
            .select(
              'draft_config, draft_revision, published_at'
            )
            .eq('business_id', business.id)
            .maybeSingle();

          if (retryError) throw retryError;

          if (!retryRow) {
            throw insertError;
          }

          const retryRawDraft = retryRow.draft_config;

          const retryDraft = parseDraftConfig(
            retryRawDraft
          );

          if (!retryDraft.valid) {
            throw new Error(
              'Konfigurasi draft yang sudah tersimpan tidak dapat dibaca. ' +
              retryDraft.error
            );
          }

          revisionRef.current =
            Number(retryRow.draft_revision) || 1;

          const hydratedContent = hydrateDraftContent(
            retryRawDraft.content,
            business,
            supabase,
            retryDraft.design
          );

          const retryValidation = validateDraft(
            retryDraft.design,
            hydratedContent
          );

          if (!retryValidation.valid) {
            throw new Error(
              'Draft hasil pemuatan ulang tidak valid: ' +
              retryValidation.errors.join(' ')
            );
          }

          if (cancelled) return;

          setDesignConfig(retryDraft.design);
          setContentConfig(hydratedContent);

          setPublishedAt(
            retryRow.published_at || null
          );
        } else {
          revisionRef.current = 1;

          if (cancelled) return;

          setDesignConfig(defaultDesign);
          setContentConfig(defaultContent);
          setPublishedAt(null);
        }

        if (cancelled) return;

        setIsLoaded(true);
        setSaveStatus('saved');
      } catch (error) {
        console.error(
          'Website draft load error:',
          serializeError(error)
        );

        if (!cancelled) {
          setLoadError(getErrorMessage(error));
          setSaveStatus('error');
          setIsLoaded(false);
        }
      }
    }

    loadDraft();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  // ==========================================
  // AUTOSAVE
  // ==========================================

  useEffect(() => {
    if (!isLoaded || !businessId) return;
    if (conflictRef.current) return;

    const payload = createDraftPayload(
      designConfig,
      contentConfig
    );

    const validation = validateDraft(
      payload.design,
      payload.content
    );

    if (!validation.valid) {
      setSaveStatus('error');

      console.error(
        'Website draft validation error:',
        validation.errors
      );

      return;
    }

    setSaveStatus('saving');

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      enqueueSave(payload, businessId)
        .then(() => {
          if (
            isMountedRef.current &&
            !conflictRef.current
          ) {
            setSaveStatus('saved');
          }
        })
        .catch((error) => {
          console.error(
            'Website draft save error:',
            serializeError(error)
          );

          if (!isMountedRef.current) return;

          if (isRevisionConflict(error)) {
            conflictRef.current = true;

            setConflictError(
              getErrorMessage(error)
            );

            setSaveStatus('conflict');
          } else {
            setSaveStatus('error');
          }
        });
    }, SAVE_DELAY);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [
    designConfig,
    contentConfig,
    businessId,
    isLoaded,
    enqueueSave,
  ]);

  // ==========================================
  // RELOAD LATEST DRAFT
  // ==========================================

  const reloadDraft = useCallback(async () => {
    if (!businessId || !businessRecord) {
      throw new Error(
        'Data bisnis belum tersedia.'
      );
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    try {
      setSaveStatus('loading');

      await saveQueueRef.current.catch(() => {});

      const {
        data: row,
        error,
      } = await supabase
        .from('business_website_configs')
        .select(
          'draft_config, draft_revision, published_at'
        )
        .eq('business_id', businessId)
        .maybeSingle();

      if (error) throw error;

      if (!row) {
        throw new Error(
          'Draft website tidak ditemukan.'
        );
      }

      const rawDraft = row.draft_config;

      const parsed = parseDraftConfig(rawDraft);

      if (!parsed.valid) {
        throw new Error(
          'Draft terbaru tidak dapat dibaca atau dimigrasikan: ' +
          parsed.error
        );
      }

      const hydratedContent = hydrateDraftContent(
        rawDraft.content,
        businessRecord,
        supabase,
        parsed.design
      );

      const validation = validateDraft(
        parsed.design,
        hydratedContent
      );

      if (!validation.valid) {
        throw new Error(
          'Draft terbaru tidak lolos validasi: ' +
          validation.errors.join(' ')
        );
      }

      revisionRef.current =
        Number(row.draft_revision) || 1;

      conflictRef.current = false;

      setConflictError('');
      setLoadError('');

      setDesignConfig(parsed.design);
      setContentConfig(hydratedContent);

      setPublishedAt(row.published_at || null);

      setIsLoaded(true);
      setSaveStatus('saved');

      return true;
    } catch (error) {
      console.error(
        'Website draft reload error:',
        serializeError(error)
      );

      setSaveStatus('error');

      throw error;
    }
  }, [
    businessId,
    businessRecord,
    supabase,
  ]);

  // ==========================================
  // PUBLISH WEBSITE
  // ==========================================

  const publishWebsite = useCallback(async () => {
    if (!businessId) {
      throw new Error(
        'Bisnis belum siap untuk dipublikasikan.'
      );
    }

    if (!isLoaded) {
      throw new Error(
        'Draft belum selesai dimuat.'
      );
    }

    if (conflictRef.current) {
      throw new Error(
        'Draft mengalami konflik. Muat ulang draft terbaru sebelum memublikasikan.'
      );
    }

    const payload = createDraftPayload(
      designConfig,
      contentConfig
    );

    const validation = validateDraft(
      payload.design,
      payload.content
    );

    if (!validation.valid) {
      throw new Error(
        'Konfigurasi website tidak valid: ' +
        validation.errors.join(' ')
      );
    }

    setPublishStatus('publishing');

    try {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      // Menunggu seluruh save sebelumnya dan menyimpan
      // konfigurasi paling baru sebelum publikasi.
      await enqueueSave(payload, businessId);

      if (conflictRef.current) {
        throw new Error(
          'DRAFT_REVISION_CONFLICT'
        );
      }

      if (isMountedRef.current) {
        setSaveStatus('saved');
      }

      const {
        error: publishError,
      } = await supabase.rpc(
        'publish_business_website',
        {
          target_business_id: businessId,
        }
      );

      if (publishError) {
        throw publishError;
      }

      const publicationTime =
        new Date().toISOString();

      if (isMountedRef.current) {
        setPublishedAt(publicationTime);
        setPublishStatus('success');
      }

      return {
        success: true,
        publishedAt: publicationTime,
      };
    } catch (error) {
      console.error(
        'Website publish error:',
        serializeError(error)
      );

      if (isMountedRef.current) {
        if (isRevisionConflict(error)) {
          conflictRef.current = true;

          setConflictError(
            getErrorMessage(error)
          );

          setSaveStatus('conflict');
        }

        setPublishStatus('error');
      }

      throw error;
    }
  }, [
    businessId,
    designConfig,
    contentConfig,
    isLoaded,
    enqueueSave,
    supabase,
  ]);

  // ==========================================
  // MOUNT STATUS
  // ==========================================

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // ==========================================
  // RETURN
  // ==========================================

  return {
    designConfig,
    setDesignConfig,

    contentConfig,
    setContentConfig,

    businessId,
    businessRecord,

    isLoaded,

    saveStatus,
    loadError,

    conflictError,
    reloadDraft,

    publishWebsite,
    publishStatus,
    publishedAt,

    // Storage image methods
    uploadSectionImage,
    deleteSectionImage,
  };
}
