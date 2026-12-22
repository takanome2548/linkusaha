'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ArrowLeft,
  ArrowRight,
  Flame,
  ShoppingBag,
} from 'lucide-react';

import styles from './hero.module.css';

import {
  readText,
  getImage,
  getStorageImageUrl,
  getWhatsAppUrl,
  formatCurrency,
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
  'gaming-store-hero',
  'floating-stack',
  'product-grid',
  'product-carousel',
  'full-image-carousel',
  'offer-cards',
]);

const VALID_ALIGNMENTS = new Set([
  'left',
  'center',
  'right',
]);

const GAMING_STORE_MODES = new Set([
  'floating-stack',
  'product-grid',
  'product-carousel',
  'full-image-carousel',
]);

const DEFAULT_GAMING_STORE_MODE = 'floating-stack';

// ==========================================
// GAMING HERO PRESET MAPPING
// ==========================================

const GAMING_PRESET_MODES = Object.freeze({
  'floating-stack': 'floating-stack',
  'product-grid': 'product-grid',
  'product-carousel': 'product-carousel',
  'full-image-carousel': 'full-image-carousel',
});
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

function displayText(value) {
  if (
    typeof value === 'string' &&
    value.trim()
  ) {
    return value.trim();
  }

  if (
    typeof value === 'number' &&
    Number.isFinite(value)
  ) {
    return String(value);
  }

  return '';
}

function resolveBooleanSetting(
  settings,
  key,
  defaultValue
) {
  if (!hasOwn(settings, key)) {
    return defaultValue;
  }

  return typeof settings[key] === 'boolean'
    ? settings[key]
    : defaultValue;
}

function resolveNumberSetting(
  settings,
  key,
  defaultValue,
  min,
  max
) {
  const value = Number(settings?.[key]);

  if (!Number.isFinite(value)) {
    return defaultValue;
  }

  return Math.min(
    max,
    Math.max(min, Math.round(value))
  );
}

// ==========================================
// SECTION STYLE HELPERS
// ==========================================

function getSectionStyle(section) {
  if (!isObject(section?.style)) {
    return {};
  }

  return section.style;
}

function hasStyleValue(styleConfig, key) {
  return (
    isObject(styleConfig) &&
    hasOwn(styleConfig, key) &&
    styleConfig[key] !== '' &&
    styleConfig[key] !== null &&
    styleConfig[key] !== undefined
  );
}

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

function resolveGamingStoreMode(settings = {}) {
  const rawMode = String(
    settings.gamingStoreMode ||
    settings.gaming_store_mode ||
    DEFAULT_GAMING_STORE_MODE
  )
    .toLowerCase()
    .trim();

  return GAMING_STORE_MODES.has(rawMode)
    ? rawMode
    : DEFAULT_GAMING_STORE_MODE;
}

function getGamingStoreSettings(section) {
  const settings = isObject(section?.settings)
    ? section.settings
    : {};

  return {
    mode: resolveGamingStoreMode(settings),

    productLimit: resolveNumberSetting(
      settings,
      'productLimit',
      8,
      2,
      12
    ),

    showProductPrice: resolveBooleanSetting(
      settings,
      'showProductPrice',
      true
    ),

    showProductDescription: resolveBooleanSetting(
      settings,
      'showProductDescription',
      false
    ),

    galleryInstanceId: firstText(
      settings.galleryInstanceId,
      settings.gallery_instance_id
    ),

    galleryAutoplay: resolveBooleanSetting(
      settings,
      'galleryAutoplay',
      true
    ),

    galleryInterval: resolveNumberSetting(
      settings,
      'galleryInterval',
      5000,
      2500,
      15000
    ),

    galleryShowNavigation: resolveBooleanSetting(
      settings,
      'galleryShowNavigation',
      true
    ),

    galleryShowPagination: resolveBooleanSetting(
      settings,
      'galleryShowPagination',
      true
    ),

    galleryLoop: resolveBooleanSetting(
      settings,
      'galleryLoop',
      true
    ),
  };
}

// ==========================================
// URL HELPERS
// ==========================================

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

function getHeroOfferImage(offer) {
  if (!isObject(offer)) {
    return '';
  }

  const imageValue = hasOwn(offer, 'image')
    ? offer.image
    : (
        offer.image_path ||
        offer.image_url ||
        offer.url ||
        ''
      );

  if (!imageValue) {
    return '';
  }

  const imageSource = getImage(imageValue);

  if (!imageSource) {
    return '';
  }

  return getStorageImageUrl(imageSource) || '';
}

