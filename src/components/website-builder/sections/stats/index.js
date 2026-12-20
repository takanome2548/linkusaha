
'use client';

import {
  Users,
  ShoppingBag,
  Package,
  Star,
  Award,
  Clock,
  ShieldCheck,
  Truck,
  Store,
  Heart,
  Zap,
  CheckCircle2,
  Activity,
} from 'lucide-react';

// ==========================================
// ICON OPTIONS
// ==========================================

const STATS_ICONS = {
  users: Users,
  'shopping-bag': ShoppingBag,
  package: Package,
  star: Star,
  award: Award,
  clock: Clock,
  'shield-check': ShieldCheck,
  truck: Truck,
  store: Store,
  heart: Heart,
  zap: Zap,
  'check-circle': CheckCircle2,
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
  const icon = getText(value).toLowerCase();

  return Object.prototype.hasOwnProperty.call(
    STATS_ICONS,
    icon
  )
    ? icon
    : null;
}

// ==========================================
// STAT ITEM NORMALIZATION
// ==========================================

function normalizeStatItem(item, index) {
  if (!isPlainObject(item)) {
    return null;
  }

  const value = getText(
    getFirstValue(item.value, item.number)
  );

  const label = getText(
    getFirstValue(item.label, item.title, item.name)
  );

  const description = getText(item.description);

  const id = getText(
    getFirstValue(item.id, item.instanceId),
    `stat-${index + 1}`
  );

  const icon = normalizeIcon(item.icon);

  // Statistik yang belum memiliki nilai atau label
  // tidak ditampilkan pada website publik.
  if (!value || !label) {
    return null;
  }

  return {
    id,
    value,
    label,
    description,
    icon,
  };
}

function normalizeStatsItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item, index) =>
      normalizeStatItem(item, index)
    )
    .filter(Boolean);
}

// ==========================================
// VARIANT HELPERS
// ==========================================

