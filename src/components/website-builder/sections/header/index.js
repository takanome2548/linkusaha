'use client';

import { useState } from 'react';
import {
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';

import styles from './header.module.css';

import {
  getImage,
  getStorageImageUrl,
  getWhatsAppUrl,
} from '@/components/website-builder/shared/website-helpers';

import {
  getOrderedSections,
} from '@/lib/website-builder/preset-engine';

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
    Object.prototype.hasOwnProperty.call(
      object,
      key
    )
  );
}

function firstText(...values) {
  for (const value of values) {
    if (
      typeof value === 'string' &&
      value.trim()
    ) {
      return value.trim();
    }
  }

  return '';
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
 * Style utama header.
 */
function getHeaderStyle(styleConfig) {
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
 * Style area brand.
 */
function getBrandStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
}

/**
 * Style nama usaha.
 */
function getBusinessNameStyle(styleConfig) {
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
 * Style tagline.
 */
function getTaglineStyle(styleConfig) {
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

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

/**
 * Style navigasi.
 */
function getNavigationStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
}

/**
 * Style setiap link navigasi.
 */
function getNavigationLinkStyle(styleConfig) {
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

      letterSpacing: {
        property: 'letterSpacing',
        value: 'var(--section-letter-spacing)',
      },
    }
  );
}

// ==========================================
// CTA STYLE HELPERS
// ==========================================

/**
 * Style tombol CTA desktop dan mobile.
 */
function getCtaStyle(styleConfig) {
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
 * Style ikon CTA.
 *
 * Warna mengikuti warna teks tombol.
 */
function getCtaIconStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      buttonText: {
        property: 'color',
        value: 'var(--section-button-text)',
      },
    }
  );
}

// ==========================================
// MOBILE MENU STYLE HELPERS
// ==========================================

/**
 * Style tombol buka/tutup navigasi mobile.
 */
function getMenuButtonStyle(styleConfig) {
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
    }
  );
}

// ==========================================
// URL HELPERS
// ==========================================

/**
 * Memvalidasi URL navigasi dan tombol.
 *
 * Mendukung:
 * - https://
 * - http://
 * - mailto:
 * - tel:
 * - #anchor
 * - relative path
 *
 * Menolak javascript:, data:, dan protokol berbahaya lainnya.
 */
