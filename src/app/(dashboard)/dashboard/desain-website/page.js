'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  Tablet,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Palette,
  Layers3,
  Settings2,
  Globe,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  X,
  LayoutTemplate,
  ImagePlus,
  Upload,
  GripVertical,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';

import { useWebsiteDraft } from '../../../../lib/website-builder/use-website-draft';
import styles from './editor.module.css';

import {
  addSection,
  duplicateSection,
  changeSectionVariant,
  setSectionVisibility,
  reorderSections,
  changeTheme,
  updateThemeColors,
  getOrderedSections,
} from '../../../../lib/website-builder/preset-engine';

import {
  sectionCatalog,
  getSection,
  getSectionPresets,
} from '../../../../lib/website-builder/section-catalog';

import {
  updateSectionContent,
  duplicateSectionContent,
  removeSectionContent,
  addSectionContent,
  addSectionItem,
  updateSectionItem,
  removeSectionItem,
} from '../../../../lib/website-builder/content-config';

import WebsiteRenderer from '../../../../components/website-builder/website-renderer';
import { getStorageImageUrl } from '../../../../components/website-builder/shared/website-helpers';

/* =========================================================
   THEME PALETTES
========================================================= */

const PALETTES = [
  {
    id: 'fresh-green',
    name: 'Fresh Green',
    colors: {
      primary: '#16845b',
      accent: '#16845b',
      soft: '#eaf5ef',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#17211d',
      muted: '#68746d',
      border: '#e7ece8',
      footerBackground: '#14251d',
      footerText: '#ffffff',
      footerMuted: 'rgba(255,255,255,.68)',
    },
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    colors: {
      primary: '#2879c7',
      accent: '#2879c7',
      soft: '#eaf2fb',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#172033',
      muted: '#68758a',
      border: '#e1eaf4',
      footerBackground: '#14243a',
      footerText: '#ffffff',
      footerMuted: 'rgba(255,255,255,.68)',
    },
  },
  {
    id: 'warm-orange',
    name: 'Warm Orange',
    colors: {
      primary: '#df812e',
      accent: '#df812e',
      soft: '#fff3e8',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#30241b',
      muted: '#7b6b5e',
      border: '#f0e4d8',
      footerBackground: '#332316',
      footerText: '#ffffff',
      footerMuted: 'rgba(255,255,255,.68)',
    },
  },
  {
    id: 'soft-purple',
    name: 'Soft Purple',
    colors: {
      primary: '#8766c5',
      accent: '#8766c5',
      soft: '#f2edfa',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#261e35',
      muted: '#766b85',
      border: '#e8e0f2',
      footerBackground: '#2c2140',
      footerText: '#ffffff',
      footerMuted: 'rgba(255,255,255,.68)',
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    colors: {
      primary: '#d65d83',
      accent: '#d65d83',
      soft: '#fbeef2',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#321e27',
      muted: '#806773',
      border: '#f0dfe5',
      footerBackground: '#38202a',
      footerText: '#ffffff',
      footerMuted: 'rgba(255,255,255,.68)',
    },
  },
];

/* =========================================================
   FIELD CONFIGURATION
========================================================= */

const FIELD_LABELS = {
  eyebrow: 'Teks kecil / eyebrow',
  title: 'Judul',
  heading: 'Judul alternatif',
  subtitle: 'Subjudul',
  description: 'Deskripsi',
  buttonText: 'Teks tombol utama',
  buttonUrl: 'Link tombol utama',
  ctaText: 'Teks tombol',
  ctaUrl: 'Link tombol',
  secondaryButtonText: 'Teks tombol kedua',
  secondaryButtonUrl: 'Link tombol kedua',
  imageAlt: 'Alt gambar',
  imageCaption: 'Caption gambar',
  avatarAlt: 'Alt text foto pelanggan',
  address: 'Alamat',
  addressLabel: 'Label alamat',
  googleMapsUrl: 'Link Google Maps',
  mapEmbedUrl: 'Link embed Google Maps',
  mapTitle: 'Judul peta',
  whatsappNumber: 'Nomor WhatsApp',
  whatsappLabel: 'Label WhatsApp',
  whatsappMessage: 'Pesan WhatsApp default',
  phoneNumber: 'Nomor telepon',
  phoneLabel: 'Label telepon',
  email: 'Alamat email',
  emailLabel: 'Label email',
  allCategoriesLabel: 'Label semua kategori',
  orderButtonText: 'Teks tombol pesan',
  addToCartButtonText: 'Teks tombol tambah ke keranjang',
  unavailableLabel: 'Label produk tidak tersedia',
  emptyStateTitle: 'Judul ketika kosong',
  emptyStateDescription: 'Deskripsi ketika kosong',
  copyrightPrefix: 'Awalan copyright',
  copyright: 'Teks copyright',
  backToTopText: 'Teks kembali ke atas',
  businessName: 'Nama usaha',
  businessDescription: 'Deskripsi usaha',
  tagline: 'Tagline',
  alt: 'Alt text gambar',
  caption: 'Caption gambar',
  name: 'Nama pelanggan',
  role: 'Keterangan pelanggan',
  message: 'Isi testimoni',
  rating: 'Rating',
  label: 'Label',
  url: 'URL / Link',
  href: 'URL / Link',
  platform: 'Platform',
  value: 'Teks',
};

const TEXT_FIELDS = {
  header: [
    'businessName',
    'tagline',
    'buttonText',
    'buttonUrl',
  ],
  hero: [
    'eyebrow',
    'title',
    'subtitle',
    'description',
    'imageAlt',
    'imageCaption',
    'buttonText',
    'buttonUrl',
    'secondaryButtonText',
    'secondaryButtonUrl',
  ],
  about: [
    'eyebrow',
    'title',
    'heading',
    'description',
    'imageAlt',
    'imageCaption',
  ],
  products: [
    'eyebrow',
    'title',
    'description',
    'allCategoriesLabel',
    'orderButtonText',
    'addToCartButtonText',
    'unavailableLabel',
    'emptyStateTitle',
    'emptyStateDescription',
  ],
  categories: [
    'eyebrow',
    'title',
    'description',
  ],
  gallery: [
    'eyebrow',
    'title',
    'description',
  ],
  testimonials: [
    'eyebrow',
    'title',
    'description',
  ],
  location: [
    'eyebrow',
    'title',
    'description',
    'addressLabel',
    'address',
    'googleMapsUrl',
    'mapEmbedUrl',
    'mapTitle',
    'buttonText',
  ],
  contact: [
    'eyebrow',
    'title',
    'description',
    'whatsappNumber',
    'whatsappLabel',
    'whatsappMessage',
    'phoneNumber',
    'phoneLabel',
    'email',
    'emailLabel',
    'address',
    'addressLabel',
    'buttonText',
    'buttonUrl',
  ],
  footer: [
    'businessName',
    'description',
    'copyrightPrefix',
    'copyright',
    'backToTopText',
  ],
};

const IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

/* =========================================================
   GENERAL HELPERS
========================================================= */

function createEditorId(prefix = 'item') {
  return (
    `${prefix}-${Date.now()}-` +
    `${Math.random().toString(36).slice(2, 8)}`
  );
}

function getTypeName(type) {
  return getSection(type)?.name || type;
}

function getVariantOptions(type) {
  const presets = getSectionPresets(type);
  return Array.isArray(presets) ? presets : [];
}

function getVariantId(section) {
  return (
    section?.variantId ||
    section?.presetId ||
    section?.preset ||
    ''
  );
}

function getSectionIdentity(section) {
  return section?.instanceId || section?.id || '';
}

function getSectionType(section) {
  return (
    section?.type ||
    section?.sectionType ||
    section?.id ||
    ''
  );
}

function getSectionTitle(section, contentConfig) {
  const identity = getSectionIdentity(section);
  const sectionType = getSectionType(section);

  const content =
    contentConfig?.sections?.[identity] || {};

  return (
    content.title ||
    content.heading ||
    getSection(sectionType)?.name ||
    getTypeName(sectionType) ||
    'Section'
  );
}

function getItemId(item, index) {
  return item?.id || item?._id || `item-${index}`;
}

function getGalleryImagePath(item) {
  if (typeof item === 'string') return item;

  return (
    item?.image ||
    item?.image_path ||
    item?.image_url ||
    item?.url ||
    ''
  );
}

function getTestimonialAvatarPath(item) {
  return (
    item?.avatar ||
    item?.image ||
    item?.avatar_path ||
    item?.avatar_url ||
    item?.image_path ||
    item?.image_url ||
    ''
  );
}

function resolveImagePreview(storagePath) {
  if (
    !storagePath ||
    typeof storagePath !== 'string'
  ) {
    return '';
  }

  try {
    return getStorageImageUrl(storagePath) || '';
  } catch (error) {
    console.error(
      'Resolve image preview error:',
      error
    );

    return '';
  }
}

function getSimpleItemLabel(
  item,
  index,
  fallback = 'Item'
) {
  return (
    item?.label ||
    item?.title ||
    item?.name ||
    item?.text ||
    `${fallback} ${index + 1}`
  );
}

/**
 * Mengambil nilai profil untuk preview.
 * Jika field konten sudah ada, string kosong tetap dihormati.
 */
function getPreviewBusinessValue(
  content,
  field,
  record,
  recordField = field
) {
  if (
    content &&
    Object.prototype.hasOwnProperty.call(content, field)
  ) {
    return content[field] ?? '';
  }

  return record?.[recordField] ?? '';
}

/**
 * Menormalisasi kategori database agar dapat digunakan
 * komponen CategoriesSection dan ProductsSection.
 *
 * Field asli tetap dipertahankan untuk kompatibilitas.
 */
function normalizePreviewCategory(category) {
  return {
    ...category,

    isActive:
      category?.is_active !== false &&
      category?.isActive !== false,

    image: Object.prototype.hasOwnProperty.call(
      category || {},
      'image'
    )
      ? category.image || ''
      : (
          category?.image_url ||
          category?.image_path ||
          ''
        ),
  };
}

/* =========================================================
   STATUS INDICATOR
========================================================= */

function StatusIndicator({ status, error }) {
  if (error) {
    return (
      <span className={styles.statusError}>
        <AlertCircle size={15} />
        Gagal menyimpan
      </span>
    );
  }

  if (status === 'saving') {
    return (
      <span className={styles.statusSaving}>
        <LoaderCircle
          size={15}
          className={styles.spin}
        />
        Menyimpan...
      </span>
    );
  }

  if (status === 'saved' || status === 'idle') {
    return (
      <span className={styles.statusSaved}>
        <CheckCircle2 size={15} />
        Tersimpan
      </span>
    );
  }

  return (
    <span className={styles.statusSaving}>
      <LoaderCircle
        size={15}
        className={styles.spin}
      />
      Memuat...
    </span>
  );
}

/* =========================================================
   FIELD EDITOR
========================================================= */

function FieldEditor({
  field,
  value,
  onChange,
  placeholder,
}) {
  const label = FIELD_LABELS[field] || field;

  const multiline = [
    'description',
    'whatsappMessage',
    'emptyStateDescription',
    'message',
  ].includes(field);

  const isUrl = [
    'buttonUrl',
    'ctaUrl',
    'secondaryButtonUrl',
    'googleMapsUrl',
    'mapEmbedUrl',
    'url',
    'href',
  ].includes(field);

  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>
        {label}
      </span>

      {multiline ? (
        <textarea
          className={styles.textarea}
          value={value ?? ''}
          placeholder={
            placeholder ||
            `Masukkan ${label.toLowerCase()}`
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          rows={4}
        />
      ) : (
        <input
          className={styles.input}
          type="text"
          value={value ?? ''}
          placeholder={
            placeholder ||
            (
              isUrl
                ? 'https://...'
                : `Masukkan ${label.toLowerCase()}`
            )
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
        />
      )}
    </label>
  );
}

/* =========================================================
   IMAGE UPLOAD FIELD
========================================================= */

function ImageUploadField({
  label = 'Gambar',
  previewUrl = '',
  uploading = false,
  disabled = false,
  error = '',
  onUpload,
  onRemove,
  multiple = false,
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        marginBottom: 15,
        minWidth: 0,
      }}
    >
      <span className={styles.fieldLabel}>
        {label}
      </span>

      {previewUrl ? (
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid #e3ebe5',
            borderRadius: 10,
            background: '#f7faf8',
          }}
        >
          <img
            src={previewUrl}
            alt={label}
            onError={(event) => {
              event.currentTarget.style.opacity = '0.25';
            }}
            style={{
              display: 'block',
              width: '100%',
              maxHeight: 180,
              objectFit: 'contain',
            }}
          />

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled || uploading}
              aria-label="Lepaskan gambar"
              title="Lepaskan gambar"
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 30,
                height: 30,
                display: 'grid',
                placeItems: 'center',
                border: 0,
                borderRadius: 8,
                background: '#fff',
                color: '#d34b4b',
                boxShadow: '0 2px 8px rgba(0,0,0,.12)',
                cursor: 'pointer',
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            minHeight: 105,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            padding: 15,
            border: '1px dashed #cbdacf',
            borderRadius: 10,
            background: '#fafcfb',
            color: '#849188',
          }}
        >
          <ImagePlus size={25} />
          <span style={{ fontSize: 11 }}>
            Belum ada gambar
          </span>
        </div>
      )}

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          minHeight: 40,
          padding: '8px 12px',
          border: '1px solid #dce9e0',
          borderRadius: 8,
          background: '#f1f8f3',
          color: '#16845b',
          fontSize: 12,
          fontWeight: 750,
          cursor:
            disabled || uploading
              ? 'not-allowed'
              : 'pointer',
          opacity:
            disabled || uploading
              ? 0.6
              : 1,
        }}
      >
        {uploading ? (
          <LoaderCircle
            size={15}
            className={styles.spin}
          />
        ) : (
          <Upload size={15} />
        )}

        {uploading
          ? 'Mengunggah gambar...'
          : previewUrl
            ? 'Ganti gambar'
            : multiple
              ? 'Pilih foto'
              : 'Pilih gambar'}

        <input
          type="file"
          accept={IMAGE_ACCEPT}
          multiple={multiple}
          disabled={disabled || uploading}
          onChange={(event) => {
            const files = Array.from(
              event.target.files || []
            );

            if (files.length) {
              onUpload?.(files);
            }

            event.target.value = '';
          }}
          style={{ display: 'none' }}
        />
      </label>

      <span
        style={{
          color: '#89968e',
          fontSize: 10,
          lineHeight: 1.6,
        }}
      >
        Format JPG, PNG, atau WebP. Maksimal 5 MB per gambar.
      </span>

      {error && (
        <p
          style={{
            margin: 0,
            color: '#d34b4b',
            fontSize: 11,
            lineHeight: 1.5,
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   PALETTE SELECTOR
========================================================= */

function PaletteSelector({
  designConfig,
  onChange,
}) {
  const activeId =
    designConfig?.themeId || 'fresh-green';

  return (
    <div className={styles.paletteList}>
      {PALETTES.map((palette) => (
        <button
          key={palette.id}
          type="button"
          className={[
            styles.paletteButton,
            activeId === palette.id
              ? styles.paletteActive
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onChange(palette)}
        >
          <span className={styles.paletteDots}>
            <span
              style={{
                background: palette.colors.primary,
              }}
            />
            <span
              style={{
                background: palette.colors.soft,
              }}
            />
            <span
              style={{
                background: palette.colors.text,
              }}
            />
          </span>

          <span>{palette.name}</span>

          {activeId === palette.id && (
            <CheckCircle2 size={16} />
          )}
        </button>
      ))}
    </div>
  );
}

/* =========================================================
   VARIANT THUMBNAIL
========================================================= */

function VariantThumbnail({
  sectionType,
  variantId,
}) {
  const id = String(variantId || '').toLowerCase();

  const primary = '#16845b';
  const soft = '#dcefe4';
  const dark = '#34483a';
  const muted = '#cbd7cf';

  const line = (
    width = '70%',
    height = 4,
    color = muted
  ) => (
    <span
      style={{
        display: 'block',
        width,
        height,
        borderRadius: 5,
        background: color,
      }}
    />
  );

  const image = (width = '100%', height = 38) => (
    <span
      style={{
        display: 'block',
        width,
        height,
        borderRadius: 5,
        background:
          'linear-gradient(135deg, #dce9df, #b8d5c2)',
      }}
    />
  );

  const button = () => (
    <span
      style={{
        display: 'block',
        width: 32,
        height: 8,
        borderRadius: 5,
        background: primary,
      }}
    />
  );

  const card = (height = 30) => (
    <span
      style={{
        display: 'block',
        flex: 1,
        height,
        borderRadius: 5,
        border: '1px solid #e4ebe6',
        background: '#fff',
      }}
    />
  );

  const base = {
    width: '100%',
    height: 94,
    padding: 8,
    overflow: 'hidden',
    borderRadius: 8,
    background: '#f7faf8',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    boxSizing: 'border-box',
  };

  let preview;

  if (sectionType === 'hero') {
    if (id.includes('center') || id.includes('minimal')) {
      preview = (
        <div
          style={{
            ...base,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {line('25%', 3, primary)}
          {line('65%', 7, dark)}
          {line('48%', 4)}
          {button()}
        </div>
      );
    } else if (
      id.includes('full') ||
      id.includes('banner') ||
      id.includes('layered')
    ) {
      preview = (
        <div
          style={{
            ...base,
            justifyContent: 'flex-end',
            background:
              'linear-gradient(135deg, #d9e9de, #a8cbb4)',
          }}
        >
          {line('55%', 6, dark)}
          {line('40%', 4, '#819c89')}
          {button()}
        </div>
      );
    } else {
      preview = (
        <div
          style={{
            ...base,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {line('80%', 6, dark)}
            {line('90%', 4)}
            {button()}
          </div>

          <div style={{ flex: 1 }}>
            {id.includes('shape') || id.includes('image') ? (
              <span
                style={{
                  display: 'block',
                  height: 65,
                  borderRadius: '45% 45% 10px 10px',
                  background:
                    'linear-gradient(135deg, #c8e2d1, #8dbb9d)',
                }}
              />
            ) : (
              image('100%', 62)
            )}
          </div>
        </div>
      );
    }
  } else if (
    ['products', 'categories', 'gallery'].includes(sectionType)
  ) {
    preview = (
      <div style={base}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {line('32%', 3, primary)}
          {line('58%', 6, dark)}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: id.includes('list')
              ? '1fr'
              : 'repeat(3, 1fr)',
            gap: 5,
            flex: 1,
          }}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <span
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                padding: id.includes('card') ? 3 : 0,
                borderRadius: 5,
                border: id.includes('card')
                  ? '1px solid #e3ebe5'
                  : 0,
                background: '#fff',
              }}
            >
              {image('100%', id.includes('list') ? 10 : 26)}
              {line('75%', 3)}
              {line('48%', 3, soft)}
            </span>
          ))}
        </div>
      </div>
    );
  } else if (sectionType === 'header') {
    preview = (
      <div
        style={{
          ...base,
          gap: 8,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: 5,
              background: primary,
            }}
          />

          <div
            style={{
              display: 'flex',
              gap: 4,
            }}
          >
            {line('16px', 3)}
            {line('16px', 3)}
            {line('16px', 3)}
          </div>

          {id.includes('floating') ? button() : null}
        </div>

        <div
          style={{
            height: 35,
            borderRadius: id.includes('overlay') ? 8 : 4,
            background: id.includes('overlay')
              ? '#dce9df'
              : '#fff',
            border: '1px solid #e4ebe6',
          }}
        />
      </div>
    );
  } else if (sectionType === 'about') {
    preview = (
      <div
        style={{
          ...base,
          flexDirection: id.includes('center')
            ? 'column'
            : 'row',
          alignItems: 'center',
        }}
      >
        {id.includes('center') ? (
          <>
            {line('30%', 4, primary)}
            {line('65%', 7, dark)}
            {image('65%', 34)}
            {line('80%', 3)}
          </>
        ) : (
          <>
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {line('55%', 4, primary)}
              {line('85%', 7, dark)}
              {line('95%', 3)}
              {line('75%', 3)}
            </div>

            <div style={{ flex: 1 }}>
              {image('100%', 65)}
            </div>
          </>
        )}
      </div>
    );
  } else if (sectionType === 'testimonials') {
    preview = (
      <div
        style={{
          ...base,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {line('28%', 4, primary)}
        {line('55%', 6, dark)}

        <div
          style={{
            display: 'flex',
            gap: 5,
            width: '100%',
          }}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <span
              key={index}
              style={{
                flex: 1,
                height: 34,
                border: '1px solid #e4ebe6',
                borderRadius: id.includes('quote') ? 2 : 6,
                background: '#fff',
              }}
            />
          ))}
        </div>
      </div>
    );
  } else if (sectionType === 'location') {
    preview = (
      <div
        style={{
          ...base,
          flexDirection: id.includes('center')
            ? 'column'
            : 'row',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {line('65%', 6, dark)}
          {line('85%', 4)}
          {line('75%', 4)}
          {button()}
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 35,
            borderRadius: 5,
            background:
              'linear-gradient(45deg, #e2ece5 25%, #f4f8f5 25%, #f4f8f5 50%, #e2ece5 50%, #e2ece5 75%, #f4f8f5 75%)',
            backgroundSize: '12px 12px',
          }}
        />
      </div>
    );
  } else if (sectionType === 'contact') {
    preview = (
      <div
        style={{
          ...base,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {line('35%', 4, primary)}
        {line('65%', 7, dark)}

        <div
          style={{
            display: 'flex',
            width: '85%',
            gap: 5,
          }}
        >
          {card(25)}
          {card(25)}
        </div>

        {button()}
      </div>
    );
  } else if (sectionType === 'footer') {
    preview = (
      <div
        style={{
          ...base,
          justifyContent: 'flex-end',
          background: '#30483a',
        }}
      >
        {line('30%', 5, '#fff')}

        <div
          style={{
            display: 'flex',
            gap: 8,
          }}
        >
          {Array.from({
            length: id.includes('columns') ? 3 : 2,
          }).map((_, index) => (
            <span
              key={index}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              {line('75%', 3, '#d4e4d9')}
              {line('55%', 3, '#8eaa98')}
              {line('65%', 3, '#8eaa98')}
            </span>
          ))}
        </div>
      </div>
    );
  } else {
    preview = (
      <div
        style={{
          ...base,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {line('55%', 6, dark)}

        <div
          style={{
            display: 'flex',
            width: '90%',
            gap: 5,
          }}
        >
          {card(35)}
          {card(35)}
          {card(35)}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
        borderRadius: 9,
        border: '1px solid #e5ece7',
        background: '#f7faf8',
      }}
    >
      {preview}
    </div>
  );
}

/* =========================================================
   VARIANT SELECTOR
========================================================= */

function VariantSelector({
  section,
  onChange,
}) {
  if (!section) return null;

  const variants = getVariantOptions(section.type);
  const activeId = getVariantId(section);

  if (!variants.length) return null;

  return (
    <div className={styles.variantPanel}>
      <div className={styles.variantPanelHeading}>
        <strong>Pilihan Tampilan</strong>
        <span className={styles.variantCount}>
          {variants.length} varian
        </span>
      </div>

      <p className={styles.variantDescription}>
        Pilih tampilan yang paling sesuai dengan kebutuhan website.
      </p>

      <div className={styles.variantGrid}>
        {variants.map((variant) => {
          const active = activeId === variant.id;

          return (
            <button
              key={variant.id}
              type="button"
              className={[
                styles.variantCard,
                active ? styles.variantCardActive : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onChange(variant.id)}
              aria-pressed={active}
              title={variant.description || variant.name}
            >
              <VariantThumbnail
                sectionType={section.type}
                variantId={variant.id}
              />

              <span className={styles.variantCardInfo}>
                <strong className={styles.variantCardName}>
                  {variant.name}
                </strong>

                {active && (
                  <CheckCircle2
                    size={14}
                    className={styles.variantCheck}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
/* =========================================================
   MAIN EDITOR PAGE
========================================================= */

export default function DesainWebsitePage() {
  const {
    designConfig,
    setDesignConfig,
    contentConfig,
    setContentConfig,
    businessRecord,
    isLoaded,
    saveStatus,
    loadError,
    conflictError,
    reloadDraft,
    publishWebsite,
    publishStatus,
    uploadSectionImage,
  } = useWebsiteDraft();

  // Client Supabase khusus untuk mengambil katalog preview.
  const supabase = useMemo(
    () => createClient(),
    []
  );

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [leftPanelTab, setLeftPanelTab] = useState('sections');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [showAddSection, setShowAddSection] = useState(false);
  const [addingType, setAddingType] = useState('hero');
  const [publishing, setPublishing] = useState(false);
  const [mobileEditorTab, setMobileEditorTab] = useState('preview');
  const [uploadingImages, setUploadingImages] = useState({});
  const [uploadedImageUrls, setUploadedImageUrls] = useState({});
  const [imageUploadErrors, setImageUploadErrors] = useState({});

  // Data katalog untuk preview editor.
  const [editorProducts, setEditorProducts] = useState([]);
  const [editorCategories, setEditorCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');

  // State drag and drop section.
  const [draggedSectionId, setDraggedSectionId] = useState(null);
  const [dragOverSectionId, setDragOverSectionId] = useState(null);

  /* -------------------------------------------------------
     DERIVED DATA
  ------------------------------------------------------- */

  const sections = useMemo(() => {
    if (!designConfig) return [];

    return getOrderedSections(
      designConfig,
      { includeHidden: true }
    );
  }, [designConfig]);

  const selectedSection = sections.find(
    (section) =>
      getSectionIdentity(section) === selectedSectionId
  ) || null;

  const selectedContent = selectedSection
    ? (
        contentConfig?.sections?.[
          getSectionIdentity(selectedSection)
        ] || {}
      )
    : {};

  const selectedFields = selectedSection
    ? TEXT_FIELDS[getSectionType(selectedSection)] || []
    : [];

  const editorLayoutClass = [
    styles.editorLayout,
    !showLeftPanel ? styles.leftPanelHidden : '',
    !showRightPanel ? styles.rightPanelHidden : '',
  ]
    .filter(Boolean)
    .join(' ');

  /**
   * Mengambil produk, kategori, denominasi, dan form pelanggan
   * untuk live preview editor.
   *
   * Kategori merupakan fitur universal untuk semua bisnis.
   * Tidak ada pemeriksaan template atau jenis usaha.
   *
   * Sumber data:
   * - products
   * - product_categories
   * - product_denominations
   * - product_form_fields
   *
   * Struktur produk tetap dilengkapi denominations dan form_fields
   * agar kompatibel dengan renderer yang sudah digunakan.
   */
  useEffect(() => {
    let cancelled = false;

    async function loadEditorCatalog() {
      if (!isLoaded || !businessRecord?.id) {
        setEditorProducts([]);
        setEditorCategories([]);
        setCatalogError('');
        setCatalogLoading(false);
        return;
      }

      setCatalogLoading(true);
      setCatalogError('');

      try {
        // ======================================
        // LOAD PRODUCTS
        // ======================================

        const {
          data: productRows,
          error: productsError,
        } = await supabase
          .from('products')
          .select('*')
          .eq('business_id', businessRecord.id)
          .order('sort_order')
          .order('created_at');

        if (productsError) {
          throw productsError;
        }

        const productList = productRows || [];

        // ======================================
        // LOAD PRODUCT CATEGORIES
        // UNIVERSAL UNTUK SEMUA BISNIS
        // ======================================

        const {
          data: categoryRows,
          error: categoryError,
        } = await supabase
          .from('product_categories')
          .select('*')
          .eq('business_id', businessRecord.id)
          .order('sort_order')
          .order('created_at');

        let categoryLoadError = '';

        if (categoryError) {
          console.error(
            'Gagal mengambil kategori preview:',
            categoryError
          );

          categoryLoadError =
            categoryError.message ||
            'Kategori produk gagal dimuat.';
        }

        // ======================================
        // LOAD DENOMINATIONS & FORM FIELDS
        // ======================================

        const productIds = productList.map(
          (product) => product.id
        );

        let denominations = [];
        let formFields = [];

        if (productIds.length > 0) {
          const [
            {
              data: denominationData,
              error: denominationError,
            },
            {
              data: fieldData,
              error: fieldError,
            },
          ] = await Promise.all([
            supabase
              .from('product_denominations')
              .select('*')
              .in('product_id', productIds)
              .order('sort_order')
              .order('created_at'),

            supabase
              .from('product_form_fields')
              .select('*')
              .in('product_id', productIds)
              .order('sort_order')
              .order('created_at'),
          ]);

          if (denominationError) {
            console.error(
              'Gagal mengambil nominal preview:',
              denominationError
            );
          }

          if (fieldError) {
            console.error(
              'Gagal mengambil field pelanggan preview:',
              fieldError
            );
          }

          denominations = denominationData || [];
          formFields = fieldData || [];
        }

        // ======================================
        // GROUP DENOMINATIONS BY PRODUCT
        // ======================================

        const denominationsMap = new Map();

        for (const item of denominations) {
          if (
            !denominationsMap.has(item.product_id)
          ) {
            denominationsMap.set(
              item.product_id,
              []
            );
          }

          denominationsMap.get(item.product_id).push(
            item
          );
        }

        // ======================================
        // GROUP FORM FIELDS BY PRODUCT
        // ======================================

        const formFieldsMap = new Map();

        for (const item of formFields) {
          if (!formFieldsMap.has(item.product_id)) {
            formFieldsMap.set(
              item.product_id,
              []
            );
          }

          formFieldsMap.get(item.product_id).push(
            item
          );
        }

        // ======================================
        // BUILD PRODUCTS WITH DETAILS
        // ======================================

        const productsWithDetails = productList.map(
          (product) => ({
            ...product,

            denominations:
              denominationsMap.get(product.id) || [],

            form_fields:
              formFieldsMap.get(product.id) || [],
          })
        );

        // ======================================
        // NORMALIZE CATEGORY DATA
        // ======================================

        const normalizedCategories = (
          categoryRows || []
        ).map(normalizePreviewCategory);

        if (cancelled) return;

        setEditorProducts(productsWithDetails);
        setEditorCategories(normalizedCategories);
        setCatalogError(categoryLoadError);
      } catch (error) {
        console.error(
          'Gagal memuat katalog preview:',
          error
        );

        if (cancelled) return;

        setEditorProducts([]);
        setEditorCategories([]);

        setCatalogError(
          error?.message ||
          'Produk dan kategori gagal dimuat untuk preview.'
        );
      } finally {
        if (!cancelled) {
          setCatalogLoading(false);
        }
      }
    }

    loadEditorCatalog();

    return () => {
      cancelled = true;
    };
  }, [
    supabase,
    businessRecord?.id,
    isLoaded,
  ]);

  const business = useMemo(() => {
    const record = businessRecord || {};
    const content = contentConfig?.business || {};

    return {
      ...record,

      // Nilai string kosong dari editor tetap dipertahankan.
      name: getPreviewBusinessValue(
        content,
        'name',
        record,
        'name'
      ),

      description: getPreviewBusinessValue(
        content,
        'description',
        record,
        'description'
      ),

      tagline: getPreviewBusinessValue(
        content,
        'tagline',
        record,
        'tagline'
      ),

      logo_url: getPreviewBusinessValue(
        content,
        'logo',
        record,
        'logo_url'
      ),

      cover_url: getPreviewBusinessValue(
        content,
        'cover',
        record,
        'cover_url'
      ),

      whatsapp_number: getPreviewBusinessValue(
        content,
        'whatsappNumber',
        record,
        'whatsapp_number'
      ),

      phone_number: getPreviewBusinessValue(
        content,
        'phoneNumber',
        record,
        'phone_number'
      ),

      email: getPreviewBusinessValue(
        content,
        'email',
        record,
        'email'
      ),

      address: getPreviewBusinessValue(
        content,
        'address',
        record,
        'address'
      ),

      google_maps_url: getPreviewBusinessValue(
        content,
        'googleMapsUrl',
        record,
        'google_maps_url'
      ),

      instagram_url: getPreviewBusinessValue(
        content,
        'instagramUrl',
        record,
        'instagram_url'
      ),

      facebook_url: getPreviewBusinessValue(
        content,
        'facebookUrl',
        record,
        'facebook_url'
      ),

      tiktok_url: getPreviewBusinessValue(
        content,
        'tiktokUrl',
        record,
        'tiktok_url'
      ),

      shopee_url: getPreviewBusinessValue(
        content,
        'shopeeUrl',
        record,
        'shopee_url'
      ),

      tokopedia_url: getPreviewBusinessValue(
        content,
        'tokopediaUrl',
        record,
        'tokopedia_url'
      ),

      additional_contact: getPreviewBusinessValue(
        content,
        'additionalContact',
        record,
        'additional_contact'
      ),
    };
  }, [
    businessRecord,
    contentConfig,
  ]);

  /* -------------------------------------------------------
     SECTION AND CONTENT HANDLERS
  ------------------------------------------------------- */

  const handleSelectSection = (instanceId) => {
    setSelectedSectionId(instanceId);
    setLeftPanelTab('sections');
    setMobileEditorTab('properties');
  };

  const handleContentChange = (field, value) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      updateSectionContent(
        current,
        selectedSection.instanceId,
        { [field]: value },
        selectedSection.type
      )
    );
  };

  const handleArrayItemAdd = (field, item) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      addSectionItem(
        current,
        selectedSection.instanceId,
        field,
        item,
        selectedSection.type
      )
    );
  };

  const handleArrayItemChange = (
    field,
    itemId,
    updates
  ) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      updateSectionItem(
        current,
        selectedSection.instanceId,
        field,
        itemId,
        updates,
        selectedSection.type
      )
    );
  };

  const handleArrayItemRemove = (
    field,
    itemId
  ) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      removeSectionItem(
        current,
        selectedSection.instanceId,
        field,
        itemId,
        selectedSection.type
      )
    );
  };

  /* -------------------------------------------------------
     IMAGE STATE HELPERS
  ------------------------------------------------------- */

  const getImageKey = (
    sectionId,
    field,
    itemId = ''
  ) => (
    `${sectionId}:${field}:${itemId || 'main'}`
  );

  const getImagePreview = (
    key,
    storagePath = ''
  ) => (
    uploadedImageUrls[key] ||
    resolveImagePreview(storagePath)
  );

  const isImageUploading = (key) =>
    Boolean(uploadingImages[key]);

  const getImageError = (key) =>
    imageUploadErrors[key] || '';

  const setImageUploading = (key, value) => {
    setUploadingImages((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const setImageError = (key, message) => {
    setImageUploadErrors((current) => {
      const next = { ...current };

      if (message) {
        next[key] = message;
      } else {
        delete next[key];
      }

      return next;
    });
  };

  const removeImagePreview = (key) => {
    setUploadedImageUrls((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });

    setImageError(key, '');
  };

  /* -------------------------------------------------------
     IMAGE VALIDATION
  ------------------------------------------------------- */

  const validateImageFile = (file) => {
    if (!file) {
      return 'File gambar tidak ditemukan.';
    }

    if (
      typeof File !== 'undefined' &&
      !(file instanceof File)
    ) {
      return 'File gambar tidak valid.';
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return 'Format gambar harus JPG, PNG, atau WebP.';
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return 'Ukuran gambar maksimal 5 MB.';
    }

    return '';
  };

  /* -------------------------------------------------------
     SINGLE IMAGE UPLOAD
  ------------------------------------------------------- */

  const uploadImage = async ({
    file,
    field,
    key,
    itemId = null,
    itemField = null,
    itemCollection = field,
  }) => {
    if (!selectedSection || !file) return null;

    if (typeof uploadSectionImage !== 'function') {
      setImageError(
        key,
        'Fungsi upload gambar belum tersedia pada useWebsiteDraft.'
      );

      return null;
    }

    const validationError = validateImageFile(file);

    if (validationError) {
      setImageError(key, validationError);
      return null;
    }

    if (isImageUploading(key)) return null;

    setImageError(key, '');
    setImageUploading(key, true);

    try {
      const storageField = itemId
        ? `${field}-${itemId}-${itemField || 'image'}`
        : field;

      const result = await uploadSectionImage(
        file,
        selectedSection.instanceId,
        storageField
      );

      if (!result?.path) {
        throw new Error(
          'Path gambar tidak ditemukan dari hasil upload.'
        );
      }

      if (itemId && itemField) {
        setContentConfig((current) =>
          updateSectionItem(
            current,
            selectedSection.instanceId,
            itemCollection,
            itemId,
            { [itemField]: result.path },
            selectedSection.type
          )
        );
      } else {
        handleContentChange(field, result.path);
      }

      if (result.publicUrl) {
        setUploadedImageUrls((current) => ({
          ...current,
          [key]: result.publicUrl,
        }));
      } else {
        removeImagePreview(key);
      }

      return result;
    } catch (error) {
      console.error(
        'Upload section image error:',
        error
      );

      setImageError(
        key,
        error?.message || 'Gagal mengunggah gambar.'
      );

      return null;
    } finally {
      setImageUploading(key, false);
    }
  };

  const unlinkSingleImage = (field, key) => {
    if (!selectedSection) return;

    handleContentChange(field, '');
    removeImagePreview(key);
  };

  /* -------------------------------------------------------
     GALLERY HANDLERS
  ------------------------------------------------------- */

  const uploadGalleryImages = async (files) => {
    if (!selectedSection || !files?.length) return;

    for (const file of files) {
      const itemId = createEditorId('gallery');

      const key = getImageKey(
        selectedSection.instanceId,
        'gallery',
        itemId
      );

      const validationError = validateImageFile(file);

      if (validationError) {
        setImageError(
          key,
          `${file.name}: ${validationError}`
        );

        continue;
      }

      setImageError(key, '');
      setImageUploading(key, true);

      try {
        if (typeof uploadSectionImage !== 'function') {
          throw new Error(
            'Fungsi upload gambar belum tersedia.'
          );
        }

        const result = await uploadSectionImage(
          file,
          selectedSection.instanceId,
          `gallery-${itemId}-image`
        );

        if (!result?.path) {
          throw new Error(
            'Path gambar tidak ditemukan.'
          );
        }

        setContentConfig((current) =>
          addSectionItem(
            current,
            selectedSection.instanceId,
            'images',
            {
              id: itemId,
              image: result.path,
              alt: '',
              caption: '',
            },
            'gallery'
          )
        );

        if (result.publicUrl) {
          setUploadedImageUrls((current) => ({
            ...current,
            [key]: result.publicUrl,
          }));
        }
      } catch (error) {
        console.error(
          'Upload gallery image error:',
          error
        );

        setImageError(
          key,
          error?.message || 'Gagal mengunggah foto galeri.'
        );
      } finally {
        setImageUploading(key, false);
      }
    }
  };

  const handleGalleryItemChange = (
    itemId,
    updates
  ) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      updateSectionItem(
        current,
        selectedSection.instanceId,
        'images',
        itemId,
        updates,
        'gallery'
      )
    );
  };

  const handleRemoveGalleryItem = (itemId) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      removeSectionItem(
        current,
        selectedSection.instanceId,
        'images',
        itemId,
        'gallery'
      )
    );

    removeImagePreview(
      getImageKey(
        selectedSection.instanceId,
        'gallery',
        itemId
      )
    );
  };
    /* -------------------------------------------------------
     TESTIMONIAL HANDLERS
     content-config.js v2 menyimpan testimoni pada field "items".
  ------------------------------------------------------- */

  const uploadTestimonialAvatar = async (
    itemId,
    file
  ) => {
    if (!selectedSection || !file) return;

    const key = getImageKey(
      selectedSection.instanceId,
      'testimonials',
      itemId
    );

    const validationError = validateImageFile(file);

    if (validationError) {
      setImageError(key, validationError);
      return;
    }

    if (typeof uploadSectionImage !== 'function') {
      setImageError(
        key,
        'Fungsi upload gambar belum tersedia.'
      );

      return;
    }

    if (isImageUploading(key)) return;

    setImageError(key, '');
    setImageUploading(key, true);

    try {
      const result = await uploadSectionImage(
        file,
        selectedSection.instanceId,
        `testimonial-${itemId}-avatar`
      );

      if (!result?.path) {
        throw new Error(
          'Path foto pelanggan tidak ditemukan.'
        );
      }

      setContentConfig((current) =>
        updateSectionItem(
          current,
          selectedSection.instanceId,
          'items',
          itemId,
          { avatar: result.path },
          'testimonials'
        )
      );

      if (result.publicUrl) {
        setUploadedImageUrls((current) => ({
          ...current,
          [key]: result.publicUrl,
        }));
      } else {
        removeImagePreview(key);
      }
    } catch (error) {
      console.error(
        'Upload testimonial avatar error:',
        error
      );

      setImageError(
        key,
        error?.message ||
        'Gagal mengunggah foto pelanggan.'
      );
    } finally {
      setImageUploading(key, false);
    }
  };

  const handleTestimonialChange = (
    itemId,
    updates
  ) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      updateSectionItem(
        current,
        selectedSection.instanceId,
        'items',
        itemId,
        updates,
        'testimonials'
      )
    );
  };

  const handleRemoveTestimonial = (itemId) => {
    if (!selectedSection) return;

    setContentConfig((current) =>
      removeSectionItem(
        current,
        selectedSection.instanceId,
        'items',
        itemId,
        'testimonials'
      )
    );

    removeImagePreview(
      getImageKey(
        selectedSection.instanceId,
        'testimonials',
        itemId
      )
    );
  };

  const handleAddTestimonial = () => {
    if (!selectedSection) return;

    const itemId = createEditorId('testimonial');

    setContentConfig((current) =>
      addSectionItem(
        current,
        selectedSection.instanceId,
        'items',
        {
          id: itemId,
          name: '',
          role: '',
          message: '',
          rating: 5,
          avatar: '',
          avatarAlt: '',
        },
        'testimonials'
      )
    );
  };

  /* -------------------------------------------------------
     SECTION HANDLERS
  ------------------------------------------------------- */

  const handleVariantChange = (variantId) => {
    if (!selectedSection) return;

    setDesignConfig((current) =>
      changeSectionVariant(
        current,
        selectedSection.instanceId,
        variantId
      )
    );
  };

  const handleAddSection = (type) => {
    if (!designConfig || !type) return;

    const existingIds = new Set(
      sections.map((section) => section.instanceId)
    );

    const nextDesignConfig = addSection(
      designConfig,
      type
    );

    const nextSections = getOrderedSections(
      nextDesignConfig,
      { includeHidden: true }
    );

    const newSection = nextSections.find(
      (section) =>
        !existingIds.has(section.instanceId)
    );

    if (!newSection) {
      console.error(
        'Section baru tidak ditemukan setelah proses penambahan.'
      );

      return;
    }

    setDesignConfig(nextDesignConfig);

    setContentConfig((current) =>
      addSectionContent(
        current,
        newSection.instanceId,
        newSection.type
      )
    );

    setSelectedSectionId(newSection.instanceId);
    setLeftPanelTab('sections');
    setMobileEditorTab('properties');
    setShowAddSection(false);
    setAddingType('hero');
  };

  const handleDuplicateSection = (section) => {
    if (!section) return;

    const newInstanceId = createEditorId('section');

    setDesignConfig((current) =>
      duplicateSection(
        current,
        section.instanceId,
        newInstanceId
      )
    );

    setContentConfig((current) =>
      duplicateSectionContent(
        current,
        section.instanceId,
        newInstanceId,
        section.type
      )
    );

    setSelectedSectionId(newInstanceId);
    setMobileEditorTab('properties');
  };

  const handleRemoveSection = (section) => {
    const sectionId = getSectionIdentity(section);
    const sectionType = getSectionType(section);

    if (!sectionId || !sectionType) {
      console.error(
        'Identitas section tidak valid:',
        section
      );

      return;
    }

    const confirmed = window.confirm(
      `Hapus section ${getTypeName(sectionType)} dari website?`
    );

    if (!confirmed) return;

    // Hapus section berdasarkan identitas instance.
    // Tidak ada pengecualian untuk section required.
    setDesignConfig((current) => {
      if (
        !current ||
        !Array.isArray(current.sections)
      ) {
        return current;
      }

      const nextSections = current.sections.filter(
        (item) =>
          getSectionIdentity(item) !== sectionId
      );

      if (
        nextSections.length === current.sections.length
      ) {
        console.warn(
          'Section yang akan dihapus tidak ditemukan:',
          sectionId
        );

        return current;
      }

      return {
        ...current,
        sections: nextSections,
      };
    });

    setContentConfig((current) =>
      removeSectionContent(current, sectionId)
    );

    if (
      String(selectedSectionId || '') === sectionId
    ) {
      setSelectedSectionId(null);
      setMobileEditorTab('sections');
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  /* -------------------------------------------------------
     VISIBILITY HANDLER

     isVisible yang belum didefinisikan dianggap visible.
     Klik pertama mengubah visible menjadi hidden (false).
  ------------------------------------------------------- */

  const handleToggleVisibility = (section) => {
    const sectionId = getSectionIdentity(section);

    if (!sectionId) return;

    const nextVisibility = section.visible === false;

    setDesignConfig((current) =>
      setSectionVisibility(
        current,
        sectionId,
        nextVisibility
      )
    );
  };

  /* -------------------------------------------------------
     DRAG AND DROP SECTION HANDLERS
  ------------------------------------------------------- */

  const handleSectionDragStart = (
    event,
    section
  ) => {
    const sectionId = getSectionIdentity(section);

    if (!sectionId || !event.dataTransfer) {
      event.preventDefault();
      return;
    }

    setDraggedSectionId(sectionId);
    setDragOverSectionId(null);

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(
      'text/plain',
      sectionId
    );
  };

  const handleSectionDragOver = (
    event,
    section
  ) => {
    event.preventDefault();

    const targetId = getSectionIdentity(section);

    if (!targetId || !draggedSectionId) return;

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }

    if (dragOverSectionId !== targetId) {
      setDragOverSectionId(targetId);
    }
  };

  const handleSectionDrop = (
    event,
    targetSection
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const sourceId =
      event.dataTransfer?.getData('text/plain') ||
      draggedSectionId;

    const targetId = getSectionIdentity(targetSection);

    if (
      !sourceId ||
      !targetId ||
      sourceId === targetId
    ) {
      setDraggedSectionId(null);
      setDragOverSectionId(null);
      return;
    }

    const targetRect =
      event.currentTarget.getBoundingClientRect();

    const dropAfter =
      event.clientY >
      targetRect.top + targetRect.height / 2;

    setDesignConfig((current) => {
      const currentSections = getOrderedSections(
        current,
        { includeHidden: true }
      );

      const nextIds = currentSections
        .map(getSectionIdentity)
        .filter(Boolean);

      const sourceIndex = nextIds.indexOf(sourceId);
      const targetIndex = nextIds.indexOf(targetId);

      if (
        sourceIndex < 0 ||
        targetIndex < 0
      ) {
        return current;
      }

      const reorderedIds = [...nextIds];

      reorderedIds.splice(sourceIndex, 1);

      const targetIndexAfterRemoval =
        reorderedIds.indexOf(targetId);

      if (targetIndexAfterRemoval < 0) {
        return current;
      }

      const insertionIndex =
        targetIndexAfterRemoval +
        (dropAfter ? 1 : 0);

      reorderedIds.splice(
        insertionIndex,
        0,
        sourceId
      );

      const reorderedConfig = reorderSections(
        current,
        reorderedIds
      );

      if (
        Array.isArray(reorderedConfig?.sections)
      ) {
        const orderById = new Map(
          reorderedIds.map((id, index) => [
            id,
            index,
          ])
        );

        return {
          ...reorderedConfig,

          sections: reorderedConfig.sections.map(
            (item) => {
              const id = getSectionIdentity(item);
              const order = orderById.get(id);

              if (order === undefined) return item;

              return {
                ...item,
                order,
                sortOrder: order,
              };
            }
          ),
        };
      }

      return reorderedConfig;
    });

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  const handleSectionDragEnd = () => {
    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  const handlePaletteChange = (palette) => {
    setDesignConfig((current) => {
      const themed = changeTheme(
        current,
        palette.id
      );

      return updateThemeColors(
        themed,
        palette.colors
      );
    });
  };

  /* -------------------------------------------------------
     PUBLISH AND RELOAD
  ------------------------------------------------------- */

  const handlePublish = async () => {
    if (
      publishing ||
      publishStatus === 'loading'
    ) {
      return;
    }

    setPublishing(true);

    try {
      await publishWebsite();
    } catch (error) {
      console.error(
        'Publish website error:',
        error
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleReload = async () => {
    if (typeof reloadDraft !== 'function') return;

    const confirmed = window.confirm(
      'Muat ulang data desain dari server? Perubahan yang belum tersimpan dapat hilang.'
    );

    if (!confirmed) return;

    try {
      await reloadDraft();
    } catch (error) {
      console.error(
        'Reload website draft error:',
        error
      );
    }
  };

  /* -------------------------------------------------------
     FIELD RENDERERS
  ------------------------------------------------------- */

  const renderTextFields = () => {
    if (
      !selectedSection ||
      !selectedFields.length
    ) {
      return null;
    }

    return (
      <div className={styles.propertyGroup}>
        {selectedFields.map((field) => (
          <FieldEditor
            key={field}
            field={field}
            value={selectedContent[field]}
            onChange={(value) =>
              handleContentChange(field, value)
            }
          />
        ))}
      </div>
    );
  };

  const renderSimpleArrayEditor = ({
    field,
    title,
    itemFields,
    initialItem,
    emptyMessage,
    addButtonLabel,
  }) => {
    if (!selectedSection) return null;

    const items = Array.isArray(
      selectedContent[field]
    )
      ? selectedContent[field]
      : [];

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>{title}</strong>
          <span>{items.length} item</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() =>
            handleArrayItemAdd(field, {
              id: createEditorId(field),
              ...initialItem,
            })
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          {addButtonLabel ||
            `Tambah ${title.toLowerCase()}`}
        </button>

        {items.length === 0 && (
          <div
            style={{
              padding: 14,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 12,
              lineHeight: 1.6,
            }}
          >
            {emptyMessage ||
              `Belum ada ${title.toLowerCase()}.`}
          </div>
        )}

        {items.map((item, index) => {
          const itemId = getItemId(item, index);

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 10,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div className={styles.subPanelHeading}>
                <strong>
                  {getSimpleItemLabel(
                    item,
                    index,
                    title
                  )}
                </strong>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  style={{ color: '#d34b4b' }}
                  onClick={() =>
                    handleArrayItemRemove(
                      field,
                      itemId
                    )
                  }
                  aria-label={`Hapus ${title} ${index + 1}`}
                  title="Hapus item"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {itemFields.map((itemField) => (
                <FieldEditor
                  key={itemField}
                  field={itemField}
                  value={item?.[itemField] ?? ''}
                  onChange={(value) =>
                    handleArrayItemChange(
                      field,
                      itemId,
                      { [itemField]: value }
                    )
                  }
                />
              ))}
            </div>
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------
     FOOTER COLUMN EDITOR
  ------------------------------------------------------- */

  const renderFooterColumnsEditor = () => {
    if (selectedSection?.type !== 'footer') {
      return null;
    }

    const columns = Array.isArray(
      selectedContent.columns
    )
      ? selectedContent.columns
      : [];

    const updateColumn = (
      columnId,
      updates
    ) => {
      handleArrayItemChange(
        'columns',
        columnId,
        updates
      );
    };

    const addColumnLink = (column) => {
      const links = Array.isArray(column.links)
        ? column.links
        : [];

      updateColumn(column.id, {
        links: [
          ...links,
          {
            id: createEditorId('footer-link'),
            label: '',
            url: '',
          },
        ],
      });
    };

    const updateColumnLink = (
      column,
      linkId,
      updates
    ) => {
      const links = Array.isArray(column.links)
        ? column.links
        : [];

      updateColumn(column.id, {
        links: links.map((link) =>
          String(link.id) === String(linkId)
            ? { ...link, ...updates }
            : link
        ),
      });
    };

    const removeColumnLink = (
      column,
      linkId
    ) => {
      const links = Array.isArray(column.links)
        ? column.links
        : [];

      updateColumn(column.id, {
        links: links.filter(
          (link) =>
            String(link.id) !== String(linkId)
        ),
      });
    };

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>Kolom footer</strong>
          <span>{columns.length} kolom</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() =>
            handleArrayItemAdd('columns', {
              id: createEditorId('footer-column'),
              title: '',
              heading: '',
              links: [],
            })
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah kolom footer
        </button>

        {columns.length === 0 && (
          <div
            style={{
              padding: 14,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 12,
              lineHeight: 1.6,
            }}
          >
            Belum ada kolom footer. Tambahkan kolom untuk mengatur judul dan tautan.
          </div>
        )}

        {columns.map((column, index) => {
          const columnId = getItemId(
            column,
            index
          );

          const links = Array.isArray(column.links)
            ? column.links
            : [];

          return (
            <div
              key={columnId}
              style={{
                padding: 12,
                marginBottom: 12,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div className={styles.subPanelHeading}>
                <strong>Kolom {index + 1}</strong>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  style={{ color: '#d34b4b' }}
                  onClick={() =>
                    handleArrayItemRemove(
                      'columns',
                      columnId
                    )
                  }
                  aria-label={`Hapus kolom ${index + 1}`}
                  title="Hapus kolom"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <FieldEditor
                field="title"
                value={column.title || ''}
                onChange={(value) =>
                  updateColumn(columnId, {
                    title: value,
                  })
                }
              />

              <FieldEditor
                field="heading"
                value={column.heading || ''}
                onChange={(value) =>
                  updateColumn(columnId, {
                    heading: value,
                  })
                }
              />

              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: '1px solid #edf1ee',
                }}
              >
                <div className={styles.subPanelHeading}>
                  <strong>Tautan kolom</strong>
                  <span>{links.length} tautan</span>
                </div>

                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() =>
                    addColumnLink(column)
                  }
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    marginBottom: 10,
                  }}
                >
                  <Plus size={14} />
                  Tambah tautan
                </button>

                {links.map((link, linkIndex) => {
                  const linkId = getItemId(
                    link,
                    linkIndex
                  );

                  return (
                    <div
                      key={linkId}
                      style={{
                        padding: 10,
                        marginBottom: 9,
                        border: '1px solid #edf1ee',
                        borderRadius: 8,
                        background: '#fbfcfb',
                      }}
                    >
                      <div className={styles.subPanelHeading}>
                        <strong>
                          Tautan {linkIndex + 1}
                        </strong>

                        <button
                          type="button"
                          className={styles.panelToggleButton}
                          style={{ color: '#d34b4b' }}
                          onClick={() =>
                            removeColumnLink(
                              column,
                              linkId
                            )
                          }
                          aria-label={`Hapus tautan ${linkIndex + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <FieldEditor
                        field="label"
                        value={link.label || ''}
                        onChange={(value) =>
                          updateColumnLink(
                            column,
                            linkId,
                            { label: value }
                          )
                        }
                      />

                      <FieldEditor
                        field="url"
                        value={link.url || ''}
                        onChange={(value) =>
                          updateColumnLink(
                            column,
                            linkId,
                            { url: value }
                          )
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------
     SECTION IMAGE EDITOR
  ------------------------------------------------------- */

  const renderSectionImage = () => {
    if (!selectedSection) return null;

    const imageFields = [];

    if (selectedSection.type === 'hero') {
      imageFields.push({
        field: 'image',
        label: 'Gambar utama',
      });
    }

    if (selectedSection.type === 'about') {
      imageFields.push({
        field: 'image',
        label: 'Foto tentang usaha',
      });
    }

    if (selectedSection.type === 'header') {
      imageFields.push({
        field: 'logo',
        label: 'Logo usaha',
      });
    }

    if (selectedSection.type === 'footer') {
      imageFields.push({
        field: 'logo',
        label: 'Logo footer',
      });
    }

    if (!imageFields.length) return null;

    return (
      <div className={styles.propertyGroup}>
        {imageFields.map(({ field, label }) => {
          const key = getImageKey(
            selectedSection.instanceId,
            field
          );

          const storagePath =
            selectedContent[field] || '';

          return (
            <ImageUploadField
              key={field}
              label={label}
              previewUrl={getImagePreview(
                key,
                storagePath
              )}
              uploading={isImageUploading(key)}
              error={getImageError(key)}
              onUpload={(files) =>
                uploadImage({
                  file: files[0],
                  field,
                  key,
                })
              }
              onRemove={() =>
                unlinkSingleImage(field, key)
              }
            />
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------
     GALLERY EDITOR
  ------------------------------------------------------- */

  const renderGalleryEditor = () => {
    if (selectedSection?.type !== 'gallery') {
      return null;
    }

    const images = Array.isArray(selectedContent.images)
      ? selectedContent.images
      : [];

    const galleryUploading = Object.entries(
      uploadingImages
    ).some(
      ([key, value]) =>
        key.startsWith(
          `${selectedSection.instanceId}:gallery:`
        ) && value
    );

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>Foto galeri</strong>
          <span>{images.length} foto</span>
        </div>

        <ImageUploadField
          label="Tambah foto galeri"
          multiple
          uploading={galleryUploading}
          onUpload={uploadGalleryImages}
        />

        {images.length === 0 && (
          <div
            style={{
              padding: 14,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 12,
              lineHeight: 1.6,
            }}
          >
            Belum ada foto galeri. Tambahkan foto untuk menampilkan galeri pada website.
          </div>
        )}

        {images.map((item, index) => {
          const itemId = getItemId(item, index);
          const imagePath = getGalleryImagePath(item);

          const key = getImageKey(
            selectedSection.instanceId,
            'gallery',
            itemId
          );

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 12,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div className={styles.subPanelHeading}>
                <strong>Foto {index + 1}</strong>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  style={{ color: '#d34b4b' }}
                  onClick={() =>
                    handleRemoveGalleryItem(itemId)
                  }
                  aria-label={`Hapus foto ${index + 1}`}
                  title="Hapus foto"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <ImageUploadField
                label="Gambar"
                previewUrl={getImagePreview(
                  key,
                  imagePath
                )}
                uploading={isImageUploading(key)}
                error={getImageError(key)}
                onUpload={(files) =>
                  uploadImage({
                    file: files[0],
                    field: 'gallery',
                    key,
                    itemId,
                    itemField: 'image',
                    itemCollection: 'images',
                  })
                }
                onRemove={() => {
                  handleGalleryItemChange(
                    itemId,
                    { image: '' }
                  );

                  removeImagePreview(key);
                }}
              />

              <FieldEditor
                field="alt"
                value={item?.alt || ''}
                onChange={(value) =>
                  handleGalleryItemChange(
                    itemId,
                    { alt: value }
                  )
                }
              />

              <FieldEditor
                field="caption"
                value={item?.caption || ''}
                onChange={(value) =>
                  handleGalleryItemChange(
                    itemId,
                    { caption: value }
                  )
                }
              />
            </div>
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------
     TESTIMONIAL EDITOR
  ------------------------------------------------------- */

  const renderTestimonialsEditor = () => {
    if (
      selectedSection?.type !== 'testimonials'
    ) {
      return null;
    }

    const testimonials = Array.isArray(
      selectedContent.items
    )
      ? selectedContent.items
      : [];

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>Daftar testimoni</strong>
          <span>
            {testimonials.length} testimoni
          </span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleAddTestimonial}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah testimoni
        </button>

        {testimonials.length === 0 && (
          <div
            style={{
              padding: 14,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 12,
              lineHeight: 1.6,
            }}
          >
            Belum ada testimoni. Tambahkan testimoni pelanggan untuk ditampilkan pada website.
          </div>
        )}

        {testimonials.map((item, index) => {
          const itemId = getItemId(item, index);

          const key = getImageKey(
            selectedSection.instanceId,
            'testimonials',
            itemId
          );

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 12,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div className={styles.subPanelHeading}>
                <strong>
                  Pelanggan {index + 1}
                </strong>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  style={{ color: '#d34b4b' }}
                  onClick={() =>
                    handleRemoveTestimonial(itemId)
                  }
                  aria-label={`Hapus testimoni ${index + 1}`}
                  title="Hapus testimoni"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <ImageUploadField
                label="Foto pelanggan"
                previewUrl={getImagePreview(
                  key,
                  getTestimonialAvatarPath(item)
                )}
                uploading={isImageUploading(key)}
                error={getImageError(key)}
                onUpload={(files) =>
                  uploadTestimonialAvatar(
                    itemId,
                    files[0]
                  )
                }
                onRemove={() => {
                  handleTestimonialChange(
                    itemId,
                    { avatar: '' }
                  );

                  removeImagePreview(key);
                }}
              />

              <FieldEditor
                field="avatarAlt"
                value={item?.avatarAlt || ''}
                onChange={(value) =>
                  handleTestimonialChange(
                    itemId,
                    { avatarAlt: value }
                  )
                }
              />

              <FieldEditor
                field="name"
                value={item?.name || ''}
                onChange={(value) =>
                  handleTestimonialChange(
                    itemId,
                    { name: value }
                  )
                }
              />

              <FieldEditor
                field="role"
                value={item?.role || ''}
                onChange={(value) =>
                  handleTestimonialChange(
                    itemId,
                    { role: value }
                  )
                }
              />

              <FieldEditor
                field="message"
                value={item?.message || ''}
                onChange={(value) =>
                  handleTestimonialChange(
                    itemId,
                    { message: value }
                  )
                }
              />

              <label className={styles.field}>
                <span className={styles.fieldLabel}>
                  Rating
                </span>

                <select
                  className={styles.input}
                  value={item?.rating ?? 5}
                  onChange={(event) =>
                    handleTestimonialChange(
                      itemId,
                      {
                        rating: Number(
                          event.target.value
                        ),
                      }
                    )
                  }
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option
                      key={rating}
                      value={rating}
                    >
                      {rating} / 5
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>
    );
  };

  /* -------------------------------------------------------
     SECTION COLLECTION EDITORS
  ------------------------------------------------------- */

  const renderSectionCollectionEditors = () => {
    if (!selectedSection) return null;

    switch (selectedSection.type) {
      case 'header':
        return renderSimpleArrayEditor({
          field: 'navigation',
          title: 'Navigasi website',
          itemFields: ['label', 'url'],
          initialItem: {
            label: '',
            url: '',
          },
          emptyMessage:
            'Belum ada menu navigasi. Tambahkan menu yang ingin ditampilkan pada header.',
          addButtonLabel: 'Tambah menu',
        });

      case 'about':
        return renderSimpleArrayEditor({
          field: 'highlights',
          title: 'Highlight usaha',
          itemFields: ['title', 'description'],
          initialItem: {
            title: '',
            description: '',
          },
          emptyMessage:
            'Belum ada highlight. Tambahkan keunggulan atau informasi singkat tentang usaha.',
          addButtonLabel: 'Tambah highlight',
        });

      case 'contact':
        return renderSimpleArrayEditor({
          field: 'socialLinks',
          title: 'Social links',
          itemFields: [
            'platform',
            'label',
            'url',
          ],
          initialItem: {
            platform: '',
            label: '',
            url: '',
          },
          emptyMessage:
            'Belum ada media sosial. Tambahkan akun media sosial usaha.',
          addButtonLabel: 'Tambah media sosial',
        });

      case 'footer':
        return (
          <>
            {renderFooterColumnsEditor()}

            {renderSimpleArrayEditor({
              field: 'links',
              title: 'Tautan footer',
              itemFields: ['label', 'url'],
              initialItem: {
                label: '',
                url: '',
              },
              emptyMessage:
                'Belum ada tautan tambahan pada footer.',
              addButtonLabel: 'Tambah tautan footer',
            })}

            {renderSimpleArrayEditor({
              field: 'socialLinks',
              title: 'Media sosial footer',
              itemFields: [
                'platform',
                'label',
                'url',
              ],
              initialItem: {
                platform: '',
                label: '',
                url: '',
              },
              emptyMessage:
                'Belum ada media sosial pada footer.',
              addButtonLabel: 'Tambah media sosial',
            })}
          </>
        );

      default:
        return null;
    }
  };

  /* -------------------------------------------------------
     PROPERTIES PANEL
  ------------------------------------------------------- */

  const renderPropertiesPanel = () => {
    if (!selectedSection) {
      return (
        <div className={styles.emptyProperties}>
          <Settings2 size={30} />

          <strong>Pengaturan Section</strong>

          <p>
            Pilih section dari daftar atau klik bagian website pada preview untuk mengatur kontennya.
          </p>
        </div>
      );
    }

    const sectionImageEditor =
      renderSectionImage();

    return (
      <>
        <div className={styles.panelHeading}>
          <div>
            <span className={styles.panelEyebrow}>
              PENGATURAN SECTION
            </span>

            <h3
              style={{
                margin: '5px 0 0',
                color: '#26382e',
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              {getTypeName(selectedSection.type)}
            </h3>
          </div>

          <button
            type="button"
            className={styles.panelToggleButton}
            onClick={() => setSelectedSectionId(null)}
            aria-label="Tutup pengaturan section"
            title="Tutup pengaturan section"
          >
            <X size={17} />
          </button>
        </div>

        <div className={styles.propertyContent}>
          <VariantSelector
            section={selectedSection}
            onChange={handleVariantChange}
          />

          <div
            aria-hidden="true"
            style={{
              height: 1,
              margin: '4px 0 17px',
              background: '#e8eee9',
            }}
          />

          <div className={styles.propertyGroup}>
            <h4>Konten section</h4>
            {renderTextFields()}
          </div>

          {sectionImageEditor && (
            <>
              <div
                aria-hidden="true"
                style={{
                  height: 1,
                  margin: '17px 0',
                  background: '#e8eee9',
                }}
              />

              <div className={styles.propertyGroup}>
                <h4>Gambar</h4>
                {sectionImageEditor}
              </div>
            </>
          )}

          {selectedSection.type === 'gallery' && (
            <>
              <div
                aria-hidden="true"
                style={{
                  height: 1,
                  margin: '17px 0',
                  background: '#e8eee9',
                }}
              />

              <div className={styles.propertyGroup}>
                <h4>Kelola galeri</h4>
                {renderGalleryEditor()}
              </div>
            </>
          )}

          {selectedSection.type === 'testimonials' && (
            <>
              <div
                aria-hidden="true"
                style={{
                  height: 1,
                  margin: '17px 0',
                  background: '#e8eee9',
                }}
              />

              <div className={styles.propertyGroup}>
                <h4>Kelola testimoni</h4>
                {renderTestimonialsEditor()}
              </div>
            </>
          )}

          {[
            'header',
            'about',
            'contact',
            'footer',
          ].includes(selectedSection.type) && (
            <>
              <div
                aria-hidden="true"
                style={{
                  height: 1,
                  margin: '17px 0',
                  background: '#e8eee9',
                }}
              />

              <div className={styles.propertyGroup}>
                <h4>
                  {selectedSection.type === 'header'
                    ? 'Menu navigasi'
                    : selectedSection.type === 'about'
                      ? 'Highlight usaha'
                      : selectedSection.type === 'contact'
                        ? 'Media sosial'
                        : 'Konten footer'}
                </h4>

                {renderSectionCollectionEditors()}
              </div>
            </>
          )}
        </div>
      </>
    );
  };

  /* -------------------------------------------------------
     LOADING AND ERROR STATES
  ------------------------------------------------------- */

  if (!isLoaded) {
    return (
      <div className={styles.loadingPage}>
        <LoaderCircle
          size={30}
          className={styles.spin}
        />

        <p>Memuat editor website...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.loadingPage}>
        <AlertCircle
          size={30}
          color="#d34b4b"
        />

        <strong>Gagal memuat editor</strong>
        <p>{loadError}</p>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleReload}
        >
          <RefreshCw size={15} />
          Coba lagi
        </button>
      </div>
    );
  }

  /* -------------------------------------------------------
     MAIN RENDER
  ------------------------------------------------------- */

  return (
    <div className={styles.editorPage}>
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <div className={styles.brandMark}>
            <LayoutTemplate size={19} />
          </div>

          <div className={styles.pageHeading}>
            <strong>Editor Website</strong>
            <span>
              {business.name || 'Website usaha'}
            </span>
          </div>
        </div>

        <div className={styles.topbarActions}>
          <StatusIndicator
            status={saveStatus}
            error={Boolean(conflictError)}
          />

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleReload}
            title="Muat ulang desain"
          >
            <RefreshCw size={15} />
            <span>Muat ulang</span>
          </button>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={handlePublish}
            disabled={
              publishing ||
              publishStatus === 'loading'
            }
          >
            {publishing ||
            publishStatus === 'loading' ? (
              <LoaderCircle
                size={15}
                className={styles.spin}
              />
            ) : (
              <Globe size={15} />
            )}

            {publishing
              ? 'Memproses...'
              : 'Publikasikan'}
          </button>
        </div>
      </header>

      {conflictError && (
        <div className={styles.conflictNotice}>
          <AlertCircle size={17} />

          <div>
            <strong>
              Perubahan perlu diperiksa
            </strong>

            <p>
              {typeof conflictError === 'string'
                ? conflictError
                : 'Draft website mengalami konflik dengan data terbaru.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReload}
          >
            Muat ulang
          </button>
        </div>
      )}

      <nav className={styles.mobileTabs}>
        <button
          type="button"
          className={
            mobileEditorTab === 'sections'
              ? styles.mobileTabActive
              : ''
          }
          onClick={() =>
            setMobileEditorTab('sections')
          }
        >
          <Layers3 size={16} />
          Section
        </button>

        <button
          type="button"
          className={
            mobileEditorTab === 'preview'
              ? styles.mobileTabActive
              : ''
          }
          onClick={() =>
            setMobileEditorTab('preview')
          }
        >
          <Monitor size={16} />
          Preview
        </button>

        <button
          type="button"
          className={
            mobileEditorTab === 'properties'
              ? styles.mobileTabActive
              : ''
          }
          onClick={() =>
            setMobileEditorTab('properties')
          }
        >
          <Settings2 size={16} />
          Pengaturan
        </button>
      </nav>

      <div className={editorLayoutClass}>
        {/* LEFT PANEL */}
        <aside
          className={[
            styles.leftPanel,
            mobileEditorTab === 'sections'
              ? styles.mobilePanelActive
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className={styles.leftPanelTabs}>
            <button
              type="button"
              className={
                leftPanelTab === 'sections'
                  ? styles.leftPanelTabActive
                  : ''
              }
              onClick={() =>
                setLeftPanelTab('sections')
              }
            >
              <Layers3 size={15} />
              Section
            </button>

            <button
              type="button"
              className={
                leftPanelTab === 'colors'
                  ? styles.leftPanelTabActive
                  : ''
              }
              onClick={() =>
                setLeftPanelTab('colors')
              }
            >
              <Palette size={15} />
              Warna
            </button>
          </div>

          {leftPanelTab === 'sections' ? (
            <div className={styles.leftPanelContent}>
              <div className={styles.panelHeading}>
                <div>
                  <strong>Struktur website</strong>
                  <span>
                    Atur bagian yang tampil pada website.
                  </span>
                </div>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  onClick={() =>
                    setShowAddSection(true)
                  }
                  aria-label="Tambah section"
                  title="Tambah section"
                >
                  <Plus size={17} />
                </button>
              </div>

              <div className={styles.sectionList}>
                {sections.map((section, index) => {
                  const sectionId =
                    getSectionIdentity(section);

                  const sectionType =
                    getSectionType(section);

                  const active =
                    selectedSectionId === sectionId;

                  const isHidden =
                    section.visible === false;

                  const isDragging =
                    draggedSectionId === sectionId;

                  const isDropTarget =
                    dragOverSectionId === sectionId &&
                    draggedSectionId !== sectionId;

                  return (
                    <div
                      key={sectionId || `section-${index}`}
                      className={[
                        styles.sectionItem,
                        active
                          ? styles.sectionItemActive
                          : '',
                        isHidden
                          ? styles.sectionItemHidden
                          : '',
                        isDragging
                          ? styles.sectionDragging
                          : '',
                        isDropTarget
                          ? styles.sectionDragOver
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onDragOver={(event) =>
                        handleSectionDragOver(
                          event,
                          section
                        )
                      }
                      onDrop={(event) =>
                        handleSectionDrop(
                          event,
                          section
                        )
                      }
                      onDragLeave={(event) => {
                        if (
                          !event.currentTarget.contains(
                            event.relatedTarget
                          )
                        ) {
                          setDragOverSectionId(null);
                        }
                      }}
                      aria-grabbed={isDragging}
                    >
                      <button
                        type="button"
                        className={styles.dragHandle}
                        draggable
                        onDragStart={(event) => {
                          event.stopPropagation();

                          handleSectionDragStart(
                            event,
                            section
                          );
                        }}
                        onDragEnd={
                          handleSectionDragEnd
                        }
                        aria-label={`Geser section ${getSectionTitle(
                          section,
                          contentConfig
                        )}`}
                        title="Tahan lalu geser untuk mengubah urutan"
                      >
                        <GripVertical size={17} />
                      </button>

                      <button
                        type="button"
                        className={styles.sectionSelect}
                        onClick={() =>
                          handleSelectSection(sectionId)
                        }
                      >
                        <span
                          className={styles.sectionItemText}
                        >
                          <strong>
                            {getSectionTitle(
                              section,
                              contentConfig
                            )}
                          </strong>

                          <small>
                            {getTypeName(sectionType)}
                            {isHidden
                              ? ' · Tersembunyi'
                              : ''}
                          </small>
                        </span>
                      </button>

                      <div className={styles.sectionActions}>
                        <button
                          type="button"
                          className={styles.panelToggleButton}
                          onClick={() =>
                            handleToggleVisibility(section)
                          }
                          title={
                            isHidden
                              ? 'Tampilkan section'
                              : 'Sembunyikan section'
                          }
                          aria-label={
                            isHidden
                              ? 'Tampilkan section'
                              : 'Sembunyikan section'
                          }
                          aria-pressed={!isHidden}
                        >
                          {isHidden ? (
                            <EyeOff size={14} />
                          ) : (
                            <Eye size={14} />
                          )}
                        </button>

                        <button
                          type="button"
                          className={styles.panelToggleButton}
                          onClick={() =>
                            handleDuplicateSection(section)
                          }
                          title="Duplikat section"
                          aria-label="Duplikat section"
                        >
                          <Copy size={14} />
                        </button>

                        <button
                          type="button"
                          className={styles.panelToggleButton}
                          style={{ color: '#d34b4b' }}
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();

                            handleRemoveSection(section);
                          }}
                          title="Hapus section"
                          aria-label={`Hapus section ${getSectionTitle(
                            section,
                            contentConfig
                          )}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className={styles.addSectionButton}
                onClick={() =>
                  setShowAddSection(true)
                }
              >
                <Plus size={16} />
                Tambah section
              </button>
            </div>
          ) : (
            <div className={styles.leftPanelContent}>
              <div className={styles.panelHeading}>
                <div>
                  <strong>Warna website</strong>
                  <span>
                    Pilih kombinasi warna untuk website.
                  </span>
                </div>
              </div>

              <PaletteSelector
                designConfig={designConfig}
                onChange={handlePaletteChange}
              />
            </div>
          )}
        </aside>

        {/* CENTER PREVIEW */}
        <main
          className={[
            styles.previewPanel,
            mobileEditorTab === 'preview'
              ? styles.mobilePanelActive
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className={styles.previewToolbar}>
            <div className={styles.previewToolbarLeft}>
              <button
                type="button"
                className={styles.panelToggleButton}
                onClick={() =>
                  setShowLeftPanel((visible) => !visible)
                }
                aria-label={
                  showLeftPanel
                    ? 'Sembunyikan panel kiri'
                    : 'Tampilkan panel kiri'
                }
                aria-pressed={showLeftPanel}
                title={
                  showLeftPanel
                    ? 'Sembunyikan panel section'
                    : 'Tampilkan panel section'
                }
              >
                {showLeftPanel ? (
                  <PanelLeftClose size={17} />
                ) : (
                  <PanelLeftOpen size={17} />
                )}
              </button>

              <div className={styles.previewLabel}>
                <strong>Live Preview</strong>
                <span>Pratinjau website</span>
              </div>

              {catalogLoading && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: '#849188',
                    fontSize: 10,
                  }}
                >
                  <LoaderCircle
                    size={12}
                    className={styles.spin}
                  />
                  Memuat katalog...
                </span>
              )}

              {catalogError && (
                <span
                  title={catalogError}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: '#c04444',
                    fontSize: 10,
                  }}
                >
                  <AlertCircle size={12} />
                  Katalog gagal dimuat
                </span>
              )}
            </div>

            <div className={styles.previewToolbarRight}>
              <div className={styles.deviceControls}>
                <button
                  type="button"
                  className={
                    previewDevice === 'desktop'
                      ? styles.deviceActive
                      : ''
                  }
                  onClick={() =>
                    setPreviewDevice('desktop')
                  }
                  aria-label="Preview desktop"
                  aria-pressed={
                    previewDevice === 'desktop'
                  }
                  title="Desktop"
                >
                  <Monitor size={16} />
                </button>

                <button
                  type="button"
                  className={
                    previewDevice === 'tablet'
                      ? styles.deviceActive
                      : ''
                  }
                  onClick={() =>
                    setPreviewDevice('tablet')
                  }
                  aria-label="Preview tablet"
                  aria-pressed={
                    previewDevice === 'tablet'
                  }
                  title="Tablet"
                >
                  <Tablet size={16} />
                </button>

                <button
                  type="button"
                  className={
                    previewDevice === 'mobile'
                      ? styles.deviceActive
                      : ''
                  }
                  onClick={() =>
                    setPreviewDevice('mobile')
                  }
                  aria-label="Preview mobile"
                  aria-pressed={
                    previewDevice === 'mobile'
                  }
                  title="Mobile"
                >
                  <Smartphone size={16} />
                </button>
              </div>

              <button
                type="button"
                className={styles.panelToggleButton}
                onClick={() =>
                  setShowRightPanel((visible) => !visible)
                }
                aria-label={
                  showRightPanel
                    ? 'Sembunyikan panel kanan'
                    : 'Tampilkan panel kanan'
                }
                aria-pressed={showRightPanel}
                title={
                  showRightPanel
                    ? 'Sembunyikan pengaturan'
                    : 'Tampilkan pengaturan'
                }
              >
                {showRightPanel ? (
                  <PanelRightClose size={17} />
                ) : (
                  <PanelRightOpen size={17} />
                )}
              </button>
            </div>
          </div>

          <div className={styles.previewCanvas}>
            <div
              className={[
                styles.previewFrame,
                previewDevice === 'tablet'
                  ? styles.tabletPreview
                  : '',
                previewDevice === 'mobile'
                  ? styles.mobilePreview
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <WebsiteRenderer
                business={business}
                designConfig={designConfig}
                contentConfig={contentConfig}
                products={editorProducts}
                productCategories={editorCategories}
                cartEnabled={false}
                previewMode
                selectedSectionId={selectedSectionId}
                onSectionClick={handleSelectSection}
              />
            </div>
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside
          className={[
            styles.rightPanel,
            mobileEditorTab === 'properties'
              ? styles.mobilePanelActive
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {renderPropertiesPanel()}
        </aside>
      </div>

      {/* ADD SECTION MODAL */}
      {showAddSection && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setShowAddSection(false);
            }
          }}
        >
          <div
            className={styles.addModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-section-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.panelEyebrow}>
                  WEBSITE BUILDER
                </span>

                <h3 id="add-section-title">
                  Tambah section
                </h3>

                <p>
                  Pilih bagian yang ingin ditambahkan ke website.
                </p>
              </div>

              <button
                type="button"
                className={styles.panelToggleButton}
                onClick={() =>
                  setShowAddSection(false)
                }
                aria-label="Tutup modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.variantGrid}>
              {sectionCatalog.map((item) => {
                const type = item.type || item.id;
                const active = addingType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    className={[
                      styles.variantCard,
                      active
                        ? styles.variantCardActive
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() =>
                      setAddingType(type)
                    }
                    aria-pressed={active}
                  >
                    <span className={styles.sectionNumber}>
                      <LayoutTemplate size={18} />
                    </span>

                    <span className={styles.variantCardInfo}>
                      <strong className={styles.variantCardName}>
                        {item.name || getTypeName(type)}
                      </strong>

                      <small>
                        {item.description ||
                          `Tambahkan bagian ${getTypeName(type).toLowerCase()}.`}
                      </small>
                    </span>

                    {active && (
                      <CheckCircle2
                        size={17}
                        className={styles.variantCheck}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() =>
                  setShowAddSection(false)
                }
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.primaryButton}
                onClick={() =>
                  handleAddSection(addingType)
                }
              >
                <Plus size={16} />
                Tambahkan section
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}