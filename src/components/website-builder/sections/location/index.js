'use client';

import { MapPin, ExternalLink } from 'lucide-react';

import { readText } from '../../shared/website-helpers';

import styles from './location.module.css';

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

/**
 * Mengambil konfigurasi style khusus section.
 *
 * Sumber:
 * section.style
 *
 * Konfigurasi berasal dari:
 * designConfig.sections[].style
 */
function getSectionStyle(section) {
  if (!isObject(section?.style)) {
    return {};
  }

  return section.style;
}

/**
 * Memeriksa apakah properti style sudah dikustomisasi.
 *
 * Properti kosong tetap menggunakan CSS preset.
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
 * Membuat inline style hanya untuk properti
 * yang benar-benar dikustomisasi.
 */
function createOptionalStyle(
  styleConfig,
  mappings
) {
  const result = {};

  Object.entries(mappings).forEach(
    ([configKey, styleValue]) => {
      if (!hasStyleValue(styleConfig, configKey)) {
        return;
      }

      result[styleValue.property] =
        styleValue.value;
    }
  );

  return result;
}

// ==========================================
// SECTION STYLE HELPERS
// ==========================================

/**
 * Style utama section.
 */
function getSectionRootStyle(styleConfig) {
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
 * Style container konten.
 */
function getContentStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      textAlign: {
        property: 'textAlign',
        value: 'var(--section-text-align)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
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
 * Style judul section.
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
 * Style deskripsi section.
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

// ==========================================
// ADDRESS STYLE HELPERS
// ==========================================

/**
 * Style kotak informasi alamat.
 */
function getAddressStyle(styleConfig) {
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
 * Style ikon lokasi.
 */
function getAddressIconStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },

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

/**
 * Style label alamat.
 */
function getAddressLabelStyle(styleConfig) {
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
    }
  );
}

/**
 * Style teks alamat.
 */
