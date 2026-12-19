
'use client';

import {
  Instagram,
  Facebook,
  ExternalLink,
  ArrowUp,
} from 'lucide-react';

import { readText } from '../../shared/website-helpers';

import styles from './footer.module.css';

function hasOwn(object, key) {
  return (
    object !== null &&
    typeof object === 'object' &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

/**
 * Field utama diprioritaskan.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Nilai kosong yang disengaja tidak diisi kembali dari alias.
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

function safeUrl(value) {
  const url = readText(value).trim();

  if (!url) return '';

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
    .filter((item) => item && typeof item === 'object')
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

function getFooterLink(item, index = 0) {
  if (!item || typeof item !== 'object') return null;

  const label = getConfiguredText(
    item,
    'label',
    ['title', 'name']
  );

  const rawUrl = hasOwn(item, 'url')
    ? item.url
    : item.href;

  const url = safeUrl(rawUrl);

  if (!label || !url) return null;

  return {
    id: item.id || item._id || `footer-link-${index + 1}`,
    label,
    url,
  };
}

function FooterLink({ item }) {
  if (!item?.label || !item?.url) return null;

  const external = isExternalUrl(item.url);

  return (
    <a
      className={styles.footerLink}
      href={item.url}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {item.label}
    </a>
  );
}

function normalizeColumns(source) {
  if (!Array.isArray(source)) return [];

  return source
    .filter((column) => column && typeof column === 'object')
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
        .map((item, linkIndex) => getFooterLink(item, linkIndex))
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
    .filter((column) => column.title || column.links.length > 0);
}

function normalizeLinks(source) {
  if (!Array.isArray(source)) return [];

  return source
    .map((item, index) => getFooterLink(item, index))
    .filter(Boolean);
}

export default function FooterSection({
  content = {},
  business = {},
  variantId,
  section,
}) {
  const variant = resolveVariant(
    variantId || section?.variantId
  );

  const businessName = hasOwn(content, 'businessName')
    ? readText(content.businessName)
    : hasOwn(content, 'business_name')
      ? readText(content.business_name)
      : readText(
          business.name,
          business.business_name
        );

  const description = getConfiguredText(
    content,
    'description',
    ['businessDescription', 'business_description']
  ) || (
    !hasOwn(content, 'description') &&
    !hasOwn(content, 'businessDescription') &&
    !hasOwn(content, 'business_description')
      ? readText(business.description)
      : ''
  );

  const columns = normalizeColumns(content.columns);
  const links = normalizeLinks(content.links);

  const validSocials = getSocialLinks(content, business);

  const copyright = getConfiguredText(
    content,
    'copyright'
  );

  const copyrightPrefix = getConfiguredText(
    content,
    'copyrightPrefix'
  );

  const showYear = content.showYear === true;
  const year = new Date().getFullYear();

  const backToTopText = getConfiguredText(
    content,
    'backToTopText'
  );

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

  const hasBottom = hasCopyright || Boolean(backToTopText);

  if (
    !hasBrand &&
    !hasColumns &&
    !hasLinks &&
    !hasBottom
  ) {
    return null;
  }

  const footerClassName = [
    styles.footer,
    styles[variant],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <footer
      className={footerClassName}
      data-footer-variant={variant}
    >
      <div className={styles.container}>
        <div className={styles.main}>
          {hasBrand && (
            <div className={styles.brand}>
              {businessName && (
                <a
                  href="#top"
                  className={styles.businessName}
                >
                  {businessName}
                </a>
              )}

              {description && (
                <p className={styles.description}>
                  {description}
                </p>
              )}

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
                      >
                        <Icon
                          size={18}
                          aria-hidden="true"
                        />
                      </a>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {hasColumns && (
            <div className={styles.columns}>
              {columns.map((column) => (
                <div
                  className={styles.column}
                  key={column.id}
                >
                  {column.title && (
                    <h3 className={styles.columnTitle}>
                      {column.title}
                    </h3>
                  )}

                  {column.links.length > 0 && (
                    <div className={styles.linkList}>
                      {column.links.map((item) => (
                        <FooterLink
                          key={item.id}
                          item={item}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!hasColumns && hasLinks && (
            <nav
              className={styles.simpleLinks}
              aria-label="Navigasi footer"
            >
              {links.map((item) => (
                <FooterLink
                  key={item.id}
                  item={item}
                />
              ))}
            </nav>
          )}
        </div>

        {hasBottom && (
          <div className={styles.bottom}>
            {hasCopyright && (
              <p className={styles.copyright}>
                {copyrightPrefix}
                {copyrightPrefix && showYear ? ' ' : ''}
                {showYear ? year : ''}
                {(copyrightPrefix || showYear) && copyright
                  ? ' · '
                  : ''}
                {copyright}
              </p>
            )}

            {backToTopText && (
              <a
                href="#top"
                className={styles.backToTop}
              >
                <span>{backToTopText}</span>

                <ArrowUp
                  size={15}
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
