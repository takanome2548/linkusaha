'use client';

import styles from './hero.module.css';

import {
  getImage,
  getStorageImageUrl,
  getWhatsAppUrl,
} from '@/components/website-builder/shared/website-helpers';

// ==========================================
// CONSTANTS
// ==========================================

const VALID_VARIANTS = new Set([
  'split-image',
  'full-image',
  'centered',
  'split-editorial',
  'minimal-centered',
  'product-focus',
  'shape-image',
  'layered-image',
  'gaming-banner',
]);

const VALID_ALIGNMENTS = new Set([
  'left',
  'center',
  'right',
]);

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
  return Object.prototype.hasOwnProperty.call(
    object,
    key
  );
}

function firstText(...values) {
  for (const value of values) {
    if (
      typeof value === 'string' &&
      value.trim()
    ) {
      return value.trim();
    }
  }

  return '';
}

/**
 * Mengambil konfigurasi style section.
 *
 * Style disimpan pada:
 * designConfig.sections[].style
 *
 * Renderer meneruskan konfigurasi tersebut melalui:
 * section.style
 */
function getSectionStyle(section) {
  if (!isObject(section?.style)) {
    return {};
  }

  return section.style;
}

/**
 * Memeriksa apakah pengguna mengatur properti tertentu.
 *
 * Jika properti belum diatur, jangan memberikan inline style
 * agar tampilan CSS preset yang lama tetap digunakan.
 */
function hasStyleValue(styleConfig, key) {
  return (
    isObject(styleConfig) &&
    hasOwn(styleConfig, key) &&
    styleConfig[key] !== '' &&
    styleConfig[key] !== null &&
    styleConfig[key] !== undefined
  );
}

/**
 * Membuat inline style hanya untuk properti yang
 * benar-benar sudah diatur pemilik usaha.
 */
function createOptionalStyle(
  styleConfig,
  mappings
) {
  const result = {};

  Object.entries(mappings).forEach(
    ([configKey, styleValue]) => {
      if (hasStyleValue(styleConfig, configKey)) {
        result[styleValue.property] =
          styleValue.value;
      }
    }
  );

  return result;
}

// ==========================================
// VARIANT HELPERS
// ==========================================

function resolveVariant(variantId) {
  const id = String(
    variantId || ''
  ).toLowerCase().trim();

  return VALID_VARIANTS.has(id)
    ? id
    : 'split-image';
}

// ==========================================
// URL HELPERS
// ==========================================

/**
 * Memvalidasi URL sebelum digunakan pada href.
 *
 * Mendukung:
 * - HTTP / HTTPS
 * - mailto
 * - tel
 * - anchor
 * - relative path
 *
 * Menolak javascript:, data:, dan protokol lainnya.
 */
