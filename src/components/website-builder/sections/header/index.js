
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
  return Object.prototype.hasOwnProperty.call(
    object,
    key
  );
}

function firstText(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return '';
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

  if (!url) return '';

  // Anchor pada halaman yang sama.
  if (/^#[a-zA-Z0-9_-]+$/.test(url)) {
    return url;
  }

  // Relative path.
  if (
    /^\/(?!\/)/.test(url) ||
    /^\.\.?\//
      .test(url) ||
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
 * target section dapat berupa instanceId atau type.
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
 * Tidak lagi membuat menu otomatis dari judul section.
 *
 * Dengan begitu, pemilik usaha bisa mengatur sendiri
 * label dan tujuan setiap menu melalui editor.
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
  // VARIANT
  // ========================================

  const variant = resolveVariant(
    section.variantId ||
    section.presetId
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showLogo = content.showLogo !== false;

  const showBusinessName =
    content.showBusinessName !== false;

  const showTagline =
    content.showTagline !== false;

  const showButton =
    content.showButton !== false;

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
        content.businessName,
        content.logoText
      )
    : '';

  const tagline = showTagline
    ? firstText(content.tagline)
    : '';

  const logo = showLogo
    ? getBrandLogo(content)
    : '';

  const logoAlt = firstText(
    content.logoAlt,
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
    content,
    designConfig
  );

  const navigationLabel = firstText(
    content.navigationLabel,
    'Navigasi utama'
  );

  // ID navigasi dibedakan berdasarkan instance Header.
  const safeInstanceId = String(
    section.instanceId || 'main'
  ).replace(/[^a-zA-Z0-9_-]/g, '-');

  const navigationId = `header-navigation-${safeInstanceId}`;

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
    content,
    'whatsappNumber'
  );

  const whatsappNumber = hasCustomWhatsApp
    ? firstText(content.whatsappNumber)
    : firstText(
        business.whatsapp_number,
        business.whatsappNumber
      );

  const whatsappMessage = firstText(
    content.whatsappMessage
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
        content.buttonText,
        content.ctaText
      )
    : '';

  const customButtonUrl = safeLinkUrl(
    content.buttonUrl ||
    content.ctaUrl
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
      data-header-variant={variant}
      data-header-instance={
        section.instanceId || undefined
      }
    >
      <div className={styles.container}>
        {/* BRAND */}

        {showBrand ? (
          <a
            href="#top"
            className={styles.brand}
            aria-label={
              businessName ||
              firstText(content.homeLabel, 'Beranda')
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
                  <strong>{businessName}</strong>
                ) : null}

                {tagline ? (
                  <small>{tagline}</small>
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
          aria-label={navigationLabel}
          onKeyDown={handleNavigationKeyDown}
        >
          {navigation.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={styles.navLink}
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
              onClick={closeMenu}
            >
              {buttonText}

              <ArrowUpRight
                size={16}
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
          >
            {buttonText}

            <ArrowUpRight
              size={16}
              aria-hidden="true"
            />
          </a>
        ) : null}

        {/* MOBILE MENU BUTTON */}

        {hasMobileMenu ? (
          <button
            type="button"
            className={styles.menuButton}
            aria-label={
              menuOpen
                ? firstText(
                    content.closeMenuLabel,
                    'Tutup navigasi'
                  )
                : firstText(
                    content.openMenuLabel,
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
