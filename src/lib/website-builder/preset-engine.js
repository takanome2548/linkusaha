
import {
  getSection,
  getDefaultSections,
  validateSectionPreset,
} from './section-catalog';

export const DESIGN_CONFIG_VERSION = 2;
export const DEFAULT_TEMPLATE_ID = 'modern-01';
export const DEFAULT_THEME_ID = 'fresh-green';

/**
 * Membuat ID unik untuk setiap instance section.
 *
 * Format:
 * type-timestamp-random
 */
const createInstanceId = (type = 'section') => {
  const safeType = String(type)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '') || 'section';

  const random = Math.random().toString(36).slice(2, 9);
  const timestamp = Date.now().toString(36);

  return `${safeType}-${timestamp}-${random}`;
};

/**
 * Membuat ID instance yang belum digunakan.
 *
 * preferredId digunakan ketika halaman editor sudah membuat
 * ID terlebih dahulu untuk menyinkronkan duplikasi konten.
 */
const createUniqueInstanceId = (
  type = 'section',
  sections = [],
  preferredId = null
) => {
  const existingIds = new Set(
    sections
      .map((section) => section?.instanceId)
      .filter(Boolean)
      .map(String)
  );

  if (preferredId !== null && preferredId !== undefined) {
    const requestedId = String(preferredId).trim();

    if (requestedId && !existingIds.has(requestedId)) {
      return requestedId;
    }

    // ID yang sudah dipakai tidak boleh digunakan kembali.
    return null;
  }

  let instanceId;

  do {
    instanceId = createInstanceId(type);
  } while (existingIds.has(instanceId));

  return instanceId;
};

/**
 * Menyalin data tanpa mempertahankan referensi objek asli.
 */
const clone = (value) => {
  if (value === undefined) return undefined;

  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Lanjut ke fallback JSON.
    }
  }

  return JSON.parse(JSON.stringify(value));
};

/**
 * Memastikan nilai merupakan plain object sederhana.
 */
const isPlainObject = (value) => {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
};

/**
 * Mengambil variant default dari definisi section.
 */
const getDefaultVariant = (sectionDefinition) => {
  return (
    sectionDefinition?.presets?.[0]?.id ||
    sectionDefinition?.presets?.[0]?.variantId ||
    null
  );
};

/**
 * Membaca ID variasi dari berbagai struktur konfigurasi lama.
 *
 * Mendukung:
 * - variantId
 * - presetId
 * - preset_id
 * - preset
 * - settings.variantId
 * - settings.presetId
 * - settings.preset
 */
const normalizeVariantId = (section) => {
  return (
    section?.variantId ||
    section?.presetId ||
    section?.preset_id ||
    section?.preset ||
    section?.settings?.variantId ||
    section?.settings?.presetId ||
    section?.settings?.preset ||
    null
  );
};

/**
 * Membaca jenis section dari struktur lama maupun baru.
 */
const normalizeSectionType = (section) => {
  return (
    section?.type ||
    section?.sectionType ||
    section?.id ||
    null
  );
};

/**
 * Menormalisasi pengaturan desain section.
 *
 * style disimpan terpisah dari settings.
 *
 * style:
 * - Warna section.
 * - Tipografi.
 * - Background.
 * - Border.
 * - Pengaturan visual lainnya.
 *
 * settings:
 * - Pengaturan teknis/khusus section.
 */
const normalizeSectionStyle = (section) => {
  return isPlainObject(section?.style)
    ? clone(section.style)
    : {};
};

/**
 * Mengubah section menjadi struktur instance V2.
 */
