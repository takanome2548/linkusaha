
'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ShoppingBag,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Flame,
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
  'card-slider',
]);

const VALID_CARD_SIZES = new Set([
  'small',
  'medium',
  'large',
  'extra-large',
]);

const CARD_SIZE_CLASSES = {
  small: styles.cardSizeSmall,
  medium: styles.cardSizeMedium,
  large: styles.cardSizeLarge,
  'extra-large': styles.cardSizeExtraLarge,
};

/**
 * Tampilan badge Produk Unggulan.
 * Menggunakan inline style agar tidak bergantung
 * pada deklarasi class CSS tambahan.
 */
const FEATURED_BADGE_STYLE = {
  position: 'absolute',
  top: 'clamp(6px, 1vw, 10px)',
  right: 'clamp(6px, 1vw, 10px)',
  zIndex: 4,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
  maxWidth: 'calc(100% - 20px)',
  padding: '7px 10px',
  border: '1px solid rgba(255, 255, 255, 0.28)',
  borderRadius: 7,
  background: 'linear-gradient(135deg, #ff7138 0%, #e11d48 100%)',
  color: '#ffffff',
  boxShadow: '0 3px 12px rgba(190, 24, 48, 0.3)',
  fontSize: 'clamp(8px, 0.7vw, 9px)',
  fontWeight: 900,
  lineHeight: 1,
  letterSpacing: '0.75px',
  whiteSpace: 'nowrap',
  textTransform: 'uppercase',
  pointerEvents: 'none',
};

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
 * Membaca konfigurasi style khusus section.
 *
 * Sumber:
 * section.style
 */
function getSectionStyle(section) {
  if (!isObject(section?.style)) {
    return {};
  }

  return section.style;
}

/**
 * Memeriksa apakah properti style benar-benar
 * dikustomisasi oleh pemilik usaha.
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
 * yang sudah dikustomisasi.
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
 * Style utama section Products.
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
 * Style heading utama section.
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
 * Style judul utama section.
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
 * Style deskripsi heading.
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
 * Style kartu produk.
 */
function getProductCardStyle(styleConfig) {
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
 * Style area gambar produk.
 */
function getProductImageWrapStyle(styleConfig) {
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
 * Style placeholder ketika produk tidak mempunyai gambar.
 */
function getImagePlaceholderStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      surface: {
        property: 'backgroundColor',
        value: 'var(--section-surface)',
      },

      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
      },
    }
  );
}

/**
 * Style nama produk.
 */
function getProductNameStyle(styleConfig) {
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
 * Style deskripsi produk.
 */
function getProductDescriptionStyle(styleConfig) {
  return getDescriptionStyle(styleConfig);
}

/**
 * Style harga produk.
 */
function getProductPriceStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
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
    }
  );
}

/**
 * Style filter kategori.
 */
function getCategoryFilterStyle(
  styleConfig,
  active
) {
  if (active) {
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

        fontFamily: {
          property: 'fontFamily',
          value: 'var(--section-font-family)',
        },

        bodyWeight: {
          property: 'fontWeight',
          value: 'var(--section-body-weight)',
        },
      }
    );
  }

  return createOptionalStyle(
    styleConfig,
    {
      surface: {
        property: 'backgroundColor',
        value: 'var(--section-surface)',
      },

      text: {
        property: 'color',
        value: 'var(--section-text-color)',
      },

      border: {
        property: 'borderColor',
        value: 'var(--section-border-color)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
      },
    }
  );
}

/**
 * Style tombol keranjang.
 */
function getCartButtonStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      surface: {
        property: 'backgroundColor',
        value: 'var(--section-surface)',
      },

      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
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
    }
  );
}

/**
 * Style tombol pesan.
 */
function getOrderButtonStyle(styleConfig) {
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

/**
 * Style badge produk tidak tersedia.
 */
function getUnavailableBadgeStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      surface: {
        property: 'backgroundColor',
        value: 'var(--section-surface)',
      },

      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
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
 * Style judul empty state.
 */
function getEmptyStateTitleStyle(styleConfig) {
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
    }
  );
}

