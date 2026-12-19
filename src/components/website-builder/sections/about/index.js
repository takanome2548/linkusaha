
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

// ==========================================
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan eksplisit mengikuti section-catalog.js.
 *
 * text-image     -> Teks kiri, gambar kanan.
 * centered-story -> Konten terpusat, gambar di bawah.
 * split-story    -> Gambar kiri, teks kanan.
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
        loading="lazy"
      />

      {caption ? (
        <span className={styles.caption}>
          {caption}
        </span>
      ) : null}
    </div>
  ) : null;

  // ========================================
  // CONTENT
  // ========================================

  const contentElement = (
    <div className={styles.content}>
      {eyebrow ? (
        <span className={styles.eyebrow}>
          {eyebrow}
        </span>
      ) : null}

      {title ? (
        <h2 className={styles.title}>
          {title}
        </h2>
      ) : null}

      {description ? (
        <p className={styles.description}>
          {description}
        </p>
      ) : null}

      {visibleHighlights.length > 0 ? (
        <div className={styles.highlights}>
          {visibleHighlights.map((item) => (
            <div
              className={styles.highlight}
              key={item.id}
            >
              {item.title ? (
                <strong>{item.title}</strong>
              ) : null}

              {item.description ? (
                <span>{item.description}</span>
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
