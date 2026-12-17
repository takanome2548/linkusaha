
import { getTemplate } from './template-catalog';
import { getTheme } from './themes';
import { getSection } from './section-catalog';

const SECTION_IDS = [
  'header',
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

const DEFAULT_TEMPLATE_ID = 'modern-01';
const DEFAULT_THEME_ID = 'fresh-green';

const GAMING_TEMPLATE_ID = 'gaming-01';

const GAMING_SECTION_PRESETS = {
  header: 'gaming-dark',
  hero: 'gaming-banner',
  products: 'game-cards',
};

function getPresetId(preset) {
  if (typeof preset === 'string') return preset;

  return (
    preset?.id ||
    preset?.value ||
    preset?.key ||
    null
  );
}

function getFirstPresetId(section) {
  const presets = Array.isArray(section?.presets)
    ? section.presets
    : [];

  return getPresetId(presets[0]);
}

function ensureTemplate(templateId) {
  const template = getTemplate(templateId);

  if (!template || template.id !== templateId) {
    throw new Error(`Template "${templateId}" tidak ditemukan.`);
  }

  return template;
}

function ensureTheme(themeId) {
  const theme = getTheme(themeId);

  if (!theme) {
    throw new Error(`Theme "${themeId}" tidak ditemukan.`);
  }

  return theme;
}

function ensureSection(sectionId) {
  const section = getSection(sectionId);

  if (!section) {
    throw new Error(`Section "${sectionId}" tidak ditemukan.`);
  }

  return section;
}

function ensureConfig(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('Konfigurasi desain tidak valid.');
  }

  if (!Array.isArray(config.sections)) {
    throw new Error('Daftar section tidak valid.');
  }

  return config;
}

/**
 * Mengambil preset default semua section.
 */
function createDefaultSections() {
  return SECTION_IDS.map((sectionId, index) => {
    const definition = ensureSection(sectionId);
    const presetId = getFirstPresetId(definition);

    if (!presetId) {
      throw new Error(
        `Section "${sectionId}" belum memiliki preset default.`
      );
    }

    return {
      id: sectionId,
      presetId,
      visible: Boolean(definition.defaultVisible),
      required: Boolean(definition.required),
      order: index,
      settings: {},
    };
  });
}

/**
 * Menerapkan preset khusus Gaming Store.
 */
function applyGamingPresets(sections) {
  return sections.map((section) => {
    const gamingPreset = GAMING_SECTION_PRESETS[section.id];

    if (!gamingPreset) return section;

    const definition = ensureSection(section.id);

    const presetExists = definition.presets.some(
      (preset) => getPresetId(preset) === gamingPreset
    );

    if (!presetExists) {
      throw new Error(
        `Preset gaming "${gamingPreset}" tidak tersedia untuk section "${section.id}".`
      );
    }

    return {
      ...section,
      presetId: gamingPreset,
    };
  });
}

/**
 * Mengembalikan preset section gaming ke preset default.
 */
function resetGamingPresets(sections) {
  return sections.map((section) => {
    const gamingPreset = GAMING_SECTION_PRESETS[section.id];

    if (!gamingPreset || section.presetId !== gamingPreset) {
      return section;
    }

    const definition = ensureSection(section.id);
    const defaultPreset = getFirstPresetId(definition);

    return {
      ...section,
      presetId: defaultPreset,
    };
  });
}

/**
 * Membuat konfigurasi desain awal.
 */
export function createDefaultDesignConfig(options = {}) {
  const templateId = options.templateId || DEFAULT_TEMPLATE_ID;
  const themeId = options.themeId || DEFAULT_THEME_ID;

  ensureTemplate(templateId);
  ensureTheme(themeId);

  let sections = createDefaultSections();

  if (templateId === GAMING_TEMPLATE_ID) {
    sections = applyGamingPresets(sections);
  }

  return {
    version: 1,
    templateId,
    themeId,
    sections,
  };
}

/**
 * Mengganti template.
 * Preset khusus Gaming Store diterapkan otomatis.
 */
export function changeTemplate(config, templateId) {
  ensureConfig(config);
  ensureTemplate(templateId);

  let sections = config.sections;

  if (templateId === GAMING_TEMPLATE_ID) {
    sections = applyGamingPresets(sections);
  } else if (config.templateId === GAMING_TEMPLATE_ID) {
    sections = resetGamingPresets(sections);
  }

  return {
    ...config,
    templateId,
    sections,
  };
}

