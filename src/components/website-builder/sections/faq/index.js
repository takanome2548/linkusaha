
'use client';

import { useId, useState } from 'react';

import {
  ChevronDown,
  CircleHelp,
  MessageCircle,
} from 'lucide-react';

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
      value !== null
    ) {
      return value;
    }
  }

  return '';
}

// ==========================================
// FAQ ITEM NORMALIZATION
// ==========================================

function normalizeFaqItem(item, index) {
  if (!isPlainObject(item)) {
    return null;
  }

  const question = getText(
    getFirstValue(
      item.question,
      item.title,
      item.name,
      ''
    )
  );

  const answer = getText(
    getFirstValue(
      item.answer,
      item.description,
      item.content,
      ''
    )
  );

  const id = getText(
    getFirstValue(
      item.id,
      item._id,
      ''
    ),
    `faq-${index + 1}`
  );

  // FAQ yang belum mempunyai pertanyaan atau jawaban
  // tidak ditampilkan pada website publik.
  if (!question || !answer) {
    return null;
  }

  return {
    id: id || `faq-${index + 1}`,
    question,
    answer,
  };
}

function normalizeFaqItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  const usedIds = new Set();

  return items
    .map((item, index) =>
      normalizeFaqItem(item, index)
    )
    .filter(Boolean)
    .map((item, index) => {
      let id = item.id;

      // Hindari React key dan DOM ID yang duplikat.
      if (usedIds.has(id)) {
        id = `faq-${index + 1}`;
      }

      usedIds.add(id);

      return {
        ...item,
        id,
      };
    });
}

// ==========================================
// VARIANT HELPERS
// ==========================================

function normalizeVariant(value) {
  const variant = getText(value).toLowerCase();

  const supportedVariants = [
    'faq-accordion',
    'faq-cards',
    'faq-two-column',
  ];

  return supportedVariants.includes(variant)
    ? variant
    : 'faq-accordion';
}

// ==========================================
// MAIN FAQ COMPONENT
// ==========================================

