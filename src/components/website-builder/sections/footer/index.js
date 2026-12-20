'use client';

import {
  Instagram,
  Facebook,
  ExternalLink,
  ArrowUp,
} from 'lucide-react';

import { readText } from '../../shared/website-helpers';

import styles from './footer.module.css';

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
// FOOTER STYLE HELPERS
// ==========================================

/**
 * Style utama footer.
 */
function getFooterStyle(styleConfig) {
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

      textAlign: {
        property: 'textAlign',
        value: 'var(--section-text-align)',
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
 * Style deskripsi footer.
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
// FOOTER COLUMN STYLE HELPERS
// ==========================================

/**
 * Style setiap kolom footer.
 */
function getColumnStyle(styleConfig) {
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

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },
    }
  );
}

/**
 * Style judul kolom.
 */
function getColumnTitleStyle(styleConfig) {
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
 * Style daftar tautan.
 */
function getLinkListStyle(styleConfig) {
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
 * Style setiap tautan footer.
 */
function getFooterLinkStyle(styleConfig) {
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

// ==========================================
// SOCIAL STYLE HELPERS
// ==========================================

/**
 * Style tautan media sosial.
 */
function getSocialLinkStyle(styleConfig) {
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

      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },
    }
  );
}

/**
 * Style ikon media sosial.
 */
