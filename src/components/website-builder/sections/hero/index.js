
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
        'tel:',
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
    >
      {eyebrow ? (
        <span className={styles.eyebrow}>
          {eyebrow}
        </span>
      ) : null}

      {title ? (
        <h1 className={styles.title}>
          {title}
        </h1>
      ) : null}

      {subtitle ? (
        <h2 className={styles.subtitle}>
          {subtitle}
        </h2>
      ) : null}

      {description ? (
        <p className={styles.description}>
          {description}
        </p>
      ) : null}

      <HeroButtons
        content={content}
        business={business}
      />

      {caption ? (
        <span className={styles.caption}>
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
}) {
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
          data-hero-variant={variant}
        >
          <HeroImage
            src={image}
            alt={imageAlt}
            className={styles.fullBackground}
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
          data-hero-variant={variant}
        >
          <div className={styles.container}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.centeredImage}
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
          data-hero-variant={variant}
        >
          <div className={styles.minimalContainer}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.minimalImage}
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
          data-hero-variant={variant}
        >
          <div className={styles.productContainer}>
            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.productImage}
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
          data-hero-variant={variant}
        >
          <div className={styles.container}>
            {copy}

            <HeroImage
              src={image}
              alt={imageAlt}
              className={styles.splitImageFrame}
            />
          </div>
        </section>
      );
  }
}
