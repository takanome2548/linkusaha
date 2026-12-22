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

import PromoBannerSection from './sections/promo-banner';
import StatsSection from './sections/stats';
import FeaturesSection from './sections/features';
import FAQSection from './sections/faq';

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
  'promo-banner': PromoBannerSection,
  about: AboutSection,
  products: ProductsSection,
  categories: CategoriesSection,
  gallery: GallerySection,
  stats: StatsSection,
  features: FeaturesSection,
  testimonials: TestimonialsSection,
  faq: FAQSection,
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
// TYPOGRAPHY HELPERS
// ==========================================

const ALLOWED_FONT_FAMILIES = new Set([
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  'Arial, Helvetica, sans-serif',
  'Verdana, Geneva, sans-serif',
  'Georgia, "Times New Roman", serif',
  '"Trebuchet MS", Arial, sans-serif',
]);

function normalizeFontFamily(value) {
  if (
    typeof value !== 'string' ||
    !ALLOWED_FONT_FAMILIES.has(value.trim())
  ) {
    return null;
  }

  return value.trim();
}

function normalizeFontSize(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();

  const match = normalized.match(
    /^(\d{1,2})px$/
  );

  if (!match) return null;

  const size = Number(match[1]);

  if (
    !Number.isFinite(size) ||
    size < 8 ||
    size > 100
  ) {
    return null;
  }

  return `${size}px`;
}

function normalizeFontWeight(value) {
  const allowedWeights = [
    '300',
    '400',
    '500',
    '600',
    '700',
    '800',
    '900',
  ];

  const normalized = String(value ?? '').trim();

  return allowedWeights.includes(normalized)
    ? normalized
    : null;
}

function normalizeLineHeight(value) {
  const normalized = String(value ?? '').trim();

  if (!/^(?:1|1\.\d+|2(?:\.0+)?)$/.test(normalized)) {
    return null;
  }

  const number = Number(normalized);

  if (
    !Number.isFinite(number) ||
    number < 1 ||
    number > 2
  ) {
    return null;
  }

  return String(number);
}

function normalizeLetterSpacing(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();

  const match = normalized.match(
    /^(-?\d+(?:\.\d+)?)px$/
  );

  if (!match) return null;

  const number = Number(match[1]);

  if (
    !Number.isFinite(number) ||
    number < -2 ||
    number > 4
  ) {
    return null;
  }

  return `${number}px`;
}

function normalizeTextAlign(value) {
  const allowed = [
    'left',
    'center',
    'right',
  ];

  return allowed.includes(value)
    ? value
    : null;
}

// ==========================================
// THEME VARIABLES
// ==========================================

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
// SECTION STYLE VARIABLES
// ==========================================