const normalizeInstance = (section, index = 0) => {
  if (!isPlainObject(section)) return null;

  const type = normalizeSectionType(section);
  const definition = getSection(type);

  if (!definition) return null;

  const variantId =
    normalizeVariantId(section) ||
    getDefaultVariant(definition);

  if (!variantId) return null;

  const rawOrder =
    section.order !== undefined
      ? Number(section.order)
      : Number(section.sortOrder);

  const settings = isPlainObject(section.settings)
    ? clone(section.settings)
    : {};

  return {
    instanceId:
      section.instanceId ||
      section.instance_id ||
      createInstanceId(type),

    type,
    variantId,

    // Alias kompatibilitas dengan struktur kode lama.
    presetId: variantId,

    visible:
      typeof section.visible === 'boolean'
        ? section.visible
        : definition.defaultVisible !== false,

    // required tetap disimpan sebagai metadata katalog.
    // Nilai ini tidak membatasi visibilitas atau penghapusan.
    required:
      typeof section.required === 'boolean'
        ? section.required
        : Boolean(definition.required),

    order: Number.isFinite(rawOrder)
      ? rawOrder
      : index,

    // Pertahankan style per-section.
    style: normalizeSectionStyle(section),

    settings,
  };
};

/**
 * Membuat struktur section default.
 *
 * Setiap section mempunyai instanceId sendiri.
 * Beberapa section dengan type yang sama tetap diperbolehkan.
 */
export const createDefaultSections = () => {
  const legacyDefaults = getDefaultSections();

  if (!Array.isArray(legacyDefaults)) {
    return [];
  }

  return legacyDefaults
    .map((section, index) => {
      if (!isPlainObject(section)) return null;

      const type = normalizeSectionType(section);
      const definition = getSection(type);

      if (!definition) return null;

      return normalizeInstance(
        {
          ...section,
          type,
          variantId: normalizeVariantId(section),
          order: index,
        },
        index
      );
    })
    .filter(Boolean);
};

/**
 * Membuat konfigurasi website baru.
 */
export const createDefaultDesignConfig = () => ({
  version: DESIGN_CONFIG_VERSION,

  // Dipertahankan untuk kompatibilitas template lama.
  templateId: DEFAULT_TEMPLATE_ID,

  themeId: DEFAULT_THEME_ID,

  theme: {
    presetId: DEFAULT_THEME_ID,
    colors: {},
  },

  sections: createDefaultSections(),
});

/**
 * Mengurutkan section berdasarkan order.
 *
 * includeHidden = true:
 * Section yang disembunyikan tetap dikembalikan.
 *
 * includeHidden = false:
 * Hanya section yang visible yang dikembalikan.
 */
export const getOrderedSections = (config, options = {}) => {
  const { includeHidden = true } = options;

  if (!Array.isArray(config?.sections)) {
    return [];
  }

  return config.sections
    .filter((section) => {
      return includeHidden || section.visible !== false;
    })
    .slice()
    .sort((a, b) => {
      const orderA = Number(a?.order) || 0;
      const orderB = Number(b?.order) || 0;

      const orderDifference = orderA - orderB;

      if (orderDifference !== 0) {
        return orderDifference;
      }

      return String(a?.instanceId || '').localeCompare(
        String(b?.instanceId || '')
      );
    });
};

/**
 * Mencari section berdasarkan instanceId.
 */
export const getSectionInstance = (config, instanceId) => {
  if (!instanceId || !Array.isArray(config?.sections)) {
    return null;
  }

  return (
    config.sections.find(
      (section) => section?.instanceId === instanceId
    ) || null
  );
};

/**
 * Menghitung posisi section baru.
 */
const getNextOrder = (sections = []) => {
  if (!sections.length) return 0;

  const orders = sections.map((section) => {
    const order = Number(section?.order);

    return Number.isFinite(order) ? order : -1;
  });

  return Math.max(...orders) + 1;
};

/**
 * Menambahkan section baru.
 *
 * Contoh:
 * addSection(config, 'hero')
 * addSection(config, 'gallery', 'gallery-grid')
 * addSection(config, 'promo-banner', 'slider')
 *
 * Beberapa section dengan type yang sama tetap diperbolehkan.
 */
