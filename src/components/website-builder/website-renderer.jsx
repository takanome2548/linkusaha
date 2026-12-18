
'use client';

import { useState } from 'react';

import {
  Store,
  ShoppingBag,
  MessageCircle,
  MapPin,
  Instagram,
  Facebook,
  Image as ImageIcon,
  Star,
  ArrowUpRight,
  Plus,
  Gamepad2,
  Zap,
  Flame,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

import styles from './website-renderer.module.css';

// ==========================================
// THEME
// ==========================================

const themes = {
  'fresh-green': {
    primary: '#16845b',
    soft: '#eaf5ef',
    text: '#17211d',
  },
  'ocean-blue': {
    primary: '#2879c7',
    soft: '#eaf2fb',
    text: '#172033',
  },
  'warm-orange': {
    primary: '#df812e',
    soft: '#fff3e8',
    text: '#30241b',
  },
  'soft-purple': {
    primary: '#8766c5',
    soft: '#f2edfa',
    text: '#261e35',
  },
  rose: {
    primary: '#d65d83',
    soft: '#fbeef2',
    text: '#321e27',
  },
};

// ==========================================
// HELPERS
// ==========================================

function getValue(...values) {
  return (
    values.find(
      (value) =>
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
    ) || ''
  );
}

function isGamingTemplate(designConfig) {
  return designConfig?.templateId === 'gaming-01';
}

function getProductNominal(product) {
  return getValue(
    product?.nominal,
    product?.denomination,
    product?.amount_label,
    product?.amountLabel,
    product?.package_name,
    product?.packageName,
    product?.name,
    'Top Up'
  );
}

function getProductGameName(product) {
  return getValue(
    product?.game_name,
    product?.gameName,
    product?.game,
    product?.category_name,
    product?.categoryName,
    product?.category,
    'Game Digital'
  );
}

function getDenominationStartingPrice(product) {
  const activeDenominations = (
    product?.denominations || []
  ).filter((item) => item.is_active !== false);

  if (activeDenominations.length === 0) {
    return Number(product?.price) || 0;
  }

  return Math.min(
    ...activeDenominations.map(
      (item) => Number(item.price) || 0
    )
  );
}

// ==========================================
// GOOGLE MAPS EMBED
// ==========================================

function getGoogleMapsEmbedUrl(address, mapsUrl) {
  let mapQuery = address;

  if (mapsUrl) {
    try {
      const parsedUrl = new URL(mapsUrl);

      const query =
        parsedUrl.searchParams.get('q') ||
        parsedUrl.searchParams.get('query') ||
        parsedUrl.searchParams.get('destination') ||
        parsedUrl.searchParams.get('daddr');

      if (query) {
        mapQuery = query;
      } else {
        const coordinates = parsedUrl.pathname.match(
          /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/
        );

        if (coordinates) {
          mapQuery = `${coordinates[1]},${coordinates[2]}`;
        }
      }
    } catch {
      // Gunakan alamat jika URL tidak dapat dibaca.
    }
  }

  if (!mapQuery && mapsUrl) {
    mapQuery = mapsUrl;
  }

  if (!mapQuery) return '';

  return `https://www.google.com/maps?q=${encodeURIComponent(
    mapQuery
  )}&output=embed`;
}

// ==========================================
// SUPABASE STORAGE IMAGE URL
// ==========================================

function getStorageImageUrl(value) {
  if (!value) return '';

  const imagePath = String(value).trim();

  if (
    imagePath.startsWith('https://') ||
    imagePath.startsWith('http://') ||
    imagePath.startsWith('data:') ||
    imagePath.startsWith('blob:')
  ) {
    return imagePath;
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) return '';

  let path = imagePath.replace(/^\/+/, '');

  if (path.startsWith('business-assets/')) {
    path = path.substring('business-assets/'.length);
  }

  if (
    path.startsWith(
      'storage/v1/object/public/business-assets/'
    )
  ) {
    return `${supabaseUrl.replace(/\/+$/, '')}/${path}`;
  }

  const encodedPath = path
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/business-assets/${encodedPath}`;
}

// ==========================================
// WHATSAPP
// ==========================================

function getWhatsAppUrl(number, message = '') {
  const phone = String(number || '').replace(/\D/g, '');

  if (!phone) return '#';

  const normalizedPhone = phone.startsWith('0')
    ? `62${phone.slice(1)}`
    : phone;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(
    message
  )}`;
}

// ==========================================
// CURRENCY
// ==========================================

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

// ==========================================
// PRODUCT IMAGE
// ==========================================

function getImage(item) {
  if (!item) return '';

  return getStorageImageUrl(
    getValue(
      item.image_url,
      item.imageUrl,
      item.image_path,
      item.imagePath,
      item.photo_url,
      item.photo_path,
      item.photo,
      item.image,
      item.cover_url,
      item.storage_path
    )
  );
}

// ==========================================
// SECTIONS
// ==========================================

function getSections(designConfig) {
  if (!Array.isArray(designConfig?.sections)) return [];

  return [...designConfig.sections]
    .filter((section) => section.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

// ==========================================
// MAIN RENDERER
// ==========================================

export default function WebsiteRenderer({
  business = {},
  designConfig = {},
  contentConfig = {},
  products = [],
  productCategories = [],
  cartEnabled = false,
  previewMode = false,
  onAddToCart,
  onOrderProduct,
  onOrderDenomination,
  onSectionClick,
  selectedSectionId,
}) {
  // ========================================
  // CATEGORY FILTER STATE
  // ========================================

  const [selectedCategoryId, setSelectedCategoryId] =
    useState('all');

  const contentBusiness = contentConfig?.business || {};
  const sectionsContent = contentConfig?.sections || {};

  const gamingMode = isGamingTemplate(designConfig);

  const theme =
    themes[designConfig?.themeId] || themes['fresh-green'];

  // ========================================
  // BUSINESS DATA
  // ========================================

  const businessData = {
    name: getValue(
      contentBusiness.name,
      business.name,
      'Nama Usaha'
    ),

    tagline: getValue(
      contentBusiness.tagline,
      business.tagline
    ),

    description: getValue(
      contentBusiness.description,
      business.description
    ),

    logo: getStorageImageUrl(
      getValue(
        contentBusiness.logo,
        business.logo_url,
        business.logo_path
      )
    ),

    cover: getStorageImageUrl(
      getValue(
        contentBusiness.cover,
        business.cover_url,
        business.cover_path
      )
    ),

    whatsapp: getValue(
      contentBusiness.whatsapp,
      business.whatsapp_number,
      business.whatsapp
    ),

    address: getValue(
      sectionsContent.location?.address,
      contentBusiness.address,
      business.address
    ),

    googleMapsUrl: getValue(
      sectionsContent.location?.googleMapsUrl,
      contentBusiness.googleMapsUrl,
      business.google_maps_url
    ),

    instagramUrl: getValue(
      contentBusiness.instagramUrl,
      business.instagram_url
    ),

    facebookUrl: getValue(
      contentBusiness.facebookUrl,
      business.facebook_url
    ),

    tiktokUrl: getValue(
      contentBusiness.tiktokUrl,
      business.tiktok_url
    ),
  };

  const visibleSections = getSections(designConfig);

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts = (
    Array.isArray(products) ? products : []
  )
    .filter((product) => product.is_active !== false)
    .filter((product) => product.isActive !== false);

  // ========================================
  // GAMING PRODUCT CATEGORIES
  // ========================================

  const activeCategories = (
    Array.isArray(productCategories)
      ? productCategories
      : []
  )
    .filter((category) => category.is_active !== false)
    .sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );

  const selectedCategoryExists = activeCategories.some(
    (category) =>
      String(category.id) === String(selectedCategoryId)
  );

  const effectiveCategoryId = selectedCategoryExists
    ? selectedCategoryId
    : 'all';

  const visibleProducts =
    gamingMode && effectiveCategoryId !== 'all'
      ? activeProducts.filter(
          (product) =>
            String(product.category_id || '') ===
            String(effectiveCategoryId)
        )
      : activeProducts;

  const whatsappUrl = getWhatsAppUrl(
    businessData.whatsapp,
    `Halo ${businessData.name}, saya ingin bertanya mengenai produk Anda.`
  );

  // ========================================
  // ORDER HANDLERS
  // ========================================

  const handleOrder = (product) => {
    if (previewMode) return;

    if (onOrderProduct) {
      onOrderProduct(product);
      return;
    }

    const url = getWhatsAppUrl(
      businessData.whatsapp,
      `Halo ${businessData.name}, saya ingin memesan ${product.name}.`
    );

    if (url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddToCart = (product) => {
    if (previewMode) return;

    if (onAddToCart) {
      onAddToCart(product);
      return;
    }

    handleOrder(product);
  };

  const handleOrderDenomination = (product) => {
    if (previewMode) return;

    if (onOrderDenomination) {
      onOrderDenomination(product);
      return;
    }

    // Fallback untuk penggunaan renderer di luar storefront utama.
    handleOrder(product);
  };

  // ========================================
  // PREVIEW SECTION SELECTION
  // ========================================

  const handlePreviewSectionClick = (event, sectionId) => {
    if (!previewMode || !onSectionClick) return;

    const target = event.target;

    if (!(target instanceof Element)) return;

    const interactiveElement = target.closest(
      'a, button, input, textarea, select, [role="button"]'
    );

    if (interactiveElement) return;

    onSectionClick(sectionId);
  };

  // ========================================
  // SECTION RENDERER
  // ========================================

  const renderSection = (section) => {
    const sectionId = section.id;
    const presetId = section.presetId || '';

    const isSelected =
      previewMode && selectedSectionId === sectionId;

    const commonProps = {
      'data-section': sectionId,
      'data-section-preset': presetId,

      onClick: (event) =>
        handlePreviewSectionClick(event, sectionId),

      style: isSelected
        ? {
            outline: '2px solid #2879c7',
            outlineOffset: '-2px',
          }
        : undefined,
    };

    switch (sectionId) {
      // ====================================
      // HEADER
      // ====================================

      case 'header':
        return gamingMode ? (
          <header
            key={sectionId}
            {...commonProps}
            className={`${styles.header} ${styles.gamingHeader}`}
            data-header-preset={presetId}
          >
            <a
              href="#beranda"
              className={`${styles.brand} ${styles.gamingBrand}`}
            >
              {businessData.logo ? (
                <img
                  src={businessData.logo}
                  alt={businessData.name}
                  className={styles.logo}
                />
              ) : (
                <span className={styles.gamingLogoPlaceholder}>
                  <Gamepad2 size={24} />
                </span>
              )}

              <span>
                <strong>{businessData.name}</strong>

                {businessData.tagline && (
                  <small>{businessData.tagline}</small>
                )}
              </span>
            </a>

            <nav
              className={`${styles.navigation} ${styles.gamingNavigation}`}
            >
              <a href="#beranda">Beranda</a>
              <a href="#produk">Game & Top Up</a>
              <a href="#tentang">Tentang</a>
              <a href="#kontak">Kontak</a>
            </nav>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className={`${styles.headerContact} ${styles.gamingHeaderContact}`}
              onClick={(event) => {
                if (previewMode) event.preventDefault();
              }}
            >
              <Zap size={16} />
              Hubungi Kami
            </a>
          </header>
        ) : (
          <header
            key={sectionId}
            {...commonProps}
            className={styles.header}
            data-header-preset={presetId}
          >
            <a href="#beranda" className={styles.brand}>
              {businessData.logo ? (
                <img
                  src={businessData.logo}
                  alt={businessData.name}
                  className={styles.logo}
                />
              ) : (
                <span className={styles.logoPlaceholder}>
                  <Store size={22} />
                </span>
              )}

              <span>
                <strong>{businessData.name}</strong>

                {businessData.tagline && (
                  <small>{businessData.tagline}</small>
                )}
              </span>
            </a>

            <nav className={styles.navigation}>
              <a href="#beranda">Beranda</a>
              <a href="#produk">Produk</a>
              <a href="#tentang">Tentang</a>
              <a href="#kontak">Kontak</a>
            </nav>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.headerContact}
              onClick={(event) => {
                if (previewMode) event.preventDefault();
              }}
            >
              <MessageCircle size={16} />
              Hubungi Kami
            </a>
          </header>
        );

      // ====================================
      // HERO
      // ====================================

      case 'hero': {
        const hero = sectionsContent.hero || {};

        return gamingMode ? (
          <section
            key={sectionId}
            {...commonProps}
            id="beranda"
            className={`${styles.hero} ${styles.gamingHero}`}
            data-hero-preset={presetId}
            data-template={designConfig.templateId}
          >
            <div className={styles.gamingHeroContent}>
              <span className={styles.gamingEyebrow}>
                <Zap size={14} />
                {getValue(hero.eyebrow, 'TOP UP GAME FAVORIT')}
              </span>

              <h1>
                {getValue(
                  hero.title,
                  'LEVEL UP YOUR GAME'
                )}
              </h1>

              <p>
                {getValue(
                  hero.description,
                  businessData.description,
                  'Temukan berbagai pilihan game dan top up favoritmu dengan mudah.'
                )}
              </p>

              <div className={styles.gamingHeroActions}>
                <a
                  href="#produk"
                  className={styles.gamingPrimaryButton}
                  onClick={(event) => {
                    if (previewMode) event.preventDefault();
                  }}
                >
                  <Gamepad2 size={18} />
                  Lihat Game
                  <ArrowUpRight size={17} />
                </a>

                <a
                  href={whatsappUrl}
                  className={styles.gamingSecondaryButton}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => {
                    if (previewMode) event.preventDefault();
                  }}
                >
                  <MessageCircle size={17} />
                  Hubungi Kami
                </a>
              </div>

              <div className={styles.gamingTrust}>
                <span>
                  <ShieldCheck size={16} />
                  Pemesanan mudah
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  Layanan langsung
                </span>
              </div>
            </div>

            <div className={styles.gamingHeroArtwork}>
              {businessData.cover ? (
                <img
                  src={businessData.cover}
                  alt={businessData.name}
                />
              ) : (
                <div className={styles.gamingHeroPlaceholder}>
                  <div className={styles.gamingHeroGlow} />
                  <Gamepad2 size={100} strokeWidth={1.2} />
                  <span>YOUR GAME STARTS HERE</span>
                </div>
              )}

              <div className={styles.gamingHeroFloating}>
                <Zap size={17} />
                <span>READY TO PLAY?</span>
              </div>
            </div>
          </section>
        ) : (
          <section
            key={sectionId}
            {...commonProps}
            id="beranda"
            className={styles.hero}
            data-hero-preset={presetId}
            data-template={designConfig.templateId}
          >
            <div className={styles.heroContent}>
              <span className={styles.eyebrow}>
                {getValue(hero.eyebrow, 'SELAMAT DATANG')}
              </span>

              <h1>
                {getValue(hero.title, businessData.name)}
              </h1>

              <p>
                {getValue(
                  hero.description,
                  businessData.description,
                  'Temukan produk dan layanan terbaik dari usaha kami.'
                )}
              </p>

              <a
                href={whatsappUrl}
                className={styles.primaryButton}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => {
                  if (previewMode) event.preventDefault();
                }}
              >
                <MessageCircle size={17} />
                {getValue(hero.buttonText, 'Hubungi Kami')}
                <ArrowUpRight size={16} />
              </a>

              <div className={styles.heroTrust}>
                <span className={styles.trustIcon}>
                  <CheckIcon />
                </span>
                Pemesanan mudah dan langsung melalui WhatsApp
              </div>
            </div>

            <div className={styles.heroVisual}>
              {businessData.cover ? (
                <img
                  src={businessData.cover}
                  alt={businessData.name}
                />
              ) : (
                <div className={styles.heroPlaceholder}>
                  <Store size={58} />
                  <span>Foto usaha Anda</span>
                </div>
              )}
            </div>
          </section>
        );
      }

      // ====================================
      // ABOUT
      // ====================================

      case 'about': {
        const about = sectionsContent.about || {};

        return (
          <section
            key={sectionId}
            {...commonProps}
            id="tentang"
            className={styles.about}
          >
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>
                {gamingMode ? 'ABOUT OUR STORE' : 'TENTANG KAMI'}
              </span>

              <h2>
                {getValue(about.title, 'Tentang Usaha Kami')}
              </h2>
            </div>

            <p>
              {getValue(
                about.description,
                businessData.description,
                'Kami menyediakan produk dan layanan berkualitas untuk Anda.'
              )}
            </p>
          </section>
        );
      }

      // ====================================
      // PRODUCTS
      // ====================================

      case 'products': {
        const productContent = sectionsContent.products || {};

        return (
          <section
            key={sectionId}
            {...commonProps}
            id="produk"
            className={
              gamingMode
                ? `${styles.products} ${styles.gamingProducts}`
                : styles.products
            }
          >
            <div
              className={
                gamingMode
                  ? `${styles.sectionHeading} ${styles.gamingSectionHeading}`
                  : styles.sectionHeading
              }
            >
              <span className={styles.eyebrow}>
                {gamingMode ? 'CHOOSE YOUR GAME' : 'KOLEKSI KAMI'}
              </span>

              <h2>
                {getValue(
                  productContent.title,
                  gamingMode ? 'GAME & TOP UP' : 'Produk Kami'
                )}
              </h2>

              {productContent.description && (
                <p>{productContent.description}</p>
              )}

              {gamingMode && (
                <span className={styles.gamingSectionSubtitle}>
                  Pilih game favorit dan temukan nominal top up yang kamu inginkan.
                </span>
              )}
            </div>

            {/* GAMING CATEGORY FILTER */}

            {gamingMode && (
              <div
                className={styles.gamingCategoryFilter}
                aria-label="Filter kategori game"
              >
                <button
                  type="button"
                  className={
                    effectiveCategoryId === 'all'
                      ? `${styles.gamingCategoryButton} ${styles.gamingCategoryButtonActive}`
                      : styles.gamingCategoryButton
                  }
                  aria-pressed={effectiveCategoryId === 'all'}
                  onClick={() => setSelectedCategoryId('all')}
                >
                  Semua Game
                </button>

                {activeCategories.map((category) => {
                  const isActive =
                    String(effectiveCategoryId) ===
                    String(category.id);

                  return (
                    <button
                      key={category.id}
                      type="button"
                      className={
                        isActive
                          ? `${styles.gamingCategoryButton} ${styles.gamingCategoryButtonActive}`
                          : styles.gamingCategoryButton
                      }
                      aria-pressed={isActive}
                      onClick={() =>
                        setSelectedCategoryId(String(category.id))
                      }
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* PRODUCT GRID */}

            {visibleProducts.length > 0 ? (
              <div
                className={
                  gamingMode
                    ? `${styles.productGrid} ${styles.gamingProductGrid}`
                    : styles.productGrid
                }
                data-product-preset={presetId}
              >
                {visibleProducts.map((product) => {
                  const image = getImage(product);

                  const available =
                    product.is_available !== false &&
                    product.isAvailable !== false;

                  if (gamingMode) {
                    const isDenomination =
                      product.product_type === 'denomination';

                    const nominal = isDenomination
                      ? 'Pilih nominal'
                      : getProductNominal(product);

                    const gameName =
                      getProductGameName(product);

                    const displayPrice = isDenomination
                      ? getDenominationStartingPrice(product)
                      : Number(product.price) || 0;

                    const canOrder =
                      isDenomination
                        ? Boolean(onOrderDenomination)
                        : Boolean(
                            cartEnabled
                              ? onAddToCart || onOrderProduct || businessData.whatsapp
                              : onOrderProduct || businessData.whatsapp
                          );

                    return (
                      <article
                        className={styles.gamingProductCard}
                        key={product.id}
                      >
                        <div className={styles.gamingProductImage}>
                          {image ? (
                            <img
                              src={image}
                              alt={product.name || 'Game'}
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className={styles.gamingProductPlaceholder}>
                              <Gamepad2 size={42} />
                            </div>
                          )}

                          {(product.is_featured === true ||
                            product.isFeatured === true) && (
                            <span
                              className={styles.featuredBadge}
                              aria-label="Produk unggulan"
                            >
                              <Flame size={13} fill="currentColor" />
                              <span>HOT PRODUCT</span>
                            </span>
                          )}

                          <span className={styles.gamingProductBadge}>
                            <Zap size={12} />
                            DIGITAL
                          </span>

                          {!available && (
                            <span className={styles.gamingUnavailable}>
                              Tidak tersedia
                            </span>
                          )}
                        </div>

                        <div className={styles.gamingProductInfo}>
                          <span className={styles.gamingGameName}>
                            {gameName}
                          </span>

                          <h3>{product.name}</h3>

                          {product.description && (
                            <p>{product.description}</p>
                          )}

                          <div className={styles.gamingProductNominal}>
                            <span>
                              {isDenomination
                                ? 'Pilihan nominal'
                                : 'Nominal / Paket'}
                            </span>

                            <strong>{nominal}</strong>
                          </div>

                          <div className={styles.gamingProductBottom}>
                            <div>
                              <span>
                                {isDenomination
                                  ? 'Harga mulai'
                                  : 'Harga'}
                              </span>

                              <strong className={styles.gamingProductPrice}>
                                {formatCurrency(displayPrice)}
                              </strong>
                            </div>

                            <button
                              type="button"
                              className={styles.gamingProductButton}
                              disabled={
                                previewMode ||
                                !available ||
                                !canOrder
                              }
                              onClick={() => {
                                if (isDenomination) {
                                  handleOrderDenomination(product);
                                  return;
                                }

                                if (cartEnabled) {
                                  handleAddToCart(product);
                                } else {
                                  handleOrder(product);
                                }
                              }}
                            >
                              {isDenomination ? (
                                <>
                                  <Gamepad2 size={16} />
                                  Pilih
                                </>
                              ) : cartEnabled ? (
                                <>
                                  <Plus size={16} />
                                  Tambah
                                </>
                              ) : (
                                <>
                                  <Zap size={16} />
                                  Beli
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      className={styles.productCard}
                      key={product.id}
                    >
                      <div className={styles.productImage}>
                        {image ? (
                          <img
                            src={image}
                            alt={product.name || 'Foto produk'}
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <ShoppingBag size={34} />
                        )}

                        {(product.is_featured === true ||
                          product.isFeatured === true) && (
                          <span
                            className={styles.featuredBadge}
                            aria-label="Produk unggulan"
                          >
                            <Flame size={13} fill="currentColor" />
                            <span>HOT PRODUCT</span>
                          </span>
                        )}

                        {!available && (
                          <span className={styles.unavailable}>
                            Tidak tersedia
                          </span>
                        )}
                      </div>

                      <div className={styles.productInfo}>
                        <h3>{product.name}</h3>

                        {product.description && (
                          <p>{product.description}</p>
                        )}

                        <strong className={styles.productPrice}>
                          {formatCurrency(product.price)}
                        </strong>

                        <button
                          type="button"
                          className={styles.productButton}
                          disabled={
                            previewMode ||
                            !available ||
                            (!onAddToCart &&
                              !onOrderProduct &&
                              !businessData.whatsapp)
                          }
                          onClick={() =>
                            cartEnabled
                              ? handleAddToCart(product)
                              : handleOrder(product)
                          }
                        >
                          {cartEnabled ? (
                            <>
                              <Plus size={16} />
                              Tambah ke Keranjang
                            </>
                          ) : (
                            <>
                              <MessageCircle size={16} />
                              Pesan Sekarang
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div
                className={
                  gamingMode
                    ? styles.gamingEmptyProducts
                    : styles.emptyProducts
                }
              >
                {gamingMode ? (
                  <Gamepad2 size={36} />
                ) : (
                  <ShoppingBag size={30} />
                )}

                <strong>
                  {gamingMode
                    ? effectiveCategoryId === 'all'
                      ? 'Game belum tersedia'
                      : 'Belum ada produk dalam kategori ini'
                    : 'Produk belum tersedia'}
                </strong>

                <span>
                  Silakan kunjungi kembali nanti.
                </span>

                {gamingMode && effectiveCategoryId !== 'all' && (
                  <button
                    type="button"
                    className={styles.gamingBackToAll}
                    onClick={() => setSelectedCategoryId('all')}
                  >
                    Lihat Semua Game
                  </button>
                )}
              </div>
            )}
          </section>
        );
      }

      // ====================================
      // CATEGORIES
      // ====================================

      case 'categories': {
        const categoryContent = sectionsContent.categories || {};
        const categories = categoryContent.items || [];

        return (
          <section
            key={sectionId}
            {...commonProps}
            className={styles.categories}
          >
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>KATEGORI</span>

              <h2>
                {getValue(categoryContent.title, 'Kategori Produk')}
              </h2>
            </div>

            <div className={styles.categoryList}>
              {categories.map((category) => (
                <span key={category.id}>
                  {category.name}
                </span>
              ))}
            </div>
          </section>
        );
      }

      // ====================================
      // GALLERY
      // ====================================

      case 'gallery': {
        const gallery = sectionsContent.gallery || {};
        const images = gallery.items || gallery.images || [];

        return (
          <section
            key={sectionId}
            {...commonProps}
            className={styles.gallery}
          >
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>GALERI</span>
              <h2>{getValue(gallery.title, 'Galeri Kami')}</h2>

              {gallery.description && (
                <p>{gallery.description}</p>
              )}
            </div>

            {images.length > 0 ? (
              <div className={styles.galleryGrid}>
                {images.map((item, index) => {
                  const image =
                    typeof item === 'string'
                      ? getStorageImageUrl(item)
                      : getImage(item);

                  if (!image) return null;

                  return (
                    <div
                      className={styles.galleryItem}
                      key={item.id || `${image}-${index}`}
                    >
                      <img
                        src={image}
                        alt={`Galeri ${index + 1}`}
                        loading="lazy"
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={styles.galleryEmpty}>
                <ImageIcon size={28} />
                <span>Foto galeri belum ditambahkan.</span>
              </div>
            )}
          </section>
        );
      }

      // ====================================
      // TESTIMONIALS
      // ====================================

      case 'testimonials': {
        const testimonialContent =
          sectionsContent.testimonials || {};

        const testimonials = testimonialContent.items || [];

        return (
          <section
            key={sectionId}
            {...commonProps}
            className={styles.testimonials}
          >
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>TESTIMONI</span>

              <h2>
                {getValue(
                  testimonialContent.title,
                  'Apa Kata Pelanggan'
                )}
              </h2>
            </div>

            {testimonials.length > 0 ? (
              <div className={styles.testimonialGrid}>
                {testimonials.map((item) => (
                  <article
                    className={styles.testimonialCard}
                    key={item.id}
                  >
                    <div className={styles.rating}>
                      {Array.from({
                        length: Math.min(
                          5,
                          Math.max(0, Number(item.rating) || 5)
                        ),
                      }).map((_, index) => (
                        <Star
                          key={index}
                          size={15}
                          fill="currentColor"
                        />
                      ))}
                    </div>

                    <p>“{item.message}”</p>
                    <strong>{item.name}</strong>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.galleryEmpty}>
                Belum ada testimoni pelanggan.
              </div>
            )}
          </section>
        );
      }

      // ====================================
      // LOCATION
      // ====================================

      case 'location': {
        const location = sectionsContent.location || {};

        const address = getValue(
          location.address,
          businessData.address
        );

        const mapsUrl = getValue(
          location.googleMapsUrl,
          businessData.googleMapsUrl
        );

        const mapEmbedUrl = getGoogleMapsEmbedUrl(
          address,
          mapsUrl
        );

        return (
          <section
            key={sectionId}
            {...commonProps}
            className={styles.location}
          >
            <div className={styles.locationIcon}>
              <MapPin size={25} />
            </div>

            <div className={styles.locationContent}>
              <span className={styles.eyebrow}>LOKASI KAMI</span>

              <h2>
                {getValue(location.title, 'Kunjungi Kami')}
              </h2>

              <p>
                {address || 'Alamat belum ditambahkan.'}
              </p>

              {location.description && (
                <p>{location.description}</p>
              )}

              {mapEmbedUrl && (
                <div className={styles.locationMap}>
                  <iframe
                    src={mapEmbedUrl}
                    title={`Lokasi ${businessData.name}`}
                    width="100%"
                    height="320"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}

              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Lihat Lokasi di Google Maps
                  <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </section>
        );
      }

      // ====================================
      // CONTACT
      // ====================================

      case 'contact': {
        const contact = sectionsContent.contact || {};

        return (
          <section
            key={sectionId}
            {...commonProps}
            id="kontak"
            className={styles.contact}
          >
            <div>
              <span className={styles.eyebrow}>HUBUNGI KAMI</span>

              <h2>
                {getValue(contact.title, 'Ada yang Bisa Kami Bantu?')}
              </h2>

              <p>
                {getValue(
                  contact.description,
                  'Hubungi kami untuk informasi dan pemesanan.'
                )}
              </p>
            </div>

            <a
              href={getWhatsAppUrl(
                getValue(contact.whatsapp, businessData.whatsapp),
                `Halo ${businessData.name}, saya ingin bertanya.`
              )}
              target="_blank"
              rel="noreferrer"
              className={styles.contactButton}
              onClick={(event) => {
                if (previewMode) event.preventDefault();
              }}
            >
              <MessageCircle size={18} />
              {getValue(contact.buttonText, 'Hubungi WhatsApp')}
            </a>
          </section>
        );
      }

      // ====================================
      // FOOTER
      // ====================================

      case 'footer': {
        const footer = sectionsContent.footer || {};

        return (
          <footer
            key={sectionId}
            {...commonProps}
            className={styles.footer}
          >
            <div className={styles.footerMain}>
              <div>
                <strong>{businessData.name}</strong>

                <p>
                  {getValue(
                    footer.description,
                    businessData.description,
                    businessData.tagline
                  )}
                </p>
              </div>

              <div className={styles.socialLinks}>
                {businessData.instagramUrl && (
                  <a
                    href={businessData.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                  >
                    <Instagram size={19} />
                  </a>
                )}

                {businessData.facebookUrl && (
                  <a
                    href={businessData.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                  >
                    <Facebook size={19} />
                  </a>
                )}

                {businessData.tiktokUrl && (
                  <a
                    href={businessData.tiktokUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="TikTok"
                  >
                    <span>TikTok</span>
                  </a>
                )}
              </div>
            </div>

            <div className={styles.footerBottom}>
              {getValue(
                footer.copyright,
                `© ${new Date().getFullYear()} ${businessData.name}`
              )}
            </div>
          </footer>
        );
      }

      default:
        return null;
    }
  };

  // ========================================
  // FINAL OUTPUT
  // ========================================

  return (
    <div
      className={
        gamingMode
          ? `${styles.website} ${styles.gamingWebsite}`
          : styles.website
      }
      style={{
        '--website-primary': theme.primary,
        '--website-soft': theme.soft,
        '--website-text': theme.text,
      }}
      data-template={designConfig?.templateId || 'modern-01'}
      data-theme={designConfig?.themeId || 'fresh-green'}
      data-preview={previewMode ? 'true' : 'false'}
    >
      {visibleSections.map(renderSection)}
    </div>
  );
}

// ==========================================
// SMALL ICON
// ==========================================

function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}