/**
 * Mengambil gambar produk menggunakan helper
 * yang sama dengan ProductsSection.
 */
function getProductImage(product) {
  if (!isObject(product)) {
    return '';
  }

  const imageSource = getImage(product);

  if (!imageSource) {
    return '';
  }

  return getStorageImageUrl(imageSource) || '';
}

/**
 * Membaca gambar dari GallerySection.
 *
 * Struktur yang didukung:
 * - String URL/path
 * - image
 * - image_path
 * - image_url
 * - url
 *
 * Jika field image tersedia tetapi kosong,
 * alias lama tidak digunakan kembali.
 */
function getGalleryImage(item) {
  if (typeof item === 'string') {
    return getStorageImageUrl(item) || '';
  }

  if (!isObject(item)) {
    return '';
  }

  const imageValue = hasOwn(item, 'image')
    ? item.image
    : (
        getImage(item) ||
        item.image_url ||
        item.image_path ||
        item.url ||
        ''
      );

  if (!imageValue) {
    return '';
  }

  const imageSource =
    typeof imageValue === 'string'
      ? imageValue
      : getImage(imageValue);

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
  return createOptionalStyle(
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
}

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

function getOfferCardStyle(styleConfig) {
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

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
}

function getOfferPriceStyle(styleConfig) {
  return createOptionalStyle(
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
    }
  );
}

function getOfferOriginalPriceStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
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
// PRODUCT HELPERS
// ==========================================

function getProductName(product) {
  return firstText(
    product?.name,
    product?.title
  );
}

function getProductDescription(product) {
  return firstText(
    product?.description
  );
}

function getProductPrice(product) {
  return (
    product?.price ??
    product?.selling_price ??
    null
  );
}

function isFeaturedProduct(product) {
  return (
    product?.is_featured === true ||
    product?.isFeatured === true
  );
}

/**
 * Produk unggulan tampil di depan.
 *
 * Urutan asli tiap kelompok tetap dipertahankan.
 */
function sortFeaturedProducts(products) {
  return products
    .map((product, originalIndex) => ({
      product,
      originalIndex,
      featured: isFeaturedProduct(product),
    }))
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }

      return a.originalIndex - b.originalIndex;
    })
    .map((item) => item.product);
}

function getProductPriceText(product) {
  const value = getProductPrice(product);

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  return formatCurrency(value);
}

// ==========================================
// GAMING STORE PRODUCT CARD
// ==========================================

function GamingStoreProductCard({
  product,
  sectionStyle = {},
  showPrice = true,
  showDescription = false,
  compact = false,
  className = '',
}) {
  const image = getProductImage(product);

  const name = getProductName(product);

  const description = getProductDescription(product);

  const price = getProductPriceText(product);

  const featured = isFeaturedProduct(product);

  const imageAlt = firstText(
    product?.image_alt,
    product?.imageAlt,
    name
  );

  const cardClassName = [
    styles.gamingStoreProductCard,
    compact ? styles.gamingStoreProductCardCompact : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClassName}
      data-product-id={product?.id || product?._id || undefined}
      data-product-featured={
        featured ? 'true' : 'false'
      }
    >
      <div className={styles.gamingStoreProductCardImage}>
        {image ? (
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div
            className={styles.gamingProductPlaceholder}
            aria-hidden="true"
          >
            <ShoppingBag size={26} />
          </div>
        )}

        {featured ? (
          <span className={styles.gamingProductFeaturedBadge}>
            <Flame
              size={11}
              fill="currentColor"
              aria-hidden="true"
            />
            Unggulan
          </span>
        ) : null}
      </div>

      <div className={styles.gamingStoreProductCardBody}>
        {name ? (
          <h3 className={styles.gamingProductName}>
            {name}
          </h3>
        ) : null}

        {showDescription && description ? (
          <p className={styles.gamingProductDescription}>
            {description}
          </p>
        ) : null}

        {showPrice && price ? (
          <strong className={styles.gamingProductPrice}>
            {price}
          </strong>
        ) : null}
      </div>
    </article>
  );
}

// ==========================================
// GAMING STORE PRODUCT STACK
// ==========================================