function safeUrl(value) {
  const url = firstText(value);

  if (!url) return '';

  if (/^#[a-zA-Z0-9_-]+$/.test(url)) {
    return url;
  }

  if (
    /^\/(?!\/)/.test(url) ||
    /^\.\.?\//.test(url) ||
    /^\?/.test(url)
  ) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (
      [
        'http:',
        'https:',
        'mailto:',
        'tel',
      ].includes(parsed.protocol)
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(
    String(url || '').trim()
  );
}

// ==========================================
// IMAGE HELPERS
// ==========================================

/**
 * Mengambil gambar hanya dari konten Hero.
 *
 * Jika field image sudah tersedia tetapi kosong,
 * jangan mengambil kembali heroImage atau cover bisnis.
 *
 * Ini menjaga tindakan penghapusan gambar di editor.
 */
function getHeroImage(content) {
  if (!isObject(content)) {
    return '';
  }

  const imageValue = hasOwn(content, 'image')
    ? content.image
    : content.heroImage;

  if (!imageValue) {
    return '';
  }

  const imageSource = getImage(imageValue);

  if (!imageSource) {
    return '';
  }

  return getStorageImageUrl(imageSource) || '';
}

// ==========================================
// ALIGNMENT HELPERS
// ==========================================

function resolveAlignment(value) {
  const alignment = String(
    value || 'left'
  ).toLowerCase();

  return VALID_ALIGNMENTS.has(alignment)
    ? alignment
    : 'left';
}

// ==========================================
// HERO STYLE HELPERS
// ==========================================

/**
 * Style section Hero.
 *
 * Properti yang belum dikonfigurasi tidak diberikan
 * secara inline sehingga CSS preset tetap berlaku.
 */
function getHeroRootStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      background: {
        property: 'backgroundColor',
        value: 'var(--section-background)',
      },

      text: {
        property: 'color',
        value: 'var(--section-text-color)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
}

/**
 * Style container copy.
 */
function getHeroCopyStyle(
  styleConfig,
  alignment
) {
  const result = {
    textAlign: hasStyleValue(
      styleConfig,
      'textAlign'
    )
      ? 'var(--section-text-align)'
      : alignment,
  };

  if (hasStyleValue(styleConfig, 'fontFamily')) {
    result.fontFamily =
      'var(--section-font-family)';
  }

  return result;
}

/**
 * Style eyebrow.
 */
function getEyebrowStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },

      eyebrowSize: {
        property: 'fontSize',
        value: 'var(--section-eyebrow-size)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

/**
 * Style judul utama.
 */
function getTitleStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      title: {
        property: 'color',
        value: 'var(--section-title-color)',
      },

      titleSize: {
        property: 'fontSize',
        value: 'var(--section-title-size)',
      },

      titleWeight: {
        property: 'fontWeight',
        value: 'var(--section-title-weight)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      lineHeight: {
        property: 'lineHeight',
        value: 'var(--section-line-height)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

/**
 * Style subjudul.
 */
function getSubtitleStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      title: {
        property: 'color',
        value: 'var(--section-title-color)',
      },

      subtitleSize: {
        property: 'fontSize',
        value: 'var(--section-subtitle-size)',
      },

      titleWeight: {
        property: 'fontWeight',
        value: 'var(--section-title-weight)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      lineHeight: {
        property: 'lineHeight',
        value: 'var(--section-line-height)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

/**
 * Style deskripsi.
 */
function getDescriptionStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      text: {
        property: 'color',
        value: 'var(--section-text-color)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      lineHeight: {
        property: 'lineHeight',
        value: 'var(--section-line-height)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

/**
 * Style caption.
 */
function getCaptionStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      lineHeight: {
        property: 'lineHeight',
        value: 'var(--section-line-height)',
      },
    }
  );
}

/**
 * Style tombol utama dan kedua.
 */
function getPrimaryButtonStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      buttonBackground: {
        property: 'backgroundColor',
        value: 'var(--section-button-background)',
      },

      buttonText: {
        property: 'color',
        value: 'var(--section-button-text)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

function getSecondaryButtonStyle(styleConfig) {
  const result = createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },

      border: {
        property: 'borderColor',
        value: 'var(--section-border-color)',
      },
    }
  );

  return result;
}

/**
 * Style bingkai gambar.
 */
function getImageFrameStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      surface: {
        property: 'backgroundColor',
        value: 'var(--section-surface)',
      },

      border: {
        property: 'borderColor',
        value: 'var(--section-border-color)',
      },
    }
  );
}

// ==========================================
// BUTTON URL
// ==========================================

function getButtonUrl(content, business) {
  const directUrl = safeUrl(
    firstText(
      content.buttonUrl,
      content.primaryButtonUrl,
      content.buttonLink
    )
  );

  if (directUrl) {
    return directUrl;
  }

  /**
   * Jika nomor WhatsApp pernah dikonfigurasi
   * secara khusus di konten Hero, gunakan nilai itu.
   *
   * Jika field belum tersedia, gunakan kontak bisnis.
   * Nilai kosong yang tersimpan secara eksplisit tidak
   * akan mengambil kembali nomor bisnis.
   */
  const hasCustomWhatsApp = hasOwn(
    content,
    'whatsappNumber'
  );

  const whatsapp = hasCustomWhatsApp
    ? firstText(content.whatsappNumber)
    : firstText(
        business.whatsapp_number,
        business.whatsappNumber
      );

  if (!whatsapp) {
    return '';
  }

  return getWhatsAppUrl(
    whatsapp,
    firstText(
      content.whatsappMessage,
      content.buttonMessage
    )
  );
}

// ==========================================
// HERO BUTTONS
// ==========================================