function getSocialIconStyle(styleConfig) {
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

// ==========================================
// FOOTER BOTTOM STYLE HELPERS
// ==========================================

/**
 * Style area copyright dan tombol kembali ke atas.
 */
function getBottomStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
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
 * Style teks copyright.
 */
function getCopyrightStyle(styleConfig) {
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
 * Style tombol kembali ke atas.
 */
function getBackToTopStyle(styleConfig) {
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
 * Style ikon tombol kembali ke atas.
 */
function getBackToTopIconStyle(styleConfig) {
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
// CONTENT HELPERS
// ==========================================

/**
 * Field utama diprioritaskan.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Nilai kosong yang disengaja tidak diisi kembali dari alias.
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

  for (const key of aliases) {
    if (hasOwn(source, key)) {
      return readText(source[key]);
    }
  }

  return '';
}

// ==========================================
// VARIANT HELPERS
// ==========================================

/**
 * Pemetaan variant berdasarkan ID preset section catalog.
 *
 * footer-simple   -> minimal
 * footer-columns  -> columns
 * footer-centered -> centered
 */
function resolveVariant(variantId) {
  const value = String(variantId || '').toLowerCase();

  if (
    value === 'footer-centered' ||
    value === 'centered' ||
    value.includes('center')
  ) {
    return 'centered';
  }

  if (
    value === 'footer-simple' ||
    value === 'minimal' ||
    value.includes('minimal') ||
    value.includes('simple')
  ) {
    return 'minimal';
  }

  if (
    value === 'footer-columns' ||
    value === 'columns'
  ) {
    return 'columns';
  }

  return 'columns';
}

// ==========================================
// URL HELPERS
// ==========================================

function safeUrl(value) {
  const url = readText(value).trim();

  if (!url) {
    return '';
  }

  // Mendukung tautan anchor seperti #top dan #products.
  if (url.startsWith('#')) {
    return url;
  }

  // Mendukung path internal seperti /about dan /contact.
  // Protocol-relative URL seperti //example.com tidak diizinkan.
  if (url.startsWith('/') && !url.startsWith('//')) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (
      [
        'http:',
        'https:',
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

function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

// ==========================================
// SOCIAL HELPERS
// ==========================================

function getSocialIcon(platform) {
  const normalized = String(platform || '').toLowerCase();

  if (normalized.includes('instagram')) {
    return Instagram;
  }

  if (normalized.includes('facebook')) {
    return Facebook;
  }

  return ExternalLink;
}

function getSocialLinks(content, business) {
  let source;

  if (hasOwn(content, 'socialLinks')) {
    source = Array.isArray(content.socialLinks)
      ? content.socialLinks
      : [];
  } else if (hasOwn(content, 'social_links')) {
    source = Array.isArray(content.social_links)
      ? content.social_links
      : [];
  } else {
    source = Array.isArray(business?.socials)
      ? business.socials
      : [];
  }

  return source
    .filter((item) => isObject(item))
    .map((item, index) => {
      const platform = getConfiguredText(
        item,
        'platform',
        ['type', 'name']
      ).toLowerCase();

      const rawUrl = hasOwn(item, 'url')
        ? item.url
        : item.href;

      const url = safeUrl(rawUrl);

      // Social media harus menggunakan URL HTTP(S).
      if (!url || !isExternalUrl(url)) {
        return null;
      }

      const label = getConfiguredText(
        item,
        'label',
        ['name', 'platform']
      );

      return {
        id:
          item.id ||
          item._id ||
          `${platform || 'social'}-${index + 1}`,
        label,
        url,
        Icon: getSocialIcon(platform),
      };
    })
    .filter(Boolean);
}

// ==========================================
// FOOTER LINK HELPERS
// ==========================================

function getFooterLink(item, index = 0) {
  if (!isObject(item)) {
    return null;
  }

  const label = getConfiguredText(
    item,
    'label',
    ['title', 'name']
  );

  const rawUrl = hasOwn(item, 'url')
    ? item.url
    : item.href;

  const url = safeUrl(rawUrl);

  if (!label || !url) {
    return null;
  }

  return {
    id:
      item.id ||
      item._id ||
      `footer-link-${index + 1}`,
    label,
    url,
  };
}

// ==========================================
// FOOTER LINK COMPONENT
// ==========================================

function FooterLink({
  item,
  sectionStyle = {},
}) {
  if (!item?.label || !item?.url) {
    return null;
  }

  const external = isExternalUrl(item.url);

  return (
    <a
      className={styles.footerLink}
      style={getFooterLinkStyle(sectionStyle)}
      href={item.url}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {item.label}
    </a>
  );
}

// ==========================================
// FOOTER COLUMN HELPERS
// ==========================================

function normalizeColumns(source) {
  if (!Array.isArray(source)) {
    return [];
  }

  return source
    .filter((column) => isObject(column))
    .map((column, index) => {
      const title = getConfiguredText(
        column,
        'title',
        ['heading']
      );

      const rawLinks = Array.isArray(column.links)
        ? column.links
        : [];

      const links = rawLinks
        .map((item, linkIndex) => {
          return getFooterLink(item, linkIndex);
        })
        .filter(Boolean);

      return {
        id:
          column.id ||
          column._id ||
          `footer-column-${index + 1}`,
        title,
        links,
      };
    })
    .filter((column) => {
      return (
        column.title ||
        column.links.length > 0
      );
    });
}

function normalizeLinks(source) {
  if (!Array.isArray(source)) {
    return [];
  }

  return source
    .map((item, index) => {
      return getFooterLink(item, index);
    })
    .filter(Boolean);
}

// ==========================================
// FOOTER SECTION
// ==========================================

export default function FooterSection({
  content = {},
  business = {},
  variantId,
  section,
}) {
  // ========================================
  // SAFE DATA
  // ========================================

  const safeContent = isObject(content)
    ? content
    : {};

  const safeBusiness = isObject(business)
    ? business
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

  const footerStyle = getFooterStyle(
    sectionStyle
  );

  // ========================================
  // VARIANT
  // ========================================

  const variant = resolveVariant(
    variantId || safeSection.variantId
  );

  // ========================================
  // BUSINESS BRAND
  // ========================================

  const businessName = hasOwn(
    safeContent,
    'businessName'
  )
    ? readText(safeContent.businessName)
    : hasOwn(safeContent, 'business_name')
      ? readText(safeContent.business_name)
      : readText(
          safeBusiness.name,
          safeBusiness.business_name
        );

  // ========================================
  // DESCRIPTION
  // ========================================

  const description = getConfiguredText(
    safeContent,
    'description',
    [
      'businessDescription',
      'business_description',
    ]
  ) || (
    !hasOwn(safeContent, 'description') &&
    !hasOwn(safeContent, 'businessDescription') &&
    !hasOwn(safeContent, 'business_description')
      ? readText(safeBusiness.description)
      : ''
  );

  // ========================================
  // FOOTER COLUMNS AND LINKS
  // ========================================

  const columns = normalizeColumns(
    safeContent.columns
  );

  const links = normalizeLinks(
    safeContent.links
  );

  // ========================================
  // SOCIAL LINKS
  // ========================================

  const validSocials = getSocialLinks(
    safeContent,
    safeBusiness
  );

  // ========================================
  // COPYRIGHT
  // ========================================

  const copyright = getConfiguredText(
    safeContent,
    'copyright'
  );

  const copyrightPrefix = getConfiguredText(
    safeContent,
    'copyrightPrefix'
  );

  const showYear =
    safeContent.showYear === true;

  const year = new Date().getFullYear();

  // ========================================
  // BACK TO TOP
  // ========================================

  const backToTopText = getConfiguredText(
    safeContent,
    'backToTopText'
  );

  // ========================================
  // CONTENT VISIBILITY
  // ========================================

  const hasBrand = Boolean(
    businessName ||
    description ||
    validSocials.length
  );

  const hasColumns = columns.length > 0;
  const hasLinks = links.length > 0;

  const hasCopyright = Boolean(
    copyright ||
    copyrightPrefix ||
    showYear
  );

  const hasBottom = Boolean(
    hasCopyright ||
    backToTopText
  );

  if (
    !hasBrand &&
    !hasColumns &&
    !hasLinks &&
    !hasBottom
  ) {
    return null;
  }

  // ========================================
  // ROOT CLASS
  // ========================================

  const footerClassName = [
    styles.footer,
    styles[variant],
  ]
    .filter(Boolean)
    .join(' ');

  // ========================================
  // RENDER
  // ========================================

  return (
    <footer
      className={footerClassName}
      style={footerStyle}
      data-footer-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
    >
      <div className={styles.container}>
        {/* FOOTER MAIN */}

        <div className={styles.main}>
          {/* BRAND */}

          {hasBrand && (
            <div
              className={styles.brand}
              style={getBrandStyle(sectionStyle)}
            >
              {businessName && (
                <a
                  href="#top"
                  className={styles.businessName}
                  style={getBusinessNameStyle(
                    sectionStyle
                  )}
                >
                  {businessName}
                </a>
              )}

              {description && (
                <p
                  className={styles.description}
                  style={getDescriptionStyle(
                    sectionStyle
                  )}
                >
                  {description}
                </p>
              )}

              {/* SOCIAL LINKS */}

              {validSocials.length > 0 && (
                <div className={styles.socials}>
                  {validSocials.map(
                    ({ id, label, url, Icon }) => (
                      <a
                        key={id}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label || undefined}
                        title={label || undefined}
                        className={styles.socialLink}
                        style={getSocialLinkStyle(
                          sectionStyle
                        )}
                      >
                        <Icon
                          size={18}
                          style={getSocialIconStyle(
                            sectionStyle
                          )}
                          aria-hidden="true"
                        />
                      </a>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {/* FOOTER COLUMNS */}

          {hasColumns && (
            <div className={styles.columns}>
              {columns.map((column) => (
                <div
                  className={styles.column}
                  style={getColumnStyle(sectionStyle)}
                  key={column.id}
                >
                  {column.title && (
                    <h3
                      className={styles.columnTitle}
                      style={getColumnTitleStyle(
                        sectionStyle
                      )}
                    >
                      {column.title}
                    </h3>
                  )}

                  {column.links.length > 0 && (
                    <div
                      className={styles.linkList}
                      style={getLinkListStyle(
                        sectionStyle
                      )}
                    >
                      {column.links.map((item) => (
                        <FooterLink
                          key={item.id}
                          item={item}
                          sectionStyle={sectionStyle}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* SIMPLE FOOTER LINKS */}

          {!hasColumns && hasLinks && (
            <nav
              className={styles.simpleLinks}
              style={getLinkListStyle(sectionStyle)}
              aria-label="Navigasi footer"
            >
              {links.map((item) => (
                <FooterLink
                  key={item.id}
                  item={item}
                  sectionStyle={sectionStyle}
                />
              ))}
            </nav>
          )}
        </div>

        {/* FOOTER BOTTOM */}

        {hasBottom && (
          <div
            className={styles.bottom}
            style={getBottomStyle(sectionStyle)}
          >
            {/* COPYRIGHT */}

            {hasCopyright && (
              <p
                className={styles.copyright}
                style={getCopyrightStyle(
                  sectionStyle
                )}
              >
                {copyrightPrefix}
                {copyrightPrefix && showYear ? ' ' : ''}
                {showYear ? year : ''}
                {(copyrightPrefix || showYear) && copyright
                  ? ' · '
                  : ''}
                {copyright}
              </p>
            )}

            {/* BACK TO TOP */}

            {backToTopText && (
              <a
                href="#top"
                className={styles.backToTop}
                style={getBackToTopStyle(
                  sectionStyle
                )}
              >
                <span>{backToTopText}</span>

                <ArrowUp
                  size={15}
                  style={getBackToTopIconStyle(
                    sectionStyle
                  )}
                  aria-hidden="true"
                />
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}