function GamingStoreProductStack({
  products,
  heroImage,
  heroImageAlt,
  sectionStyle,
  showPrice,
  showDescription,
}) {
  if (!products.length) {
    return (
      <div className={styles.gamingStoreFallback}>
        <HeroImage
          src={heroImage}
          alt={heroImageAlt}
          className={styles.gamingStoreFallbackImage}
          sectionStyle={sectionStyle}
        />
      </div>
    );
  }

  const mainProduct = products[0];

  const secondaryProducts = products.slice(1, 3);

  return (
    <div
      className={styles.gamingStoreProductStack}
      data-product-stack-count={products.length}
    >
      <GamingStoreProductCard
        product={mainProduct}
        sectionStyle={sectionStyle}
        showPrice={showPrice}
        showDescription={showDescription}
        className={styles.gamingStackMain}
      />

      {secondaryProducts[0] ? (
        <GamingStoreProductCard
          product={secondaryProducts[0]}
          sectionStyle={sectionStyle}
          showPrice={showPrice}
          showDescription={false}
          compact
          className={[
            styles.gamingStackCard,
            styles.gamingStackCardOne,
          ].join(' ')}
        />
      ) : null}

      {secondaryProducts[1] ? (
        <GamingStoreProductCard
          product={secondaryProducts[1]}
          sectionStyle={sectionStyle}
          showPrice={showPrice}
          showDescription={false}
          compact
          className={[
            styles.gamingStackCard,
            styles.gamingStackCardTwo,
          ].join(' ')}
        />
      ) : null}
    </div>
  );
}

// ==========================================
// GAMING STORE PRODUCT GRID
// ==========================================

function GamingStoreProductGrid({
  products,
  heroImage,
  heroImageAlt,
  sectionStyle,
  showPrice,
  showDescription,
}) {
  if (!products.length) {
    return (
      <div className={styles.gamingStoreFallback}>
        <HeroImage
          src={heroImage}
          alt={heroImageAlt}
          className={styles.gamingStoreFallbackImage}
          sectionStyle={sectionStyle}
        />
      </div>
    );
  }

  return (
    <div
      className={styles.gamingStoreProductGrid}
      data-product-grid-count={products.length}
    >
      {products.map((product, index) => (
        <GamingStoreProductCard
          key={
            product.id ||
            product._id ||
            `gaming-grid-${index}`
          }
          product={product}
          sectionStyle={sectionStyle}
          showPrice={showPrice}
          showDescription={showDescription}
          compact
        />
      ))}
    </div>
  );
}

// ==========================================
// GAMING STORE PRODUCT CAROUSEL
// ==========================================