function HeroButtons({
  content,
  business,
  sectionStyle,
}) {
  const showPrimaryButton =
    content.showPrimaryButton !== false;

  const showSecondaryButton =
    content.showSecondaryButton === true;

  // ----------------------------------------
  // PRIMARY BUTTON
  // ----------------------------------------

  const primaryText = showPrimaryButton
    ? firstText(
        content.buttonText,
        content.primaryButtonText
      )
    : '';

  const primaryUrl = showPrimaryButton
    ? getButtonUrl(content, business)
    : '';

  const validPrimaryUrl = safeUrl(primaryUrl);

  // ----------------------------------------
  // SECONDARY BUTTON
  // ----------------------------------------

  const secondaryText = firstText(
    content.secondaryButtonText,
    content.secondaryButtonLabel
  );

  const secondaryUrl = showSecondaryButton
    ? safeUrl(
        firstText(
          content.secondaryButtonUrl,
          content.secondaryButtonLink
        )
      )
    : '';

  const showPrimary = Boolean(
    showPrimaryButton &&
    primaryText &&
    validPrimaryUrl
  );

  const showSecondary = Boolean(
    showSecondaryButton &&
    secondaryText &&
    secondaryUrl
  );

  // Tidak membuat container kosong.
  if (!showPrimary && !showSecondary) {
    return null;
  }

  const primaryExternal = isExternalUrl(
    validPrimaryUrl
  );

  const secondaryExternal = isExternalUrl(
    secondaryUrl
  );

  return (
    <div className={styles.actions}>
      {showPrimary ? (
        <a
          href={validPrimaryUrl}
          target={
            primaryExternal
              ? '_blank'
              : undefined
          }
          rel={
            primaryExternal
              ? 'noopener noreferrer'
              : undefined
          }
          className={styles.primaryButton}
          style={getPrimaryButtonStyle(sectionStyle)}
        >
          {primaryText}

          <span aria-hidden="true">
            ↗
          </span>
        </a>
      ) : null}

      {showSecondary ? (
        <a
          href={secondaryUrl}
          target={
            secondaryExternal
              ? '_blank'
              : undefined
          }
          rel={
            secondaryExternal
              ? 'noopener noreferrer'
              : undefined
          }
          className={styles.secondaryButton}
          style={getSecondaryButtonStyle(sectionStyle)}
        >
          {secondaryText}
        </a>
      ) : null}
    </div>
  );
}

// ==========================================
// HERO COPY
// ==========================================

function HeroCopy({
  content,
  business,
  variant,
  sectionStyle = {},
}) {
  /**
   * Konten Hero menjadi sumber utama.
   *
   * Tidak menggunakan fallback nama, tagline,
   * atau deskripsi dari profil bisnis.
   *
   * Field kosong harus tetap kosong.
   */
  const title = firstText(
    content.title,
    content.heading
  );

  const eyebrow = firstText(
    content.eyebrow,
    content.label
  );

  const subtitle = firstText(
    content.subtitle,
    content.subheading
  );

  const description = firstText(
    content.description
  );

  const caption = firstText(
    content.caption
  );

  const alignment = resolveAlignment(
    content.textAlignment
  );

  const copyClassName = [
    styles.copy,
    styles[`copy_${variant}`] || '',
    styles[`align_${alignment}`] || '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={copyClassName}
      data-text-alignment={alignment}
      style={getHeroCopyStyle(
        sectionStyle,
        alignment
      )}
    >
      {eyebrow ? (
        <span
          className={styles.eyebrow}
          style={getEyebrowStyle(sectionStyle)}
        >
          {eyebrow}
        </span>
      ) : null}

      {title ? (
        <h1
          className={styles.title}
          style={getTitleStyle(sectionStyle)}
        >
          {title}
        </h1>
      ) : null}

      {subtitle ? (
        <h2
          className={styles.subtitle}
          style={getSubtitleStyle(sectionStyle)}
        >
          {subtitle}
        </h2>
      ) : null}

      {description ? (
        <p
          className={styles.description}
          style={getDescriptionStyle(sectionStyle)}
        >
          {description}
        </p>
      ) : null}

      <HeroButtons
        content={content}
        business={business}
        sectionStyle={sectionStyle}
      />

      {caption ? (
        <span
          className={styles.caption}
          style={getCaptionStyle(sectionStyle)}
        >
          {caption}
        </span>
      ) : null}
    </div>
  );
}

// ==========================================
// HERO IMAGE
// ==========================================

