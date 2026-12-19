
'use client';

import { useMemo, useState } from 'react';
import {
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react';

import styles from './products.module.css';

import {
  readText,
  getImage,
  getStorageImageUrl,
  formatCurrency,
} from '@/components/website-builder/shared/website-helpers';

// ==========================================
// CONSTANTS
// ==========================================

const VALID_VARIANTS = new Set([
  'grid-rounded',
  'grid-standard',
  'editorial-grid',
  'minimal-grid',
  'simple-grid',
  'compact-grid',
  'colorful-grid',
  'masonry',
  'game-cards',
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

// ==========================================
// CONTENT HELPERS
// ==========================================

/**
 * Membaca field konten berdasarkan prioritas.
 *
 * Jika field utama sudah tersedia tetapi kosong,
 * alias lama tidak digunakan kembali.
 *
 * Ini mencegah teks yang sengaja dikosongkan
 * muncul kembali dari field alternatif.
 */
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

function resolveVariant(variantId = '') {
  const id = String(variantId)
    .toLowerCase()
    .trim();

  return VALID_VARIANTS.has(id)
    ? id
    : 'grid-rounded';
}

// ==========================================
// PRODUCT HELPERS
// ==========================================

function getProductCategoryId(product) {
  return String(
    product?.category_id ??
    product?.categoryId ??
    product?.product_category_id ??
    ''
  );
}

function getCategoryId(category) {
  return String(
    category?.id ??
    category?.category_id ??
    ''
  );
}

function getCategoryName(category) {
  return readText(
    category?.name,
    category?.title
  );
}

/**
 * Menentukan apakah produk bisa dipesan.
 *
 * Produk tidak aktif atau tidak tersedia
 * tetap dapat ditampilkan sebagai informasi,
 * tetapi tombol pemesanan dinonaktifkan.
 */
function isProductAvailable(product) {
  return (
    product?.is_active !== false &&
    product?.is_available !== false &&
    product?.isAvailable !== false
  );
}

function getProductPrice(product) {
  return (
    product?.price ??
    product?.selling_price ??
    0
  );
}

// ==========================================
// PRODUCT CARD
// ==========================================

function ProductCard({
  product,
  content,
  previewMode,
  cartEnabled,
  onAddToCart,
  onOrderProduct,
}) {
  const image = getStorageImageUrl(
    getImage(product)
  );

  const name = readText(
    product.name,
    product.title
  );

  const description = readText(
    product.description
  );

  const price = getProductPrice(product);

  const available = isProductAvailable(product);

  const imageAlt = readText(
    product.image_alt,
    name
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showPrice =
    content.showPrice !== false;

  const showDescription =
    content.showDescription !== false;

  const showAvailability =
    content.showAvailability !== false;

  const showOrderButton =
    content.showOrderButton !== false;

  const showAddToCartButton =
    content.showAddToCartButton !== false;

  // ========================================
  // BUTTON LABELS
  // ========================================

  const addText = getConfiguredText(
    content,
    'addToCartButtonText',
    ['addToCartText']
  );

  const orderText = readText(
    content.orderButtonText
  );

  const unavailableText = getConfiguredText(
    content,
    'unavailableLabel',
    ['unavailableText']
  );

  // ========================================
  // ACTION AVAILABILITY
  // ========================================

  const hasCartAction =
    typeof onAddToCart === 'function';

  const hasOrderAction =
    typeof onOrderProduct === 'function';

  /**
   * Keranjang hanya tersedia jika:
   * - Cart diaktifkan pemilik usaha.
   * - Callback tersedia.
   * - Label tombol tersedia.
   */
  const showCartButton = Boolean(
    cartEnabled &&
    showAddToCartButton &&
    hasCartAction &&
    addText
  );

  const showDirectOrderButton = Boolean(
    showOrderButton &&
    hasOrderAction &&
    orderText
  );

  // ========================================
  // EVENT HANDLERS
  // ========================================

  const handleAddToCart = () => {
    if (
      previewMode ||
      !cartEnabled ||
      !available ||
      !hasCartAction
    ) {
      return;
    }

    onAddToCart(product);
  };

  const handleOrderProduct = () => {
    if (
      previewMode ||
      !available ||
      !hasOrderAction
    ) {
      return;
    }

    onOrderProduct(product);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <article
      className={styles.card}
      data-product-id={product.id || undefined}
      data-product-available={
        available ? 'true' : 'false'
      }
      data-preview={
        previewMode ? 'true' : 'false'
      }
    >
      {/* PRODUCT IMAGE */}

      <div className={styles.imageWrap}>
        {image ? (
          <img
            src={image}
            alt={imageAlt}
            className={styles.productImage}
            loading="lazy"
          />
        ) : (
          <div
            className={styles.imagePlaceholder}
            aria-hidden="true"
          >
            <ShoppingBag
              size={30}
              aria-hidden="true"
            />
          </div>
        )}

        {showAvailability &&
        !available &&
        unavailableText ? (
          <span
            className={styles.unavailableBadge}
          >
            {unavailableText}
          </span>
        ) : null}
      </div>

      {/* PRODUCT DETAILS */}

      <div className={styles.cardBody}>
        {name ? (
          <h3 className={styles.productName}>
            {name}
          </h3>
        ) : null}

        {showDescription && description ? (
          <p className={styles.productDescription}>
            {description}
          </p>
        ) : null}

        <div className={styles.cardBottom}>
          {showPrice ? (
            <strong className={styles.price}>
              {formatCurrency(price)}
            </strong>
          ) : null}

          {available &&
          (showCartButton || showDirectOrderButton) ? (
            <div className={styles.actions}>
              {/* ADD TO CART */}

              {showCartButton ? (
                <button
                  type="button"
                  className={styles.cartButton}
                  onClick={handleAddToCart}
                  disabled={previewMode}
                  aria-disabled={previewMode}
                  title={
                    previewMode
                      ? 'Tombol tidak aktif dalam preview'
                      : undefined
                  }
                >
                  <ShoppingBag
                    size={16}
                    aria-hidden="true"
                  />

                  <span>{addText}</span>
                </button>
              ) : null}

              {/* DIRECT ORDER */}

              {showDirectOrderButton ? (
                <button
                  type="button"
                  className={styles.orderButton}
                  onClick={handleOrderProduct}
                  disabled={previewMode}
                  aria-disabled={previewMode}
                  title={
                    previewMode
                      ? 'Tombol tidak aktif dalam preview'
                      : undefined
                  }
                >
                  <span>{orderText}</span>

                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                  />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

// ==========================================
// PRODUCTS SECTION
// ==========================================

export default function ProductsSection({
  section = {},
  content = {},
  products = [],
  productCategories = [],

  cartEnabled = false,
  previewMode = false,

  onAddToCart,
  onOrderProduct,
}) {
  const safeContent = isObject(content)
    ? content
    : {};

  // ========================================
  // VARIANT
  // ========================================

  const variant = resolveVariant(
    section.variantId ||
    section.presetId
  );

  // ========================================
  // CATEGORY STATE
  // ========================================

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState('all');

  // ========================================
  // SECTION HEADING
  // ========================================

  const title = readText(
    safeContent.title
  );

  const eyebrow = readText(
    safeContent.eyebrow,
    safeContent.label
  );

  const description = readText(
    safeContent.description
  );

  // ========================================
  // FILTER LABELS
  // ========================================

  const categoryLabel = readText(
    safeContent.allCategoriesLabel
  );

  const filterLabel = readText(
    safeContent.categoryFilterLabel,
    categoryLabel
  );

  // ========================================
  // EMPTY STATE
  // ========================================

  const emptyStateTitle = getConfiguredText(
    safeContent,
    'emptyStateTitle',
    ['emptyStateText']
  );

  const emptyStateDescription = readText(
    safeContent.emptyStateDescription
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showCategoryFilter =
    safeContent.showCategoryFilter !== false;

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts = useMemo(() => {
    return (
      Array.isArray(products)
        ? products
        : []
    ).filter((product) => {
      return (
        isObject(product) &&
        product.is_active !== false
      );
    });
  }, [products]);

  // ========================================
  // ACTIVE CATEGORIES
  // ========================================

  const categories = useMemo(() => {
    const source = Array.isArray(productCategories)
      ? productCategories
      : [];

    return source
      .filter((category) => {
        return (
          isObject(category) &&
          category.is_active !== false
        );
      })
      .map((category) => {
        return {
          source: category,
          id: getCategoryId(category),
          name: getCategoryName(category),
        };
      })
      .filter((category) => {
        return (
          category.id &&
          category.name
        );
      });
  }, [productCategories]);

  // ========================================
  // SELECTED CATEGORY
  // ========================================

  /**
   * Jika kategori yang sebelumnya dipilih
   * sudah dihapus atau dinonaktifkan,
   * tampilkan kembali seluruh produk.
   */
  const activeSelectedCategory =
    selectedCategory === 'all' ||
    categories.some(
      (category) => category.id === selectedCategory
    )
      ? selectedCategory
      : 'all';

  // ========================================
  // FILTERED PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    if (activeSelectedCategory === 'all') {
      return activeProducts;
    }

    return activeProducts.filter((product) => {
      return (
        getProductCategoryId(product) ===
        activeSelectedCategory
      );
    });
  }, [
    activeProducts,
    activeSelectedCategory,
  ]);

  // ========================================
  // HEADING VISIBILITY
  // ========================================

  const showHeading = Boolean(
    eyebrow ||
    title ||
    description
  );

  // ========================================
  // FILTER VISIBILITY
  // ========================================

  const showFilters = Boolean(
    showCategoryFilter &&
    categories.length > 0
  );

  // ========================================
  // EMPTY STATE VISIBILITY
  // ========================================

  const showEmptyState =
    filteredProducts.length === 0;

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={[
        styles.section,
        styles[variant],
      ]
        .filter(Boolean)
        .join(' ')}
      data-section-variant={variant}
      data-section-instance={
        section.instanceId || undefined
      }
      data-preview={
        previewMode ? 'true' : 'false'
      }
      data-cart-enabled={
        cartEnabled ? 'true' : 'false'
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

        {/* CATEGORY FILTER */}

        {showFilters ? (
          <div
            className={styles.filters}
            role="group"
            aria-label={
              filterLabel || 'Filter kategori produk'
            }
          >
            {/* ALL CATEGORIES */}

            {categoryLabel ? (
              <button
                type="button"
                className={[
                  styles.filterButton,
                  activeSelectedCategory === 'all'
                    ? styles.filterActive
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  setSelectedCategory('all');
                }}
                disabled={previewMode}
                aria-pressed={
                  activeSelectedCategory === 'all'
                }
              >
                {categoryLabel}
              </button>
            ) : null}

            {/* CATEGORY ITEMS */}

            {categories.map((category) => {
              const isActive =
                activeSelectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  className={[
                    styles.filterButton,
                    isActive
                      ? styles.filterActive
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => {
                    setSelectedCategory(category.id);
                  }}
                  disabled={previewMode}
                  aria-pressed={isActive}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* PRODUCT GRID */}

        {filteredProducts.length > 0 ? (
          <div
            className={styles.productGrid}
            data-product-count={filteredProducts.length}
          >
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={
                  product.id ||
                  product._id ||
                  `product-${index + 1}`
                }
                product={product}
                content={safeContent}
                previewMode={previewMode}
                cartEnabled={cartEnabled}
                onAddToCart={onAddToCart}
                onOrderProduct={onOrderProduct}
              />
            ))}
          </div>
        ) : (
          /* EMPTY STATE */

          <div
            className={styles.emptyState}
            role="status"
            aria-live="polite"
          >
            {emptyStateTitle ? (
              <strong>{emptyStateTitle}</strong>
            ) : null}

            {emptyStateDescription ? (
              <p>{emptyStateDescription}</p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
