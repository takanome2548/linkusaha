
'use client';

import { MapPin, ExternalLink } from 'lucide-react';

import { readText } from '../../shared/website-helpers';

import styles from './location.module.css';

function hasOwn(object, key) {
  return (
    object !== null &&
    typeof object === 'object' &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

/**
 * Mengambil teks berdasarkan field utama.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Dengan demikian, teks yang sengaja dikosongkan tidak muncul lagi.
 */
function getConfiguredText(source, primaryKey, aliases = []) {
  if (!source || typeof source !== 'object') return '';

  if (hasOwn(source, primaryKey)) {
    return readText(source[primaryKey]);
  }

  for (const key of aliases) {
    if (hasOwn(source, key)) {
      return readText(source[key]);
    }
  }

  return '';
}

/**
 * Pemetaan variant berdasarkan ID preset section catalog.
 *
 * map-split    -> split
 * map-centered -> mapCentered
 * address-card -> addressCard
 */
function resolveVariant(variantId) {
  const value = String(variantId || '').toLowerCase();

  if (
    value === 'map-centered' ||
    value === 'mapcentered' ||
    value === 'map-first' ||
    value.includes('map-centered')
  ) {
    return 'mapCentered';
  }

  if (
    value === 'address-card' ||
    value === 'addresscard'
  ) {
    return 'addressCard';
  }

  if (
    value === 'map-split' ||
    value === 'split'
  ) {
    return 'split';
  }

  // Kompatibilitas dengan variant lama.
  if (value.includes('compact') || value.includes('simple')) {
    return 'addressCard';
  }

  if (value.includes('map-first')) {
    return 'mapCentered';
  }

  return 'split';
}

function safeUrl(value) {
  const url = readText(value);

  if (!url) return '';

  try {
    const parsed = new URL(url);

    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:'
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

function getBusinessAddress(business) {
  if (hasOwn(business, 'address')) {
    return readText(business.address);
  }

  return readText(business.business_address);
}

function getBusinessMapsUrl(business) {
  if (hasOwn(business, 'google_maps_url')) {
    return safeUrl(business.google_maps_url);
  }

  if (hasOwn(business, 'googleMapsUrl')) {
    return safeUrl(business.googleMapsUrl);
  }

  return '';
}

function getLocationAddress(content, business) {
  if (hasOwn(content, 'address')) {
    return readText(content.address);
  }

  return getBusinessAddress(business);
}

function getLocationMapsUrl(content, business) {
  if (hasOwn(content, 'googleMapsUrl')) {
    return safeUrl(content.googleMapsUrl);
  }

  if (hasOwn(content, 'google_maps_url')) {
    return safeUrl(content.google_maps_url);
  }

  return getBusinessMapsUrl(business);
}

function getMapEmbedUrl(content, address) {
  const providedEmbed = getConfiguredText(
    content,
    'mapEmbedUrl',
    ['map_embed_url']
  );

  const safeEmbed = safeUrl(providedEmbed);

  if (safeEmbed) {
    return safeEmbed;
  }

  if (!address) return '';

  return (
    'https://www.google.com/maps?q=' +
    encodeURIComponent(address) +
    '&output=embed'
  );
}

function getMapDestinationUrl(mapsUrl, address) {
  if (mapsUrl) return mapsUrl;

  if (!address) return '';

  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(address)
  );
}

function getMapData(content, business) {
  const address = getLocationAddress(content, business);
  const mapsUrl = getLocationMapsUrl(content, business);

  const embedUrl = getMapEmbedUrl(content, address);
  const destinationUrl = getMapDestinationUrl(
    mapsUrl,
    address
  );

  return {
    address,
    embedUrl,
    destinationUrl,
  };
}

export default function LocationSection({
  variantId,
  section,
  content = {},
  business = {},
}) {
  const variant = resolveVariant(
    variantId || section?.variantId
  );

  const {
    address,
    embedUrl,
    destinationUrl,
  } = getMapData(content, business);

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

  const addressLabel = getConfiguredText(
    content,
    'addressLabel'
  );

  const buttonText = getConfiguredText(
    content,
    'buttonText',
    ['mapButtonText']
  );

  const mapTitle = getConfiguredText(
    content,
    'mapTitle'
  );

  const iframeTitle =
    mapTitle ||
    title ||
    address ||
    'Peta lokasi usaha';

  const hasAddress = Boolean(address);
  const hasMap = Boolean(embedUrl);
  const hasButton = Boolean(destinationUrl && buttonText);

  if (
    !eyebrow &&
    !title &&
    !description &&
    !hasAddress &&
    !hasMap
  ) {
    return null;
  }

  const sectionClassName = [
    styles.section,
    styles[variant],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={sectionClassName}
      data-location-variant={variant}
      data-location-has-map={hasMap ? 'true' : 'false'}
    >
      <div className={styles.container}>
        <div className={styles.content}>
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

          {hasAddress && (
            <div className={styles.address}>
              <span
                className={styles.addressIcon}
                aria-hidden="true"
              >
                <MapPin size={19} />
              </span>

              <div className={styles.addressContent}>
                {addressLabel && (
                  <span className={styles.addressLabel}>
                    {addressLabel}
                  </span>
                )}

                <p className={styles.addressText}>
                  {address}
                </p>
              </div>
            </div>
          )}

          {hasButton && (
            <a
              href={destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mapButton}
            >
              <span>{buttonText}</span>

              <ExternalLink
                size={16}
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        {hasMap && (
          <div className={styles.mapWrapper}>
            <iframe
              src={embedUrl}
              title={iframeTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        )}
      </div>
    </section>
  );
}
