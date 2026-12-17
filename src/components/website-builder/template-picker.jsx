
'use client';

import { useState } from 'react';
import {
  Check,
  LayoutTemplate,
  Sparkles,
  Gamepad2,
  Zap,
} from 'lucide-react';

import {
  templateCategories,
  getTemplatesByCategory,
  getTemplate,
} from '@/lib/website-builder/template-catalog';

import styles from './template-picker.module.css';

export default function TemplatePicker({
  selectedTemplateId = 'modern-01',
  onSelect,
}) {
  const selectedTemplate = getTemplate(selectedTemplateId);

  const [activeCategory, setActiveCategory] = useState(
    selectedTemplate?.category || 'modern'
  );

  const visibleTemplates = getTemplatesByCategory(activeCategory);

  const handleSelect = (templateId) => {
    if (typeof onSelect === 'function') {
      onSelect(templateId);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.intro}>
        <div className={styles.introIcon}>
          <LayoutTemplate size={20} />
        </div>

        <div>
          <strong>Pilih Template Website</strong>
          <p>
            Pilih desain yang sesuai dengan karakter usaha Anda.
          </p>
        </div>
      </div>

      <div className={styles.categoryList}>
        {templateCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={
              activeCategory === category.id
                ? styles.categoryActive
                : styles.category
            }
            onClick={() => setActiveCategory(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className={styles.categoryDescription}>
        {templateCategories.find(
          (category) => category.id === activeCategory
        )?.description}
      </div>

      <div className={styles.templateGrid}>
        {visibleTemplates.map((template) => {
          const isSelected = selectedTemplateId === template.id;
          const isGaming = template.id === 'gaming-01';

          return (
            <button
              key={template.id}
              type="button"
              className={`${styles.templateCard} ${
                isSelected ? styles.templateSelected : ''
              }`}
              onClick={() => handleSelect(template.id)}
              aria-pressed={isSelected}
              aria-label={`Pilih template ${template.name}`}
            >
              <div
                className={styles.thumbnail}
                data-template={template.id}
              >
                {isGaming ? (
                  <div className={styles.gamingPreview}>
                    {/* GAMING HEADER */}
                    <div className={styles.gamingHeader}>
                      <div className={styles.gamingBrand}>
                        <span className={styles.gamingLogo}>
                          <Gamepad2 size={12} />
                        </span>

                        <strong>GAME<span>ZONE</span></strong>
                      </div>

                      <div className={styles.gamingNavigation}>
                        <i />
                        <i />
                        <i />
                      </div>

                      <div className={styles.gamingHeaderButton}>
                        <Zap size={9} />
                      </div>
                    </div>

                    {/* GAMING HERO */}
                    <div className={styles.gamingHero}>
                      <div className={styles.gamingHeroContent}>
                        <span className={styles.gamingEyebrow}>
                          <i />
                          TOP UP GAME FAVORIT
                        </span>

                        <strong>
                          LEVEL UP
                          <span>YOUR GAME</span>
                        </strong>

                        <p>
                          Top up cepat, aman, dan mudah.
                        </p>

                        <div className={styles.gamingHeroButton}>
                          TOP UP SEKARANG
                          <span>→</span>
                        </div>
                      </div>

                      <div className={styles.gamingHeroArtwork}>
                        <div className={styles.gamingArtworkGlow} />
                        <div className={styles.gamingArtworkCircle}>
                          <Gamepad2 size={35} />
                        </div>
                        <span className={styles.gamingArtworkAccent}>
                          +
                        </span>
                      </div>
                    </div>

                    {/* GAME CATALOG */}
                    <div className={styles.gamingCatalog}>
                      <div className={styles.gamingCatalogHeading}>
                        <strong>GAME POPULER</strong>
                        <span>LIHAT SEMUA →</span>
                      </div>

                      <div className={styles.gamingGameGrid}>
                        <div className={styles.gamingGameCard}>
                          <div className={`${styles.gamingGameImage} ${styles.gamingGameOne}`}>
                            <Gamepad2 size={17} />
                          </div>
                          <span>MOBILE LEGENDS</span>
                        </div>

                        <div className={styles.gamingGameCard}>
                          <div className={`${styles.gamingGameImage} ${styles.gamingGameTwo}`}>
                            <Zap size={17} />
                          </div>
                          <span>FREE FIRE</span>
                        </div>

                        <div className={styles.gamingGameCard}>
                          <div className={`${styles.gamingGameImage} ${styles.gamingGameThree}`}>
                            <Gamepad2 size={17} />
                          </div>
                          <span>PUBG MOBILE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={styles.thumbnailHeader}>
                      <span />
                      <span />
                      <span />

                      <div className={styles.miniBrand}>
                        <i />
                        <i />
                      </div>
                    </div>

                    <div className={styles.thumbnailBody}>
                      <div className={styles.thumbnailHero}>
                        <div className={styles.thumbnailText}>
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>

                        <div className={styles.thumbnailImage}>
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>

                      <div className={styles.thumbnailProducts}>
                        <span><i /></span>
                        <span><i /></span>
                        <span><i /></span>
                      </div>
                    </div>
                  </>
                )}

                {template.isFeatured && (
                  <span className={styles.featured}>
                    <Sparkles size={10} />
                    Pilihan
                  </span>
                )}

                {isSelected && (
                  <span className={styles.selectedCheck}>
                    <Check size={15} />
                  </span>
                )}
              </div>

              <div className={styles.templateInfo}>
                <strong>{template.name}</strong>
                <span>{template.description}</span>
              </div>
            </button>
          );
        })}
      </div>

      {visibleTemplates.length === 0 && (
        <div className={styles.emptyState}>
          Belum ada template aktif dalam kategori ini.
        </div>
      )}

      <div className={styles.selectionInfo}>
        <Check size={15} />

        <span>
          Template hanya mengubah tampilan. Informasi usaha dan
          produk tetap dipertahankan.
        </span>
      </div>
    </div>
  );
}
