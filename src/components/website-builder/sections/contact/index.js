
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

function hasOwn(object, key) {
  return (
    object !== null &&
    typeof object === 'object' &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

/**
 * Field utama selalu diprioritaskan.
 * Alias hanya digunakan jika field utama belum tersedia.
 * Nilai kosong yang sengaja disimpan tetap dianggap kosong.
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

function safeUrl(value) {
  const url = readText(value);

  if (!url) return '';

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

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

function getWhatsAppUrl(number, message = '') {
  let phone = normalizePhone(number);

  if (!phone) return '';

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

function getBusinessField(business, primaryKey, aliases = []) {
  if (!business || typeof business !== 'object') return '';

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

  if (!email) return '';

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

function ContactItem({
  icon: Icon,
  label,
  value,
  href,
}) {
  if (!value) return null;

  const content = (
    <>
      <span
        className={styles.contactIcon}
        aria-hidden="true"
      >
        <Icon size={19} />
      </span>

      <span className={styles.contactText}>
        {label && (
          <span className={styles.contactLabel}>
            {label}
          </span>
        )}

        <span className={styles.contactValue}>
          {value}
        </span>
      </span>

      {href && (
        <ExternalLink
          size={15}
          className={styles.externalIcon}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (!href) {
    return (
      <div className={styles.contactItem}>
        {content}
      </div>
    );
  }

  const isExternal = href.startsWith('http://') ||
    href.startsWith('https://');

  return (
    <a
      className={styles.contactItem}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {content}
    </a>
  );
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

      const url = safeExternalUrl(rawUrl);

      if (!url) return null;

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

export default function ContactSection({
  content = {},
  business = {},
  variantId,
  section,
}) {
  const variant = resolveVariant(
    variantId || section?.variantId
  );

  const title = getConfiguredText(
    content,
    'title',
    ['heading']
  );

  const eyebrow = getConfiguredText(
    content,
    'eyebrow',
    ['label']
  );

  const description = getConfiguredText(
    content,
    'description',
    ['subtitle']
  );

  const whatsapp = getContactField(
    content,
    business,
    'whatsappNumber',
    ['whatsapp_number'],
    'whatsapp_number',
    ['whatsappNumber']
  );

  const phone = getContactField(
    content,
    business,
    'phoneNumber',
    ['phone_number'],
    'phone_number',
    ['phone']
  );

  const email = getContactField(
    content,
    business,
    'email',
    ['emailAddress', 'email_address'],
    'email',
    ['email_address']
  );

  const address = getContactField(
    content,
    business,
    'address',
    [],
    'address',
    ['business_address']
  );

  const whatsappLabel = getConfiguredText(
    content,
    'whatsappLabel'
  );

  const phoneLabel = getConfiguredText(
    content,
    'phoneLabel'
  );

  const emailLabel = getConfiguredText(
    content,
    'emailLabel'
  );

  const addressLabel = getConfiguredText(
    content,
    'addressLabel'
  );

  const whatsappMessage = getConfiguredText(
    content,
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

  const socials = getSocialLinks(content, business);

  const buttonText = getConfiguredText(
    content,
    'buttonText',
    ['ctaText']
  );

  let buttonUrl = '';

  if (hasOwn(content, 'buttonUrl')) {
    buttonUrl = safeUrl(content.buttonUrl);
  } else if (hasOwn(content, 'ctaUrl')) {
    buttonUrl = safeUrl(content.ctaUrl);
  } else {
    buttonUrl = whatsappHref;
  }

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

  const sectionClassName = [
    styles.section,
    styles[variant],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={sectionClassName}
      data-contact-variant={variant}
    >
      <div className={styles.container}>
        <div className={styles.intro}>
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

          {buttonText && buttonUrl && (
            <a
              href={buttonUrl}
              className={styles.primaryButton}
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
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        <div className={styles.details}>
          {items.map((item) => (
            <ContactItem
              key={item.key}
              icon={item.icon}
              label={item.label}
              value={item.value}
              href={item.href}
            />
          ))}

          {socials.length > 0 && (
            <div className={styles.socials}>
              {socials.map(({ id, label, url, Icon }) => (
                <a
                  key={id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialLink}
                  aria-label={label || undefined}
                  title={label || undefined}
                >
                  <Icon size={19} />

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