function HeroImage({
  src,
  alt,
  className = '',
  sectionStyle = {},
}) {
  const frameStyle = getImageFrameStyle(
    sectionStyle
  );

  if (!src) {
    return (
      <div
        className={[
          styles.imageFrame,
          styles.imagePlaceholder,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={frameStyle}
        aria-hidden="true"
        data-image-empty="true"
      />
    );
  }

  return (
    <div
      className={[
        styles.imageFrame,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={frameStyle}
      data-image-empty="false"
    >
      <img
        src={src}
        alt={alt || ''}
        className={styles.image}
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}

// ==========================================
// HERO SECTION
// ==========================================

export default function HeroSection({
  content = {},
  business = {},
  section = {},
}) {
  const safeContent = isObject(content)
    ? content
    : {};

  const safeBusiness = isObject(business)
    ? business
    : {};

  const safeSection = isObject(section)
    ? section
    : {};

  // ========================================
  // SECTION STYLE
  // ========================================

  const sectionStyle = getSectionStyle(
    safeSection
  );

  const heroRootStyle = getHeroRootStyle(
    sectionStyle
  );

  // ========================================
  // VARIANT
  // ========================================

  const variant = resolveVariant(
    safeSection.variantId ||
    safeSection.presetId
  );

  // ========================================
  // IMAGE
  // ========================================

  const image = getHeroImage(safeContent);

  const titleText = firstText(
    safeContent.title,
    safeContent.heading
  );

  const imageAlt = firstText(
    safeContent.imageAlt,
    titleText
  );

  // ========================================
  // HERO COPY
  // ========================================

  const copy = (
    <HeroCopy
      content={safeContent}
      business={safeBusiness}
      variant={variant}
      sectionStyle={sectionStyle}
    />
  );

  // ========================================
  // VARIANT RENDERER
  // ========================================

  switch (variant) {
    // --------------------------------------
    // FULL IMAGE
    // --------------------------------------

    case 'full-image':
      return (
        <section
          className={`${styles.hero} ${styles.fullImage}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <HeroImage
            src={image}
            alt={imageAlt}
            className={styles.fullBackground}
            sectionStyle={sectionStyle}
          />

          <div
            className={styles.fullImageOverlay}
            aria-hidden="true"
          />

          <div className={styles.fullImageContent}>
            {copy}
          </div>
        </section>
      );

    // --------------------------------------
    // CENTERED
    // --------------------------------------

    case 'centered':
      return (
        <section
          className={`${styles.hero} ${styles.centered}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.container}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.centeredImage}
              sectionStyle={sectionStyle}
            />
          </div>
        </section>
      );

    // --------------------------------------
    // SPLIT EDITORIAL
    // --------------------------------------

    case 'split-editorial':
      return (
        <section
          className={`${styles.hero} ${styles.splitEditorial}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.editorialContainer}>
            <div
              className={styles.editorialIndex}
              aria-hidden="true"
            >
              01
            </div>

            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.editorialImage}
              sectionStyle={sectionStyle}
            />
          </div>
        </section>
      );

    // --------------------------------------
    // MINIMAL CENTERED
    // --------------------------------------

    case 'minimal-centered':
      return (
        <section
          className={`${styles.hero} ${styles.minimalCentered}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.minimalContainer}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.minimalImage}
              sectionStyle={sectionStyle}
            />
          </div>
        </section>
      );

    // --------------------------------------
    // PRODUCT FOCUS
    // --------------------------------------

    case 'product-focus':
      return (
        <section
          className={`${styles.hero} ${styles.productFocus}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.productContainer}>
            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.productImage}
              sectionStyle={sectionStyle}
            />

            <div className={styles.productCopy}>
              {copy}
            </div>
          </div>
        </section>
      );

    // --------------------------------------
    // SHAPE IMAGE
    // --------------------------------------

    case 'shape-image':
      return (
        <section
          className={`${styles.hero} ${styles.shapeImage}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.container}>
            {copy}

            <div className={styles.shapeVisual}>
              <div
                className={styles.shapeDecoration}
                aria-hidden="true"
              />

              <HeroImage
                src={image}
                alt={imageAlt}
                className={styles.shapeImageFrame}
                sectionStyle={sectionStyle}
              />
            </div>
          </div>
        </section>
      );

    // --------------------------------------
    // LAYERED IMAGE
    // --------------------------------------

    case 'layered-image':
      return (
        <section
          className={`${styles.hero} ${styles.layeredImage}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.layeredContainer}>
            {copy}

            <div className={styles.layeredVisual}>
              <div
                className={styles.layerBack}
                aria-hidden="true"
              />

              <div
                className={styles.layerAccent}
                aria-hidden="true"
              />

              <HeroImage
                src={image}
                alt={imageAlt}
                className={styles.layerMain}
                sectionStyle={sectionStyle}
              />

              <div
                className={styles.layerSmall}
                aria-hidden="true"
              />
            </div>
          </div>
        </section>
      );

    // --------------------------------------
    // GAMING BANNER
    // --------------------------------------

    case 'gaming-banner':
      return (
        <section
          className={`${styles.hero} ${styles.gamingBanner}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div
            className={styles.gamingGlow}
            aria-hidden="true"
          />

          <div
            className={styles.gamingGrid}
            aria-hidden="true"
          />

          <div className={styles.gamingContainer}>
            <div className={styles.gamingCopy}>
              {copy}
            </div>

            <div className={styles.gamingVisual}>
              <div
                className={styles.gamingRing}
                aria-hidden="true"
              />

              <HeroImage
                src={image}
                alt={imageAlt}
                className={styles.gamingImage}
                sectionStyle={sectionStyle}
              />

              <span
                className={styles.gamingOrb}
                aria-hidden="true"
              />
            </div>
          </div>
        </section>
      );

    // --------------------------------------
    // SPLIT IMAGE
    // --------------------------------------

    case 'split-image':
    default:
      return (
        <section
          className={`${styles.hero} ${styles.splitImage}`}
          style={heroRootStyle}
          data-hero-variant={variant}
        >
          <div className={styles.container}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.splitImageFrame}
              sectionStyle={sectionStyle}
            />
          </div>
        </section>
      );
  }
}