/**
 * Style deskripsi empty state.
 */
function getEmptyStateDescriptionStyle(styleConfig) {
  return getDescriptionStyle(styleConfig);
}

// ==========================================
// CONTENT HELPERS
// ==========================================

/**
 * Membaca field konten berdasarkan prioritas.
 *
 * Jika field utama sudah tersedia tetapi kosong,
 * alias lama tidak digunakan kembali.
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
// CARD SIZE HELPERS
// ==========================================

/**
 * Membaca ukuran card dari:
 *
 * section.settings.cardSize
 *
 * Pilihan:
 * - small
 * - medium
 * - large
 * - extra-large
 *
 * Default: medium.
 */
function resolveCardSize(section) {
  const settings = isObject(section?.settings)
    ? section.settings
    : {};

  const rawValue = String(
    settings.cardSize ??
    settings.card_size ??
    'medium'
  )
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');

  const aliases = {
    xs: 'small',
    sm: 'small',
    md: 'medium',
    lg: 'large',
    xl: 'extra-large',
    xlarge: 'extra-large',
  };

  const normalized = aliases[rawValue] || rawValue;

  return VALID_CARD_SIZES.has(normalized)
    ? normalized
    : 'medium';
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

/**
 * Menentukan apakah produk menggunakan
 * sistem pilihan nominal.
 */
function isDenominationProduct(product) {
  return (
    product?.product_type === 'denomination'
  );
}

/**
 * Membaca status Produk Unggulan.
 *
 * Sumber utama database:
 * product.is_featured
 *
 * isFeatured tetap didukung sebagai alias
 * untuk kompatibilitas data lama.
 */
function isFeaturedProduct(product) {
  return (
    product?.is_featured === true ||
    product?.isFeatured === true
  );
}

/**
 * Mengurutkan produk unggulan di posisi pertama
 * tanpa mengubah urutan asli antarproduk dalam
 * kelompok unggulan maupun reguler.
 *
 * Fungsi ini hanya mengatur urutan tampilan.
 * Data sort_order di database tidak diubah.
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

// ==========================================
// PRODUCT CARD
// ==========================================

function ProductCard({
  product,
  content,
  sectionStyle,
  previewMode,
  cartEnabled,
  onAddToCart,
  onOrderProduct,
  onOrderDenomination,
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

  const featured = isFeaturedProduct(product);

  const imageAlt = readText(
    product.image_alt,
    name
  );

  const denominationProduct =
    isDenominationProduct(product);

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

  const hasRegularOrderAction =
    typeof onOrderProduct === 'function';

  const hasDenominationOrderAction =
    typeof onOrderDenomination === 'function';

  /**
   * Produk denominasi tidak menggunakan
   * keranjang belanja.
   */
  const showCartButton = Boolean(
    !denominationProduct &&
    cartEnabled &&
    showAddToCartButton &&
    hasCartAction &&
    addText
  );

  /**
   * Callback pemesanan dipilih berdasarkan
   * jenis produk.
   */
  const hasOrderAction = denominationProduct
    ? hasDenominationOrderAction
    : hasRegularOrderAction;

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
      denominationProduct ||
      !hasCartAction
    ) {
      return;
    }

    onAddToCart(product);
  };

  const handleOrderProduct = () => {
    if (
      previewMode ||
      !available
    ) {
      return;
    }

    if (denominationProduct) {
      if (!hasDenominationOrderAction) {
        return;
      }

      onOrderDenomination(product);
      return;
    }

    if (!hasRegularOrderAction) {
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
      style={getProductCardStyle(sectionStyle)}
      data-product-id={product.id || undefined}
      data-product-card="true"
      data-product-featured={
        featured ? 'true' : 'false'
      }
      data-product-available={
        available ? 'true' : 'false'
      }
      data-product-type={
        denominationProduct
          ? 'denomination'
          : 'regular'
      }
      data-preview={
        previewMode ? 'true' : 'false'
      }
    >
      {/* PRODUCT IMAGE */}

      <div
        className={styles.imageWrap}
        style={{
          ...getProductImageWrapStyle(sectionStyle),
          position: 'relative',
        }}
      >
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
            style={getImagePlaceholderStyle(sectionStyle)}
            aria-hidden="true"
          >
            <ShoppingBag
              size={30}
              aria-hidden="true"
            />
          </div>
        )}

        {/* FEATURED PRODUCT BADGE */}

        {featured ? (
          <span
            style={FEATURED_BADGE_STYLE}
            aria-label="Produk unggulan"
            title="Produk unggulan"
          >
            <Flame
              size={13}
              fill="currentColor"
              aria-hidden="true"
              style={{
                flex: '0 0 auto',
              }}
            />

            <span>HOT PRODUCT</span>
          </span>
        ) : null}

        {showAvailability &&
        !available &&
        unavailableText ? (
          <span
            className={styles.unavailableBadge}
            style={getUnavailableBadgeStyle(sectionStyle)}
          >
            {unavailableText}
          </span>
        ) : null}
      </div>

      {/* PRODUCT DETAILS */}

      <div className={styles.cardBody}>
        {name ? (
          <h3
            className={styles.productName}
            style={getProductNameStyle(sectionStyle)}
          >
            {name}
          </h3>
        ) : null}

        {showDescription && description ? (
          <p
            className={styles.productDescription}
            style={getProductDescriptionStyle(sectionStyle)}
          >
            {description}
          </p>
        ) : null}

        <div className={styles.cardBottom}>
          {showPrice ? (
            <strong
              className={styles.price}
              style={getProductPriceStyle(sectionStyle)}
            >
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
                  style={getCartButtonStyle(sectionStyle)}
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
                  style={getOrderButtonStyle(sectionStyle)}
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
  onOrderDenomination,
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

  const isCardSlider = variant === 'card-slider';

  // ========================================
  // CARD SIZE
  // ========================================

  const cardSize = resolveCardSize(safeSection);

  const cardSizeClass =
    CARD_SIZE_CLASSES[cardSize];

  // ========================================
  // CATEGORY STATE
  // ========================================

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState('all');

  // ========================================
  // SLIDER STATE
  // ========================================

  const sliderRef = useRef(null);

  const [
    sliderMetrics,
    setSliderMetrics,
  ] = useState({
    hasOverflow: false,
    canScrollPrevious: false,
    canScrollNext: false,
  });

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

  /**
   * Urutan tampilan:
   * 1. Produk unggulan terlebih dahulu.
   * 2. Produk reguler setelahnya.
   *
   * Urutan asli pada masing-masing kelompok
   * tetap dipertahankan.
   */
  const activeProducts = useMemo(() => {
    const filtered = (
      Array.isArray(products)
        ? products
        : []
    ).filter((product) => {
      return (
        isObject(product) &&
        product.is_active !== false
      );
    });

    return sortFeaturedProducts(filtered);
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

  /**
   * activeProducts sudah diurutkan berdasarkan
   * Produk Unggulan.
   *
   * Filter kategori mempertahankan urutan tersebut.
   */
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
  // SLIDER SCROLL METRICS
  // ========================================

  /**
   * Mengukur posisi scroll dan menentukan
   * apakah tombol navigasi perlu diaktifkan.
   */
  const updateSliderMetrics = () => {
    const element = sliderRef.current;

    if (!element || !isCardSlider) {
      setSliderMetrics({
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

    setSliderMetrics({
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

  /**
   * Memantau scroll, perubahan ukuran area,
   * dan jumlah produk yang ditampilkan.
   */
  useEffect(() => {
    if (!isCardSlider) {
      setSliderMetrics({
        hasOverflow: false,
        canScrollPrevious: false,
        canScrollNext: false,
      });

      return undefined;
    }

    const element = sliderRef.current;

    if (!element) {
      return undefined;
    }

    let resizeObserver = null;

    const handleScroll = () => {
      updateSliderMetrics();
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

      if (resizeObserver) {
        resizeObserver.disconnect();
      }

      images.forEach((image) => {
        image.removeEventListener(
          'load',
          handleScroll
        );
      });
    };
  }, [
    isCardSlider,
    filteredProducts.length,
    cardSize,
  ]);

  // ========================================
  // SLIDER NAVIGATION
  // ========================================

  /**
   * Menggeser slider berdasarkan lebar area terlihat.
   *
   * direction:
   * -1 = kiri
   *  1 = kanan
   */
  const scrollSlider = (direction) => {
    const element = sliderRef.current;

    if (
      !element ||
      !isCardSlider ||
      direction === 0
    ) {
      return;
    }

    const scrollAmount = Math.max(
      180,
      element.clientWidth * 0.8
    );

    element.scrollBy({
      left: direction * scrollAmount,
      behavior: 'smooth',
    });
  };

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
  // PRODUCT GRID CLASS
  // ========================================

  const productGridClassName = [
    styles.productGrid,
    isCardSlider ? styles.sliderGrid : '',
  ]
    .filter(Boolean)
    .join(' ');

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={[
        styles.section,
        styles[variant],
        cardSizeClass,
      ]
        .filter(Boolean)
        .join(' ')}
      style={sectionRootStyle}
      data-section-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
      data-card-size={cardSize}
      data-card-slider={
        isCardSlider ? 'true' : 'false'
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
                style={getCategoryFilterStyle(
                  sectionStyle,
                  activeSelectedCategory === 'all'
                )}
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
                  style={getCategoryFilterStyle(
                    sectionStyle,
                    isActive
                  )}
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

        {/* PRODUCT COLLECTION */}

        {filteredProducts.length > 0 ? (
          <div
            className={
              isCardSlider
                ? styles.sliderContainer
                : undefined
            }
          >
            {/* SLIDER PREVIOUS BUTTON */}

            {isCardSlider &&
            sliderMetrics.hasOverflow ? (
              <button
                type="button"
                className={[
                  styles.sliderNav,
                  styles.sliderNavPrevious,
                ].join(' ')}
                onClick={() => scrollSlider(-1)}
                disabled={!sliderMetrics.canScrollPrevious}
                aria-label="Lihat produk sebelumnya"
                title="Produk sebelumnya"
              >
                <ArrowLeft
                  size={19}
                  aria-hidden="true"
                />
              </button>
            ) : null}

            {/* PRODUCT GRID / SLIDER TRACK */}

            <div
              ref={isCardSlider ? sliderRef : null}
              className={productGridClassName}
              data-product-count={filteredProducts.length}
              data-slider-track={
                isCardSlider ? 'true' : undefined
              }
              onScroll={
                isCardSlider
                  ? updateSliderMetrics
                  : undefined
              }
              role={
                isCardSlider
                  ? 'region'
                  : undefined
              }
              aria-label={
                isCardSlider
                  ? 'Daftar produk yang dapat digeser'
                  : undefined
              }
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
                  sectionStyle={sectionStyle}
                  previewMode={previewMode}
                  cartEnabled={cartEnabled}
                  onAddToCart={onAddToCart}
                  onOrderProduct={onOrderProduct}
                  onOrderDenomination={onOrderDenomination}
                />
              ))}
            </div>

            {/* SLIDER NEXT BUTTON */}

            {isCardSlider &&
            sliderMetrics.hasOverflow ? (
              <button
                type="button"
                className={[
                  styles.sliderNav,
                  styles.sliderNavNext,
                ].join(' ')}
                onClick={() => scrollSlider(1)}
                disabled={!sliderMetrics.canScrollNext}
                aria-label="Lihat produk berikutnya"
                title="Produk berikutnya"
              >
                <ArrowRight
                  size={19}
                  aria-hidden="true"
                />
              </button>
            ) : null}
          </div>
        ) : (
          /* EMPTY STATE */

          <div
            className={styles.emptyState}
            style={getEmptyStateStyle(sectionStyle)}
            role="status"
            aria-live="polite"
          >
            {emptyStateTitle ? (
              <strong
                style={getEmptyStateTitleStyle(
                  sectionStyle
                )}
              >
                {emptyStateTitle}
              </strong>
            ) : null}

            {emptyStateDescription ? (
              <p
                style={getEmptyStateDescriptionStyle(
                  sectionStyle
                )}
              >
                {emptyStateDescription}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