/**
 * Mengganti tema tanpa mengubah template dan section.
 */
export function changeTheme(config, themeId) {
  ensureConfig(config);
  ensureTheme(themeId);

  return {
    ...config,
    themeId,
  };
}

/**
 * Mengubah preset pada section tertentu.
 */
export function changeSectionPreset(config, sectionId, presetId) {
  ensureConfig(config);

  const definition = ensureSection(sectionId);

  const presets = Array.isArray(definition.presets)
    ? definition.presets
    : [];

  const presetExists = presets.some(
    (preset) => getPresetId(preset) === presetId
  );

  if (!presetExists) {
    throw new Error(
      `Preset "${presetId}" tidak tersedia untuk section "${sectionId}".`
    );
  }

  return {
    ...config,
    sections: config.sections.map((section) =>
      section.id === sectionId
        ? { ...section, presetId }
        : section
    ),
  };
}

/**
 * Mengatur visibilitas section.
 * Section wajib tidak dapat disembunyikan.
 */
export function setSectionVisibility(config, sectionId, visible) {
  ensureConfig(config);

  const definition = ensureSection(sectionId);

  if (definition.required && !visible) {
    return config;
  }

  return {
    ...config,
    sections: config.sections.map((section) =>
      section.id === sectionId
        ? { ...section, visible: Boolean(visible) }
        : section
    ),
  };
}

/**
 * Mengubah urutan section.
 */
export function reorderSections(config, orderedIds) {
  ensureConfig(config);

  if (!Array.isArray(orderedIds)) {
    throw new Error('Urutan section harus berupa array.');
  }

  const currentIds = config.sections.map((section) => section.id);

  const isValid =
    orderedIds.length === currentIds.length &&
    new Set(orderedIds).size === currentIds.length &&
    currentIds.every((id) => orderedIds.includes(id));

  if (!isValid) {
    throw new Error('Daftar urutan section tidak valid.');
  }

  const sectionMap = new Map(
    config.sections.map((section) => [section.id, section])
  );

  return {
    ...config,
    sections: orderedIds.map((id, index) => ({
      ...sectionMap.get(id),
      order: index,
    })),
  };
}

/**
 * Memperbarui pengaturan khusus sebuah section.
 */
export function updateSectionSettings(config, sectionId, settings) {
  ensureConfig(config);
  ensureSection(sectionId);

  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    throw new Error('Pengaturan section harus berupa object.');
  }

  return {
    ...config,
    sections: config.sections.map((section) =>
      section.id === sectionId
        ? {
            ...section,
            settings: {
              ...section.settings,
              ...settings,
            },
          }
        : section
    ),
  };
}

/**
 * Mengambil konfigurasi section berdasarkan urutan.
 */
export function getOrderedSections(config) {
  ensureConfig(config);

  return [...config.sections].sort(
    (a, b) => a.order - b.order
  );
}

/**
 * Memeriksa struktur konfigurasi desain.
 */
export function validateDesignConfig(config) {
  try {
    if (!config || typeof config !== 'object') return false;
    if (config.version !== 1) return false;

    ensureTemplate(config.templateId);
    ensureTheme(config.themeId);

    if (!Array.isArray(config.sections)) return false;

    const ids = config.sections.map((section) => section?.id);

    if (
      ids.length !== SECTION_IDS.length ||
      new Set(ids).size !== SECTION_IDS.length ||
      !SECTION_IDS.every((id) => ids.includes(id))
    ) {
      return false;
    }

    const orders = [];

    for (const section of config.sections) {
      const definition = ensureSection(section.id);

      if (typeof section.visible !== 'boolean') {
        return false;
      }

      if (typeof section.required !== 'boolean') {
        return false;
      }

      if (section.required !== Boolean(definition.required)) {
        return false;
      }

      if (!Number.isInteger(section.order) || section.order < 0) {
        return false;
      }

      orders.push(section.order);

      if (
        !definition.presets.some(
          (preset) => getPresetId(preset) === section.presetId
        )
      ) {
        return false;
      }

      if (definition.required && !section.visible) {
        return false;
      }

      if (
        !section.settings ||
        typeof section.settings !== 'object' ||
        Array.isArray(section.settings)
      ) {
        return false;
      }
    }

    if (
      new Set(orders).size !== SECTION_IDS.length ||
      !orders.every((order) => order < SECTION_IDS.length)
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