function getAddressTextStyle(styleConfig) {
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

// ==========================================
// BUTTON STYLE HELPERS
// ==========================================

/**
 * Style tombol Google Maps.
 */
function getMapButtonStyle(styleConfig) {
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

      border: {
        property: 'borderColor',
        value: 'var(--section-border-color)',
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

// ==========================================
// MAP STYLE HELPERS
// ==========================================

/**
 * Style pembungkus peta.
 */
function getMapWrapperStyle(styleConfig) {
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

/**
 * Style iframe.
 */
function getMapFrameStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      border: {
        property: 'borderColor',
        value: 'var(--section-border-color)',
      },
    }
  );
}

// ==========================================
// CONTENT HELPERS
// ==========================================

/**
 * Mengambil teks berdasarkan field utama.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Dengan demikian, teks yang sengaja dikosongkan tidak muncul lagi.
 */
function getConfiguredText(
  source,
  primaryKey,
  aliases = []
) {
  if (!source || typeof source !== 'object') {
    return '';
  }

  if (hasOwn(source, primaryKey)) {
    return readText(source[primaryKey]);
  }

  for (const key of aliases) {
    if (hasOwn(source, key)) {
      return readText(source[key]);
    }
  }

  return '';
}

// ==========================================
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan variant berdasarkan ID preset section catalog.
 *
 * map-split    -> split
 * map-centered -> mapCentered
 * address-card -> addressCard
 */
function resolveVariant(variantId) {
  const value = String(variantId || '').toLowerCase();

  if (
    value === 'map-centered' ||
    value === 'mapcentered' ||
    value === 'map-first' ||
    value.includes('map-centered')
  ) {
    return 'mapCentered';
  }

  if (
    value === 'address-card' ||
    value === 'addresscard'
  ) {
    return 'addressCard';
  }

  if (
    value === 'map-split' ||
    value === 'split'
  ) {
    return 'split';
  }

  // Kompatibilitas dengan variant lama.
  if (value.includes('compact') || value.includes('simple')) {
    return 'addressCard';
  }

  if (value.includes('map-first')) {
    return 'mapCentered';
  }

  return 'split';
}

// ==========================================
// URL HELPERS
// ==========================================

function safeUrl(value) {
  const url = readText(value);

  if (!url) {
    return '';
  }

  try {
    const parsed = new URL(url);

    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:'
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

// ==========================================
// BUSINESS DATA HELPERS
// ==========================================

function getBusinessAddress(business) {
  if (hasOwn(business, 'address')) {
    return readText(business.address);
  }

  return readText(business.business_address);
}

function getBusinessMapsUrl(business) {
  if (hasOwn(business, 'google_maps_url')) {
    return safeUrl(business.google_maps_url);
  }

  if (hasOwn(business, 'googleMapsUrl')) {
    return safeUrl(business.googleMapsUrl);
  }

  return '';
}

// ==========================================
// LOCATION DATA HELPERS
// ==========================================

function getLocationAddress(content, business) {
  if (hasOwn(content, 'address')) {
    return readText(content.address);
  }

  return getBusinessAddress(business);
}

function getLocationMapsUrl(content, business) {
  if (hasOwn(content, 'googleMapsUrl')) {
    return safeUrl(content.googleMapsUrl);
  }

  if (hasOwn(content, 'google_maps_url')) {
    return safeUrl(content.google_maps_url);
  }

  return getBusinessMapsUrl(business);
}

function getMapEmbedUrl(content, address) {
  const providedEmbed = getConfiguredText(
    content,
    'mapEmbedUrl',
    ['map_embed_url']
  );

  const safeEmbed = safeUrl(providedEmbed);

  if (safeEmbed) {
    return safeEmbed;
  }

  if (!address) {
    return '';
  }

  return (
    'https://www.google.com/maps?q=' +
    encodeURIComponent(address) +
    '&output=embed'
  );
}

function getMapDestinationUrl(mapsUrl, address) {
  if (mapsUrl) {
    return mapsUrl;
  }

  if (!address) {
    return '';
  }

  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(address)
  );
}

function getMapData(content, business) {
  const address = getLocationAddress(
    content,
    business
  );

  const mapsUrl = getLocationMapsUrl(
    content,
    business
  );

  const embedUrl = getMapEmbedUrl(
    content,
    address
  );

  const destinationUrl = getMapDestinationUrl(
    mapsUrl,
    address
  );

  return {
    address,
    embedUrl,
    destinationUrl,
  };
}

// ==========================================
// LOCATION SECTION
// ==========================================

export default function LocationSection({
  variantId,
  section,
  content = {},
  business = {},
}) {
  // ========================================
  // SAFE DATA
  // ========================================

  const safeSection = isObject(section)
    ? section
    : {};

  const safeContent = isObject(content)
    ? content
    : {};

  const safeBusiness = isObject(business)
    ? business
    : {};

  // ========================================
  // SECTION STYLE
  // ========================================

  const sectionStyle = getSectionStyle(
    safeSection
  );

  const sectionRootStyle = getSectionRootStyle(
    sectionStyle
  );

  // ========================================
  // VARIANT
  // ========================================

  const variant = resolveVariant(
    variantId || safeSection.variantId
  );

  // ========================================
  // MAP DATA
  // ========================================

  const {
    address,
    embedUrl,
    destinationUrl,
  } = getMapData(
    safeContent,
    safeBusiness
  );

  // ========================================
  // SECTION HEADING
  // ========================================

  const eyebrow = getConfiguredText(
    safeContent,
    'eyebrow',
    ['label']
  );

  const title = getConfiguredText(
    safeContent,
    'title',
    ['heading']
  );

  const description = getConfiguredText(
    safeContent,
    'description',
    ['subtitle']
  );

  // ========================================
  // ADDRESS CONTENT
  // ========================================

  const addressLabel = getConfiguredText(
    safeContent,
    'addressLabel'
  );

  const buttonText = getConfiguredText(
    safeContent,
    'buttonText',
    ['mapButtonText']
  );

  const mapTitle = getConfiguredText(
    safeContent,
    'mapTitle'
  );

  const iframeTitle =
    mapTitle ||
    title ||
    address ||
    'Peta lokasi usaha';

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const hasAddress = Boolean(address);
  const hasMap = Boolean(embedUrl);
  const hasButton = Boolean(
    destinationUrl && buttonText
  );

  // ========================================
  // EMPTY STATE
  // ========================================

  if (
    !eyebrow &&
    !title &&
    !description &&
    !hasAddress &&
    !hasMap
  ) {
    return null;
  }

  // ========================================
  // ROOT CLASS
  // ========================================

  const sectionClassName = [
    styles.section,
    styles[variant],
  ]
    .filter(Boolean)
    .join(' ');

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={sectionClassName}
      style={sectionRootStyle}
      data-location-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
      data-location-has-map={
        hasMap ? 'true' : 'false'
      }
    >
      <div className={styles.container}>
        {/* LOCATION CONTENT */}

        <div
          className={styles.content}
          style={getContentStyle(sectionStyle)}
        >
          {eyebrow && (
            <span
              className={styles.eyebrow}
              style={getEyebrowStyle(sectionStyle)}
            >
              {eyebrow}
            </span>
          )}

          {title && (
            <h2
              className={styles.title}
              style={getTitleStyle(sectionStyle)}
            >
              {title}
            </h2>
          )}

          {description && (
            <p
              className={styles.description}
              style={getDescriptionStyle(sectionStyle)}
            >
              {description}
            </p>
          )}

          {/* BUSINESS ADDRESS */}

          {hasAddress && (
            <div
              className={styles.address}
              style={getAddressStyle(sectionStyle)}
            >
              <span
                className={styles.addressIcon}
                style={getAddressIconStyle(sectionStyle)}
                aria-hidden="true"
              >
                <MapPin size={19} />
              </span>

              <div className={styles.addressContent}>
                {addressLabel && (
                  <span
                    className={styles.addressLabel}
                    style={getAddressLabelStyle(
                      sectionStyle
                    )}
                  >
                    {addressLabel}
                  </span>
                )}

                <p
                  className={styles.addressText}
                  style={getAddressTextStyle(
                    sectionStyle
                  )}
                >
                  {address}
                </p>
              </div>
            </div>
          )}

          {/* GOOGLE MAPS BUTTON */}

          {hasButton && (
            <a
              href={destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mapButton}
              style={getMapButtonStyle(sectionStyle)}
            >
              <span>{buttonText}</span>

              <ExternalLink
                size={16}
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        {/* GOOGLE MAP */}

        {hasMap && (
          <div
            className={styles.mapWrapper}
            style={getMapWrapperStyle(sectionStyle)}
          >
            <iframe
              src={embedUrl}
              title={iframeTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              style={getMapFrameStyle(sectionStyle)}
            />
          </div>
        )}
      </div>
    </section>
  );
}