function normalizeVariant(value) {
  const variant = getText(value).toLowerCase();

  const supportedVariants = [
    'stats-cards',
    'stats-horizontal',
    'stats-compact',
  ];

  return supportedVariants.includes(variant)
    ? variant
    : 'stats-cards';
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function StatsSection({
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
  // CONTENT
  // ========================================

  const eyebrow = getText(safeContent.eyebrow);
  const title = getText(safeContent.title);
  const description = getText(
    safeContent.description
  );

  const items = normalizeStatsItems(
    safeContent.items
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showSectionHeading =
    safeContent.showSectionHeading !== false;

  const showDescriptions =
    safeContent.showDescriptions !== false;

  const showIcons =
    safeContent.showIcons !== false;

  const hasHeading =
    showSectionHeading &&
    Boolean(eyebrow || title || description);

  const hasItems = items.length > 0;

  // ========================================
  // VISIBILITY
  // ========================================

  if (!hasItems && !previewMode) {
    return null;
  }

  const isEmptyPreview =
    previewMode && !hasItems;

  // ========================================
  // CSS VARIANT CLASS
  // ========================================

  const variantClass = {
    'stats-cards': 'statsCards',
    'stats-horizontal': 'statsHorizontal',
    'stats-compact': 'statsCompact',
  }[selectedVariant];

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`statsSection ${variantClass}`}
      data-section="stats"
      data-variant={selectedVariant}
    >
      <div className="statsContainer">

        {/* SECTION HEADER */}

        {hasHeading && (
          <header className="statsHeader">
            {eyebrow && (
              <span className="statsEyebrow">
                {eyebrow}
              </span>
            )}

            {title && (
              <h2 className="statsHeading">
                {title}
              </h2>
            )}

            {description && (
              <p className="statsDescription">
                {description}
              </p>
            )}
          </header>
        )}

        {/* EMPTY PREVIEW */}

        {isEmptyPreview ? (
          <div className="statsEmpty">
            <div className="statsEmptyIcon">
              <Activity size={25} />
            </div>

            <h3>Belum ada statistik</h3>

            <p>
              Tambahkan statistik usaha melalui panel
              pengaturan untuk menampilkan pencapaian
              atau informasi usaha.
            </p>
          </div>
        ) : (
          <div className="statsGrid">
            {items.map((item, index) => {
              const IconComponent = item.icon
                ? STATS_ICONS[item.icon]
                : null;

              const shouldShowIcon =
                showIcons && Boolean(IconComponent);

              return (
                <article
                  className="statsCard"
                  key={item.id || `stat-${index}`}
                >
                  {shouldShowIcon && (
                    <div className="statsIcon">
                      <IconComponent
                        size={22}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <div className="statsValue">
                    {item.value}
                  </div>

                  <h3 className="statsLabel">
                    {item.label}
                  </h3>

                  {showDescriptions &&
                    item.description && (
                      <p className="statsItemDescription">
                        {item.description}
                      </p>
                    )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <style jsx>{`

        /* ==================================
           SECTION BASE
        ================================== */

        .statsSection {
          position: relative;
          width: 100%;
          padding: clamp(44px, 6vw, 88px) 24px;
          overflow: hidden;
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

        .statsSection *,
        .statsSection *::before,
        .statsSection *::after {
          box-sizing: border-box;
        }

        .statsContainer {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
        }

        /* ==================================
           SECTION HEADER
        ================================== */

        .statsHeader {
          max-width: 720px;
          margin: 0 auto 42px;
          text-align: var(
            --section-text-align,
            center
          );
        }

        .statsEyebrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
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
          letter-spacing: 0.09em;
          text-transform: uppercase;
        }

        .statsHeading {
          margin: 0;
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: var(
            --section-title-size,
            clamp(27px, 4vw, 42px)
          );
          font-weight: var(
            --section-title-weight,
            800
          );
          line-height: 1.2;
          letter-spacing: var(
            --section-letter-spacing,
            -0.025em
          );
          overflow-wrap: anywhere;
        }

        .statsDescription {
          max-width: 620px;
          margin: 15px auto 0;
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
          overflow-wrap: anywhere;
        }

        /* ==================================
           BASE GRID
        ================================== */

        .statsGrid {
          display: grid;
          grid-template-columns: repeat(
            4,
            minmax(0, 1fr)
          );
          gap: 20px;
        }

        /* ==================================
           STATS CARD
        ================================== */

        .statsCard {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 0;
          min-height: 190px;
          padding: 28px 20px;
          overflow: hidden;
          border: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 20px;
          background: var(
            --section-surface,
            var(--website-surface, #ffffff)
          );
          text-align: center;
          transition:
            transform 180ms ease,
            border-color 180ms ease,
            box-shadow 180ms ease;
        }

        .statsCard:hover {
          transform: translateY(-4px);
          border-color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          box-shadow: 0 14px 34px rgba(0, 0, 0, 0.07);
        }

        .statsIcon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 50px;
          height: 50px;
          margin-bottom: 17px;
          flex: 0 0 auto;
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

        .statsValue {
          max-width: 100%;
          color: var(
            --section-title-color,
            var(--section-accent-color,
              var(--website-primary, #16845b)
            )
          );
          font-size: clamp(27px, 3vw, 39px);
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.035em;
          overflow-wrap: anywhere;
        }

        .statsLabel {
          margin: 9px 0 0;
          color: var(
            --section-text-color,
            var(--website-text, #17211d)
          );
          font-size: 15px;
          font-weight: 700;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }

        .statsItemDescription {
          max-width: 260px;
          margin: 8px 0 0;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        /* ==================================
           HORIZONTAL VARIANT
        ================================== */

        .statsHorizontal .statsGrid {
          grid-template-columns: repeat(
            4,
            minmax(0, 1fr)
          );
          gap: 0;
          border: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 20px;
          background: var(
            --section-surface,
            var(--website-surface, #ffffff)
          );
          overflow: hidden;
        }

        .statsHorizontal .statsCard {
          min-height: 175px;
          padding: 28px 18px;
          border: 0;
          border-right: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 0;
          background: transparent;
          box-shadow: none;
        }

        .statsHorizontal .statsCard:last-child {
          border-right: 0;
        }

        .statsHorizontal .statsCard:hover {
          transform: none;
          border-color: var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          background: var(
            --website-soft,
            #f5faf6
          );
          box-shadow: none;
        }

        .statsHorizontal .statsValue {
          font-size: clamp(26px, 3vw, 36px);
        }

        /* ==================================
           COMPACT VARIANT
        ================================== */

        .statsCompact .statsGrid {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: stretch;
          gap: 14px;
        }

        .statsCompact .statsCard {
          flex: 1 1 190px;
          min-width: 160px;
          min-height: 125px;
          padding: 22px 24px;
          border-radius: 16px;
        }

        .statsCompact .statsIcon {
          width: 40px;
          height: 40px;
          margin-bottom: 12px;
          border-radius: 12px;
        }

        .statsCompact .statsIcon :global(svg) {
          width: 19px;
          height: 19px;
        }

        .statsCompact .statsValue {
          font-size: clamp(24px, 2.5vw, 32px);
        }

        .statsCompact .statsLabel {
          margin-top: 6px;
          font-size: 13px;
        }

        .statsCompact .statsItemDescription {
          margin-top: 6px;
          font-size: 12px;
        }

        /* ==================================
           EMPTY PREVIEW
        ================================== */

        .statsEmpty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 210px;
          padding: 32px 22px;
          border: 1px dashed var(
            --section-border-color,
            #cbd5ce
          );
          border-radius: 20px;
          background: var(
            --section-surface,
            #f8faf8
          );
          text-align: center;
        }

        .statsEmptyIcon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          margin-bottom: 15px;
          border-radius: 16px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
        }

        .statsEmpty h3 {
          margin: 0;
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: 16px;
          font-weight: 700;
        }

        .statsEmpty p {
          max-width: 430px;
          margin: 8px 0 0;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: 13px;
          line-height: 1.65;
        }

        /* ==================================
           TABLET
        ================================== */

        @media (max-width: 1000px) {
          .statsGrid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }

          .statsHorizontal .statsGrid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }

          .statsHorizontal .statsCard:nth-child(2) {
            border-right: 0;
          }

          .statsHorizontal .statsCard:nth-child(-n + 2) {
            border-bottom: 1px solid var(
              --section-border-color,
              var(--website-border, #e7ece8)
            );
          }
        }

        /* ==================================
           MOBILE
        ================================== */

        @media (max-width: 600px) {
          .statsSection {
            padding: 44px 18px;
          }

          .statsHeader {
            margin-bottom: 27px;
          }

          .statsGrid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
            gap: 12px;
          }

          .statsCard {
            min-height: 155px;
            padding: 20px 12px;
            border-radius: 16px;
          }

          .statsIcon {
            width: 42px;
            height: 42px;
            margin-bottom: 13px;
            border-radius: 13px;
          }

          .statsIcon :global(svg) {
            width: 20px;
            height: 20px;
          }

          .statsValue {
            font-size: clamp(23px, 6vw, 30px);
          }

          .statsLabel {
            margin-top: 7px;
            font-size: 12px;
          }

          .statsItemDescription {
            font-size: 11px;
          }

          .statsHorizontal .statsGrid {
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
          }

          .statsHorizontal .statsCard {
            min-height: 145px;
            padding: 18px 10px;
          }

          .statsCompact .statsGrid {
            display: grid;
            grid-template-columns: repeat(
              2,
              minmax(0, 1fr)
            );
            gap: 10px;
          }

          .statsCompact .statsCard {
            min-width: 0;
            min-height: 120px;
            padding: 17px 10px;
          }

          .statsCompact .statsValue {
            font-size: 24px;
          }

          .statsEmpty {
            min-height: 180px;
            padding: 25px 16px;
          }
        }

        /* ==================================
           SMALL MOBILE
        ================================== */

        @media (max-width: 360px) {
          .statsSection {
            padding-right: 14px;
            padding-left: 14px;
          }

          .statsGrid,
          .statsHorizontal .statsGrid,
          .statsCompact .statsGrid {
            grid-template-columns: 1fr;
          }

          .statsCard {
            min-height: 135px;
          }

          .statsHorizontal .statsCard {
            border-right: 0;
            border-bottom: 1px solid var(
              --section-border-color,
              var(--website-border, #e7ece8)
            );
          }

          .statsHorizontal .statsCard:last-child {
            border-bottom: 0;
          }
        }

        /* ==================================
           ACCESSIBILITY
        ================================== */

        @media (prefers-reduced-motion: reduce) {
          .statsCard {
            transition: none;
          }

          .statsCard:hover {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