function getSectionStyleVariables(sectionStyle = {}) {
  if (!isPlainObject(sectionStyle)) {
    return {};
  }

  const variables = {};

  // ========================================
  // COLORS
  // ========================================

  const colorMappings = {
    background: '--section-background',
    surface: '--section-surface',
    title: '--section-title-color',
    text: '--section-text-color',
    muted: '--section-muted-color',
    accent: '--section-accent-color',
    buttonBackground: '--section-button-background',
    buttonText: '--section-button-text',
    border: '--section-border-color',
  };

  Object.entries(colorMappings).forEach(
    ([field, variable]) => {
      if (
        !Object.prototype.hasOwnProperty.call(
          sectionStyle,
          field
        )
      ) {
        return;
      }

      const color = normalizeColor(
        sectionStyle[field],
        null
      );

      if (color) {
        variables[variable] = color;
      }
    }
  );

  // ========================================
  // FONT FAMILY
  // ========================================

  if (
    Object.prototype.hasOwnProperty.call(
      sectionStyle,
      'fontFamily'
    )
  ) {
    const fontFamily = normalizeFontFamily(
      sectionStyle.fontFamily
    );

    if (fontFamily) {
      variables['--section-font-family'] =
        fontFamily;
    }
  }

  // ========================================
  // FONT SIZES
  // ========================================

  const fontSizeMappings = {
    eyebrowSize: '--section-eyebrow-size',
    titleSize: '--section-title-size',
    subtitleSize: '--section-subtitle-size',
    bodySize: '--section-body-size',
  };

  Object.entries(fontSizeMappings).forEach(
    ([field, variable]) => {
      if (
        !Object.prototype.hasOwnProperty.call(
          sectionStyle,
          field
        )
      ) {
        return;
      }

      const size = normalizeFontSize(
        sectionStyle[field]
      );

      if (size) {
        variables[variable] = size;
      }
    }
  );

  // ========================================
  // FONT WEIGHTS
  // ========================================

  const weightMappings = {
    titleWeight: '--section-title-weight',
    bodyWeight: '--section-body-weight',
  };

  Object.entries(weightMappings).forEach(
    ([field, variable]) => {
      if (
        !Object.prototype.hasOwnProperty.call(
          sectionStyle,
          field
        )
      ) {
        return;
      }

      const weight = normalizeFontWeight(
        sectionStyle[field]
      );

      if (weight) {
        variables[variable] = weight;
      }
    }
  );

  // ========================================
  // LINE HEIGHT
  // ========================================

  if (
    Object.prototype.hasOwnProperty.call(
      sectionStyle,
      'lineHeight'
    )
  ) {
    const lineHeight = normalizeLineHeight(
      sectionStyle.lineHeight
    );

    if (lineHeight) {
      variables['--section-line-height'] =
        lineHeight;
    }
  }

  // ========================================
  // LETTER SPACING
  // ========================================

  if (
    Object.prototype.hasOwnProperty.call(
      sectionStyle,
      'letterSpacing'
    )
  ) {
    const letterSpacing = normalizeLetterSpacing(
      sectionStyle.letterSpacing
    );

    if (letterSpacing) {
      variables['--section-letter-spacing'] =
        letterSpacing;
    }
  }

  // ========================================
  // TEXT ALIGN
  // ========================================

  if (
    Object.prototype.hasOwnProperty.call(
      sectionStyle,
      'textAlign'
    )
  ) {
    const textAlign = normalizeTextAlign(
      sectionStyle.textAlign
    );

    if (textAlign) {
      variables['--section-text-align'] =
        textAlign;
    }
  }

  return variables;
}

// ==========================================
// SECTION TYPE HELPERS
// ==========================================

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

    // Kompatibilitas komponen lama.
    presetId: variantId,

    style: isPlainObject(section.style)
      ? section.style
      : {},

    settings: isPlainObject(section.settings)
      ? section.settings
      : {},
  };
}

// ==========================================
// GET VISIBLE SECTIONS
// ==========================================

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

  for (const section of orderedSections) {
    if (!isPlainObject(section)) {
      continue;
    }

    if (section.visible === false) {
      continue;
    }

    const normalizedSection =
      normalizeSectionForRender(section);

    if (!normalizedSection) {
      continue;
    }

    const instanceId = getSectionIdentity(
      normalizedSection
    );

    if (!instanceId) {
      continue;
    }

    if (usedInstanceIds.has(instanceId)) {
      continue;
    }

    usedInstanceIds.add(instanceId);
    visibleSections.push(normalizedSection);
  }

  return visibleSections;
}

// ==========================================
// GALLERY SOURCE HELPERS
// ==========================================

/**
 * Membuat daftar sumber Galeri yang dapat digunakan
 * oleh Gaming Store Hero.
 *
 * Sumber data:
 * designConfig.sections[]
 * contentConfig.sections[galleryInstanceId]
 *
 * Setiap sumber mempertahankan:
 * - instanceId
 * - title
 * - eyebrow
 * - images
 *
 * Galeri yang disembunyikan tetap dapat digunakan
 * sebagai sumber carousel, selama kontennya masih ada.
 *
 * Tidak melakukan query database dan tidak menggandakan
 * file gambar ke dalam content Hero.
 */