function GamingStoreProductCarousel({
  products,
  heroImage,
  heroImageAlt,
  sectionStyle,
  showPrice,
  showDescription,
}) {
  const sliderRef = useRef(null);

  const [metrics, setMetrics] = useState({
    hasOverflow: false,
    canScrollPrevious: false,
    canScrollNext: false,
  });

  const updateMetrics = () => {
    const element = sliderRef.current;

    if (!element) {
      setMetrics({
        hasOverflow: false,
        canScrollPrevious: false,
        canScrollNext: false,
      });

      return;
    }

    const maxScroll = Math.max(
      0,
      element.scrollWidth - element.clientWidth
    );

    const currentScroll = Math.max(
      0,
      element.scrollLeft
    );

    const hasOverflow = maxScroll > 2;

    setMetrics({
      hasOverflow,
      canScrollPrevious: (
        hasOverflow &&
        currentScroll > 2
      ),
      canScrollNext: (
        hasOverflow &&
        currentScroll < maxScroll - 2
      ),
    });
  };

  useEffect(() => {
    const element = sliderRef.current;

    if (!element || products.length === 0) {
      return undefined;
    }

    let resizeObserver = null;

    const handleScroll = () => {
      updateMetrics();
    };

    element.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      handleScroll
    );

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(
        handleScroll
      );

      resizeObserver.observe(element);

      Array.from(element.children).forEach(
        (child) => {
          resizeObserver.observe(child);
        }
      );
    }

    const images = element.querySelectorAll('img');

    images.forEach((image) => {
      image.addEventListener(
        'load',
        handleScroll
      );
    });

    handleScroll();

    return () => {
      element.removeEventListener(
        'scroll',
        handleScroll
      );

      window.removeEventListener(
        'resize',
        handleScroll
      );

      resizeObserver?.disconnect();

      images.forEach((image) => {
        image.removeEventListener(
          'load',
          handleScroll
        );
      });
    };
  }, [products.length]);

  const scrollCarousel = (direction) => {
    const element = sliderRef.current;

    if (!element || direction === 0) {
      return;
    }

    element.scrollBy({
      left: direction * Math.max(
        180,
        element.clientWidth * 0.78
      ),
      behavior: 'smooth',
    });
  };

  if (!products.length) {
    return (
      <div className={styles.gamingStoreFallback}>
        <HeroImage
          src={heroImage}
          alt={heroImageAlt}
          className={styles.gamingStoreFallbackImage}
          sectionStyle={sectionStyle}
        />
      </div>
    );
  }

  return (
    <div className={styles.gamingStoreCarousel}>
      {metrics.hasOverflow ? (
        <button
          type="button"
          className={[
            styles.gamingStoreCarouselNav,
            styles.gamingStoreCarouselPrevious,
          ].join(' ')}
          onClick={() => scrollCarousel(-1)}
          disabled={!metrics.canScrollPrevious}
          aria-label="Lihat produk sebelumnya"
        >
          <ArrowLeft size={18} aria-hidden="true"/>
        </button>
      ) : null}

      <div
        ref={sliderRef}
        className={styles.gamingStoreCarouselTrack}
        data-gaming-product-track
        role="region"
        aria-label="Produk unggulan yang dapat digeser"
        tabIndex={0}
      >
        {products.map((product, index) => (
          <div
            key={
              product.id ||
              product._id ||
              `gaming-carousel-${index}`
            }
            className={styles.gamingStoreCarouselItem}
          >
            <GamingStoreProductCard
              product={product}
              sectionStyle={sectionStyle}
              showPrice={showPrice}
              showDescription={showDescription}
              compact
            />
          </div>
        ))}
      </div>

      {metrics.hasOverflow ? (
        <button
          type="button"
          className={[
            styles.gamingStoreCarouselNav,
            styles.gamingStoreCarouselNext,
          ].join(' ')}
          onClick={() => scrollCarousel(1)}
          disabled={!metrics.canScrollNext}
          aria-label="Lihat produk berikutnya"
        >
          <ArrowRight size={18} aria-hidden="true"/>
        </button>
      ) : null}
    </div>
  );
}

// ==========================================
// GALLERY SLIDE NORMALIZATION
// ==========================================

function normalizeGallerySlide(item, index) {
  const source = isObject(item)
    ? item
    : null;

  const image = getGalleryImage(item);

  if (!image) {
    return null;
  }

  const caption = source
    ? (
        hasOwn(source, 'caption')
          ? readText(source.caption)
          : readText(
              source.title,
              source.description
            )
      )
    : '';

  const alt = source
    ? (
        hasOwn(source, 'alt')
          ? readText(source.alt)
          : readText(
              source.imageAlt,
              source.image_alt,
              source.altText,
              caption
            )
      )
    : '';

  const isActive = (
    source?.isActive !== false &&
    source?.is_active !== false &&
    source?.active !== false
  );

  if (!isActive) {
    return null;
  }

  return {
    id:
      source?.id ||
      source?._id ||
      `hero-gallery-slide-${index + 1}`,

    image,
    alt,
    caption,
  };
}

// ==========================================
// FULL IMAGE CAROUSEL
// ==========================================

// ==========================================
// FULL IMAGE CAROUSEL
// ==========================================

