
'use client';

import { Star, Quote } from 'lucide-react';

import {
  getImage,
  getStorageImageUrl,
  readText,
} from '../../shared/website-helpers';

import styles from './testimonials.module.css';

function hasOwn(object, key) {
  return (
    object !== null &&
    typeof object === 'object' &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

/**
 * Membaca teks dengan prioritas field utama.
 * Jika field utama tersedia tetapi kosong, jangan mengambil
 * nilai dari alias karena bisa menghidupkan kembali teks lama.
 */
function getConfiguredText(source, primaryKey, aliases = []) {
  if (!source || typeof source !== 'object') return '';

  if (hasOwn(source, primaryKey)) {
    return readText(source[primaryKey]);
  }

  return readText(
    ...aliases.map((key) => source[key])
  );
}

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

function isItemActive(item) {
  if (!item || typeof item !== 'object') return false;

  if (item.isActive === false) return false;
  if (item.is_active === false) return false;
  if (item.active === false) return false;

  return true;
}

function getItems(content) {
  if (!Array.isArray(content?.items)) return [];

  return content.items.filter(isItemActive);
}

function normalizeRating(value) {
  const rating = Number(value);

  if (!Number.isFinite(rating)) return 0;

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
  if (!item || typeof item !== 'object') return '';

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

function Rating({ value }) {
  const rating = normalizeRating(value);

  if (!rating) return null;

  return (
    <div
      className={styles.rating}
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

function TestimonialCard({
  item,
  featured = false,
  showRating = true,
  variant = 'grid',
}) {
  const name = getTestimonialName(item);
  const role = getTestimonialRole(item);
  const message = getTestimonialMessage(item);
  const avatar = getTestimonialAvatar(item);
  const avatarAlt = getTestimonialAvatarAlt(item, name);

  if (!name && !message) return null;

  const cardClassName = [
    styles.card,
    featured ? styles.featuredCard : '',
    variant === 'quote' ? styles.quoteCard : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardClassName}>
      <div className={styles.cardTop}>
        <Quote
          size={25}
          className={styles.quoteIcon}
          aria-hidden="true"
        />

        {showRating && (
          <Rating value={item.rating} />
        )}
      </div>

      {message && (
        <p className={styles.message}>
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
              aria-hidden="true"
            >
              {name ? name.charAt(0).toUpperCase() : '?'}
            </div>
          </>
        ) : (
          <div
            className={styles.avatarFallback}
            aria-hidden="true"
          >
            {name ? name.charAt(0).toUpperCase() : '?'}
          </div>
        )}

        <div className={styles.authorInfo}>
          {name && (
            <strong className={styles.authorName}>
              {name}
            </strong>
          )}

          {role && (
            <span className={styles.authorRole}>
              {role}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsSection({
  variantId,
  section,
  content = {},
}) {
  const variant = resolveVariant(
    variantId || section?.variantId
  );

  const items = getItems(content);

  const eyebrow = getConfiguredText(
    content,
    'eyebrow',
    ['label']
  );

  const title = getConfiguredText(
    content,
    'title',
    ['heading']
  );

  const description = getConfiguredText(
    content,
    'description',
    ['subtitle']
  );

  const visibleItems = items.filter((item) => {
    const name = getTestimonialName(item);
    const message = getTestimonialMessage(item);

    return Boolean(name || message);
  });

  const showRating = content.showRating !== false;

  return (
    <section
      className={`${styles.section} ${styles[variant] || ''}`}
      data-testimonial-variant={variant}
      data-testimonials-empty={!visibleItems.length ? 'true' : 'false'}
    >
      <div className={styles.container}>
        {(eyebrow || title || description) && (
          <header className={styles.sectionHeader}>
            {eyebrow && (
              <span className={styles.eyebrow}>
                {eyebrow}
              </span>
            )}

            {title && (
              <h2 className={styles.title}>
                {title}
              </h2>
            )}

            {description && (
              <p className={styles.description}>
                {description}
              </p>
            )}
          </header>
        )}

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
              />
            ))}
          </div>
        ) : (
          <div
            className={styles.emptyState}
            aria-hidden="true"
            data-testimonials-empty-state="true"
          />
        )}
      </div>
    </section>
  );
}