export const addSection = (
  config,
  type,
  variantId = null,
  options = {}
) => {
  const definition = getSection(type);

  if (!definition) {
    return config;
  }

  const selectedVariant =
    variantId || getDefaultVariant(definition);

  if (
    !selectedVariant ||
    !validateSectionPreset(type, selectedVariant)
  ) {
    return config;
  }

  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  const instanceId = createUniqueInstanceId(
    type,
    sections
  );

  const normalizedOptions = isPlainObject(options)
    ? options
    : {};

  const newSection = {
    instanceId,
    type,
    variantId: selectedVariant,
    presetId: selectedVariant,

    visible: normalizedOptions.visible !== false,

    required: Boolean(definition.required),

    order: getNextOrder(sections),

    style: isPlainObject(normalizedOptions.style)
      ? clone(normalizedOptions.style)
      : {},

    settings: isPlainObject(normalizedOptions.settings)
      ? clone(normalizedOptions.settings)
      : {},
  };

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,
    sections: [...sections, newSection],
  };
};

/**
 * Duplikasi section.
 *
 * Instance baru mendapatkan ID berbeda.
 * Variant, visibilitas, metadata, style, dan settings disalin.
 *
 * newInstanceId bersifat opsional.
 *
 * Parameter ketiga mendukung halaman editor yang sudah
 * membuat ID untuk menduplikasi konten section.
 *
 * Contoh:
 * duplicateSection(config, instanceId)
 * duplicateSection(config, instanceId, newInstanceId)
 *
 * Konten per instance tetap diduplikasi oleh content-config.js.
 */
export const duplicateSection = (
  config,
  instanceId,
  newInstanceId = null
) => {
  const source = getSectionInstance(config, instanceId);

  if (!source) {
    return config;
  }

  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  const duplicateInstanceId = createUniqueInstanceId(
    source.type,
    sections,
    newInstanceId
  );

  // Jika ID yang diminta sudah digunakan, batalkan duplikasi
  // agar ID desain dan ID konten tidak menjadi tidak sinkron.
  if (!duplicateInstanceId) {
    return config;
  }

  const duplicate = {
    ...clone(source),

    instanceId: duplicateInstanceId,

    order: getNextOrder(sections),

    // Pastikan style tidak berbagi referensi dengan sumber.
    style: isPlainObject(source.style)
      ? clone(source.style)
      : {},

    settings: isPlainObject(source.settings)
      ? clone(source.settings)
      : {},
  };

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,
    sections: [...sections, duplicate],
  };
};

/**
 * Menghapus section berdasarkan instanceId.
 *
 * Semua section dapat dihapus, termasuk section yang
 * memiliki metadata required = true.
 *
 * Status required hanya menjadi metadata katalog,
 * bukan pengunci tindakan pengguna.
 */
export const removeSection = (config, instanceId) => {
  if (!instanceId || !Array.isArray(config?.sections)) {
    return config;
  }

  const exists = config.sections.some(
    (section) => section?.instanceId === instanceId
  );

  if (!exists) {
    return config;
  }

  const sections = config.sections
    .filter((section) => section?.instanceId !== instanceId)
    .map((section, index) => ({
      ...section,
      order: index,
    }));

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,
    sections,
  };
};

/**
 * Mengganti variasi desain section.
 *
 * Konten dan style tidak disentuh.
 */
export const changeSectionVariant = (
  config,
  instanceId,
  variantId
) => {
  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  const target = sections.find(
    (section) => section?.instanceId === instanceId
  );

  if (!target || !variantId) {
    return config;
  }

  if (!validateSectionPreset(target.type, variantId)) {
    return config;
  }

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    sections: sections.map((section) => {
      if (section?.instanceId !== instanceId) {
        return section;
      }

      return {
        ...section,
        variantId,
        presetId: variantId,
      };
    }),
  };
};

/**
 * Alias kompatibilitas dengan API lama.
 */
export const changeSectionPreset = changeSectionVariant;

/**
 * Mengubah visibilitas section.
 *
 * Semua section dapat disembunyikan, termasuk required.
 * Pengubahan visibilitas tidak menghapus konfigurasi section.
 */
