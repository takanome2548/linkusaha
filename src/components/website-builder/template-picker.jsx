
'use client';

import { useState } from 'react';
import {
  Check,
  LayoutTemplate,
  Sparkles,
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
