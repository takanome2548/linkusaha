
'use client';

import { useMemo } from 'react';

import { Flame } from 'lucide-react';

import styles from './categories.module.css';

import {
  readText,
  getImage,
  getStorageImageUrl,
} from '@/components/website-builder/shared/website-helpers';

// ==========================================
// CONSTANTS
// ==========================================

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
      if (!hasStyleValue(styleConfig, configKey)) {
        return;
      }

      result[styleValue.property] =
        styleValue.value;
    }
  );

  return result;
}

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

function getCategoryCardStyle(styleConfig) {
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

function getCategoryImageWrapStyle(styleConfig) {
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

function getCategoryImagePlaceholderStyle(styleConfig) {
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

function getCategoryNameStyle(styleConfig) {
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

// ==========================================
// CONTENT HELPERS
// ==========================================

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
 * Pemetaan variant tetap mengikuti section-catalog.js.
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
// CARD SIZE HELPERS
// ==========================================

const VALID_CARD_SIZES = [
  'small',
  'medium',
  'large',
  'extra-large',
];

/**
 * Ukuran kartu disimpan pada settings setiap instance
 * Categories, bukan pada variant atau konfigurasi global.
 *
 * Default: medium.
 */
function resolveCardSize(section) {
  const settings = isObject(section?.settings)
    ? section.settings
    : {};

  const configuredSize =
    settings.cardSize ??
    settings.card_size;

  const normalizedSize = String(
    configuredSize ?? 'medium'
  )
    .toLowerCase()
    .trim();

  return VALID_CARD_SIZES.includes(normalizedSize)
    ? normalizedSize
    : 'medium';
}

function getCardSizeClass(cardSize) {
  const classNames = {
    small: styles.cardSizeSmall,
    medium: styles.cardSizeMedium,
    large: styles.cardSizeLarge,
    'extra-large': styles.cardSizeExtraLarge,
  };

  return classNames[cardSize] || styles.cardSizeMedium;
}

// ==========================================
// CATEGORY HELPERS
// ==========================================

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

function getProductCategoryId(product) {
  return String(
    product?.category_id ??
    product?.categoryId ??
    product?.product_category_id ??
    ''
  );
}

/**
 * Membaca status Produk Unggulan.
 *
 * Kolom utama database:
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
 * Mengambil ID kategori yang dipilih untuk instance section.
 *
 * Sumber utama:
 * section.settings.categoryId
 *
 * Alias disediakan untuk kompatibilitas.
 *
 * Content Config juga didukung sebagai fallback agar
 * konfigurasi lama tidak langsung kehilangan pilihannya.
 */
function getSelectedCategoryId(section, content) {
  const settings = isObject(section?.settings)
    ? section.settings
    : {};

  const candidates = [
    settings.categoryId,
    settings.category_id,
    settings.productCategoryId,
    settings.product_category_id,
    settings.selectedCategoryId,
    content?.categoryId,
    content?.category_id,
  ];

  for (const candidate of candidates) {
    if (
      candidate !== null &&
      candidate !== undefined &&
      String(candidate).trim() !== ''
    ) {
      return String(candidate);
    }
  }

  return '';
}

/**
 * Kategori yang tidak aktif tidak ditampilkan.
 */
function normalizeCategories(productCategories) {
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
}

/**
 * Hanya produk aktif yang ditampilkan.
 *
 * Relasi kategori menggunakan ID:
 * product.category_id === category.id
 *
 * Produk yang tidak tersedia tetap dapat ditampilkan,
 * tetapi tidak dapat dipesan.
 */
function normalizeProducts(products) {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.filter((product) => {
    return (
      isObject(product) &&
      product.is_active !== false
    );
  });
}

/**
 * Menentukan apakah produk bisa dipesan.
 *
 * Mengikuti aturan yang digunakan ProductsSection.
 */
function isProductAvailable(product) {
  return (
    product?.is_active !== false &&
    product?.is_available !== false &&
    product?.isAvailable !== false
  );
}

/**
 * Produk denomination harus menggunakan callback
 * onOrderDenomination, bukan onOrderProduct.
 */
function isDenominationProduct(product) {
  return product?.product_type === 'denomination';
}

/**
 * Mengambil gambar produk dengan helper yang sama
 * seperti yang digunakan oleh ProductsSection.
 */
function getProductImage(product) {
  return getStorageImageUrl(
    getImage(product)
  ) || '';
}

// ==========================================
// CATEGORY PRODUCT CARD
// ==========================================

function CategoryProductCard({
  product,
  variant,
  sectionStyle,
  previewMode,
  onOrderProduct,
  onOrderDenomination,
}) {
  const image = getProductImage(product);

  const name = readText(
    product.name,
    product.title
  );

  const imageAlt = readText(
    product.image_alt,
    product.imageAlt,
    name
  );

  const featured = isFeaturedProduct(product);

  const available = isProductAvailable(product);

  const denominationProduct =
    isDenominationProduct(product);

  const hasOrderAction = denominationProduct
    ? typeof onOrderDenomination === 'function'
    : typeof onOrderProduct === 'function';

  /**
   * Kartu hanya interaktif ketika:
   * - Bukan preview editor.
   * - Produk tersedia.
   * - Callback pemesanan tersedia.
   */
  const canOrder = Boolean(
    !previewMode &&
    available &&
    hasOrderAction
  );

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

  // ========================================
  // ORDER HANDLER
  // ========================================

  /**
   * Gunakan callback yang sama dengan ProductsSection.
   *
   * Regular product:
   * onOrderProduct(product)
   *
   * Denomination product:
   * onOrderDenomination(product)
   */
  const handleOrder = () => {
    if (!canOrder) {
      return;
    }

    if (denominationProduct) {
      onOrderDenomination(product);
      return;
    }

    onOrderProduct(product);
  };

  /**
   * Menambahkan dukungan keyboard karena kartu
   * menggunakan role button.
   */
  const handleKeyDown = (event) => {
    if (!canOrder) {
      return;
    }

    if (
      event.key !== 'Enter' &&
      event.key !== ' '
    ) {
      return;
    }

    event.preventDefault();
    handleOrder();
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <article
      className={cardClassName}
      style={{
        ...getCategoryCardStyle(sectionStyle),
        ...(canOrder
          ? { cursor: 'pointer' }
          : {}),
      }}
      data-product-id={
        product.id ||
        product._id ||
        undefined
      }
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
      data-product-action={
        canOrder ? 'order' : 'disabled'
      }
      data-preview={
        previewMode ? 'true' : 'false'
      }
      role={canOrder ? 'button' : undefined}
      tabIndex={canOrder ? 0 : undefined}
      aria-disabled={
        canOrder ? undefined : 'true'
      }
      aria-label={
        canOrder
          ? `Pilih ${name} untuk memesan`
          : undefined
      }
      onClick={
        canOrder
          ? handleOrder
          : undefined
      }
      onKeyDown={
        canOrder
          ? handleKeyDown
          : undefined
      }
    >
      {/* PRODUCT IMAGE */}

      <div
        className={styles.imageWrap}
        style={{
          ...getCategoryImageWrapStyle(sectionStyle),
          position: 'relative',
        }}
      >
        {image ? (
          <img
            src={image}
            alt={imageAlt}
            className={styles.image}
            loading="lazy"
          />
        ) : (
          <div
            className={styles.imagePlaceholder}
            style={getCategoryImagePlaceholderStyle(
              sectionStyle
            )}
            aria-hidden="true"
          />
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
      </div>

      {/* PRODUCT NAME */}

      <div className={styles.cardContent}>
        <h3
          style={getCategoryNameStyle(sectionStyle)}
        >
          {name}
        </h3>
      </div>
    </article>
  );
}

// ==========================================
// EMPTY PREVIEW STATE
// ==========================================

function EmptyCategoryPreview({
  message,
  sectionStyle,
}) {
  return (
    <div
      className={styles.cardContent}
      style={getCategoryCardStyle(sectionStyle)}
      role="status"
    >
      <p>
        {message}
      </p>
    </div>
  );
}

// ==========================================
// CATEGORIES SECTION
// ==========================================

export default function CategoriesSection({
  section = {},
  content = {},

  products = [],
  productCategories = [],

  previewMode = false,

  // Callback pemesanan yang sama dengan ProductsSection.
  onOrderProduct,
  onOrderDenomination,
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
  // CARD SIZE
  // ========================================

  const cardSize = resolveCardSize(
    safeSection
  );

  const cardSizeClassName = getCardSizeClass(
    cardSize
  );

  // ========================================
  // SELECTED CATEGORY
  // ========================================

  const selectedCategoryId = getSelectedCategoryId(
    safeSection,
    safeContent
  );

  // ========================================
  // ACTIVE CATEGORY DATA
  // ========================================

  const categories = useMemo(() => {
    return normalizeCategories(productCategories);
  }, [productCategories]);

  const selectedCategory = useMemo(() => {
    if (!selectedCategoryId) {
      return null;
    }

    return (
      categories.find((category) => {
        return category.id === selectedCategoryId;
      }) || null
    );
  }, [
    categories,
    selectedCategoryId,
  ]);

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts = useMemo(() => {
    return normalizeProducts(products);
  }, [products]);

  // ========================================
  // FILTER PRODUCTS BY CATEGORY
  // ========================================

  /**
   * Satu instance Categories hanya menampilkan
   * produk dari satu kategori yang dipilih.
   *
   * Tidak ada filter "Semua Kategori".
   * Tidak ada pencocokan berdasarkan nama kategori.
   *
   * Urutan produk tetap mengikuti urutan data
   * yang diterima dari ProductsSection / renderer.
   */
  const filteredProducts = useMemo(() => {
    if (!selectedCategoryId) {
      return [];
    }

    return activeProducts.filter((product) => {
      return (
        getProductCategoryId(product) ===
        selectedCategoryId
      );
    });
  }, [
    activeProducts,
    selectedCategoryId,
  ]);

  // ========================================
  // SECTION HEADING
  // ========================================

  /**
   * Judul section secara default mengikuti nama kategori.
   *
   * Pemilik usaha tetap dapat mengganti judul melalui
   * content.title jika memang ingin menggunakan label lain.
   */
  const configuredTitle = getContentText(
    safeContent,
    'title'
  );

  const title =
    configuredTitle ||
    selectedCategory?.name ||
    '';

  // ========================================
  // ROOT CLASS
  // ========================================

  const sectionClassName = [
    styles.section,
    styles[variant],
    cardSizeClassName,
  ]
    .filter(Boolean)
    .join(' ');

  // ========================================
  // CATEGORY NOT SELECTED
  // ========================================

  if (!selectedCategory) {
    /**
     * Pada website publik, section tanpa kategori
     * yang valid tidak ditampilkan.
     *
     * Pada preview editor, tampilkan petunjuk agar
     * pemilik usaha tahu bahwa kategori harus dipilih.
     */
    if (!previewMode) {
      return null;
    }

    return (
      <section
        className={sectionClassName}
        style={sectionRootStyle}
        data-category-variant={variant}
        data-card-size={cardSize}
        data-section-instance={
          safeSection.instanceId || undefined
        }
        data-category-selected="false"
        data-preview="true"
      >
        <div className={styles.container}>
          <EmptyCategoryPreview
            message="Pilih satu kategori produk pada pengaturan section ini."
            sectionStyle={sectionStyle}
          />
        </div>
      </section>
    );
  }

  // ========================================
  // EMPTY CATEGORY PRODUCTS
  // ========================================

  /**
   * Jika kategori belum mempunyai produk aktif,
   * section publik tidak perlu menampilkan container kosong.
   */
  if (
    filteredProducts.length === 0 &&
    !previewMode
  ) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={sectionClassName}
      style={sectionRootStyle}
      data-category-variant={variant}
      data-card-size={cardSize}
      data-section-instance={
        safeSection.instanceId || undefined
      }
      data-category-id={selectedCategory.id}
      data-category-selected="true"
      data-product-count={filteredProducts.length}
      data-preview={previewMode ? 'true' : 'false'}
    >
      <div className={styles.container}>
        {/* CATEGORY HEADING */}

        {title ? (
          <div
            className={styles.heading}
            style={getHeadingStyle(sectionStyle)}
          >
            <h2
              className={styles.title}
              style={getTitleStyle(sectionStyle)}
            >
              {title}
            </h2>
          </div>
        ) : null}

        {/* PRODUCTS IN SELECTED CATEGORY */}

        {filteredProducts.length > 0 ? (
          <div
            className={styles.categoryGrid}
            data-category-product-count={
              filteredProducts.length
            }
          >
            {filteredProducts.map((product, index) => (
              <CategoryProductCard
                key={
                  product.id ||
                  product._id ||
                  `category-product-${index + 1}`
                }
                product={product}
                variant={variant}
                sectionStyle={sectionStyle}
                previewMode={previewMode}
                onOrderProduct={onOrderProduct}
                onOrderDenomination={onOrderDenomination}
              />
            ))}
          </div>
        ) : (
          <EmptyCategoryPreview
            message="Belum ada produk aktif pada kategori ini."
            sectionStyle={sectionStyle}
          />
        )}
      </div>
    </section>
  );
}
