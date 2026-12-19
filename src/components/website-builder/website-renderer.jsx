
'use client';

import {
  HeaderSection,
  HeroSection,
  AboutSection,
  ProductsSection,
  CategoriesSection,
  GallerySection,
  TestimonialsSection,
  LocationSection,
  ContactSection,
  FooterSection,
} from './sections';

import {
  getOrderedSections,
} from '../../lib/website-builder/preset-engine';

import {
  getSectionContent,
} from '../../lib/website-builder/content-config';

import {
  getSection,
} from '../../lib/website-builder/section-catalog';

import styles from './website-renderer.module.css';

// ==========================================
// SECTION RENDERERS
// ==========================================

const SECTION_RENDERERS = {
  header: HeaderSection,
  hero: HeroSection,
  about: AboutSection,
  products: ProductsSection,
  categories: CategoriesSection,
  gallery: GallerySection,
  testimonials: TestimonialsSection,
  location: LocationSection,
  contact: ContactSection,
  footer: FooterSection,
};

// ==========================================
// GENERAL HELPERS
// ==========================================

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

function isSupportedSectionType(type) {
  return (
    typeof type === 'string' &&
    Object.prototype.hasOwnProperty.call(
      SECTION_RENDERERS,
      type
    )
  );
}

// ==========================================
// COLOR HELPERS
// ==========================================

/**
 * Memeriksa nilai warna sebelum diterapkan
 * sebagai CSS custom property.
 *
 * Mendukung format warna CSS seperti:
 * - Hex
 * - RGB / RGBA
 * - HSL / HSLA
 * - HWB
 * - OKLCH
 * - Named color
 * - CSS color function lainnya
 *
 * Tidak mengizinkan deklarasi CSS maupun karakter
 * yang berpotensi mengubah struktur style.
 */
