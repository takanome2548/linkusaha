'use client';

import {
  Award,
  BadgeCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Gift,
  Headphones,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Truck,
  Wallet,
  Zap,
  ClipboardList,
} from 'lucide-react';

// ==========================================
// ICON OPTIONS
// ==========================================

const FEATURE_ICONS = {
  award: Award,
  'badge-check': BadgeCheck,
  'check-circle': CheckCircle2,
  clock: Clock,
  'credit-card': CreditCard,
  gift: Gift,
  headphones: Headphones,
  heart: Heart,
  'map-pin': MapPin,
  'message-circle': MessageCircle,
  package: Package,
  'shield-check': ShieldCheck,
  'shopping-bag': ShoppingBag,
  smartphone: Smartphone,
  sparkles: Sparkles,
  star: Star,
  store: Store,
  truck: Truck,
  wallet: Wallet,
  zap: Zap,
  'clipboard-list': ClipboardList,
};

// ==========================================
// GENERAL HELPERS
// ==========================================

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

function getText(value, fallback = '') {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (
    typeof value === 'number' &&
    Number.isFinite(value)
  ) {
    return String(value);
  }

  return fallback;
}

function getFirstValue(...values) {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ''
    ) {
      return value;
    }
  }

  return '';
}

function normalizeIcon(value) {
  const normalized = getText(value).toLowerCase();

  return Object.prototype.hasOwnProperty.call(
    FEATURE_ICONS,
    normalized
  )
    ? normalized
    : null;
}

function normalizeFeatureItem(item, index) {
  if (!isPlainObject(item)) {
    return null;
  }

  const title = getText(
    getFirstValue(
      item.title,
      item.name,
      item.label
    )
  );

  const description = getText(
    getFirstValue(
      item.description,
      item.subtitle,
      item.text
    )
  );

  const badge = getText(item.badge);

  const icon = normalizeIcon(item.icon);

  const id = getText(
    getFirstValue(
      item.id,
      item.instanceId
    ),
    `feature-${index + 1}`
  );

  // Item tanpa judul tidak ditampilkan.
  if (!title) {
    return null;
  }

  return {
    id,
    title,
    description,
    badge,
    icon,
  };
}

function normalizeFeatureItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item, index) =>
      normalizeFeatureItem(item, index)
    )
    .filter(Boolean);
}

// ==========================================
// VARIANT HELPERS
// ==========================================

