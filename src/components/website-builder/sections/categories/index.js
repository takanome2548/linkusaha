
'use client';

import { useMemo } from 'react';

import styles from './categories.module.css';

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
// CONTENT HELPERS
// ==========================================

/**
 * Field utama menjadi sumber prioritas.
 *
 * Jika field utama sudah tersedia tetapi kosong,
 * alias lama tidak digunakan kembali.
 */
function getContentText(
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
 * category-pills -> Pills
 * category-cards -> Cards
 * category-list  -> List
 */
function resolveVariant(variantId = '') {
  const id = String(variantId)
    .toLowerCase()
    .trim();

  const variants = {
    'category-pills': 'pills',
    'category-cards': 'cards',
    'category-list': 'list',

    // Alias kompatibilitas.
    pills: 'pills',
    cards: 'cards',
    list: 'list',
  };

  return variants[id] || 'cards';
}

// ==========================================
// CATEGORY IMAGE HELPERS
// ==========================================

function getCategoryImage(category) {
  const imageValue =
    getImage(category) ||
    category.image_url ||
    category.image_path ||
    category.image ||
    '';

  if (!imageValue) {
    return '';
  }

  return getStorageImageUrl(imageValue) || '';
}

// ==========================================
// CATEGORY NORMALIZATION
// ==========================================

function normalizeCategories(
  productCategories,
  showDescription
) {
  if (!Array.isArray(productCategories)) {
    return [];
  }

  return productCategories
    .filter((category) => {
      return (
        isObject(category) &&
        category.is_active !== false
      );
    })
    .map((category, index) => {
      const name = readText(
        category.name,
        category.title
      );

      const id = String(
        category.id ??
        category.category_id ??
        category.slug ??
        `category-${index + 1}`
      );

      const description = showDescription
        ? readText(category.description)
        : '';

      const image = getCategoryImage(category);

      const alt = readText(
        category.image_alt,
        category.imageAlt,
        name
      );

      return {
        id,
        name,
        description,
        image,
        alt,
      };
    })
    .filter((category) => {
      return category.name;
    });
}

// ==========================================
// CATEGORY CARD
// ==========================================

function CategoryCard({
  category,
  variant,
}) {
  const cardClassName = [
    styles.categoryCard,
    variant === 'pills'
      ? styles.pillCard
      : '',
    variant === 'list'
      ? styles.listCard
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClassName}
      data-category-id={category.id}
    >
      {/* CATEGORY IMAGE */}

      <div className={styles.imageWrap}>
        {category.image ? (
          <img
            src={category.image}
            alt={category.alt}
            className={styles.image}
            loading="lazy"
          />
        ) : (
          <div
            className={styles.imagePlaceholder}
            aria-hidden="true"
          />
        )}
      </div>

      {/* CATEGORY CONTENT */}

      <div className={styles.cardContent}>
        <h3>{category.name}</h3>

        {category.description ? (
          <p>{category.description}</p>
        ) : null}
      </div>
    </article>
  );
}

// ==========================================
// CATEGORIES SECTION
// ==========================================

export default function CategoriesSection({
  section = {},
  content = {},
  productCategories = [],
}) {
  // ========================================
  // SAFE CONTENT
  // ========================================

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
  // SECTION HEADING
  // ========================================

  const title = getContentText(
    safeContent,
    'title'
  );

  const eyebrow = getContentText(
    safeContent,
    'eyebrow',
    ['label']
  );

  const description = getContentText(
    safeContent,
    'description'
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showDescription =
    safeContent.showDescription !== false;

  // ========================================
  // CATEGORY DATA
  // ========================================

  const categories = useMemo(() => {
    return normalizeCategories(
      productCategories,
      showDescription
    );
  }, [
    productCategories,
    showDescription,
  ]);

  // ========================================
  // EMPTY STATE
  // ========================================

  /**
   * Kategori berasal dari data kategori produk.
   *
   * Jika tidak ada kategori aktif, section tidak perlu
   * menampilkan judul atau container kosong.
   */
  if (!categories.length) {
    return null;
  }

  // ========================================
  // HEADING VISIBILITY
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
      data-category-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
    >
      <div className={styles.container}>
        {/* SECTION HEADING */}

        {showHeading ? (
          <div className={styles.heading}>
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
          </div>
        ) : null}

        {/* CATEGORY COLLECTION */}

        <div
          className={styles.categoryGrid}
          data-category-count={categories.length}
        >
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              variant={variant}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