function normalizeColor(value, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }

  const color = value.trim();

  if (
    !color ||
    color.length > 100 ||
    /[;{}<>]/.test(color) ||
    /url\s*\(/i.test(color) ||
    /expression\s*\(/i.test(color)
  ) {
    return fallback;
  }

  return color;
}

// ==========================================
// THEME VARIABLES
// ==========================================

/**
 * Mengubah konfigurasi warna theme menjadi
 * CSS variables yang digunakan seluruh section.
 *
 * Struktur yang didukung:
 *
 * designConfig.theme.colors
 *
 * dan struktur legacy:
 *
 * designConfig.theme
 */
function getThemeVariables(designConfig = {}) {
  const theme = isPlainObject(designConfig.theme)
    ? designConfig.theme
    : {};

  const colors = isPlainObject(theme.colors)
    ? theme.colors
    : theme;

  const primary = normalizeColor(
    colors.primary,
    '#16845b'
  );

  return {
    '--website-primary': primary,

    '--website-accent': normalizeColor(
      colors.accent,
      primary
    ),

    '--website-soft': normalizeColor(
      colors.soft,
      '#eaf5ef'
    ),

    '--website-background': normalizeColor(
      colors.background,
      '#ffffff'
    ),

    '--website-surface': normalizeColor(
      colors.surface,
      '#ffffff'
    ),

    '--website-text': normalizeColor(
      colors.text,
      '#17211d'
    ),

    '--website-muted': normalizeColor(
      colors.muted,
      '#68746d'
    ),

    '--website-border': normalizeColor(
      colors.border,
      '#e7ece8'
    ),

    '--website-footer-background': normalizeColor(
      colors.footerBackground,
      '#14251d'
    ),

    '--website-footer-text': normalizeColor(
      colors.footerText,
      '#ffffff'
    ),

    '--website-footer-muted': normalizeColor(
      colors.footerMuted,
      'rgba(255, 255, 255, 0.68)'
    ),
  };
}

// ==========================================
// SECTION TYPE HELPERS
// ==========================================

/**
 * Membaca jenis section dari struktur V2
 * maupun beberapa struktur legacy.
 *
 * Urutan:
 * 1. type
 * 2. sectionType
 * 3. id jika cocok dengan renderer
 */
function getSectionType(section) {
  if (!isPlainObject(section)) {
    return null;
  }

  const candidates = [
    section.type,
    section.sectionType,
    section.id,
  ];

  for (const candidate of candidates) {
    if (isSupportedSectionType(candidate)) {
      return candidate;
    }
  }

  return null;
}

// ==========================================
// SECTION IDENTITY HELPERS
// ==========================================

/**
 * Mengambil identitas unik section.
 *
 * Mendukung:
 * - instanceId
 * - instance_id
 * - sectionInstanceId
 * - id legacy apabila bukan nama jenis section.
 *
 * Tidak menggunakan nama type sebagai identitas instance,
 * karena beberapa section dapat memiliki type yang sama.
 */
function getSectionIdentity(section) {
  if (!isPlainObject(section)) {
    return null;
  }

  const directIdentity =
    section.instanceId ||
    section.instance_id ||
    section.sectionInstanceId;

  if (
    directIdentity !== undefined &&
    directIdentity !== null &&
    String(directIdentity).trim()
  ) {
    return String(directIdentity);
  }

  const legacyId = section.id;
  const sectionType = getSectionType(section);

  if (
    legacyId !== undefined &&
    legacyId !== null &&
    String(legacyId).trim() &&
    String(legacyId) !== sectionType
  ) {
    return String(legacyId);
  }

  return null;
}

// ==========================================
// SECTION VARIANT HELPERS
// ==========================================

/**
 * Membaca variant dari seluruh alias yang didukung
 * oleh preset-engine.js.
 */
function getSectionVariantId(section) {
  if (!isPlainObject(section)) {
    return null;
  }

  return (
    section.variantId ||
    section.variant_id ||
    section.presetId ||
    section.preset_id ||
    section.preset ||
    section.settings?.variantId ||
    section.settings?.presetId ||
    section.settings?.preset ||
    null
  );
}

/**
 * Mengambil variant default berdasarkan katalog.
 *
 * Digunakan hanya ketika section belum mempunyai variant.
 */
function getDefaultVariantId(definition) {
  return (
    definition?.presets?.[0]?.id ||
    definition?.presets?.[0]?.variantId ||
    null
  );
}

// ==========================================
// SECTION NORMALIZATION
// ==========================================

/**
 * Menyiapkan objek section agar seluruh komponen
 * menerima struktur identitas dan variant yang konsisten.
 *
 * Data konfigurasi asli tidak dimutasi.
 */
function normalizeSectionForRender(section) {
  if (!isPlainObject(section)) {
    return null;
  }

  const type = getSectionType(section);
  const instanceId = getSectionIdentity(section);

  if (!type || !instanceId) {
    return null;
  }

  const definition = getSection(type);

  if (!definition) {
    return null;
  }

  const variantId =
    getSectionVariantId(section) ||
    getDefaultVariantId(definition);

  if (!variantId) {
    return null;
  }

  return {
    ...section,

    instanceId,
    type,

    variantId,

    // Menjaga kompatibilitas komponen lama.
    presetId: variantId,
  };
}

// ==========================================
// CLICK HELPERS
// ==========================================

/**
 * Mencegah pemilihan section ketika pengguna
 * sedang berinteraksi dengan elemen di dalamnya.
 */
function shouldIgnoreSectionClick(target) {
  if (
    !target ||
    typeof target.closest !== 'function'
  ) {
    return false;
  }

  return Boolean(
    target.closest(
      [
        'a',
        'button',
        'input',
        'select',
        'textarea',
        'label',
        'iframe',
        '[role="button"]',
        '[data-no-section-select]',
      ].join(',')
    )
  );
}

// ==========================================
// GET VISIBLE SECTIONS
// ==========================================

/**
 * Mengambil seluruh section berdasarkan urutan desain.
 *
 * Aturan:
 * - visible === true  : ditampilkan.
 * - visible === false : disembunyikan.
 * - visible undefined : dianggap tampil.
 *
 * Properti required tidak menentukan visibility.
 *
 * Setiap section harus:
 * - Memiliki type yang valid.
 * - Memiliki renderer.
 * - Memiliki instanceId unik.
 * - Memiliki variant yang dapat digunakan.
 */
function getVisibleSections(designConfig = {}) {
  if (!isPlainObject(designConfig)) {
    return [];
  }

  const orderedSections = getOrderedSections(
    designConfig,
    {
      includeHidden: true,
    }
  );

  if (!Array.isArray(orderedSections)) {
    return [];
  }

  const visibleSections = [];
  const usedInstanceIds = new Set();

  orderedSections.forEach((section) => {
    if (!isPlainObject(section)) {
      return;
    }

    // Hanya visible === false yang menyembunyikan section.
    if (section.visible === false) {
      return;
    }

    const normalizedSection =
      normalizeSectionForRender(section);

    if (!normalizedSection) {
      return;
    }

    const instanceId = normalizedSection.instanceId;

    // Hindari React key dan DOM ID yang duplikat.
    if (usedInstanceIds.has(instanceId)) {
      return;
    }

    usedInstanceIds.add(instanceId);

    visibleSections.push(normalizedSection);
  });

  return visibleSections;
}

// ==========================================
// SECTION ITEM
// ==========================================

function SectionItem({
  section,
  contentConfig,
  business,
  designConfig,
  products,
  productCategories,
  cartEnabled,
  previewMode,
  onAddToCart,
  onOrderProduct,
  onOrderDenomination,
  onSectionClick,
  selectedSectionId,
}) {
  const sectionType = getSectionType(section);

  const sectionIdentity =
    getSectionIdentity(section);

  const SectionComponent =
    SECTION_RENDERERS[sectionType];

  if (
    !SectionComponent ||
    !sectionIdentity
  ) {
    return null;
  }

  // ========================================
  // SECTION DEFINITION
  // ========================================

  const definition = getSection(sectionType);

  // ========================================
  // SECTION VARIANT
  // ========================================

  const variantId =
    getSectionVariantId(section) ||
    getDefaultVariantId(definition);

  if (!variantId) {
    return null;
  }

  // ========================================
  // SECTION CONTENT
  // ========================================

  /**
   * Konten diambil berdasarkan instanceId.
   *
   * Struktur Content Config V2:
   *
   * contentConfig.sections[instanceId]
   *
   * Dengan demikian, beberapa section dengan type sama
   * tetap mempunyai konten yang berbeda.
   */
  const content = getSectionContent(
    contentConfig,
    sectionIdentity,
    sectionType
  );

  // ========================================
  // SECTION SELECTION
  // ========================================

  const isSelected =
    previewMode &&
    selectedSectionId != null &&
    String(selectedSectionId) === sectionIdentity;

  // ========================================
  // SECTION CLICK
  // ========================================

  const handleClick = (event) => {
    if (
      !previewMode ||
      typeof onSectionClick !== 'function'
    ) {
      return;
    }

    if (shouldIgnoreSectionClick(event.target)) {
      return;
    }

    onSectionClick(sectionIdentity);
  };

  // ========================================
  // SECTION PROPS
  // ========================================

  const sectionProps = {
    // Object section telah dinormalisasi.
    section: {
      ...section,

      instanceId: sectionIdentity,
      type: sectionType,

      variantId,
      presetId: variantId,
    },

    instanceId: sectionIdentity,
    type: sectionType,

    variantId,
    presetId: variantId,

    definition,

    content,
    contentConfig,

    business,
    designConfig,

    theme: designConfig.theme || {},

    themeId:
      designConfig.themeId ||
      designConfig.theme?.presetId ||
      'fresh-green',

    products,
    productCategories,

    cartEnabled,

    previewMode,

    // Seluruh callback tetap diteruskan.
    onAddToCart,
    onOrderProduct,
    onOrderDenomination,
  };

  // ========================================
  // SECTION RENDER
  // ========================================

  return (
    <div
      id={`section-${sectionIdentity}`}
      className={[
        styles.sectionWrapper,
        isSelected ? styles.selectedSection : '',
        previewMode && onSectionClick
          ? styles.selectableSection
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-section-type={sectionType}
      data-section-instance={sectionIdentity}
      data-section-variant={variantId}
      data-section-visible="true"
      data-section-selected={
        isSelected ? 'true' : 'false'
      }
      onClick={handleClick}
    >
      <SectionComponent {...sectionProps} />
    </div>
  );
}

// ==========================================
// WEBSITE RENDERER
// ==========================================

export default function WebsiteRenderer({
  business = {},
  designConfig = {},
  contentConfig = {},

  products = [],
  productCategories = [],

  cartEnabled = false,

  previewMode = false,

  onAddToCart,
  onOrderProduct,
  onOrderDenomination,

  onSectionClick,
  selectedSectionId,
}) {
  // ========================================
  // SAFE INPUTS
  // ========================================

  const safeBusiness = isPlainObject(business)
    ? business
    : {};

  const safeDesignConfig = isPlainObject(designConfig)
    ? designConfig
    : {};

  const safeContentConfig = isPlainObject(contentConfig)
    ? contentConfig
    : {};

  const safeProducts = Array.isArray(products)
    ? products
    : [];

  const safeProductCategories = Array.isArray(productCategories)
    ? productCategories
    : [];

  // ========================================
  // VISIBLE SECTIONS
  // ========================================

  const sections = getVisibleSections(
    safeDesignConfig
  );

  // ========================================
  // THEME
  // ========================================

  const themeVariables = getThemeVariables(
    safeDesignConfig
  );

  // ========================================
  // TEMPLATE AND THEME IDENTIFIERS
  // ========================================

  const templateId =
    safeDesignConfig.templateId ||
    'section-builder';

  const themeId =
    safeDesignConfig.themeId ||
    safeDesignConfig.theme?.presetId ||
    'fresh-green';

  // ========================================
  // RENDER WEBSITE
  // ========================================

  return (
    <div
      id="top"
      className={styles.renderer}
      style={themeVariables}
      data-template={templateId}
      data-theme={themeId}
      data-preview={previewMode ? 'true' : 'false'}
      data-section-count={sections.length}
    >
      {sections.map((section) => {
        const sectionIdentity =
          getSectionIdentity(section);

        return (
          <SectionItem
            key={sectionIdentity}
            section={section}
            contentConfig={safeContentConfig}
            business={safeBusiness}
            designConfig={safeDesignConfig}
            products={safeProducts}
            productCategories={safeProductCategories}
            cartEnabled={cartEnabled}
            previewMode={previewMode}
            onAddToCart={onAddToCart}
            onOrderProduct={onOrderProduct}
            onOrderDenomination={onOrderDenomination}
            onSectionClick={onSectionClick}
            selectedSectionId={selectedSectionId}
          />
        );
      })}
    </div>
  );
}
