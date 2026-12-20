'use client';

import { Star, Quote } from 'lucide-react';

import {
  getImage,
  getStorageImageUrl,
  readText,
} from '../../shared/website-helpers';

import styles from './testimonials.module.css';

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

// ==========================================
// TESTIMONIAL STYLE HELPERS
// ==========================================

/**
 * Style kartu testimoni.
 */
function getCardStyle(styleConfig) {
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
 * Style ikon kutipan.
 */
function getQuoteIconStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },
    }
  );
}

/**
 * Style rating bintang.
 */
function getRatingStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },
    }
  );
}

/**
 * Style pesan testimoni.
 */
function getMessageStyle(styleConfig) {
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
 * Style area avatar.
 */
function getAvatarStyle(styleConfig) {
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
 * Style avatar fallback.
 */
function getAvatarFallbackStyle(styleConfig) {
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

/**
 * Style nama pelanggan.
 */
function getAuthorNameStyle(styleConfig) {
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
 * Style jabatan atau keterangan pelanggan.
 */
function getAuthorRoleStyle(styleConfig) {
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

/**
 * Membaca teks dengan prioritas field utama.
 *
 * Jika field utama tersedia tetapi kosong, jangan mengambil
 * nilai dari alias karena bisa menghidupkan kembali teks lama.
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

  return readText(
    ...aliases.map((key) => source[key])
  );
}

// ==========================================
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan variant mengikuti ID preset pada section catalog.
 *
 * testimonial-cards  -> grid
 * testimonial-slider -> horizontal
 * testimonial-quote  -> quote
 */
function resolveVariant(variantId) {
  const value = String(variantId || '').toLowerCase();

  if (
    value === 'testimonial-quote' ||
    value === 'quote' ||
    value.includes('quote')
  ) {
    return 'quote';
  }

  if (
    value === 'testimonial-slider' ||
    value.includes('horizontal') ||
    value.includes('carousel') ||
    value.includes('slider')
  ) {
    return 'horizontal';
  }

  if (
    value === 'testimonial-cards' ||
    value.includes('grid') ||
    value.includes('cards')
  ) {
    return 'grid';
  }

  if (
    value.includes('featured') ||
    value.includes('highlight')
  ) {
    return 'featured';
  }

  return 'grid';
}

// ==========================================
// TESTIMONIAL DATA HELPERS
// ==========================================

function isItemActive(item) {
  if (!item || typeof item !== 'object') {
    return false;
  }

  if (item.isActive === false) return false;
  if (item.is_active === false) return false;
  if (item.active === false) return false;

  return true;
}

function getItems(content) {
  if (!Array.isArray(content?.items)) {
    return [];
  }

  return content.items.filter(isItemActive);
}

function normalizeRating(value) {
  const rating = Number(value);

  if (!Number.isFinite(rating)) {
    return 0;
  }

  return Math.max(0, Math.min(5, Math.round(rating)));
}

function getTestimonialName(item) {
  return getConfiguredText(item, 'name', [
    'customerName',
    'customer_name',
  ]);
}

function getTestimonialRole(item) {
  return getConfiguredText(item, 'role', [
    'position',
    'job',
    'description',
  ]);
}

function getTestimonialMessage(item) {
  return getConfiguredText(item, 'message', [
    'text',
    'content',
    'review',
  ]);
}

function getTestimonialAvatar(item) {
  if (!item || typeof item !== 'object') {
    return '';
  }

  let imageSource;

  if (hasOwn(item, 'avatar')) {
    imageSource = item.avatar;
  } else if (hasOwn(item, 'image')) {
    imageSource = item.image;
  } else {
    imageSource =
      item.avatar_url ||
      item.avatar_path ||
      item.image_url ||
      item.image_path ||
      '';
  }

  const imageValue =
    getImage(imageSource) ||
    (typeof imageSource === 'string' ? imageSource : '');

  return getStorageImageUrl(imageValue);
}

function getTestimonialAvatarAlt(item, name) {
  if (hasOwn(item, 'avatarAlt')) {
    return readText(item.avatarAlt);
  }

  if (hasOwn(item, 'avatar_alt')) {
    return readText(item.avatar_alt);
  }

  if (hasOwn(item, 'imageAlt')) {
    return readText(item.imageAlt);
  }

  if (hasOwn(item, 'image_alt')) {
    return readText(item.image_alt);
  }

  return name;
}

// ==========================================
// RATING
// ==========================================

function Rating({
  value,
  sectionStyle = {},
}) {
  const rating = normalizeRating(value);

  if (!rating) {
    return null;
  }

  return (
    <div
      className={styles.rating}
      style={getRatingStyle(sectionStyle)}
      role="img"
      aria-label={`Rating ${rating} dari 5`}
    >
      {Array.from({ length: rating }, (_, index) => (
        <Star
          key={index}
          size={15}
          fill="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

// ==========================================
// TESTIMONIAL CARD
// ==========================================

function TestimonialCard({
  item,
  featured = false,
  showRating = true,
  variant = 'grid',
  sectionStyle = {},
}) {
  const name = getTestimonialName(item);
  const role = getTestimonialRole(item);
  const message = getTestimonialMessage(item);
  const avatar = getTestimonialAvatar(item);
  const avatarAlt = getTestimonialAvatarAlt(
    item,
    name
  );

  if (!name && !message) {
    return null;
  }

  const cardClassName = [
    styles.card,
    featured ? styles.featuredCard : '',
    variant === 'quote' ? styles.quoteCard : '',
  ]
    .filter(Boolean)
    .join(' ');

  const avatarFallbackStyle =
    getAvatarFallbackStyle(sectionStyle);

  return (
    <article
      className={cardClassName}
      style={getCardStyle(sectionStyle)}
    >
      <div className={styles.cardTop}>
        <Quote
          size={25}
          className={styles.quoteIcon}
          style={getQuoteIconStyle(sectionStyle)}
          aria-hidden="true"
        />

        {showRating && (
          <Rating
            value={item.rating}
            sectionStyle={sectionStyle}
          />
        )}
      </div>

      {message && (
        <p
          className={styles.message}
          style={getMessageStyle(sectionStyle)}
        >
          {message}
        </p>
      )}

      <div className={styles.author}>
        {avatar ? (
          <>
            <img
              src={avatar}
              alt={avatarAlt}
              className={styles.avatar}
              style={getAvatarStyle(sectionStyle)}
              loading="lazy"
              decoding="async"
              onError={(event) => {
                event.currentTarget.style.display = 'none';

                const fallback =
                  event.currentTarget.nextElementSibling;

                if (fallback) {
                  fallback.style.display = 'flex';
                }
              }}
            />

            <div
              className={styles.avatarFallback}
              style={avatarFallbackStyle}
              aria-hidden="true"
            >
              {name ? name.charAt(0).toUpperCase() : '?'}
            </div>
          </>
        ) : (
          <div
            className={styles.avatarFallback}
            style={avatarFallbackStyle}
            aria-hidden="true"
          >
            {name ? name.charAt(0).toUpperCase() : '?'}
          </div>
        )}

        <div className={styles.authorInfo}>
          {name && (
            <strong
              className={styles.authorName}
              style={getAuthorNameStyle(sectionStyle)}
            >
              {name}
            </strong>
          )}

          {role && (
            <span
              className={styles.authorRole}
              style={getAuthorRoleStyle(sectionStyle)}
            >
              {role}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// ==========================================
// TESTIMONIALS SECTION
// ==========================================

export default function TestimonialsSection({
  variantId,
  section,
  content = {},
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
  // TESTIMONIAL ITEMS
  // ========================================

  const items = getItems(safeContent);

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
  // VISIBLE ITEMS
  // ========================================

  const visibleItems = items.filter((item) => {
    const name = getTestimonialName(item);
    const message = getTestimonialMessage(item);

    return Boolean(name || message);
  });

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showRating =
    safeContent.showRating !== false;

  // ========================================
  // ROOT CLASS
  // ========================================

  const sectionClassName = [
    styles.section,
    styles[variant] || '',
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
      data-testimonial-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
      data-testimonials-empty={
        !visibleItems.length ? 'true' : 'false'
      }
    >
      <div className={styles.container}>
        {/* SECTION HEADING */}

        {(eyebrow || title || description) && (
          <header
            className={styles.sectionHeader}
            style={getHeadingStyle(sectionStyle)}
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
          </header>
        )}

        {/* TESTIMONIAL COLLECTION */}

        {visibleItems.length > 0 ? (
          <div className={styles.list}>
            {visibleItems.map((item, index) => (
              <TestimonialCard
                key={
                  item.id ||
                  item._id ||
                  `testimonial-${index + 1}`
                }
                item={item}
                featured={
                  variant === 'featured' && index === 0
                }
                showRating={showRating}
                variant={variant}
                sectionStyle={sectionStyle}
              />
            ))}
          </div>
        ) : (
          <div
            className={styles.emptyState}
            style={getEmptyStateStyle(sectionStyle)}
            aria-hidden="true"
            data-testimonials-empty-state="true"
          />
        )}
      </div>
    </section>
  );
}