export default function FAQSection({
  content = {},
  settings = {},
  sectionSettings = {},
  variantId,
  variant,
  previewMode = false,
}) {
  // ========================================
  // UNIQUE IDENTIFIER
  // ========================================

  const reactId = useId();

  const idPrefix = `faq-${reactId.replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  )}`;

  // ========================================
  // ACCORDION STATE
  // ========================================

  const [openItemId, setOpenItemId] = useState(null);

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

  const items = normalizeFaqItems(
    safeContent.items
  );

  // ========================================
  // DISPLAY SETTINGS
  // ========================================

  const showSectionHeading =
    safeContent.showSectionHeading !== false;

  const showQuestionIcons =
    safeContent.showQuestionIcons !== false;

  const showSectionIcon =
    safeContent.showSectionIcon !== false;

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
  // VARIANT CLASS
  // ========================================

  const variantClass = {
    'faq-accordion': 'faqAccordion',
    'faq-cards': 'faqCards',
    'faq-two-column': 'faqTwoColumn',
  }[selectedVariant];

  // ========================================
  // ACCORDION HANDLER
  // ========================================

  const handleToggle = (itemId) => {
    setOpenItemId((current) =>
      current === itemId ? null : itemId
    );
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`faqSection ${variantClass}`}
      data-section="faq"
      data-variant={selectedVariant}
    >
      <div className="faqContainer">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        {hasHeading && (
          <header className="faqHeader">
            {eyebrow && (
              <span className="faqEyebrow">
                {showSectionIcon && (
                  <span className="faqEyebrowIcon">
                    <MessageCircle
                      size={14}
                      aria-hidden="true"
                    />
                  </span>
                )}

                {eyebrow}
              </span>
            )}

            {title && (
              <h2 className="faqHeading">
                {title}
              </h2>
            )}

            {description && (
              <p className="faqDescription">
                {description}
              </p>
            )}
          </header>
        )}

        {/* ==================================
            EMPTY PREVIEW
        ================================== */}

        {isEmptyPreview ? (
          <div className="faqEmpty">
            <div className="faqEmptyIcon">
              <CircleHelp
                size={27}
                aria-hidden="true"
              />
            </div>

            <h3>Belum ada pertanyaan</h3>

            <p>
              Tambahkan pertanyaan dan jawaban yang sering
              ditanyakan pelanggan melalui panel pengaturan.
            </p>
          </div>
        ) : (
          /* ==================================
             FAQ LIST
          ================================== */

          <div className="faqList">
            {items.map((item, index) => {
              const isOpen =
                openItemId === item.id;

              const questionId =
                `${idPrefix}-question-${index}`;

              const answerId =
                `${idPrefix}-answer-${index}`;

              return (
                <article
                  key={item.id}
                  className={[
                    'faqItem',
                    isOpen ? 'faqItemOpen' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {/* QUESTION BUTTON */}

                  <h3 className="faqQuestionHeading">
                    <button
                      id={questionId}
                      type="button"
                      className="faqQuestionButton"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() =>
                        handleToggle(item.id)
                      }
                    >
                      <span className="faqQuestionContent">
                        {showQuestionIcons && (
                          <span className="faqQuestionIcon">
                            <CircleHelp
                              size={19}
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </span>
                        )}

                        <span className="faqQuestionText">
                          {item.question}
                        </span>
                      </span>

                      <span className="faqChevron">
                        <ChevronDown
                          size={19}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </h3>

                  {/* ANSWER PANEL */}

                  <div
                    id={answerId}
                    className="faqAnswerPanel"
                    role="region"
                    aria-labelledby={questionId}
                    hidden={!isOpen}
                  >
                    <div className="faqAnswer">
                      {item.answer}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ==================================
          SECTION CSS
      ================================== */}

      <style jsx>{`

        /* ==================================
           BASE SECTION
        ================================== */

        .faqSection {
          position: relative;
          width: 100%;
          padding: clamp(48px, 6vw, 88px) 24px;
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

        .faqSection *,
        .faqSection *::before,
        .faqSection *::after {
          box-sizing: border-box;
        }

        .faqContainer {
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
        }

        /* ==================================
           HEADER
        ================================== */

        .faqHeader {
          max-width: 720px;
          margin: 0 auto 38px;
          text-align: var(
            --section-text-align,
            center
          );
        }

        .faqEyebrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-bottom: 12px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          font-size: var(
            --section-eyebrow-size,
            13px
          );
          font-weight: 750;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .faqEyebrowIcon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .faqHeading {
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

        .faqDescription {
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
          font-weight: var(
            --section-body-weight,
            400
          );
          line-height: var(
            --section-line-height,
            1.7
          );
          overflow-wrap: anywhere;
        }

        /* ==================================
           FAQ LIST
        ================================== */

        .faqList {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }

        .faqItem {
          min-width: 0;
          overflow: hidden;
          border: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 14px;
          background: var(
            --section-surface,
            var(--website-surface, #ffffff)
          );
          transition:
            border-color 180ms ease,
            box-shadow 180ms ease,
            background 180ms ease;
        }

        .faqItem:hover {
          border-color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
        }

        .faqItemOpen {
          border-color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
        }

        /* ==================================
           QUESTION
        ================================== */

        .faqQuestionHeading {
          margin: 0;
          font-size: inherit;
          font-weight: inherit;
        }

        .faqQuestionButton {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          width: 100%;
          min-height: 72px;
          padding: 20px 23px;
          border: 0;
          background: transparent;
          color: var(
            --section-text-color,
            var(--website-text, #17211d)
          );
          text-align: left;
          font: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .faqQuestionButton:focus-visible {
          outline: 2px solid var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          outline-offset: -4px;
          border-radius: 10px;
        }

        .faqQuestionContent {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
          flex: 1;
        }

        .faqQuestionIcon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 auto;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: var(
            --website-soft,
            #eaf5ef
          );
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
        }

        .faqQuestionText {
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: 15px;
          font-weight: 700;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .faqChevron {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 auto;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          background: transparent;
          transition:
            transform 200ms ease,
            background 180ms ease,
            color 180ms ease;
        }

        .faqItemOpen .faqChevron {
          transform: rotate(180deg);
          background: var(
            --website-soft,
            #eaf5ef
          );
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
        }

        /* ==================================
           ANSWER
        ================================== */

        .faqAnswerPanel {
          display: block;
        }

        .faqAnswerPanel[hidden] {
          display: none;
        }

        .faqAnswer {
          padding: 0 23px 22px 70px;
          color: var(
            --section-muted-color,
            var(--website-muted, #68746d)
          );
          font-size: var(
            --section-body-size,
            14px
          );
          font-weight: var(
            --section-body-weight,
            400
          );
          line-height: var(
            --section-line-height,
            1.75
          );
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        /* ==================================
           ACCORDION VARIANT
        ================================== */

        .faqAccordion .faqList {
          gap: 0;
          border-top: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
        }

        .faqAccordion .faqItem {
          overflow: visible;
          border: 0;
          border-bottom: 1px solid var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
          border-radius: 0;
          background: transparent;
          box-shadow: none;
        }

        .faqAccordion .faqItem:hover,
        .faqAccordion .faqItemOpen {
          border-color: var(
            --section-border-color,
            var(--website-border, #e7ece8)
          );
        }

        .faqAccordion .faqQuestionButton {
          min-height: 76px;
          padding: 20px 8px;
        }

        .faqAccordion .faqAnswer {
          padding-left: 55px;
          padding-right: 48px;
        }

        .faqAccordion .faqChevron {
          background: var(
            --website-soft,
            #eaf5ef
          );
        }

        /* ==================================
           CARDS VARIANT
        ================================== */

        .faqCards .faqList {
          gap: 14px;
        }

        .faqCards .faqItem {
          border-radius: 17px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.025);
        }

        .faqCards .faqQuestionButton {
          min-height: 78px;
          padding: 21px 22px;
        }

        .faqCards .faqItemOpen {
          box-shadow: 0 9px 24px rgba(0, 0, 0, 0.045);
        }

        /* ==================================
           TWO COLUMN VARIANT
        ================================== */

        .faqTwoColumn .faqContainer {
          max-width: 1160px;
        }

        .faqTwoColumn .faqList {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          align-items: start;
          gap: 14px;
        }

        .faqTwoColumn .faqItem {
          border-radius: 14px;
        }

        .faqTwoColumn .faqQuestionButton {
          min-height: 76px;
          padding: 17px;
          gap: 10px;
        }

        .faqTwoColumn .faqQuestionContent {
          gap: 9px;
        }

        .faqTwoColumn .faqQuestionText {
          font-size: 13px;
        }

        .faqTwoColumn .faqQuestionIcon {
          width: 30px;
          height: 30px;
        }

        .faqTwoColumn .faqChevron {
          width: 27px;
          height: 27px;
        }

        .faqTwoColumn .faqAnswer {
          padding: 0 17px 19px 56px;
          font-size: 13px;
        }

        /* ==================================
           EMPTY PREVIEW
        ================================== */

        .faqEmpty {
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

        .faqEmptyIcon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 54px;
          height: 54px;
          margin-bottom: 15px;
          border-radius: 17px;
          color: var(
            --section-accent-color,
            var(--website-primary, #16845b)
          );
          background: var(
            --website-soft,
            #eaf5ef
          );
        }

        .faqEmpty h3 {
          margin: 0;
          color: var(
            --section-title-color,
            var(--website-text, #17211d)
          );
          font-size: 16px;
          font-weight: 750;
        }

        .faqEmpty p {
          max-width: 440px;
          margin: 9px 0 0;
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

        @media (max-width: 850px) {
          .faqTwoColumn .faqList {
            grid-template-columns: 1fr;
          }
        }

        /* ==================================
           MOBILE
        ================================== */

        @media (max-width: 600px) {
          .faqSection {
            padding: 45px 18px;
          }

          .faqHeader {
            margin-bottom: 27px;
          }

          .faqList {
            gap: 10px;
          }

          .faqQuestionButton {
            min-height: 65px;
            padding: 16px;
            gap: 10px;
          }

          .faqQuestionContent {
            gap: 10px;
          }

          .faqQuestionIcon {
            width: 31px;
            height: 31px;
            border-radius: 9px;
          }

          .faqQuestionIcon :global(svg) {
            width: 17px;
            height: 17px;
          }

          .faqQuestionText {
            font-size: 13px;
          }

          .faqChevron {
            width: 28px;
            height: 28px;
          }

          .faqChevron :global(svg) {
            width: 17px;
            height: 17px;
          }

          .faqAnswer {
            padding: 0 16px 18px 57px;
            font-size: 13px;
          }

          .faqAccordion .faqQuestionButton {
            min-height: 67px;
            padding: 16px 4px;
          }

          .faqAccordion .faqAnswer {
            padding-left: 45px;
            padding-right: 8px;
          }

          .faqCards .faqQuestionButton {
            padding: 17px 15px;
          }

          .faqTwoColumn .faqList {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .faqTwoColumn .faqQuestionButton {
            min-height: 64px;
            padding: 15px;
          }

          .faqTwoColumn .faqAnswer {
            padding: 0 15px 17px 54px;
          }

          .faqEmpty {
            min-height: 185px;
            padding: 25px 16px;
          }
        }

        /* ==================================
           SMALL MOBILE
        ================================== */

        @media (max-width: 360px) {
          .faqSection {
            padding-right: 14px;
            padding-left: 14px;
          }

          .faqQuestionButton {
            padding: 14px 11px;
          }

          .faqQuestionText {
            font-size: 12px;
          }

          .faqQuestionIcon {
            width: 27px;
            height: 27px;
          }

          .faqAnswer {
            padding-left: 48px;
          }

          .faqAccordion .faqAnswer {
            padding-left: 39px;
          }
        }

        /* ==================================
           ACCESSIBILITY
        ================================== */

        @media (prefers-reduced-motion: reduce) {
          .faqItem,
          .faqChevron {
            transition: none;
          }
        }

      `}</style>
    </section>
  );
}