function getGallerySources(
  designConfig = {},
  contentConfig = {}
) {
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

  const gallerySources = [];
  const usedInstanceIds = new Set();

  for (const rawSection of orderedSections) {
    if (!isPlainObject(rawSection)) {
      continue;
    }

    const section = normalizeSectionForRender(
      rawSection
    );

    if (!section || section.type !== 'gallery') {
      continue;
    }

    const instanceId = getSectionIdentity(section);

    if (
      !instanceId ||
      usedInstanceIds.has(instanceId)
    ) {
      continue;
    }

    usedInstanceIds.add(instanceId);

    const galleryContent = getSectionContent(
      contentConfig,
      instanceId,
      'gallery'
    );

    const images = Array.isArray(galleryContent.images)
      ? galleryContent.images
      : (
          Array.isArray(galleryContent.items)
            ? galleryContent.items
            : []
        );

    const title =
      typeof galleryContent.title === 'string'
        ? galleryContent.title.trim()
        : '';

    const eyebrow =
      typeof galleryContent.eyebrow === 'string'
        ? galleryContent.eyebrow.trim()
        : '';

    gallerySources.push({
      instanceId,

      // Label digunakan oleh editor untuk memilih Galeri.
      label:
        title ||
        eyebrow ||
        `Galeri ${gallerySources.length + 1}`,

      title,
      eyebrow,

      // Tetap berupa data referensi gambar.
      // URL storage akan diolah oleh HeroSection.
      images,
    });
  }

  return gallerySources;
}

// ==========================================
// CLICK HELPERS
// ==========================================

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
// SECTION ITEM
// ==========================================

function SectionItem({
  section,
  contentConfig,
  business,
  designConfig,
  products,
  productCategories,
  businessBanners,
  gallerySources,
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
  // SECTION SETTINGS
  // ========================================

  const sectionSettings = isPlainObject(section.settings)
    ? section.settings
    : {};

  // ========================================
  // SECTION STYLE
  // ========================================

  const sectionStyle = isPlainObject(section.style)
    ? section.style
    : {};

  const sectionStyleVariables =
    getSectionStyleVariables(sectionStyle);

  // ========================================
  // SECTION CONTENT
  // ========================================

  const content = getSectionContent(
    contentConfig,
    sectionIdentity,
    sectionType
  );

  // ========================================
  // BUSINESS BANNER DATA
  // ========================================

  const sectionBusinessBanners =
    sectionType === 'promo-banner'
      ? businessBanners
      : [];

  // ========================================
  // GALLERY SOURCE DATA
  // ========================================

  /**
   * Daftar Galeri hanya diteruskan kepada Hero.
   *
   * Section lain tetap menggunakan content masing-masing.
   */
  const sectionGallerySources =
    sectionType === 'hero'
      ? gallerySources
      : [];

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
    section: {
      ...section,

      instanceId: sectionIdentity,
      type: sectionType,

      variantId,
      presetId: variantId,

      style: sectionStyle,
      settings: sectionSettings,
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

    // Style khusus section.
    sectionStyle,

    sectionStyles: sectionStyle,

    sectionStyleVariables,

    // Pengaturan teknis section.
    sectionSettings,
    settings: sectionSettings,

    // Materi banner milik bisnis.
    businessBanners: sectionBusinessBanners,

    // Sumber Galeri untuk Hero Carousel.
    gallerySources: sectionGallerySources,

    // Produk dan kategori.
    products,
    productCategories,

    cartEnabled,

    previewMode,

    // Callback.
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
      style={sectionStyleVariables}
      data-section-type={sectionType}
      data-section-instance={sectionIdentity}
      data-section-variant={variantId}
      data-section-visible="true"
      data-section-selected={
        isSelected ? 'true' : 'false'
      }
      data-section-style-version="1"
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

  businessBanners = [],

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

  const safeBusinessBanners = Array.isArray(businessBanners)
    ? businessBanners
    : [];

  // ========================================
  // VISIBLE SECTIONS
  // ========================================

  const sections = getVisibleSections(
    safeDesignConfig
  );

  // ========================================
  // GALLERY SOURCES
  // ========================================

  /**
   * Menyiapkan seluruh sumber Galeri satu kali
   * untuk digunakan oleh semua instance Hero.
   *
   * Gallery tidak harus terlihat di halaman.
   * Kontennya tetap dapat menjadi sumber carousel.
   */
  const gallerySources = getGallerySources(
    safeDesignConfig,
    safeContentConfig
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
            businessBanners={safeBusinessBanners}
            gallerySources={gallerySources}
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