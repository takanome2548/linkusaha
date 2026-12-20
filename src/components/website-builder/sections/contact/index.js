'use client';

import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  ExternalLink,
} from 'lucide-react';

import { readText } from '../../shared/website-helpers';

import styles from './contact.module.css';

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
 * Style area intro.
 */
function getIntroStyle(styleConfig) {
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
// CONTACT ITEM STYLE HELPERS
// ==========================================

/**
 * Style setiap item kontak.
 */
function getContactItemStyle(styleConfig) {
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
 * Style ikon kontak.
 */
function getContactIconStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },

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

/**
 * Style label kontak.
 */
function getContactLabelStyle(styleConfig) {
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
 * Style nilai kontak.
 */
function getContactValueStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      text: {
        property: 'color',
        value: 'var(--section-text-color)',
      },

      subtitleSize: {
        property: 'fontSize',
        value: 'var(--section-subtitle-size)',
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
 * Style ikon eksternal.
 */
function getExternalIconStyle(styleConfig) {
  return createOptionalStyle(
    styleConfig,
    {
      muted: {
        property: 'color',
        value: 'var(--section-muted-color)',
      },

      accent: {
        property: 'color',
        value: 'var(--section-accent-color)',
      },
    }
  );
}

// ==========================================
// BUTTON STYLE HELPERS
// ==========================================

/**
 * Style tombol utama.
 */
function getPrimaryButtonStyle(styleConfig) {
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

      subtitleSize: {
        property: 'fontSize',
        value: 'var(--section-subtitle-size)',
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
// SOCIAL STYLE HELPERS
// ==========================================

/**
 * Style link media sosial.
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

      text: {
        property: 'color',
        value: 'var(--section-text-color)',
      },

      fontFamily: {
        property: 'fontFamily',
        value: 'var(--section-font-family)',
      },

      bodySize: {
        property: 'fontSize',
        value: 'var(--section-body-size)',
      },

      bodyWeight: {
        property: 'fontWeight',
        value: 'var(--section-body-weight)',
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
// CONTENT HELPERS
// ==========================================

/**
 * Field utama selalu diprioritaskan.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Nilai kosong yang sengaja disimpan tetap dianggap kosong.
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
 * contact-simple -> minimal
 * contact-card   -> cards
 * contact-banner -> banner
 */
function resolveVariant(variantId) {
  const value = String(variantId || '').toLowerCase();

  if (
    value === 'contact-banner' ||
    value === 'banner'
  ) {
    return 'banner';
  }

  if (
    value === 'contact-card' ||
    value === 'cards' ||
    value.includes('card') ||
    value.includes('grid')
  ) {
    return 'cards';
  }

  if (
    value === 'contact-simple' ||
    value === 'minimal' ||
    value.includes('minimal') ||
    value.includes('simple')
  ) {
    return 'minimal';
  }

  return 'split';
}

// ==========================================
// URL HELPERS
// ==========================================

function safeUrl(value) {
  const url = readText(value);

  if (!url) {
    return '';
  }

  try {
    const parsed = new URL(url);

    if (
      ['http:', 'https:', 'mailto:', 'tel:'].includes(
        parsed.protocol
      )
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

function safeExternalUrl(value) {
  const url = readText(value);

  if (!url) {
    return '';
  }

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

// ==========================================
// PHONE HELPERS
// ==========================================

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

function getWhatsAppUrl(number, message = '') {
  let phone = normalizePhone(number);

  if (!phone) {
    return '';
  }

  if (phone.startsWith('0')) {
    phone = `62${phone.slice(1)}`;
  } else if (phone.startsWith('8')) {
    phone = `62${phone}`;
  }

  if (phone.length < 9 || phone.length > 15) {
    return '';
  }

  const suffix = message
    ? `?text=${encodeURIComponent(message)}`
    : '';

  return `https://wa.me/${phone}${suffix}`;
}

// ==========================================
// BUSINESS DATA HELPERS
// ==========================================

function getBusinessField(
  business,
  primaryKey,
  aliases = []
) {
  if (!business || typeof business !== 'object') {
    return '';
  }

  if (hasOwn(business, primaryKey)) {
    return readText(business[primaryKey]);
  }

  for (const key of aliases) {
    if (hasOwn(business, key)) {
      return readText(business[key]);
    }
  }

  return '';
}

// ==========================================
// CONTACT DATA HELPERS
// ==========================================

function getContactField(
  content,
  business,
  contentKey,
  contentAliases = [],
  businessKey,
  businessAliases = []
) {
  if (hasOwn(content, contentKey)) {
    return readText(content[contentKey]);
  }

  for (const key of contentAliases) {
    if (hasOwn(content, key)) {
      return readText(content[key]);
    }
  }

  return getBusinessField(
    business,
    businessKey,
    businessAliases
  );
}

function getEmailHref(value) {
  const email = readText(value);

  if (!email) {
    return '';
  }

  if (email.toLowerCase().startsWith('mailto:')) {
    return safeUrl(email);
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return '';
  }

  return `mailto:${email}`;
}

// ==========================================
// CONTACT ITEM
// ==========================================

function ContactItem({
  icon: Icon,
  label,
  value,
  href,
  sectionStyle = {},
}) {
  if (!value) {
    return null;
  }

  const content = (
    <>
      <span
        className={styles.contactIcon}
        style={getContactIconStyle(sectionStyle)}
        aria-hidden="true"
      >
        <Icon size={19} />
      </span>

      <span className={styles.contactText}>
        {label && (
          <span
            className={styles.contactLabel}
            style={getContactLabelStyle(sectionStyle)}
          >
            {label}
          </span>
        )}

        <span
          className={styles.contactValue}
          style={getContactValueStyle(sectionStyle)}
        >
          {value}
        </span>
      </span>

      {href && (
        <ExternalLink
          size={15}
          className={styles.externalIcon}
          style={getExternalIconStyle(sectionStyle)}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (!href) {
    return (
      <div
        className={styles.contactItem}
        style={getContactItemStyle(sectionStyle)}
      >
        {content}
      </div>
    );
  }

  const isExternal =
    href.startsWith('http://') ||
    href.startsWith('https://');

  return (
    <a
      className={styles.contactItem}
      style={getContactItemStyle(sectionStyle)}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {content}
    </a>
  );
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

      const url = safeExternalUrl(rawUrl);

      if (!url) {
        return null;
      }

      const label = getConfiguredText(
        item,
        'label',
        ['name', 'platform']
      );

      const Icon = getSocialIcon(platform);

      return {
        id:
          item.id ||
          item._id ||
          `${platform || 'social'}-${index + 1}`,
        label,
        url,
        Icon,
      };
    })
    .filter(Boolean);
}

// ==========================================
// CONTACT SECTION
// ==========================================

export default function ContactSection({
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
  // SECTION HEADING
  // ========================================

  const title = getConfiguredText(
    safeContent,
    'title',
    ['heading']
  );

  const eyebrow = getConfiguredText(
    safeContent,
    'eyebrow',
    ['label']
  );

  const description = getConfiguredText(
    safeContent,
    'description',
    ['subtitle']
  );

  // ========================================
  // CONTACT DATA
  // ========================================

  const whatsapp = getContactField(
    safeContent,
    safeBusiness,
    'whatsappNumber',
    ['whatsapp_number'],
    'whatsapp_number',
    ['whatsappNumber']
  );

  const phone = getContactField(
    safeContent,
    safeBusiness,
    'phoneNumber',
    ['phone_number'],
    'phone_number',
    ['phone']
  );

  const email = getContactField(
    safeContent,
    safeBusiness,
    'email',
    ['emailAddress', 'email_address'],
    'email',
    ['email_address']
  );

  const address = getContactField(
    safeContent,
    safeBusiness,
    'address',
    [],
    'address',
    ['business_address']
  );

  // ========================================
  // CONTACT LABELS
  // ========================================

  const whatsappLabel = getConfiguredText(
    safeContent,
    'whatsappLabel'
  );

  const phoneLabel = getConfiguredText(
    safeContent,
    'phoneLabel'
  );

  const emailLabel = getConfiguredText(
    safeContent,
    'emailLabel'
  );

  const addressLabel = getConfiguredText(
    safeContent,
    'addressLabel'
  );

  // ========================================
  // CONTACT URLS
  // ========================================

  const whatsappMessage = getConfiguredText(
    safeContent,
    'whatsappMessage'
  );

  const whatsappHref = getWhatsAppUrl(
    whatsapp,
    whatsappMessage
  );

  const phoneDigits = normalizePhone(phone);

  const phoneHref = phoneDigits
    ? `tel:${phoneDigits}`
    : '';

  const emailHref = getEmailHref(email);

  // ========================================
  // CONTACT ITEMS
  // ========================================

  const items = [
    {
      key: 'whatsapp',
      icon: MessageCircle,
      label: whatsappLabel,
      value: whatsapp,
      href: whatsappHref,
    },
    {
      key: 'phone',
      icon: Phone,
      label: phoneLabel,
      value: phone,
      href: phoneHref,
    },
    {
      key: 'email',
      icon: Mail,
      label: emailLabel,
      value: email,
      href: emailHref,
    },
    {
      key: 'address',
      icon: MapPin,
      label: addressLabel,
      value: address,
      href: '',
    },
  ].filter((item) => item.value);

  // ========================================
  // SOCIAL LINKS
  // ========================================

  const socials = getSocialLinks(
    safeContent,
    safeBusiness
  );

  // ========================================
  // CALL TO ACTION
  // ========================================

  const buttonText = getConfiguredText(
    safeContent,
    'buttonText',
    ['ctaText']
  );

  let buttonUrl = '';

  if (hasOwn(safeContent, 'buttonUrl')) {
    buttonUrl = safeUrl(safeContent.buttonUrl);
  } else if (hasOwn(safeContent, 'ctaUrl')) {
    buttonUrl = safeUrl(safeContent.ctaUrl);
  } else {
    buttonUrl = whatsappHref;
  }

  // ========================================
  // CONTENT VISIBILITY
  // ========================================

  const hasContent =
    Boolean(eyebrow) ||
    Boolean(title) ||
    Boolean(description) ||
    items.length > 0 ||
    socials.length > 0 ||
    Boolean(buttonText && buttonUrl);

  if (!hasContent) {
    return null;
  }

  // ========================================
  // ROOT CLASS
  // ========================================

  const sectionClassName = [
    styles.section,
    styles[variant],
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
      data-contact-variant={variant}
      data-section-instance={
        safeSection.instanceId || undefined
      }
    >
      <div className={styles.container}>
        {/* CONTACT INTRO */}

        <div
          className={styles.intro}
          style={getIntroStyle(sectionStyle)}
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

          {/* PRIMARY BUTTON */}

          {buttonText && buttonUrl && (
            <a
              href={buttonUrl}
              className={styles.primaryButton}
              style={getPrimaryButtonStyle(sectionStyle)}
              target={
                buttonUrl.startsWith('http://') ||
                buttonUrl.startsWith('https://')
                  ? '_blank'
                  : undefined
              }
              rel={
                buttonUrl.startsWith('http://') ||
                buttonUrl.startsWith('https://')
                  ? 'noopener noreferrer'
                  : undefined
              }
            >
              <span>{buttonText}</span>

              <ExternalLink
                size={16}
                style={getExternalIconStyle(sectionStyle)}
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        {/* CONTACT DETAILS */}

        <div className={styles.details}>
          {items.map((item) => (
            <ContactItem
              key={item.key}
              icon={item.icon}
              label={item.label}
              value={item.value}
              href={item.href}
              sectionStyle={sectionStyle}
            />
          ))}

          {/* SOCIAL LINKS */}

          {socials.length > 0 && (
            <div className={styles.socials}>
              {socials.map(({ id, label, url, Icon }) => (
                <a
                  key={id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialLink}
                  style={getSocialLinkStyle(sectionStyle)}
                  aria-label={label || undefined}
                  title={label || undefined}
                >
                  <Icon
                    size={19}
                    style={getSocialIconStyle(sectionStyle)}
                  />

                  {label && (
                    <span>{label}</span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}