export const setSectionVisibility = (
  config,
  instanceId,
  visible
) => {
  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  if (
    !sections.some(
      (section) => section?.instanceId === instanceId
    )
  ) {
    return config;
  }

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    sections: sections.map((section) =>
      section?.instanceId === instanceId
        ? {
            ...section,
            visible: Boolean(visible),
          }
        : section
    ),
  };
};

/**
 * Memindahkan dan mengurutkan section.
 *
 * orderedInstanceIds harus berisi instanceId,
 * bukan type section.
 *
 * Section yang tidak dikirim dalam array tetap dipertahankan
 * di bagian akhir dengan urutan baru.
 */
export const reorderSections = (
  config,
  orderedInstanceIds
) => {
  if (!Array.isArray(orderedInstanceIds)) {
    return config;
  }

  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  const sectionMap = new Map(
    sections.map((section) => [
      section?.instanceId,
      section,
    ])
  );

  const reordered = [];
  const used = new Set();

  orderedInstanceIds.forEach((instanceId) => {
    const section = sectionMap.get(instanceId);

    if (!section || used.has(instanceId)) {
      return;
    }

    reordered.push({
      ...section,
      order: reordered.length,
    });

    used.add(instanceId);
  });

  // Pertahankan section yang tidak dikirim.
  sections.forEach((section) => {
    if (used.has(section?.instanceId)) {
      return;
    }

    reordered.push({
      ...section,
      order: reordered.length,
    });

    used.add(section?.instanceId);
  });

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,
    sections: reordered,
  };
};

/**
 * Mengubah pengaturan desain sebuah instance.
 *
 * Pengaturan lama tetap dipertahankan.
 * Hanya properti yang dikirim yang diperbarui.
 *
 * settings digunakan untuk pengaturan teknis section.
 */
export const updateSectionSettings = (
  config,
  instanceId,
  settings
) => {
  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  if (
    !sections.some(
      (section) => section?.instanceId === instanceId
    )
  ) {
    return config;
  }

  const settingsToUpdate = isPlainObject(settings)
    ? clone(settings)
    : {};

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    sections: sections.map((section) => {
      if (section?.instanceId !== instanceId) {
        return section;
      }

      return {
        ...section,

        settings: {
          ...(isPlainObject(section.settings)
            ? section.settings
            : {}),
          ...settingsToUpdate,
        },
      };
    }),
  };
};

/**
 * Memperbarui style visual section.
 *
 * Style disimpan pada:
 * designConfig.sections[].style
 *
 * Pengaturan lama tetap dipertahankan.
 * Hanya properti style yang dikirim yang diperbarui.
 *
 * Contoh:
 *
 * updateSectionStyle(config, instanceId, {
 *   background: '#101116',
 *   title: '#ffffff',
 *   accent: '#ef263d',
 * });
 */
export const updateSectionStyle = (
  config,
  instanceId,
  style
) => {
  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  if (
    !sections.some(
      (section) => section?.instanceId === instanceId
    )
  ) {
    return config;
  }

  const styleToUpdate = isPlainObject(style)
    ? clone(style)
    : {};

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    sections: sections.map((section) => {
      if (section?.instanceId !== instanceId) {
        return section;
      }

      return {
        ...section,

        style: {
          ...(isPlainObject(section.style)
            ? section.style
            : {}),
          ...styleToUpdate,
        },
      };
    }),
  };
};

/**
 * Menghapus properti style tertentu dari sebuah section.
 *
 * Digunakan ketika pengguna mengembalikan properti
 * ke warna atau tipografi bawaan template.
 */
export const removeSectionStyleProperty = (
  config,
  instanceId,
  property
) => {
  const sections = Array.isArray(config?.sections)
    ? config.sections
    : [];

  if (
    !sections.some(
      (section) => section?.instanceId === instanceId
    ) ||
    typeof property !== 'string' ||
    !property.trim()
  ) {
    return config;
  }

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    sections: sections.map((section) => {
      if (section?.instanceId !== instanceId) {
        return section;
      }

      const currentStyle = isPlainObject(section.style)
        ? { ...section.style }
        : {};

      delete currentStyle[property];

      return {
        ...section,
        style: currentStyle,
      };
    }),
  };
};