function safeLinkUrl(value) {
  const url = firstText(value);

  if (!url) {
    return '';
  }

  // Anchor pada halaman yang sama.
  if (/^#[a-zA-Z0-9_-]+$/.test(url)) {
    return url;
  }

  // Relative path.
  if (
    /^\/(?!\/)/.test(url) ||
    /^\.\.?\//.test(url) ||
    /^\?/.test(url)
  ) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (
      [
        'https:',
        'http:',
        'mailto:',
        'tel:',
      ].includes(parsed.protocol)
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Menentukan apakah sebuah URL perlu dibuka
 * pada tab baru.
 */
function isExternalHttpUrl(value) {
  return /^https?:\/\//i.test(
    String(value || '').trim()
  );
}

// ==========================================
// VARIANT HELPERS
// ==========================================

function resolveVariant(variantId = '') {
  const id = String(variantId).toLowerCase();

  const supportedVariants = [
    'clean',
    'floating',
    'classic',
    'overlay',
    'gaming-dark',
  ];

  return supportedVariants.includes(id)
    ? id
    : 'clean';
}

// ==========================================
// NAVIGATION HELPERS
// ==========================================

/**
 * Mengambil section yang benar-benar tersedia
 * dan terlihat pada website.
 *
 * Section tersembunyi tidak boleh menjadi target menu.
 */
function getAvailableSections(designConfig = {}) {
  const sections = getOrderedSections(
    designConfig,
    {
      includeHidden: false,
    }
  );

  if (!Array.isArray(sections)) {
    return [];
  }

  return sections.filter((section) => {
    return (
      isObject(section) &&
      section.visible !== false &&
      section.instanceId &&
      section.type &&
      section.type !== 'header' &&
      section.type !== 'footer'
    );
  });
}

/**
 * Mengambil target navigasi dari konfigurasi.
 *
 * Struktur yang didukung:
 *
 * {
 *   id,
 *   label,
 *   href
 * }
 *
 * atau:
 *
 * {
 *   label,
 *   sectionId
 * }
 *
 * atau:
 *
 * {
 *   title,
 *   url
 * }
 *
 * Target section dapat berupa instanceId atau type.
 */
function getNavigationTarget(item, availableSections) {
  if (!isObject(item)) {
    return '';
  }

  const explicitHref = safeLinkUrl(
    firstText(item.href, item.url)
  );

  if (explicitHref) {
    return explicitHref;
  }

  const sectionReference = firstText(
    item.sectionInstanceId,
    item.targetSectionId,
    item.sectionId,
    item.target
  );

  if (!sectionReference) {
    return '';
  }

  const targetSection = availableSections.find(
    (section) => {
      return (
        String(section.instanceId) === sectionReference ||
        String(section.type) === sectionReference
      );
    }
  );

  if (!targetSection) {
    return '';
  }

  return `#section-${targetSection.instanceId}`;
}

/**
 * Mengambil daftar navigasi berdasarkan konten Header.
 *
 * content.navigation merupakan sumber utama.
 * Tidak membuat menu otomatis dari judul section.
 */
function getNavigation(content, designConfig) {
  const configuredNavigation = Array.isArray(
    content?.navigation
  )
    ? content.navigation
    : [];

  if (!configuredNavigation.length) {
    return [];
  }

  const availableSections = getAvailableSections(
    designConfig
  );

  const usedIds = new Set();

  return configuredNavigation
    .map((item, index) => {
      if (!isObject(item)) {
        return null;
      }

      const label = firstText(
        item.label,
        item.title,
        item.name,
        item.value
      );

      const href = getNavigationTarget(
        item,
        availableSections
      );

      if (!label || !href) {
        return null;
      }

      const id =
        firstText(item.id, item._id) ||
        `navigation-${index + 1}`;

      if (usedIds.has(id)) {
        return null;
      }

      usedIds.add(id);

      return {
        id,
        label,
        href,
        external: isExternalHttpUrl(href),
      };
    })
    .filter(Boolean);
}

// ==========================================
// BRAND HELPERS
// ==========================================

function getBrandLogo(content) {
  const logoSource = getImage(content.logo);

  if (!logoSource) {
    return '';
  }

  return getStorageImageUrl(logoSource) || '';
}

// ==========================================
// HEADER SECTION
// ==========================================

export default function HeaderSection({
  section = {},
  content = {},
  business = {},
  designConfig = {},
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  // ========================================
  // SAFE DATA
  // ========================================

  const safeSection = isObject(section)
    ? section
    : {};

  const safeContent = isObject(content)
    ? content
    : {};

  const safeBusiness = isObject(business)
    ? business
    : {};

  const safeDesignConfig = isObject(designConfig)
    ? designConfig
    : {};

  // ========================================
  // SECTION STYLE
  // ========================================

  const sectionStyle = getSectionStyle(
    safeSection
  );

  const headerStyle = getHeaderStyle(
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
  // DISPLAY SETTINGS
  // ========================================

  const showLogo =
    safeContent.showLogo !== false;

  const showBusinessName =
    safeContent.showBusinessName !== false;

  const showTagline =
    safeContent.showTagline !== false;

  const showButton =
    safeContent.showButton !== false;

  // ========================================
  // BRAND CONTENT
  // ========================================

  /**
   * Konten Header menjadi sumber utama.
   *
   * Tidak menggunakan fallback Nama Usaha,
   * business.name, atau business.tagline.
   *
   * Nilai yang sudah dikosongkan pemilik
   * harus tetap kosong.
   */
  const businessName = showBusinessName
    ? firstText(
        safeContent.businessName,
        safeContent.logoText
      )
    : '';

  const tagline = showTagline
    ? firstText(safeContent.tagline)
    : '';

  const logo = showLogo
    ? getBrandLogo(safeContent)
    : '';

  const logoAlt = firstText(
    safeContent.logoAlt,
    businessName
  );

  const showBrandText = Boolean(
    businessName || tagline
  );

  const showBrand = Boolean(
    logo || showBrandText
  );

  // ========================================
  // NAVIGATION
  // ========================================

  const navigation = getNavigation(
    safeContent,
    safeDesignConfig
  );

  const navigationLabel = firstText(
    safeContent.navigationLabel,
    'Navigasi utama'
  );

  // ID navigasi dibedakan berdasarkan instance Header.
  const safeInstanceId = String(
    safeSection.instanceId || 'main'
  ).replace(/[^a-zA-Z0-9_-]/g, '-');

  const navigationId =
    `header-navigation-${safeInstanceId}`;

  // ========================================
  // WHATSAPP
  // ========================================

  /**
   * whatsappNumber bukan field default pada Header.
   *
   * Apabila nomor pernah dikonfigurasi secara eksplisit,
   * nilai section digunakan sebagai sumber utama,
   * termasuk ketika nilainya dikosongkan.
   *
   * Jika belum diatur pada Header, gunakan kontak bisnis.
   */
  const hasCustomWhatsApp = hasOwn(
    safeContent,
    'whatsappNumber'
  );

  const whatsappNumber = hasCustomWhatsApp
    ? firstText(safeContent.whatsappNumber)
    : firstText(
        safeBusiness.whatsapp_number,
        safeBusiness.whatsappNumber
      );

  const whatsappMessage = firstText(
    safeContent.whatsappMessage
  );

  const whatsappUrl = whatsappNumber
    ? getWhatsAppUrl(
        whatsappNumber,
        whatsappMessage
      )
    : '';

  // ========================================
  // CTA
  // ========================================

  const buttonText = showButton
    ? firstText(
        safeContent.buttonText,
        safeContent.ctaText
      )
    : '';

  const customButtonUrl = safeLinkUrl(
    safeContent.buttonUrl ||
    safeContent.ctaUrl
  );

  const buttonUrl =
    customButtonUrl ||
    whatsappUrl;

  const showCta = Boolean(
    showButton &&
    buttonText &&
    buttonUrl
  );

  const ctaExternal = isExternalHttpUrl(
    buttonUrl
  );

  // ========================================
  // MOBILE NAVIGATION
  // ========================================

  const hasMobileMenu = Boolean(
    navigation.length > 0 ||
    showCta
  );

  const variantClass =
    styles[variant] || styles.clean;

  // ========================================
  // EVENT HANDLERS
  // ========================================

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleNavigationKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <header
      className={`${styles.header} ${variantClass}`}
      style={headerStyle}
      data-header-variant={variant}
      data-header-instance={
        safeSection.instanceId || undefined
      }
    >
      <div className={styles.container}>
        {/* BRAND */}

        {showBrand ? (
          <a
            href="#top"
            className={styles.brand}
            style={getBrandStyle(sectionStyle)}
            aria-label={
              businessName ||
              firstText(
                safeContent.homeLabel,
                'Beranda'
              )
            }
            onClick={closeMenu}
          >
            {logo ? (
              <img
                src={logo}
                alt={logoAlt}
                className={styles.logo}
              />
            ) : null}

            {showBrandText ? (
              <span className={styles.brandText}>
                {businessName ? (
                  <strong
                    style={getBusinessNameStyle(
                      sectionStyle
                    )}
                  >
                    {businessName}
                  </strong>
                ) : null}

                {tagline ? (
                  <small
                    style={getTaglineStyle(
                      sectionStyle
                    )}
                  >
                    {tagline}
                  </small>
                ) : null}
              </span>
            ) : null}
          </a>
        ) : null}

        {/* NAVIGATION */}

        <nav
          id={navigationId}
          className={[
            styles.navigation,
            menuOpen ? styles.navigationOpen : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={getNavigationStyle(sectionStyle)}
          aria-label={navigationLabel}
          onKeyDown={handleNavigationKeyDown}
        >
          {navigation.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={styles.navLink}
              style={getNavigationLinkStyle(
                sectionStyle
              )}
              target={
                item.external
                  ? '_blank'
                  : undefined
              }
              rel={
                item.external
                  ? 'noopener noreferrer'
                  : undefined
              }
              onClick={closeMenu}
            >
              {item.label}
            </a>
          ))}

          {/* MOBILE CTA */}

          {showCta ? (
            <a
              href={buttonUrl}
              target={
                ctaExternal
                  ? '_blank'
                  : undefined
              }
              rel={
                ctaExternal
                  ? 'noopener noreferrer'
                  : undefined
              }
              className={styles.mobileCta}
              style={getCtaStyle(sectionStyle)}
              onClick={closeMenu}
            >
              {buttonText}

              <ArrowUpRight
                size={16}
                style={getCtaIconStyle(sectionStyle)}
                aria-hidden="true"
              />
            </a>
          ) : null}
        </nav>

        {/* DESKTOP CTA */}

        {showCta ? (
          <a
            href={buttonUrl}
            target={
              ctaExternal
                ? '_blank'
                : undefined
            }
            rel={
              ctaExternal
                ? 'noopener noreferrer'
                : undefined
            }
            className={styles.desktopCta}
            style={getCtaStyle(sectionStyle)}
          >
            {buttonText}

            <ArrowUpRight
              size={16}
              style={getCtaIconStyle(sectionStyle)}
              aria-hidden="true"
            />
          </a>
        ) : null}

        {/* MOBILE MENU BUTTON */}

        {hasMobileMenu ? (
          <button
            type="button"
            className={styles.menuButton}
            style={getMenuButtonStyle(sectionStyle)}
            aria-label={
              menuOpen
                ? firstText(
                    safeContent.closeMenuLabel,
                    'Tutup navigasi'
                  )
                : firstText(
                    safeContent.openMenuLabel,
                    'Buka navigasi'
                  )
            }
            aria-expanded={menuOpen}
            aria-controls={navigationId}
            onClick={() => {
              setMenuOpen((value) => !value);
            }}
          >
            {menuOpen ? (
              <X
                size={22}
                aria-hidden="true"
              />
            ) : (
              <Menu
                size={22}
                aria-hidden="true"
              />
            )}
          </button>
        ) : null}
      </div>
    </header>
  );
}