function FullImageCarousel({
  content,
  business,
  variant = 'gaming-store-hero',
  sectionStyle,
  heroImage,
  heroImageAlt,
  gallerySource,
  settings,
}) {
  const slides = useMemo(() => {
    const sourceImages = Array.isArray(
      gallerySource?.images
    )
      ? gallerySource.images
      : [];

    return sourceImages
      .map(normalizeGallerySlide)
      .filter(Boolean);
  }, [gallerySource]);

  const hasMultipleSlides = slides.length > 1;

  const canNavigate = hasMultipleSlides;

  /**
   * Duplikasi slide pertama dan terakhir
   * untuk membuat infinite carousel tanpa
   * jeda saat kembali ke awal.
   */
  const trackSlides = useMemo(() => {
    if (slides.length <= 1) {
      return slides;
    }

    return [
      slides[slides.length - 1],
      ...slides,
      slides[0],
    ];
  }, [slides]);

  const [activeIndex, setActiveIndex] = useState(0);

  const [trackIndex, setTrackIndex] = useState(
    slides.length > 1 ? 1 : 0
  );

  const [transitionEnabled, setTransitionEnabled] =
    useState(true);

  const touchStartX = useRef(null);

  const showNavigation = (
    canNavigate &&
    settings.galleryShowNavigation
  );

  const showPagination = (
    canNavigate &&
    settings.galleryShowPagination
  );

  // ========================================
  // RESET KETIKA SUMBER GALLERY BERUBAH
  // ========================================

  useEffect(() => {
    setActiveIndex(0);
    setTrackIndex(slides.length > 1 ? 1 : 0);
    setTransitionEnabled(false);
  }, [
    gallerySource?.instanceId,
    slides.length,
  ]);

  // ========================================
  // AKTIFKAN KEMBALI TRANSISI
  // SETELAH RESET POSISI CLONE
  // ========================================

  useEffect(() => {
    if (transitionEnabled) {
      return undefined;
    }

    const frame = window.requestAnimationFrame(() => {
      setTransitionEnabled(true);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [transitionEnabled]);

  // ========================================
  // NAVIGASI SEBELUMNYA
  // ========================================

 const goPrevious = () => {
  if (!canNavigate) return;

  if (activeIndex <= 0) {
    if (settings.galleryLoop) {
      setTrackIndex(0);
      setActiveIndex(slides.length - 1);
    }

    return;
  }

  setTrackIndex(trackIndex - 1);
  setActiveIndex(activeIndex - 1);
};

  // ========================================
  // NAVIGASI BERIKUTNYA
  // ========================================

  const goNext = () => {
  if (!canNavigate) return;

  if (activeIndex >= slides.length - 1) {
    if (settings.galleryLoop) {
      setTrackIndex(slides.length + 1);
      setActiveIndex(0);
    }

    return;
  }

  setTrackIndex(trackIndex + 1);
  setActiveIndex(activeIndex + 1);
};

  // ========================================
  // AUTOPLAY
  // ========================================

 useEffect(() => {
  if (
    !settings.galleryAutoplay ||
    !canNavigate
  ) {
    return undefined;
  }

  const interval = window.setInterval(() => {
    if (activeIndex >= slides.length - 1) {
      if (settings.galleryLoop) {
        setTrackIndex(slides.length + 1);
        setActiveIndex(0);
      }

      return;
    }

    setTrackIndex(trackIndex + 1);
    setActiveIndex(activeIndex + 1);
  }, settings.galleryInterval);

  return () => {
    window.clearInterval(interval);
  };
}, [
  settings.galleryAutoplay,
  settings.galleryInterval,
  settings.galleryLoop,
  canNavigate,
  slides.length,
  activeIndex,
  trackIndex,
]);

  // ========================================
  // INFINITE LOOP TRANSITION RESET
  // ========================================

  const handleTrackTransitionEnd = (event) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== 'transform' ||
      !settings.galleryLoop ||
      !hasMultipleSlides
    ) {
      return;
    }

    // Clone pertama selesai masuk.
    if (trackIndex === slides.length + 1) {
      setTransitionEnabled(false);
      setTrackIndex(1);
      return;
    }

    // Clone terakhir selesai masuk.
    if (trackIndex === 0) {
      setTransitionEnabled(false);
      setTrackIndex(slides.length);
    }
  };

  // ========================================
  // TOUCH / SWIPE MOBILE
  // ========================================

  const handleTouchStart = (event) => {
    touchStartX.current =
      event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) {
      return;
    }

    const endX =
      event.changedTouches?.[0]?.clientX;

    if (typeof endX !== 'number') {
      touchStartX.current = null;
      return;
    }

    const distance = endX - touchStartX.current;

    touchStartX.current = null;

    // Hindari salah deteksi gerakan kecil.
    if (Math.abs(distance) < 45) {
      return;
    }

    if (distance > 0) {
      goPrevious();
    } else {
      goNext();
    }
  };

  // ========================================
  // PAGINATION
  // ========================================

  const goToSlide = (index) => {
    if (
      index < 0 ||
      index >= slides.length
    ) {
      return;
    }

    setActiveIndex(index);

    setTrackIndex(
      hasMultipleSlides
        ? index + 1
        : index
    );
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={[
        styles.hero,
        styles.gamingStoreHero,
        styles.fullImageCarousel,
      ].join(' ')}
      style={getHeroRootStyle(sectionStyle)}
      data-hero-variant={variant}
      data-gaming-store-mode="full-image-carousel"
      data-gallery-instance={
        gallerySource?.instanceId || ''
      }
      data-gallery-slide-count={slides.length}
      data-gallery-active-index={activeIndex}
    >
      {/* GALLERY BACKGROUND */}

      <div
        className={styles.fullImageCarouselBackground}
        aria-hidden="true"
      >
        {trackSlides.length > 0 ? (
          <div
            className={styles.fullImageCarouselTrack}
            style={{
              transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
              transition: transitionEnabled
                ? 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
            onTransitionEnd={handleTrackTransitionEnd}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => {
              touchStartX.current = null;
            }}
          >
            {trackSlides.map((slide, index) => (
              <div
                key={`${index}-${slide.id}`}
                className={styles.fullImageCarouselSlide}
              >
                <img
                  src={slide.image}
                  alt=""
                  className={styles.fullImageCarouselTrackImage}
                  loading={
                    index === (hasMultipleSlides ? 1 : 0)
                      ? 'eager'
                      : 'lazy'
                  }
                  decoding="async"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* BACKGROUND OVERLAY */}

      <div
        className={styles.fullImageCarouselOverlay}
        aria-hidden="true"
      />

      {/* HERO CONTENT */}

      <div className={styles.fullImageCarouselContent}>
        <div className={styles.fullImageCarouselCopy}>
          <HeroCopy
            content={content}
            business={business}
            variant={variant}
            sectionStyle={sectionStyle}
          />
        </div>

       {/* TRANSPARENT HERO IMAGE */}

<div className={styles.fullImageCarouselVisual}>
  {heroImage ? (
    <img
      src={heroImage}
      alt={heroImageAlt || ''}
      className={styles.fullImageCarouselTransparentHeroImage}
      loading="eager"
      decoding="async"
    />
  ) : null}
</div>
      </div>

      {/* CAROUSEL NAVIGATION */}

      {showNavigation ? (
        <div className={styles.fullImageCarouselNavigation}>
          <button
            type="button"
            className={[
              styles.fullImageCarouselNav,
              styles.fullImageCarouselPrevious,
            ].join(' ')}
            onClick={goPrevious}
            disabled={
              !settings.galleryLoop &&
              activeIndex === 0
            }
            aria-label="Gambar galeri sebelumnya"
          >
            <ArrowLeft
              size={18}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            className={[
              styles.fullImageCarouselNav,
              styles.fullImageCarouselNext,
            ].join(' ')}
            onClick={goNext}
            disabled={
              !settings.galleryLoop &&
              activeIndex === slides.length - 1
            }
            aria-label="Gambar galeri berikutnya"
          >
            <ArrowRight
              size={18}
              aria-hidden="true"
            />
          </button>
        </div>
      ) : null}

      {/* CAROUSEL PAGINATION */}

      {showPagination ? (
        <div
          className={styles.fullImageCarouselPagination}
          role="group"
          aria-label="Pilih gambar galeri"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={[
                styles.fullImageCarouselDot,
                index === activeIndex
                  ? styles.fullImageCarouselDotActive
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => goToSlide(index)}
              aria-label={`Tampilkan gambar ${index + 1}`}
              aria-current={
                index === activeIndex
                  ? 'true'
                  : undefined
              }
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

// ==========================================
// HERO OFFER CARD
// ==========================================

function HeroOfferCard({
  offer,
  sectionStyle = {},
}) {
  const title = firstText(
    offer.title,
    offer.heading
  );

  if (!title) {
    return null;
  }

  const badge = firstText(
    offer.badge,
    offer.tag
  );

  const description = firstText(
    offer.description,
    offer.subtitle
  );

  const image = getHeroOfferImage(offer);

  const imageAlt = firstText(
    offer.imageAlt,
    offer.alt,
    title
  );

  const price = displayText(
    offer.price
  );

  const originalPrice = displayText(
    offer.originalPrice ??
    offer.original_price
  );

  const buttonText = firstText(
    offer.buttonText,
    offer.ctaText
  );

  const buttonUrl = safeUrl(
    firstText(
      offer.buttonUrl,
      offer.ctaUrl,
      offer.url
    )
  );

  const showButton = Boolean(
    buttonText && buttonUrl
  );

  const external = showButton
    ? isExternalUrl(buttonUrl)
    : false;

  return (
    <article
      className={styles.offerCard}
      style={getOfferCardStyle(sectionStyle)}
      data-offer-card
    >
      {image ? (
        <div className={styles.offerCardImage}>
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}

      <div className={styles.offerCardContent}>
        {badge ? (
          <span
            className={styles.offerBadge}
            style={getEyebrowStyle(sectionStyle)}
          >
            {badge}
          </span>
        ) : null}

        <h3
          className={styles.offerTitle}
          style={getTitleStyle(sectionStyle)}
        >
          {title}
        </h3>

        {description ? (
          <p
            className={styles.offerDescription}
            style={getDescriptionStyle(sectionStyle)}
          >
            {description}
          </p>
        ) : null}

        {(price || originalPrice) ? (
          <div className={styles.offerPricing}>
            {price ? (
              <span
                className={styles.offerPrice}
                style={getOfferPriceStyle(sectionStyle)}
              >
                {price}
              </span>
            ) : null}

            {originalPrice ? (
              <del
                className={styles.offerOriginalPrice}
                style={getOfferOriginalPriceStyle(sectionStyle)}
              >
                {originalPrice}
              </del>
            ) : null}
          </div>
        ) : null}

        {showButton ? (
          <a
            href={buttonUrl}
            target={
              external
                ? '_blank'
                : undefined
            }
            rel={
              external
                ? 'noopener noreferrer'
                : undefined
            }
            className={styles.offerButton}
            style={getPrimaryButtonStyle(sectionStyle)}
          >
            {buttonText}

            <span aria-hidden="true">
              ↗
            </span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

// ==========================================
// HERO SECTION
// ==========================================

export default function HeroSection({
  content = {},
  business = {},
  section = {},

  // Produk dan kategori dari WebsiteRenderer.
  products = [],
  productCategories = [],

  // Sumber Galeri dari WebsiteRenderer.
  gallerySources = [],

  previewMode = false,

  onAddToCart,
  onOrderProduct,
  onOrderDenomination,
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

  const safeProducts = Array.isArray(products)
    ? products
    : [];

  const safeProductCategories = Array.isArray(productCategories)
    ? productCategories
    : [];

  const safeGallerySources = Array.isArray(gallerySources)
    ? gallerySources
    : [];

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
  // MAIN IMAGE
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
  // HERO OFFER DATA
  // ========================================

  const offers = Array.isArray(safeContent.offers)
    ? safeContent.offers.filter(
        (offer) =>
          isObject(offer) &&
          firstText(
            offer.title,
            offer.heading
          )
      )
    : [];

  // ========================================
  // GAMING STORE SETTINGS
  // ========================================
  const resolvedGamingSettings = getGamingStoreSettings(
    safeSection
  );

  /**
   * Empat preset baru memiliki mode tampilan tetap.
   *
   * Gaming Store Hero lama tetap menggunakan
   * pengaturan mode yang tersimpan sebelumnya.
   */
  const gamingSettings = {
    ...resolvedGamingSettings,

    mode:
      GAMING_PRESET_MODES[variant] ||
      resolvedGamingSettings.mode,
  };

  // ========================================
  // GAMING STORE PRODUCTS
  // ========================================

  /**
   * Mengikuti perilaku ProductsSection:
   * - Produk nonaktif tidak ditampilkan.
   * - Produk unggulan lebih dahulu.
   * - Urutan asli tiap kelompok tetap dipertahankan.
   */
  const activeGamingProducts = useMemo(() => {
    const filtered = safeProducts.filter(
      (product) => {
        return (
          isObject(product) &&
          product.is_active !== false &&
          getProductName(product)
        );
      }
    );

    return sortFeaturedProducts(filtered);
  }, [safeProducts]);

  const stackProducts = activeGamingProducts.slice(0, 3);

   const gridProducts = activeGamingProducts.slice(
    0,
    gamingSettings.productLimit
  );

  const carouselProducts = activeGamingProducts.slice(
    0,
    gamingSettings.productLimit
  );

  // ========================================
  // GALLERY SOURCE
  // ========================================

  /**
   * Jika instanceId dipilih, gunakan Galeri tersebut.
   *
   * Jika belum ada pilihan, gunakan Galeri pertama.
   * Jika pilihan yang tersimpan tidak ditemukan,
   * jangan diam-diam menggantinya dengan Galeri lain.
   */
  const selectedGallerySource = useMemo(() => {
    if (!safeGallerySources.length) {
      return null;
    }

    if (gamingSettings.galleryInstanceId) {
      return (
        safeGallerySources.find(
          (source) =>
            String(source.instanceId) ===
            String(gamingSettings.galleryInstanceId)
        ) || null
      );
    }

    return safeGallerySources[0];
  }, [
    safeGallerySources,
    gamingSettings.galleryInstanceId,
  ]);

  // ========================================
  // GAMING STORE MODE
  // ========================================

  const gamingStoreVisual = (() => {
    const visualProps = {
      sectionStyle,
      heroImage: image,
      heroImageAlt: imageAlt,
      showPrice: gamingSettings.showProductPrice,
      showDescription: gamingSettings.showProductDescription,
    };

    switch (gamingSettings.mode) {
      case 'product-grid':
        return (
          <GamingStoreProductGrid
            {...visualProps}
            products={gridProducts}
          />
        );

      case 'product-carousel':
        return (
          <GamingStoreProductCarousel
            {...visualProps}
            products={carouselProducts}
          />
        );

      case 'full-image-carousel':
        return null;

      case 'floating-stack':
      default:
        return (
          <GamingStoreProductStack
            {...visualProps}
            products={stackProducts}
          />
        );
    }
  })();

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
    // GAMING STORE HERO
    // --------------------------------------

       case 'gaming-store-hero':
    case 'floating-stack':
    case 'product-grid':
    case 'product-carousel':
    case 'full-image-carousel':
      if (gamingSettings.mode === 'full-image-carousel') {
        return (
          <FullImageCarousel
  content={safeContent}
  business={safeBusiness}
  variant={variant}
  sectionStyle={sectionStyle}
  heroImage={image}
  heroImageAlt={imageAlt}
  gallerySource={selectedGallerySource}
  settings={gamingSettings}
/>
        );
      }

      return (
        <section
          className={[
            styles.hero,
            styles.gamingStoreHero,
            styles[`gamingStoreMode_${gamingSettings.mode}`] || '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={heroRootStyle}
          data-hero-variant={variant}
          data-gaming-store-mode={gamingSettings.mode}
          data-product-count={
            gamingSettings.mode === 'floating-stack'
              ? stackProducts.length
              : gamingSettings.mode === 'product-grid'
                ? gridProducts.length
                : carouselProducts.length
          }
        >
          <div
            className={styles.gamingStoreGlow}
            aria-hidden="true"
          />

          <div
            className={styles.gamingStoreGrid}
            aria-hidden="true"
          />
          {/* TRANSPARENT HERO IMAGE */}

{variant !== 'gaming-store-hero' && image ? (
  <div
    className={styles.gamingStoreTransparentHeroImage}
    aria-hidden="true"
  >
    <img
      src={image}
      alt=""
      loading="eager"
      decoding="async"
    />
  </div>
) : null}

<div className={styles.gamingStoreContainer}></div>
          <div className={styles.gamingStoreContainer}>
            <div className={styles.gamingStoreCopy}>
              {copy}
            </div>

            <div className={styles.gamingStoreVisual}>
              <div className={styles.gamingStoreStage}>
                {gamingStoreVisual}
              </div>
            </div>
          </div>
        </section>
      );

    // --------------------------------------
    // OFFER CARDS
    // --------------------------------------

    case 'offer-cards':
      return (
        <section
          className={`${styles.hero} ${styles.offerCards}`}
          style={heroRootStyle}
          data-hero-variant={variant}
          data-offer-count={offers.length}
        >
          <div className={styles.offerCardsContainer}>
            <div className={styles.offerCardsIntro}>
              {copy}
            </div>

            {offers.length > 0 ? (
              <div
                className={styles.offerCardsGrid}
                data-offer-grid
              >
                {offers.map((offer, index) => (
                  <HeroOfferCard
                    key={
                      offer.id ||
                      offer._id ||
                      `hero-offer-${index}`
                    }
                    offer={offer}
                    sectionStyle={sectionStyle}
                  />
                ))}
              </div>
            ) : null}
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