/**
 * Mengganti tema global.
 *
 * Warna custom yang sudah ada tidak dihapus.
 */
export const changeTheme = (config, themeId) => {
  if (!themeId) {
    return config;
  }

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,
    themeId,

    theme: {
      ...(isPlainObject(config?.theme)
        ? config.theme
        : {}),
      presetId: themeId,

      colors: {
        ...(isPlainObject(config?.theme?.colors)
          ? config.theme.colors
          : {}),
      },
    },
  };
};

/**
 * Memperbarui warna tema custom.
 *
 * Warna yang tidak dikirim tetap dipertahankan.
 */
export const updateThemeColors = (config, colors) => {
  const colorsToUpdate = isPlainObject(colors)
    ? colors
    : {};

  return {
    ...config,
    version: DESIGN_CONFIG_VERSION,

    theme: {
      ...(isPlainObject(config?.theme)
        ? config.theme
        : {}),

      colors: {
        ...(isPlainObject(config?.theme?.colors)
          ? config.theme.colors
          : {}),

        ...clone(colorsToUpdate),
      },
    },
  };
};

/**
 * Migrasi struktur designConfig V1 ke V2.
 *
 * Satu section lama menjadi satu instance baru.
 * Setiap instance memperoleh ID unik.
 *
 * Theme colors dan pengaturan tema lama tetap dipertahankan.
 * Style per-section dari konfigurasi lama juga dipertahankan
 * jika tersedia.
 */
export const migrateDesignConfigV1ToV2 = (legacyConfig) => {
  if (!isPlainObject(legacyConfig)) {
    return createDefaultDesignConfig();
  }

  const legacySections = Array.isArray(legacyConfig.sections)
    ? legacyConfig.sections
    : [];

  const migratedSections = legacySections
    .map((section, index) => {
      if (!isPlainObject(section)) {
        return null;
      }

      const type = normalizeSectionType(section);

      if (!getSection(type)) {
        return null;
      }

      return normalizeInstance(
        {
          ...section,
          type,

          // Setiap section lama mendapat identitas instance baru.
          instanceId: createInstanceId(type),

          variantId: normalizeVariantId(section),

          order: index,
        },
        index
      );
    })
    .filter(Boolean);

  // Jika konfigurasi lama tidak memiliki section valid,
  // gunakan struktur default.
  const sections = migratedSections.length
    ? migratedSections
    : createDefaultSections();

  const legacyTheme = isPlainObject(legacyConfig.theme)
    ? clone(legacyConfig.theme)
    : {};

  const themeId =
    legacyConfig.themeId ||
    legacyTheme.presetId ||
    DEFAULT_THEME_ID;

  return {
    ...legacyConfig,

    version: DESIGN_CONFIG_VERSION,

    templateId:
      legacyConfig.templateId ||
      DEFAULT_TEMPLATE_ID,

    themeId,

    theme: {
      ...legacyTheme,

      presetId: themeId,

      colors: isPlainObject(legacyTheme.colors)
        ? {
            ...legacyTheme.colors,
          }
        : {},
    },

    sections,
  };
};

/**
 * Normalisasi konfigurasi designConfig V2.
 *
 * Memastikan seluruh section mempunyai:
 * - instanceId
 * - type
 * - variantId
 * - presetId
 * - visible
 * - required
 * - order
 * - style
 * - settings
 */
