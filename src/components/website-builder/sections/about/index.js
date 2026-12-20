'use client';

import styles from './about.module.css';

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
 * Mengambil konfigurasi style section.
 *
 * Sumber:
 * section.style
 *
 * Style ini diteruskan dari WebsiteRenderer berdasarkan
 * designConfig.sections[].style.
 */
function getSectionStyle(section) {
  if (!isObject(section?.style)) {
    return {};
  }

  return section.style;
}

/**
 * Memeriksa apakah suatu properti sudah dikustomisasi.
 * Nilai kosong tetap mengikuti CSS preset.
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
 * benar-benar dikustomisasi.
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
// STYLE HELPERS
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
 * Warna dan tipografi eyebrow.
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
 * Warna dan tipografi judul.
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
 * Warna dan tipografi deskripsi.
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
    }
  );
}

/**
 * Style judul highlight.
 */
function getHighlightTitleStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      title: {
        property: 'color',
        value: 'var(--section-title-color)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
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
    }
  );
}

/**
 * Style deskripsi highlight.
 */
function getHighlightDescriptionStyle(styleConfig) {
  return getDescriptionStyle(styleConfig);
}

/**
 * Style kartu highlight.
 */
function getHighlightCardStyle(styleConfig) {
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
 * Style gambar utama.
 */
function getImageStyle(styleConfig) {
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
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan eksplisit mengikuti section-catalog.js.
 *
 * text-image     -> Teks kiri, gambar kanan.
 * centered-story -> Konten terpusat, gambar di bawah.
 * split-story    -> Gambar kiri, teks di kanan.
 */
function resolveVariant(variantId = '') {
  const id = String(variantId)
    .toLowerCase()
    .trim();

  const variants = {
    'text-image': 'textImage',
    'centered-story': 'centered',
    'split-story': 'imageText',

    // Alias kompatibilitas struktur lama.
    textimage: 'textImage',
    centered: 'centered',
    imagetext: 'imageText',
    'image-text': 'imageText',
  };

  return variants[id] || 'textImage';
}

// ==========================================
// CONTENT HELPERS
// ==========================================

/**
 * Membaca konten berdasarkan field utama.
 *
 * Apabila field utama sudah tersedia tetapi kosong,
 * jangan mengambil kembali nilai dari alias lama.
 */
function getTextField(content, primaryKey, legacyKey) {
  if (hasOwn(content, primaryKey)) {
    return readText(content[primaryKey]);
  }

  return readText(content[legacyKey]);
}

/**
 * Membaca sumber gambar.
 *
 * Field image yang sengaja dikosongkan tidak boleh
 * mengambil kembali aboutImage atau gambar profil bisnis.
 */
function getAboutImage(content) {
  const imageValue = hasOwn(content, 'image')
    ? content.image
    : content.aboutImage;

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
// HIGHLIGHT HELPERS
// ==========================================

function normalizeHighlights(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item, index) => {
      const source = isObject(item)
        ? item
        : {
            value: item,
          };

      const title = readText(
        source.title,
        source.label,
        source.name,
        source.value
      );

      const description = readText(
        source.description,
        source.text
      );

      if (!title && !description) {
        return null;
      }

      return {
        id:
          source.id ||
          source._id ||
          `about-highlight-${index + 1}`,

        title,
        description,
      };
    })
    .filter(Boolean);
}

// ==========================================
// ABOUT SECTION
// ==========================================

export default function AboutSection({
  content = {},
  section = {},
}) {
  const safeContent = isObject(content)
    ? content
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

  const rootStyle = getSectionRootStyle(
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
  // TEXT CONTENT
  // ========================================

  const eyebrow = getTextField(
    safeContent,
    'eyebrow',
    'label'
  );

  const title = getTextField(
    safeContent,
    'title',
    'heading'
  );

  const description = readText(
    safeContent.description
  );

  // ========================================
  // IMAGE SETTINGS
  // ========================================

  const showImage =
    safeContent.showImage !== false;

  const image = showImage
    ? getAboutImage(safeContent)
    : '';

  const imageAlt = hasOwn(
    safeContent,
    'imageAlt'
  )
    ? readText(safeContent.imageAlt)
    : title;

  const caption = hasOwn(
    safeContent,
    'imageCaption'
  )
    ? readText(safeContent.imageCaption)
    : readText(safeContent.caption);

  // ========================================
  // HIGHLIGHTS
  // ========================================

  const rawHighlights = Array.isArray(
    safeContent.highlights
  )
    ? safeContent.highlights
    : [];

  const highlights = normalizeHighlights(
    rawHighlights
  );

  const showHighlights =
    safeContent.showHighlights !== false;

  const visibleHighlights = showHighlights
    ? highlights
    : [];

  // ========================================
  // VISUAL
  // ========================================

  const visual = image ? (
    <div className={styles.visual}>
      <img
        src={image}
        alt={imageAlt}
        className={styles.image}
        style={getImageStyle(sectionStyle)}
        loading="lazy"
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
  ) : null;

  // ========================================
  // CONTENT
  // ========================================

  const contentElement = (
    <div
      className={styles.content}
      style={getContentStyle(sectionStyle)}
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

      {visibleHighlights.length > 0 ? (
        <div className={styles.highlights}>
          {visibleHighlights.map((item) => (
            <div
              className={styles.highlight}
              key={item.id}
              style={getHighlightCardStyle(sectionStyle)}
            >
              {item.title ? (
                <strong
                  style={getHighlightTitleStyle(
                    sectionStyle
                  )}
                >
                  {item.title}
                </strong>
              ) : null}

              {item.description ? (
                <span
                  style={getHighlightDescriptionStyle(
                    sectionStyle
                  )}
                >
                  {item.description}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );

  // ========================================
  // EMPTY CONTENT
  // ========================================

  /**
   * Jangan membuat section kosong apabila seluruh
   * konten opsional sudah dihapus oleh pemilik.
   */
  if (
    !eyebrow &&
    !title &&
    !description &&
    !visual &&
    !visibleHighlights.length
  ) {
    return null;
  }

  // ========================================
  // VARIANT CLASS
  // ========================================

  const variantClass =
    styles[variant] || '';

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={[
        styles.section,
        variantClass,
      ]
        .filter(Boolean)
        .join(' ')}
      style={rootStyle}
      data-about-variant={safeSection.variantId || variant}
    >
      <div className={styles.container}>
        {/*
          SPLIT STORY:
          Gambar berada di kiri, konten berada di kanan.
        */}

        {variant === 'imageText' ? (
          <>
            {visual}
            {contentElement}
          </>
        ) : (
          <>
            {/*
              TEXT IMAGE:
              Konten berada di kiri, gambar di kanan.

              CENTERED STORY:
              Konten terpusat, gambar berada di bawah.
            */}

            {contentElement}
            {visual}
          </>
        )}
      </div>
    </section>
  );
}