function normalizeVariant(value) {
  const variant = getText(value).toLowerCase();

  const supportedVariants = [
    'features-cards',
    'services-grid',
    'order-steps',
  ];

  return supportedVariants.includes(variant)
    ? variant
    : 'features-cards';
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function FeaturesSection({
  content = {},
  settings = {},
  sectionSettings = {},
  variantId,
  variant,
  previewMode = false,
}) {
  // ========================================
  // SAFE INPUTS
  // ========================================

  const safeContent = isPlainObject(content)
    ? content
    : {};

  const safeSettings = {
    ...(isPlainObject(settings) ? settings : {}),
    ...(isPlainObject(sectionSettings)
      ? sectionSettings
      : {}),
  };

  // ========================================
  // VARIANT
  // ========================================

  const selectedVariant = normalizeVariant(
    getFirstValue(
      variantId,
      variant,
      safeSettings.variantId,
      safeSettings.presetId
    )
  );

  // ========================================
  // SECTION CONTENT
  // ========================================

  const eyebrow = getText(safeContent.eyebrow);
  const title = getText(safeContent.title);
  const description = getText(
    safeContent.description
  );

  const items = normalizeFeatureItems(
    safeContent.items
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showSectionHeading =
    safeContent.showSectionHeading !== false;

  const showIcons =
    safeContent.showIcons !== false;

  const showDescriptions =
    safeContent.showDescriptions !== false;

  const showBadges =
    safeContent.showBadges !== false;

  const showNumbers =
    safeContent.showNumbers !== false;

  // ========================================
  // VISIBILITY
  // ========================================

  const hasHeading =
    showSectionHeading &&
    Boolean(eyebrow || title || description);

  const hasItems = items.length > 0;

  // Website publik tidak menampilkan section kosong.
  if (!hasItems && !previewMode) {
    return null;
  }

  // ========================================
  // EMPTY PREVIEW
  // ========================================

  const isEmptyPreview =
    previewMode && !hasItems;

  // ========================================
  // VARIANT CLASS
  // ========================================

  const variantClass = {
    'features-cards': 'featuresCards',
    'services-grid': 'servicesGrid',
    'order-steps': 'orderSteps',
  }[selectedVariant];

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`featuresSection ${variantClass}`}
      data-section="features"
      data-variant={selectedVariant}
    >
      <div className="featuresContainer">
        {hasHeading && (
          <header className="featuresHeader">
            {eyebrow && (
              <span className="featuresEyebrow">
                {eyebrow}
              </span>
            )}

            {title && (
              <h2 className="featuresTitle">
                {title}
              </h2>
            )}

            {description && (
              <p className="featuresDescription">
                {description}
              </p>
            )}
          </header>
        )}

        {isEmptyPreview ? (
          <div className="featuresEmpty">
            <div className="featuresEmptyIcon">
              <Sparkles size={24} />
            </div>

            <strong>
              Belum ada fitur atau layanan
            </strong>

            <p>
              Tambahkan item melalui panel pengaturan
              untuk menampilkan keunggulan usaha atau
              layanan yang tersedia.
            </p>
          </div>
        ) : (
          <div className="featuresGrid">
            {items.map((item, index) => {
              const IconComponent =
                item.icon
                  ? FEATURE_ICONS[item.icon]
                  : null;

              const shouldShowIcon =
                showIcons && Boolean(IconComponent);

              const shouldShowBadge =
                showBadges && Boolean(item.badge);

              return (
                <article
                  className="featureCard"
                  key={item.id || `feature-${index}`}
                >
                  {selectedVariant === 'order-steps' && (
                    <div className="featureStepNumber">
                      {String(index + 1).padStart(2, '0')}
                    </div>
                  )}

                  {shouldShowIcon && (
                    <div className="featureIcon">
                      <IconComponent
                        size={24}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <div className="featureContent">
                    {shouldShowBadge && (
                      <span className="featureBadge">
                        {item.badge}
                      </span>
                    )}

                    <h3 className="featureTitle">
                      {item.title}
                    </h3>

                    {showDescriptions &&
                      item.description && (
                        <p className="featureDescription">
                          {item.description}
                        </p>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <style jsx>{`
        .featuresSection {
          width: 100%;
          padding: clamp(42px, 6vw, 84px) 24px;
          color: var(
            --section-text-color,
            var(--website-text, #17211d)
          );
          background: var(
            --section-background,
            transparent
          );
          font-family: var(
            --section-font-family,
            inherit
          );
          box-sizing: border-box;
        }

        .featuresSection *,
        .featuresSection *::before,
        .featuresSection *::after {
          box-sizing: border-box;
        }

        .featuresContainer {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
        }

        .featuresHeader {
          max-width: 720px;
          margin: 0 auto 38px;
          text-align: var(
            --section-text-align,
            center
          );
        }

        .featuresEyebrow {
          display: inline-block;
          margin-bottom: 12px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          font-size: var(
            --section-eyebrow-size,
            13px
          );
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .featuresTitle {
          margin: 0;
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: var(
            --section-title-size,
            clamp(26px, 4vw, 40px)
          );
          font-weight: var(
            --section-title-weight,
            800
          );
          line-height: 1.2;
          letter-spacing: var(
            --section-letter-spacing,
            -0.02em
          );
        }

        .featuresDescription {
          max-width: 620px;
          margin: 14px auto 0;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: var(
            --section-body-size,
            15px
          );
          line-height: var(
            --section-line-height,
            1.7
          );
        }

        .featuresGrid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .featureCard {
          position: relative;
          min-width: 0;
          padding: 28px;
          overflow: hidden;
          border: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 18px;
          background: var(
            --section-surface,
            var(--website-surface, #ffffff)
          );
          transition:
            transform 180ms ease,
            box-shadow 180ms ease,
            border-color 180ms ease;
        }

        .featureCard:hover {
          transform: translateY(-3px);
          border-color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.055);
        }

        .featureIcon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          margin-bottom: 20px;
          border-radius: 15px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
        }

        .featureContent {
          min-width: 0;
        }

        .featureBadge {
          display: inline-flex;
          align-items: center;
          margin-bottom: 10px;
          padding: 5px 10px;
          border-radius: 999px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
          font-size: 11px;
          font-weight: 700;
          line-height: 1.3;
        }

        .featureTitle {
          margin: 0;
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: 18px;
          font-weight: 700;
          line-height: 1.4;
        }

        .featureDescription {
          margin: 9px 0 0;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: var(
            --section-body-size,
            14px
          );
          line-height: var(
            --section-line-height,
            1.65
          );
          overflow-wrap: anywhere;
        }

        /* ==================================
           SERVICES GRID
        ================================== */

        .servicesGrid .featureCard {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          padding: 24px;
        }

        .servicesGrid .featureIcon {
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          margin: 0;
          border-radius: 13px;
        }

        .servicesGrid .featureContent {
          flex: 1;
        }

        /* ==================================
           ORDER STEPS
        ================================== */

        .orderSteps .featuresGrid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .orderSteps .featureCard {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 26px;
        }

        .featureStepNumber {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          margin-bottom: 20px;
          border: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 50%;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
          font-size: 13px;
          font-weight: 800;
        }

        .orderSteps .featureIcon {
          margin-bottom: 16px;
        }

        /* ==================================
           EMPTY PREVIEW
        ================================== */

        .featuresEmpty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 190px;
          padding: 32px 20px;
          border: 1px dashed var(
            --section-border-color,
            #cbd5ce
          );
          border-radius: 18px;
          background: var(
            --section-surface,
            #f8faf8
          );
          text-align: center;
        }

        .featuresEmptyIcon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          margin-bottom: 14px;
          border-radius: 14px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
        }

        .featuresEmpty strong {
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: 15px;
        }

        .featuresEmpty p {
          max-width: 430px;
          margin: 8px 0 0;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: 13px;
          line-height: 1.6;
        }

        /* ==================================
           RESPONSIVE
        ================================== */

        @media (max-width: 900px) {
          .featuresGrid,
          .orderSteps .featuresGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .featuresSection {
            padding: 42px 18px;
          }

          .featuresHeader {
            margin-bottom: 26px;
          }

          .featuresGrid,
          .orderSteps .featuresGrid {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .featureCard {
            padding: 22px;
          }

          .servicesGrid .featureCard {
            padding: 20px;
            gap: 14px;
          }

          .featureTitle {
            font-size: 16px;
          }

          .featureDescription {
            font-size: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .featureCard {
            transition: none;
          }

          .featureCard:hover {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}