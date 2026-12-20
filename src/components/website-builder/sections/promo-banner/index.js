'use client';

import { useEffect, useMemo, useState } from 'react';

// ==========================================
// HELPERS
// ==========================================

function getFirstValue(...values) {
  return values.find(
    (value) => value !== undefined && value !== null
  );
}

function getText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function getCssSize(value, fallback = 'auto') {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${value}px`;
  }

  if (typeof value !== 'string' || !value.trim()) {
    return fallback;
  }

  const normalized = value.trim();

  if (
    /^(?:\d+\.?\d*|\.\d+)(?:px|rem|em|vh|vw|%|svh|dvh)$/.test(normalized) ||
    /^(?:auto|fit-content|max-content|min-content)$/.test(normalized) ||
    /^calc\(.+\)$/.test(normalized) ||
    /^clamp\(.+\)$/.test(normalized)
  ) {
    return normalized;
  }

  return fallback;
}

function getCssNumber(value, fallback = 0, min = 0, max = 100) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, number));
}

function getFocusValue(value, fallback = 50) {
  if (
    typeof value === 'string' &&
    /^\d+(?:\.\d+)?%$/.test(value.trim())
  ) {
    return value.trim();
  }

  return `${getCssNumber(value, fallback, 0, 100)}%`;
}

/**
 * Mengubah pilihan rasio dari editor menjadi nilai CSS yang aman.
 *
 * Nilai yang didukung:
 * - auto
 * - preset seperti "16 / 9", "16:9", atau "16x9"
 * - custom dengan lebar dan tinggi terpisah
 *
 * Mode Auto sengaja tidak menetapkan rasio. Tinggi media akan mengikuti
 * rasio intrinsik gambar yang sedang digunakan oleh elemen <picture>.
 */
function getAspectRatioConfig(modeValue, customWidth, customHeight) {
  const modeText = getText(modeValue).toLowerCase();

  if (
    !modeText ||
    modeText === 'auto' ||
    modeText.includes('auto')
  ) {
    return {
      mode: 'auto',
      value: 'auto',
    };
  }

  if (modeText === 'custom') {
    const width = Number(customWidth);
    const height = Number(customHeight);

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0 ||
      width > 10000 ||
      height > 10000
    ) {
      return {
        mode: 'auto',
        value: 'auto',
      };
    }

    return {
      mode: 'fixed',
      value: `${width} / ${height}`,
    };
  }

  // Mendukung format rasio yang mungkin tersimpan dari preset editor.
  const normalizedRatio = modeText
    .replace(/:/g, '/')
    .replace(/x/g, '/');

  const ratioMatch = normalizedRatio.match(
    /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/
  );

  if (ratioMatch) {
    const width = Number(ratioMatch[1]);
    const height = Number(ratioMatch[2]);

    if (
      Number.isFinite(width) &&
      Number.isFinite(height) &&
      width > 0 &&
      height > 0
    ) {
      return {
        mode: 'fixed',
        value: `${width} / ${height}`,
      };
    }
  }

  // CSS juga mendukung rasio berupa satu angka, misalnya "1".
  const numericRatio = Number(modeText);

  if (
    Number.isFinite(numericRatio) &&
    numericRatio > 0
  ) {
    return {
      mode: 'fixed',
      value: String(numericRatio),
    };
  }

  // Nilai yang tidak dikenali tidak boleh menghasilkan CSS invalid.
  return {
    mode: 'auto',
    value: 'auto',
  };
}

function getImageUrl(banner, type = 'desktop') {
  if (!banner || typeof banner !== 'object') {
    return '';
  }

  const candidates =
    type === 'mobile'
      ? [
          banner.mobileImageUrl,
          banner.mobile_image_url,
          banner.mobilePublicUrl,
          banner.mobile_public_url,
          banner.mobileImage,
          banner.mobile_image,
          banner.mobile_image_path,
        ]
      : [
          banner.desktopImageUrl,
          banner.desktop_image_url,
          banner.imageUrl,
          banner.image_url,
          banner.publicUrl,
          banner.public_url,
          banner.image,
          banner.image_path,
        ];

  const value = candidates.find(
    (candidate) =>
      typeof candidate === 'string' &&
      candidate.trim().length > 0
  );

  if (!value) {
    return '';
  }

  const url = value.trim();

  // Path Storage biasa tidak dapat ditampilkan langsung.
  // Renderer harus mengirimkan URL publik yang sudah dibuat di server.
  if (
    /^https?:\/\//i.test(url) ||
    /^data:image\//i.test(url)
  ) {
    return url;
  }

  return '';
}

function getBannerId(value) {
  if (typeof value === 'string') {
    return value;
  }

  if (
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string'
  ) {
    return value.id;
  }

  return '';
}

function isBannerEligible(banner, previewMode) {
  if (!banner || typeof banner !== 'object') {
    return false;
  }

  // Dalam mode editor, pemilik tetap dapat melihat banner
  // yang belum aktif atau belum memasuki jadwal publikasinya.
  if (previewMode) {
    return true;
  }

  const isActive =
    banner.is_active === true ||
    banner.isActive === true;

  if (!isActive) {
    return false;
  }

  const now = Date.now();

  const startsAt = getFirstValue(
    banner.starts_at,
    banner.startsAt
  );

  const endsAt = getFirstValue(
    banner.ends_at,
    banner.endsAt
  );

  if (startsAt) {
    const startTime = new Date(startsAt).getTime();

    if (!Number.isFinite(startTime) || now < startTime) {
      return false;
    }
  }

  if (endsAt) {
    const endTime = new Date(endsAt).getTime();

    // Banner tidak lagi tampil tepat ketika ends_at tercapai.
    if (!Number.isFinite(endTime) || now >= endTime) {
      return false;
    }
  }

  return true;
}

function getBannerTarget(banner) {
  const target = getText(
    getFirstValue(
      banner?.target_url,
      banner?.targetUrl,
      ''
    )
  );

  if (!target) {
    return '';
  }

  // Izinkan URL eksternal HTTP/HTTPS.
  if (/^https?:\/\/[^\s]+$/i.test(target)) {
    return target;
  }

  // Izinkan path internal, tetapi jangan izinkan protocol-relative URL.
  if (
    target.startsWith('/') &&
    !target.startsWith('//') &&
    !target.includes('\\') &&
    !/[\u0000-\u001F]/.test(target)
  ) {
    return target;
  }

  // Tolak javascript:, data:, dan protokol yang tidak didukung.
  return '';
}

function getOverlayColor(color, opacity) {
  const normalizedOpacity = getCssNumber(
    opacity,
    0.35,
    0,
    1
  );

  if (!color || typeof color !== 'string') {
    return `rgba(0, 0, 0, ${normalizedOpacity})`;
  }

  const hex = color.trim();

  if (/^#[0-9a-f]{3}$/i.test(hex)) {
    const red = parseInt(hex[1] + hex[1], 16);
    const green = parseInt(hex[2] + hex[2], 16);
    const blue = parseInt(hex[3] + hex[3], 16);

    return `rgba(${red}, ${green}, ${blue}, ${normalizedOpacity})`;
  }

  if (/^#[0-9a-f]{6}$/i.test(hex)) {
    const red = parseInt(hex.slice(1, 3), 16);
    const green = parseInt(hex.slice(3, 5), 16);
    const blue = parseInt(hex.slice(5, 7), 16);

    return `rgba(${red}, ${green}, ${blue}, ${normalizedOpacity})`;
  }

  return `rgba(0, 0, 0, ${normalizedOpacity})`;
}

function getTransitionDuration(value) {
  const duration = Number(value);

  if (!Number.isFinite(duration)) {
    return 450;
  }

  return Math.min(2000, Math.max(100, duration));
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function PromoBannerSection({
  content = {},
  businessBanners = [],
  settings = {},
  sectionSettings = {},
  variantId,
  variant,
  previewMode = false,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // ==========================================
  // DISPLAY SETTINGS
  // ==========================================

  const displaySettings = {
    ...(settings && typeof settings === 'object'
      ? settings
      : {}),
    ...(sectionSettings &&
    typeof sectionSettings === 'object'
      ? sectionSettings
      : {}),
  };

  // ==========================================
  // SELECTED BANNER IDS
  // ==========================================

  const selectedBannerIds = useMemo(() => {
    if (!Array.isArray(content?.bannerIds)) {
      return [];
    }

    return content.bannerIds
      .map(getBannerId)
      .filter(Boolean);
  }, [content?.bannerIds]);

  // ==========================================
  // FILTER SELECTED BANNERS
  // ==========================================

  const banners = useMemo(() => {
    if (
      !Array.isArray(businessBanners) ||
      selectedBannerIds.length === 0
    ) {
      return [];
    }

    const bannerMap = new Map();

    businessBanners.forEach((banner) => {
      if (banner?.id) {
        bannerMap.set(String(banner.id), banner);
      }
    });

    return selectedBannerIds
      .map((id) => bannerMap.get(String(id)))
      .filter((banner) =>
        isBannerEligible(banner, previewMode)
      )
      .filter((banner) =>
        getImageUrl(banner, 'desktop')
      );
  }, [
    businessBanners,
    selectedBannerIds,
    previewMode,
  ]);

  // ==========================================
  // DISPLAY VARIANT
  // ==========================================

  const requestedVariant =
    variantId ||
    variant ||
    displaySettings.displayVariant ||
    displaySettings.layout ||
    'single';

  const supportedVariants = [
    'single',
    'slider',
    'promo-slide',
    'coverflow',
    'grid',
    'strip',
  ];

  const displayVariant = supportedVariants.includes(
    requestedVariant
  )
    ? requestedVariant
    : 'single';

  const isCarousel = [
    'slider',
    'promo-slide',
    'coverflow',
  ].includes(displayVariant);

  // ==========================================
  // CAROUSEL SETTINGS
  // ==========================================

  const autoplay = Boolean(
    getFirstValue(
      displaySettings.autoplay,
      displaySettings.autoPlay,
      false
    )
  );

  const pauseOnHover = Boolean(
    getFirstValue(
      displaySettings.pauseOnHover,
      true
    )
  );

  const loop =
    getFirstValue(displaySettings.loop, true) !== false;

  const showArrows =
    getFirstValue(
      displaySettings.showArrows,
      displaySettings.arrows,
      true
    ) !== false;

  const showPagination =
    getFirstValue(
      displaySettings.showPagination,
      displaySettings.pagination,
      true
    ) !== false;

  const interval = getCssNumber(
    getFirstValue(
      displaySettings.interval,
      displaySettings.autoplayInterval,
      5000
    ),
    5000,
    1500,
    60000
  );

  const transitionDuration = getTransitionDuration(
    getFirstValue(
      displaySettings.transitionDuration,
      displaySettings.duration,
      450
    )
  );

  const transitionType =
    displaySettings.transition === 'fade'
      ? 'fade'
      : 'slide';

  const slidesPerView = Math.round(
    getCssNumber(
      displaySettings.slidesPerView,
      1,
      1,
      displayVariant === 'coverflow' ? 1 : 4
    )
  );

  const gap = getCssNumber(
    getFirstValue(
      displaySettings.gap,
      displaySettings.spacing,
      12
    ),
    12,
    0,
    80
  );

  const gridColumns = Math.round(
    getCssNumber(
      getFirstValue(
        displaySettings.gridColumns,
        displaySettings.columns,
        3
      ),
      3,
      1,
      6
    )
  );

  // Pada mode fade, yang terlihat hanya satu banner.
  // Karena itu, navigasi harus dapat mencapai seluruh banner,
  // tidak terikat pada slidesPerView.
  const effectiveSlidesPerView =
    transitionType === 'fade' &&
    ['slider', 'promo-slide'].includes(displayVariant)
      ? 1
      : slidesPerView;

  const maxIndex = Math.max(
    0,
    banners.length - effectiveSlidesPerView
  );

  // ==========================================
  // ACTIVE INDEX MANAGEMENT
  // ==========================================

  useEffect(() => {
    setActiveIndex((current) =>
      Math.min(current, maxIndex)
    );
  }, [maxIndex]);

  // ==========================================
  // AUTOPLAY
  // ==========================================

  useEffect(() => {
    if (
      !isCarousel ||
      !autoplay ||
      isPaused ||
      banners.length <= effectiveSlidesPerView
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        if (current >= maxIndex) {
          return loop ? 0 : current;
        }

        return current + 1;
      });
    }, interval);

    return () => window.clearInterval(timer);
  }, [
    isCarousel,
    autoplay,
    isPaused,
    banners.length,
    effectiveSlidesPerView,
    maxIndex,
    loop,
    interval,
  ]);

  // ==========================================
  // NAVIGATION
  // ==========================================

  const goToPrevious = () => {
    setActiveIndex((current) => {
      if (current <= 0) {
        return loop ? maxIndex : 0;
      }

      return current - 1;
    });
  };

  const goToNext = () => {
    setActiveIndex((current) => {
      if (current >= maxIndex) {
        return loop ? 0 : maxIndex;
      }

      return current + 1;
    });
  };

  const goToSlide = (index) => {
    setActiveIndex(
      Math.min(Math.max(0, index), maxIndex)
    );
  };

  // ==========================================
  // DIMENSION SETTINGS
  // ==========================================

  const sectionWidth = getCssSize(
    getFirstValue(
      displaySettings.width,
      displaySettings.customWidth,
      '100%'
    ),
    '100%'
  );

  const sectionMaxWidth = getCssSize(
    getFirstValue(
      displaySettings.maxWidth,
      displaySettings.customMaxWidth,
      '1200px'
    ),
    '1200px'
  );

  const desktopHeight = getCssSize(
    getFirstValue(
      displaySettings.height,
      displaySettings.desktopHeight
    ),
    'auto'
  );

  const mobileHeight = getCssSize(
    getFirstValue(
      displaySettings.mobileHeight,
      displaySettings.heightMobile
    ),
    'auto'
  );

  // Rasio Desktop dan Mobile disimpan terpisah oleh editor.
  // Default Auto membuat gambar mengikuti dimensi aslinya.
  const desktopAspectRatio = getAspectRatioConfig(
    getFirstValue(
      displaySettings.aspectRatio,
      displaySettings.ratio,
      'auto'
    ),
    displaySettings.aspectRatioWidth,
    displaySettings.aspectRatioHeight
  );

  const mobileAspectRatio = getAspectRatioConfig(
    getFirstValue(
      displaySettings.mobileAspectRatio,
      displaySettings.mobileRatio,
      'auto'
    ),
    displaySettings.mobileAspectRatioWidth,
    displaySettings.mobileAspectRatioHeight
  );

  // ==========================================
  // IMAGE SETTINGS
  // ==========================================

  const imageFit =
    displaySettings.imageFit === 'contain'
      ? 'contain'
      : 'cover';

  const focusX = getFocusValue(
    getFirstValue(
      displaySettings.focalPointX,
      displaySettings.focusX,
      50
    )
  );

  const focusY = getFocusValue(
    getFirstValue(
      displaySettings.focalPointY,
      displaySettings.focusY,
      50
    )
  );

  // ==========================================
  // STYLE SETTINGS
  // ==========================================

  const borderRadius = getCssSize(
    getFirstValue(
      displaySettings.borderRadius,
      displaySettings.radius,
      12
    ),
    '12px'
  );

  const overlayEnabled =
    getFirstValue(
      displaySettings.overlayEnabled,
      displaySettings.overlay,
      true
    ) !== false;

  const overlayOpacity = getCssNumber(
    getFirstValue(
      displaySettings.overlayOpacity,
      0.35
    ),
    0.35,
    0,
    1
  );

  const overlayColor = getOverlayColor(
    getFirstValue(
      displaySettings.overlayColor,
      '#000000'
    ),
    overlayOpacity
  );

  // ==========================================
  // CONTENT SETTINGS
  // ==========================================

  const showBannerTitle =
    content?.showBannerTitle !== false;

  const showSectionHeading =
    content?.showSectionHeading !== false;

  const showButton = content?.showButton === true;

  const eyebrow = getText(content?.eyebrow);
  const headingTitle = getText(content?.title);
  const description = getText(content?.description);
  const buttonText = getText(content?.buttonText);

  const hasHeading =
    showSectionHeading &&
    Boolean(
      eyebrow ||
      headingTitle ||
      description
    );

  // ==========================================
  // ROOT STYLE
  // ==========================================

  const rootStyle = {
    width: sectionWidth,
    maxWidth: sectionMaxWidth,
    marginInline: 'auto',

    '--banner-height': desktopHeight,
    '--banner-mobile-height': mobileHeight,
    '--banner-ratio': desktopAspectRatio.value,
    '--banner-mobile-ratio': mobileAspectRatio.value,
    '--banner-radius': borderRadius,
    '--banner-gap': `${gap}px`,
    '--banner-duration': `${transitionDuration}ms`,
    '--banner-grid-columns': gridColumns,
    '--banner-image-fit': imageFit,
    '--banner-focus': `${focusX} ${focusY}`,
    '--banner-overlay': overlayEnabled
      ? overlayColor
      : 'transparent',
  };

  // ==========================================
  // RENDER BANNER CARD
  // ==========================================

  const renderBanner = (
    banner,
    index,
    className = ''
  ) => {
    if (!banner) {
      return null;
    }

    const desktopImage = getImageUrl(
      banner,
      'desktop'
    );

    const mobileImage = getImageUrl(
      banner,
      'mobile'
    );

    const title = getText(banner.title);

    const altText = getText(
      getFirstValue(
        banner.alt_text,
        banner.altText,
        title
      )
    );

    const targetUrl = getBannerTarget(banner);

    const isExternalLink =
      /^https?:\/\//i.test(targetUrl);

    const hasOverlayContent =
      (showBannerTitle && title) ||
      (showButton && buttonText && targetUrl);

    const imageContent = (
      <div
        className="lu-promo-banner__media"
        data-desktop-ratio-mode={desktopAspectRatio.mode}
        data-mobile-ratio-mode={mobileAspectRatio.mode}
      >
        <picture>
          {mobileImage ? (
            <source
              media="(max-width: 768px)"
              srcSet={mobileImage}
            />
          ) : null}

          <img
            src={desktopImage}
            alt={altText}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable="false"
          />
        </picture>

        {hasOverlayContent ? (
          <div className="lu-promo-banner__overlay">
            {showBannerTitle && title ? (
              <div className="lu-promo-banner__banner-title">
                {title}
              </div>
            ) : null}

            {showButton && buttonText && targetUrl ? (
              <span className="lu-promo-banner__button">
                {buttonText}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    );

    const cardKey =
      banner.id ||
      `${banner.title || 'banner'}-${index}`;

    return (
      <article
        className={`lu-promo-banner__card ${className}`}
        key={cardKey}
      >
        {targetUrl ? (
          <a
            className="lu-promo-banner__link"
            href={targetUrl}
            target={
              isExternalLink ? '_blank' : undefined
            }
            rel={
              isExternalLink
                ? 'noopener noreferrer'
                : undefined
            }
            aria-label={
              altText ||
              title ||
              'Buka banner promosi'
            }
          >
            {imageContent}
          </a>
        ) : (
          imageContent
        )}
      </article>
    );
  };

  // ==========================================
  // EMPTY STATE
  // ==========================================

  if (banners.length === 0) {
    if (!previewMode) {
      return null;
    }

    return (
      <section
        className="lu-promo-banner"
        style={rootStyle}
      >
        {hasHeading ? (
          <div className="lu-promo-banner__heading">
            {eyebrow ? (
              <p className="lu-promo-banner__eyebrow">
                {eyebrow}
              </p>
            ) : null}

            {headingTitle ? (
              <h2 className="lu-promo-banner__title">
                {headingTitle}
              </h2>
            ) : null}

            {description ? (
              <p className="lu-promo-banner__description">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="lu-promo-banner__empty">
          <span
            className="lu-promo-banner__empty-icon"
            aria-hidden="true"
          >
            ▧
          </span>

          <strong>
            Belum ada banner yang dipilih
          </strong>

          <span>
            Pilih banner dari Galeri Banner untuk
            menampilkannya di bagian ini.
          </span>
        </div>

        <style jsx>{`
          .lu-promo-banner {
            box-sizing: border-box;
            color: var(--section-text-color, #334155);
            padding: 12px 0;
          }

          .lu-promo-banner__heading {
            margin: 0 0 20px;
            text-align: var(--section-text-align, left);
          }

          .lu-promo-banner__eyebrow {
            color: var(--section-accent-color, #64748b);
            font-size: var(--section-eyebrow-size, 0.8rem);
            font-weight: 700;
            letter-spacing: 0.08em;
            margin: 0 0 8px;
            text-transform: uppercase;
          }

          .lu-promo-banner__title {
            color: var(--section-title-color, inherit);
            font-size: var(--section-title-size, clamp(1.5rem, 3vw, 2rem));
            font-weight: var(--section-title-weight, 700);
            line-height: 1.2;
            margin: 0;
          }

          .lu-promo-banner__description {
            color: var(--section-muted-color, #64748b);
            font-size: var(--section-body-size, 1rem);
            line-height: var(--section-line-height, 1.6);
            margin: 10px 0 0;
          }

          .lu-promo-banner__empty {
            align-items: center;
            background: var(--section-surface, #f8fafc);
            border: 1px dashed var(--section-border-color, #cbd5e1);
            border-radius: var(--banner-radius, 12px);
            color: var(--section-muted-color, #64748b);
            display: flex;
            flex-direction: column;
            gap: 8px;
            justify-content: center;
            min-height: 180px;
            padding: 28px 20px;
            text-align: center;
          }

          .lu-promo-banner__empty strong {
            color: var(--section-title-color, #334155);
            font-size: 0.95rem;
          }

          .lu-promo-banner__empty span {
            font-size: 0.85rem;
            line-height: 1.5;
          }

          .lu-promo-banner__empty-icon {
            font-size: 2rem !important;
            line-height: 1;
          }
        `}</style>
      </section>
    );
  }

  // ==========================================
  // VISIBLE BANNERS
  // ==========================================

  const visibleBanners =
    displayVariant === 'single'
      ? banners.slice(0, 1)
      : banners;

  // ==========================================
  // SECTION HEADING
  // ==========================================

  const renderHeading = () => {
    if (!hasHeading) {
      return null;
    }

    return (
      <div className="lu-promo-banner__heading">
        {eyebrow ? (
          <p className="lu-promo-banner__eyebrow">
            {eyebrow}
          </p>
        ) : null}

        {headingTitle ? (
          <h2 className="lu-promo-banner__title">
            {headingTitle}
          </h2>
        ) : null}

        {description ? (
          <p className="lu-promo-banner__description">
            {description}
          </p>
        ) : null}
      </div>
    );
  };

  // ==========================================
  // SLIDER CONTROLS
  // ==========================================

  const renderSliderControls = () => {
    if (
      !isCarousel ||
      banners.length <= effectiveSlidesPerView
    ) {
      return null;
    }

    const dotCount = maxIndex + 1;

    return (
      <div className="lu-promo-banner__controls">
        {showArrows ? (
          <button
            type="button"
            className="lu-promo-banner__arrow lu-promo-banner__arrow--previous"
            onClick={goToPrevious}
            aria-label="Banner sebelumnya"
          >
            ‹
          </button>
        ) : null}

        {showPagination ? (
          <div
            className="lu-promo-banner__pagination"
            aria-label="Navigasi banner"
          >
            {Array.from({
              length: dotCount,
            }).map((_, index) => (
              <button
                key={`banner-dot-${index}`}
                type="button"
                className={`lu-promo-banner__dot ${
                  index === activeIndex
                    ? 'lu-promo-banner__dot--active'
                    : ''
                }`}
                onClick={() => goToSlide(index)}
                aria-label={`Tampilkan banner ${index + 1}`}
                aria-current={
                  index === activeIndex
                    ? 'true'
                    : undefined
                }
              />
            ))}
          </div>
        ) : null}

        {showArrows ? (
          <button
            type="button"
            className="lu-promo-banner__arrow lu-promo-banner__arrow--next"
            onClick={goToNext}
            aria-label="Banner berikutnya"
          >
            ›
          </button>
        ) : null}
      </div>
    );
  };

  // ==========================================
  // SLIDER
  // ==========================================

  const renderSlider = () => {
    const slideWidth = `calc(
      (100% - ${
        gap * (slidesPerView - 1)
      }px) / ${slidesPerView}
    )`;

    // Track memiliki lebar penuh viewport.
    // Jarak setiap slide = lebar slide + gap.
    const translatePercent =
      activeIndex * (100 / slidesPerView);

    const translateGap =
      activeIndex * (gap / slidesPerView);

    const trackStyle = {
      '--banner-slide-width': slideWidth,
      gap: `${gap}px`,
      transitionDuration: `${transitionDuration}ms`,
      transform: `translateX(calc(-${translatePercent}% - ${translateGap}px))`,
    };

    // Fade menampilkan satu banner setiap saat.
    if (transitionType === 'fade') {
      return (
        <div className="lu-promo-banner__fade-stage">
          {renderBanner(
            banners[activeIndex],
            activeIndex,
            'lu-promo-banner__fade-card'
          )}
        </div>
      );
    }

    return (
      <div className="lu-promo-banner__viewport">
        <div
          className="lu-promo-banner__track"
          style={trackStyle}
        >
          {banners.map((banner, index) =>
            renderBanner(
              banner,
              index,
              'lu-promo-banner__slide'
            )
          )}
        </div>
      </div>
    );
  };

  // ==========================================
  // COVERFLOW
  // ==========================================

  const renderCoverflow = () => {
    const coverflowWidth = '78%';

    const trackStyle = {
      '--banner-coverflow-width': coverflowWidth,
      gap: `${gap}px`,
      transitionDuration: `${transitionDuration}ms`,

      transform: `translateX(calc(
        (100% - ${coverflowWidth}) / 2 -
        ${activeIndex * 78}% -
        ${activeIndex * gap}px
      ))`,
    };

    return (
      <>
        <div className="lu-promo-banner__viewport lu-promo-banner__coverflow-viewport">
          <div
            className="lu-promo-banner__coverflow-track"
            style={trackStyle}
          >
            {banners.map((banner, index) => (
              <div
                className={`lu-promo-banner__coverflow-item ${
                  index === activeIndex
                    ? 'lu-promo-banner__coverflow-item--active'
                    : ''
                }`}
                key={
                  banner.id ||
                  `coverflow-${index}`
                }
              >
                {renderBanner(banner, index)}
              </div>
            ))}
          </div>
        </div>

        {banners.length > 1 && showArrows ? (
          <div className="lu-promo-banner__coverflow-controls">
            <button
              type="button"
              className="lu-promo-banner__arrow"
              onClick={goToPrevious}
              aria-label="Banner sebelumnya"
            >
              ‹
            </button>

            <button
              type="button"
              className="lu-promo-banner__arrow"
              onClick={goToNext}
              aria-label="Banner berikutnya"
            >
              ›
            </button>
          </div>
        ) : null}

        {showPagination && banners.length > 1 ? (
          <div className="lu-promo-banner__pagination lu-promo-banner__coverflow-pagination">
            {Array.from({
              length: banners.length,
            }).map((_, index) => (
              <button
                key={`coverflow-dot-${index}`}
                type="button"
                className={`lu-promo-banner__dot ${
                  index === activeIndex
                    ? 'lu-promo-banner__dot--active'
                    : ''
                }`}
                onClick={() => goToSlide(index)}
                aria-label={`Tampilkan banner ${index + 1}`}
                aria-current={
                  index === activeIndex
                    ? 'true'
                    : undefined
                }
              />
            ))}
          </div>
        ) : null}
      </>
    );
  };

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <section
      className={`lu-promo-banner lu-promo-banner--${displayVariant}`}
      style={rootStyle}
      onMouseEnter={() => {
        if (pauseOnHover) {
          setIsPaused(true);
        }
      }}
      onMouseLeave={() => {
        if (pauseOnHover) {
          setIsPaused(false);
        }
      }}
      aria-label={headingTitle || 'Banner promosi'}
    >
      {renderHeading()}

      {/* SINGLE */}

      {displayVariant === 'single' ? (
        <div className="lu-promo-banner__single">
          {renderBanner(visibleBanners[0], 0)}
        </div>
      ) : null}

      {/* SLIDER / PROMO SLIDE */}

      {displayVariant === 'slider' ||
      displayVariant === 'promo-slide' ? (
        <div className="lu-promo-banner__carousel">
          {renderSlider()}
          {renderSliderControls()}
        </div>
      ) : null}

      {/* COVERFLOW */}

      {displayVariant === 'coverflow' ? (
        <div className="lu-promo-banner__carousel">
          {renderCoverflow()}
        </div>
      ) : null}

      {/* GRID */}

      {displayVariant === 'grid' ? (
        <div className="lu-promo-banner__grid">
          {banners.map((banner, index) =>
            renderBanner(banner, index)
          )}
        </div>
      ) : null}

      {/* STRIP */}

      {displayVariant === 'strip' ? (
        <div className="lu-promo-banner__strip">
          {banners.map((banner, index) =>
            renderBanner(banner, index)
          )}
        </div>
      ) : null}

      {/* ======================================
          COMPONENT STYLES
      ====================================== */}

      <style jsx>{`
        .lu-promo-banner {
          box-sizing: border-box;
          color: var(--section-text-color, #334155);
          padding: 12px 0;
          position: relative;
        }

        .lu-promo-banner *,
        .lu-promo-banner *::before,
        .lu-promo-banner *::after {
          box-sizing: border-box;
        }

        .lu-promo-banner__heading {
          margin: 0 0 20px;
          text-align: var(--section-text-align, left);
        }

        .lu-promo-banner__eyebrow {
          color: var(--section-accent-color, #64748b);
          font-size: var(--section-eyebrow-size, 0.8rem);
          font-weight: 700;
          letter-spacing: 0.08em;
          margin: 0 0 8px;
          text-transform: uppercase;
        }

        .lu-promo-banner__title {
          color: var(--section-title-color, inherit);
          font-size: var(--section-title-size, clamp(1.5rem, 3vw, 2rem));
          font-weight: var(--section-title-weight, 700);
          line-height: 1.2;
          margin: 0;
        }

        .lu-promo-banner__description {
          color: var(--section-muted-color, #64748b);
          font-size: var(--section-body-size, 1rem);
          line-height: var(--section-line-height, 1.6);
          margin: 10px 0 0;
        }

        .lu-promo-banner__single,
        .lu-promo-banner__carousel {
          min-width: 0;
          position: relative;
          width: 100%;
        }

        .lu-promo-banner__card {
          min-width: 0;
          overflow: hidden;
          position: relative;
          width: 100%;
        }

        .lu-promo-banner__link {
          color: inherit;
          display: block;
          outline-offset: 4px;
          text-decoration: none;
          width: 100%;
        }

        .lu-promo-banner__media {
          aspect-ratio: var(--banner-ratio, auto);
          background: var(--section-surface, #f1f5f9);
          border-radius: var(--banner-radius, 12px);
          height: var(--banner-height, auto);
          overflow: hidden;
          position: relative;
          width: 100%;
        }

        .lu-promo-banner__media picture {
          display: block;
          height: 100%;
          width: 100%;
        }

        .lu-promo-banner__media img {
          display: block;
          height: 100%;
          object-fit: var(--banner-image-fit, cover);
          object-position: var(--banner-focus, center);
          transition: transform 400ms ease;
          width: 100%;
        }

        /*
         * Auto Desktop:
         * Lepaskan tinggi dan rasio paksa agar gambar mengalir sesuai
         * ukuran intrinsiknya. Ini mencegah ruang kosong pada banner lebar.
         */
        .lu-promo-banner__media[data-desktop-ratio-mode='auto'] {
          aspect-ratio: auto;
        }

        .lu-promo-banner__media[data-desktop-ratio-mode='auto'] picture {
          height: auto;
        }

        .lu-promo-banner__media[data-desktop-ratio-mode='auto'] img {
          height: auto;
        }

        .lu-promo-banner__link:hover .lu-promo-banner__media img {
          transform: scale(1.025);
        }

        .lu-promo-banner__overlay {
          align-items: flex-start;
          background: var(--banner-overlay, transparent);
          bottom: 0;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 10px;
          justify-content: flex-end;
          left: 0;
          padding: clamp(14px, 3vw, 28px);
          pointer-events: none;
          position: absolute;
          right: 0;
          top: 0;
        }

        .lu-promo-banner__banner-title {
          color: #ffffff;
          font-size: clamp(1rem, 2.5vw, 1.65rem);
          font-weight: 700;
          line-height: 1.25;
          max-width: min(100%, 680px);
          overflow-wrap: anywhere;
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
        }

        .lu-promo-banner__button {
          align-items: center;
          background: var(--section-button-background, #ffffff);
          border: 1px solid var(--section-border-color, transparent);
          border-radius: 999px;
          color: var(--section-button-text, #1e293b);
          display: inline-flex;
          font-size: 0.875rem;
          font-weight: 700;
          justify-content: center;
          line-height: 1.2;
          min-height: 38px;
          padding: 9px 17px;
          text-align: center;
        }

        /* SLIDER */

        .lu-promo-banner__viewport {
          overflow: hidden;
          position: relative;
          width: 100%;
        }

        .lu-promo-banner__track {
          align-items: stretch;
          display: flex;
          gap: var(--banner-gap, 12px);
          transition-property: transform;
          transition-timing-function: ease;
          will-change: transform;
          width: 100%;
        }

        .lu-promo-banner__slide {
          flex: 0 0 var(--banner-slide-width, 100%);
          min-width: 0;
        }

        /* FADE */

        .lu-promo-banner__fade-stage {
          position: relative;
          width: 100%;
        }

        .lu-promo-banner__fade-card {
          animation: luBannerFadeIn var(--banner-duration, 450ms) ease both;
        }

        @keyframes luBannerFadeIn {
          from {
            opacity: 0.25;
          }

          to {
            opacity: 1;
          }
        }

        /* SLIDER CONTROLS */

        .lu-promo-banner__controls {
          align-items: center;
          display: flex;
          gap: 14px;
          justify-content: center;
          margin-top: 14px;
          min-height: 34px;
        }

        .lu-promo-banner__arrow {
          align-items: center;
          background: var(--section-surface, #ffffff);
          border: 1px solid var(--section-border-color, #e2e8f0);
          border-radius: 50%;
          color: var(--section-title-color, #334155);
          cursor: pointer;
          display: inline-flex;
          flex: 0 0 34px;
          font-family: inherit;
          font-size: 1.5rem;
          height: 34px;
          justify-content: center;
          line-height: 1;
          padding: 0 0 3px;
          transition:
            background 180ms ease,
            border-color 180ms ease,
            transform 180ms ease;
          width: 34px;
        }

        .lu-promo-banner__arrow:hover {
          background: var(--section-accent-color, #e2e8f0);
          border-color: var(--section-accent-color, #cbd5e1);
          transform: scale(1.05);
        }

        .lu-promo-banner__pagination {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          justify-content: center;
        }

        .lu-promo-banner__dot {
          background: var(--section-border-color, #cbd5e1);
          border: 0;
          border-radius: 999px;
          cursor: pointer;
          height: 8px;
          padding: 0;
          transition:
            background 180ms ease,
            width 180ms ease;
          width: 8px;
        }

        .lu-promo-banner__dot--active {
          background: var(--section-accent-color, #64748b);
          width: 22px;
        }

        /* COVERFLOW */

        .lu-promo-banner__coverflow-viewport {
          overflow: hidden;
          padding: 8px 0;
        }

        .lu-promo-banner__coverflow-track {
          align-items: center;
          display: flex;
          gap: var(--banner-gap, 12px);
          transition-property: transform;
          transition-timing-function: ease;
          will-change: transform;
          width: 100%;
        }

        .lu-promo-banner__coverflow-item {
          flex: 0 0 var(--banner-coverflow-width, 78%);
          min-width: 0;
          opacity: 0.62;
          transform: scale(0.91);
          transition:
            opacity 350ms ease,
            transform 350ms ease;
        }

        .lu-promo-banner__coverflow-item--active {
          opacity: 1;
          transform: scale(1);
        }

        .lu-promo-banner__coverflow-controls {
          align-items: center;
          display: flex;
          gap: 10px;
          justify-content: center;
          margin-top: 12px;
        }

        .lu-promo-banner__coverflow-controls .lu-promo-banner__arrow {
          flex-basis: 36px;
          height: 36px;
          width: 36px;
        }

        .lu-promo-banner__coverflow-pagination {
          margin-top: 12px;
        }

        /* GRID */

        .lu-promo-banner__grid {
          display: grid;
          gap: var(--banner-gap, 12px);
          grid-template-columns: repeat(
            var(--banner-grid-columns, 3),
            minmax(0, 1fr)
          );
        }

        /* STRIP */

        .lu-promo-banner__strip {
          display: flex;
          gap: var(--banner-gap, 12px);
          overflow-x: auto;
          overscroll-behavior-x: contain;
          padding: 2px 2px 12px;
          scroll-padding-inline: 2px;
          scroll-snap-type: x mandatory;
          scrollbar-width: thin;
          width: 100%;
        }

        .lu-promo-banner__strip .lu-promo-banner__card {
          flex: 0 0 min(78%, 380px);
          scroll-snap-align: start;
        }

        .lu-promo-banner__strip .lu-promo-banner__media {
          height: auto;
        }

        /* TABLET DAN MOBILE */

        @media (max-width: 768px) {
          .lu-promo-banner__heading {
            margin-bottom: 15px;
          }

          .lu-promo-banner__media {
            aspect-ratio: var(--banner-mobile-ratio, var(--banner-ratio, auto));
            height: var(--banner-mobile-height, var(--banner-height, auto));
          }

          /*
           * Menangani kondisi Desktop Auto + Mobile preset/custom.
           * Selector ini juga mengalahkan deklarasi Auto Desktop di atas.
           */
          .lu-promo-banner__media:not([data-mobile-ratio-mode='auto']) {
            aspect-ratio: var(--banner-mobile-ratio, var(--banner-ratio, auto));
          }

          /* Auto Mobile menggunakan rasio intrinsik sumber gambar mobile. */
          .lu-promo-banner__media[data-mobile-ratio-mode='auto'] {
            aspect-ratio: auto;
          }

          .lu-promo-banner__media[data-mobile-ratio-mode='auto'] picture {
            height: auto;
          }

          .lu-promo-banner__media[data-mobile-ratio-mode='auto'] img {
            height: auto;
          }

          /*
           * Jika Desktop Auto tetapi Mobile memakai preset/custom,
           * aturan ini mengembalikan gambar ke mode memenuhi rasio Mobile.
           */
          .lu-promo-banner__media:not([data-mobile-ratio-mode='auto']) picture {
            height: 100%;
          }

          .lu-promo-banner__media:not([data-mobile-ratio-mode='auto']) img {
            height: 100%;
          }

          .lu-promo-banner__grid {
            grid-template-columns: repeat(
              min(var(--banner-grid-columns, 2), 2),
              minmax(0, 1fr)
            );
          }

          .lu-promo-banner__overlay {
            padding: 14px;
          }

          .lu-promo-banner__banner-title {
            font-size: clamp(0.95rem, 4vw, 1.25rem);
          }

          .lu-promo-banner__button {
            font-size: 0.8rem;
            min-height: 34px;
            padding: 8px 13px;
          }
        }

        /* MOBILE */

        @media (max-width: 480px) {
          .lu-promo-banner__grid {
            grid-template-columns: 1fr;
          }

          .lu-promo-banner__controls {
            gap: 10px;
            margin-top: 10px;
          }

          .lu-promo-banner__strip .lu-promo-banner__card {
            flex-basis: 86%;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .lu-promo-banner__media img,
          .lu-promo-banner__track,
          .lu-promo-banner__coverflow-track,
          .lu-promo-banner__coverflow-item,
          .lu-promo-banner__dot,
          .lu-promo-banner__arrow {
            animation: none !important;
            scroll-behavior: auto !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default PromoBannerSection;
