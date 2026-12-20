'use client';

import { useMemo } from 'react';

import styles from './gallery.module.css';

import {
  readText,
  getImage,
  getStorageImageUrl,
} from '@/components/website-builder/shared/website-helpers';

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
 * Style heading section.
 */
function getHeadingStyle(styleConfig) {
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

/**
 * Style item galeri.
 */
function getGalleryItemStyle(styleConfig) {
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
 * Style bingkai gambar.
 */
function getImageWrapStyle(styleConfig) {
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
 * Style gambar.
 */
function getImageStyle(styleConfig) {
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

/**
 * Style caption gambar.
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
 * Style empty state.
 */
function getEmptyStateStyle(styleConfig) {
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

      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
      },
    }
  );
}

// ==========================================
// CONTENT HELPERS
// ==========================================

function getConfiguredText(
  content,
  primaryKey,
  legacyKeys = []
) {
  if (hasOwn(content, primaryKey)) {
    return readText(content[primaryKey]);
  }

  for (const key of legacyKeys) {
    if (hasOwn(content, key)) {
      return readText(content[key]);
    }
  }

  return '';
}

// ==========================================
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan eksplisit mengikuti section-catalog.js.
 *
 * gallery-grid     -> Grid
 * gallery-masonry  -> Masonry
 * gallery-slider   -> Horizontal slider
 */
function resolveVariant(variantId = '') {
  const id = String(variantId)
    .toLowerCase()
    .trim();

  const variants = {
    'gallery-grid': 'grid',
    'gallery-masonry': 'masonry',
    'gallery-slider': 'horizontal',

    // Alias kompatibilitas.
    grid: 'grid',
    masonry: 'masonry',
    horizontal: 'horizontal',
    slider: 'horizontal',
  };

  return variants[id] || 'grid';
}

// ==========================================
// IMAGE HELPERS
// ==========================================

/**
 * Membaca gambar galeri.
 *
 * Field image yang sudah tersedia tetapi kosong
 * tidak boleh mengambil kembali image_url,
 * image_path, atau URL lama lainnya.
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
// GALLERY ITEM NORMALIZATION
// ==========================================

function normalizeGalleryItem(item, index) {
  const source = isObject(item)
    ? item
    : null;

  const image = getGalleryImage(item);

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

  return {
    id:
      source?.id ||
      source?._id ||
      `gallery-item-${index + 1}`,

    image,
    alt,
    caption,

    isActive:
      source?.isActive !== false &&
      source?.is_active !== false &&
      source?.active !== false,
  };
}

// ==========================================
// GALLERY SECTION
// ==========================================

export default function GallerySection({
  section = {},
  content = {},
}) {
  const safeSection = isObject(section)
    ? section
    : {};

  const safeContent = isObject(content)
    ? content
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
    safeSection.variantId ||
    safeSection.presetId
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
    'title'
  );

  const description = getConfiguredText(
    safeContent,
    'description'
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showCaptions =
    safeContent.showCaptions !== false;

  // ========================================
  // IMAGE SOURCE
  // ========================================

  const sourceImages = useMemo(() => {
    /**
     * images adalah sumber utama V2.
     *
     * items dipakai untuk kompatibilitas data lama
     * ketika images belum memiliki item.
     */
    if (
      Array.isArray(safeContent.images) &&
      safeContent.images.length > 0
    ) {
      return safeContent.images;
    }

    if (Array.isArray(safeContent.items)) {
      return safeContent.items;
    }

    if (Array.isArray(safeContent.images)) {
      return safeContent.images;
    }

    return [];
  }, [
    safeContent.images,
    safeContent.items,
  ]);

  // ========================================
  // NORMALIZE GALLERY DATA
  // ========================================

  const images = useMemo(() => {
    return sourceImages
      .map(normalizeGalleryItem)
      .filter((item) => {
        return item.isActive && item.image;
      })
      .map((item) => ({
        ...item,
        caption: showCaptions
          ? item.caption
          : '',
      }));
  }, [
    sourceImages,
    showCaptions,
  ]);

  // ========================================
  // SECTION HEADING VISIBILITY
  // ========================================

  const showHeading = Boolean(
    eyebrow ||
    title ||
    description
  );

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
      data-gallery-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
      data-gallery-count={images.length}
    >
      <div className={styles.container}>
        {/* SECTION HEADING */}

        {showHeading ? (
          <div
            className={styles.heading}
            style={getHeadingStyle(sectionStyle)}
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
              <h2
                className={styles.title}
                style={getTitleStyle(sectionStyle)}
              >
                {title}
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
          </div>
        ) : null}

        {/* GALLERY COLLECTION */}

        {images.length > 0 ? (
          <div
            className={styles.gallery}
            data-gallery-layout={variant}
          >
            {images.map((item, index) => (
              <figure
                className={styles.galleryItem}
                style={getGalleryItemStyle(sectionStyle)}
                key={item.id}
                data-gallery-index={index}
              >
                <div
                  className={styles.imageWrap}
                  style={getImageWrapStyle(sectionStyle)}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    className={styles.image}
                    style={getImageStyle(sectionStyle)}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      const imageElement =
                        event.currentTarget;

                      imageElement.style.display = 'none';

                      imageElement.parentElement?.setAttribute(
                        'data-image-error',
                        'true'
                      );
                    }}
                  />
                </div>

                {item.caption ? (
                  <figcaption
                    className={styles.caption}
                    style={getCaptionStyle(sectionStyle)}
                  >
                    {item.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        ) : (
          /*
           * Empty state tetap tersedia agar struktur section
           * tidak berubah ketika gambar belum ditambahkan.
           *
           * Tidak menampilkan teks bawaan yang tidak dapat diedit.
           */
          <div
            className={styles.emptyState}
            style={getEmptyStateStyle(sectionStyle)}
            data-gallery-empty="true"
            aria-hidden="true"
          />
        )}
      </div>
    </section>
  );
}