export const normalizeDesignConfig = (rawConfig) => {
  if (!isPlainObject(rawConfig)) {
    return createDefaultDesignConfig();
  }

  if (rawConfig.version === 1) {
    return migrateDesignConfigV1ToV2(rawConfig);
  }

  if (rawConfig.version !== DESIGN_CONFIG_VERSION) {
    return createDefaultDesignConfig();
  }

  const sections = Array.isArray(rawConfig.sections)
    ? rawConfig.sections
        .map((section, index) =>
          normalizeInstance(section, index)
        )
        .filter(Boolean)
    : [];

  const rawTheme = isPlainObject(rawConfig.theme)
    ? rawConfig.theme
    : {};

  const themeId =
    rawConfig.themeId ||
    rawTheme.presetId ||
    DEFAULT_THEME_ID;

  return {
    ...rawConfig,

    version: DESIGN_CONFIG_VERSION,

    templateId:
      rawConfig.templateId ||
      DEFAULT_TEMPLATE_ID,

    themeId,

    theme: {
      ...rawTheme,

      presetId:
        rawTheme.presetId ||
        themeId,

      colors: isPlainObject(rawTheme.colors)
        ? {
            ...rawTheme.colors,
          }
        : {},
    },

    sections,
  };
};

/**
 * Validasi konfigurasi designConfig V2.
 *
 * Catatan:
 * - Section required boleh disembunyikan.
 * - Section required boleh dihapus.
 * - Header dan Footer tidak wajib selalu tersedia.
 * - Setiap jenis section tetap harus berasal dari katalog.
 * - Variant harus cocok dengan jenis section.
 * - Style harus berupa plain object jika tersedia.
 *
 * Validasi ini memeriksa integritas konfigurasi,
 * bukan membatasi kebebasan pemilik mengatur section.
 */
export const validateDesignConfig = (config) => {
  const errors = [];

  if (!isPlainObject(config)) {
    return {
      valid: false,
      errors: ['Konfigurasi website tidak valid.'],
    };
  }

  if (config.version !== DESIGN_CONFIG_VERSION) {
    errors.push(
      'Versi konfigurasi website tidak didukung.'
    );
  }

  if (!Array.isArray(config.sections)) {
    errors.push('Daftar section tidak valid.');

    return {
      valid: false,
      errors,
    };
  }

  const instanceIds = new Set();

  config.sections.forEach((section, index) => {
    if (!isPlainObject(section)) {
      errors.push(
        `Data section ke-${index + 1} tidak valid.`
      );

      return;
    }

    const instanceId = section.instanceId;

    if (
      typeof instanceId !== 'string' ||
      !instanceId.trim()
    ) {
      errors.push(
        `Section ke-${index + 1} tidak memiliki instanceId.`
      );
    } else if (instanceIds.has(instanceId)) {
      errors.push(
        `ID section duplikat: ${instanceId}.`
      );
    } else {
      instanceIds.add(instanceId);
    }

    const definition = getSection(section.type);

    if (!definition) {
      errors.push(
        `Jenis section tidak dikenal: ${section.type || 'kosong'}.`
      );

      return;
    }

    const variantId =
      section.variantId ||
      section.presetId ||
      section.preset ||
      null;

    if (!variantId) {
      errors.push(
        `Section ${section.type} belum memiliki variasi desain.`
      );
    } else if (
      !validateSectionPreset(section.type, variantId)
    ) {
      errors.push(
        `Variasi ${variantId} tidak valid untuk ${section.type}.`
      );
    }

    // required tidak digunakan untuk melarang section disembunyikan
    // atau dihapus. Karena itu, tidak ada validasi visible di sini.

    if (
      !Number.isFinite(Number(section.order))
    ) {
      errors.push(
        `Urutan section ${instanceId || section.type} tidak valid.`
      );
    }

    if (
      section.settings !== undefined &&
      !isPlainObject(section.settings)
    ) {
      errors.push(
        `Pengaturan section ${instanceId || section.type} tidak valid.`
      );
    }

    if (
      section.style !== undefined &&
      !isPlainObject(section.style)
    ) {
      errors.push(
        `Style section ${instanceId || section.type} tidak valid.`
      );
    }

    if (
      section.visible !== undefined &&
      typeof section.visible !== 'boolean'
    ) {
      errors.push(
        `Status visibilitas section ${instanceId || section.type} tidak valid.`
      );
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};
