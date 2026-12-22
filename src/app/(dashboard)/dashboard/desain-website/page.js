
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
  Type,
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
   SECTION STYLE CONFIGURATION
========================================================= */

const SECTION_COLOR_FIELDS = [
  { key: 'background', label: 'Warna latar section', defaultColor: '#ffffff' },
  { key: 'surface', label: 'Warna kartu / permukaan', defaultColor: '#ffffff' },
  { key: 'title', label: 'Warna judul', defaultColor: '#17211d' },
  { key: 'text', label: 'Warna teks', defaultColor: '#17211d' },
  { key: 'muted', label: 'Warna teks sekunder', defaultColor: '#68746d' },
  { key: 'accent', label: 'Warna aksen', defaultColor: '#16845b' },
  { key: 'buttonBackground', label: 'Warna latar tombol', defaultColor: '#16845b' },
  { key: 'buttonText', label: 'Warna teks tombol', defaultColor: '#ffffff' },
  { key: 'border', label: 'Warna garis / border', defaultColor: '#e7ece8' },
];

const FONT_FAMILIES = [
  {
    value: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    label: 'System UI (Default)',
  },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
  { value: 'Georgia, "Times New Roman", serif', label: 'Georgia' },
  { value: '"Trebuchet MS", Arial, sans-serif', label: 'Trebuchet MS' },
];

const TYPOGRAPHY_FIELDS = [
  {
    key: 'eyebrowSize',
    label: 'Ukuran eyebrow',
    options: [
      ['10px', '10 px'], ['11px', '11 px'], ['12px', '12 px'],
      ['13px', '13 px'], ['14px', '14 px'], ['15px', '15 px'],
      ['16px', '16 px'],
    ],
    defaultValue: '12px',
  },
  {
    key: 'titleSize',
    label: 'Ukuran judul',
    options: [
      ['20px', '20 px'], ['24px', '24 px'], ['28px', '28 px'],
      ['32px', '32 px'], ['36px', '36 px'], ['40px', '40 px'],
      ['44px', '44 px'], ['48px', '48 px'], ['52px', '52 px'],
      ['56px', '56 px'], ['60px', '60 px'], ['64px', '64 px'],
    ],
    defaultValue: '36px',
  },
  {
    key: 'subtitleSize',
    label: 'Ukuran subjudul',
    options: [
      ['13px', '13 px'], ['14px', '14 px'], ['15px', '15 px'],
      ['16px', '16 px'], ['17px', '17 px'], ['18px', '18 px'],
      ['20px', '20 px'], ['22px', '22 px'], ['24px', '24 px'],
    ],
    defaultValue: '18px',
  },
  {
    key: 'bodySize',
    label: 'Ukuran deskripsi / teks',
    options: [
      ['12px', '12 px'], ['13px', '13 px'], ['14px', '14 px'],
      ['15px', '15 px'], ['16px', '16 px'], ['17px', '17 px'],
      ['18px', '18 px'], ['19px', '19 px'], ['20px', '20 px'],
    ],
    defaultValue: '15px',
  },
  {
    key: 'titleWeight',
    label: 'Ketebalan judul',
    options: [
      ['400', 'Normal'], ['500', 'Medium'], ['600', 'Semi Bold'],
      ['700', 'Bold'], ['800', 'Extra Bold'], ['900', 'Black'],
    ],
    defaultValue: '700',
  },
  {
    key: 'bodyWeight',
    label: 'Ketebalan teks',
    options: [
      ['300', 'Light'], ['400', 'Normal'], ['500', 'Medium'],
      ['600', 'Semi Bold'], ['700', 'Bold'],
    ],
    defaultValue: '400',
  },
  {
    key: 'lineHeight',
    label: 'Tinggi baris',
    options: [
      ['1.2', '1.2 - Rapat'], ['1.35', '1.35'],
      ['1.5', '1.5 - Normal'], ['1.6', '1.6'],
      ['1.75', '1.75 - Renggang'], ['1.8', '1.8'],
      ['2', '2.0'],
    ],
    defaultValue: '1.6',
  },
  {
    key: 'letterSpacing',
    label: 'Jarak antarhuruf',
    options: [
      ['-0.5px', '-0.5 px'], ['-0.25px', '-0.25 px'],
      ['0px', 'Normal'], ['0.25px', '0.25 px'],
      ['0.5px', '0.5 px'], ['0.75px', '0.75 px'],
      ['1px', '1 px'],
    ],
    defaultValue: '0px',
  },
  {
    key: 'textAlign',
    label: 'Perataan teks',
    options: [
      ['left', 'Rata kiri'],
      ['center', 'Rata tengah'],
      ['right', 'Rata kanan'],
    ],
    defaultValue: 'left',
  },
];

/* =========================================================
   BANNER ASPECT RATIO OPTIONS
========================================================= */

const BANNER_ASPECT_RATIO_OPTIONS = [
  { value: 'auto', label: 'Auto - Ikuti gambar asli' },
  { value: '16 / 9', label: '16:9 - Landscape' },
  { value: '4 / 3', label: '4:3 - Standard' },
  { value: '3 / 2', label: '3:2 - Foto' },
  { value: '21 / 9', label: '21:9 - Ultrawide' },
  { value: '4 / 1', label: '4:1 - Banner lebar' },
  { value: '3 / 1', label: '3:1 - Banner horizontal' },
  { value: '1 / 1', label: '1:1 - Persegi' },
  { value: '9 / 16', label: '9:16 - Portrait' },
  { value: 'custom', label: 'Custom - Atur sendiri' },
];

const BANNER_CUSTOM_RATIO_DEFAULTS = {
  desktop: { width: 1200, height: 300 },
  mobile: { width: 720, height: 960 },
};

/* =========================================================
   STATS ICON OPTIONS
========================================================= */

const STATS_ICON_OPTIONS = [
  { value: 'users', label: 'Pelanggan / Komunitas' },
  { value: 'shopping-bag', label: 'Pesanan / Belanja' },
  { value: 'package', label: 'Produk' },
  { value: 'star', label: 'Rating / Bintang' },
  { value: 'award', label: 'Penghargaan' },
  { value: 'clock', label: 'Waktu / Pengalaman' },
  { value: 'shield-check', label: 'Kepercayaan' },
  { value: 'truck', label: 'Pengiriman' },
  { value: 'store', label: 'Toko / Usaha' },
  { value: 'heart', label: 'Favorit' },
  { value: 'zap', label: 'Kecepatan' },
  { value: 'check-circle', label: 'Selesai / Berhasil' },
];

/* =========================================================
   FEATURES / SERVICES ICON OPTIONS
========================================================= */

const FEATURES_ICON_OPTIONS = [
  { value: 'award', label: 'Penghargaan / Kualitas' },
  { value: 'badge-check', label: 'Badge / Terverifikasi' },
  { value: 'check-circle', label: 'Centang / Keunggulan' },
  { value: 'clock', label: 'Waktu / Cepat' },
  { value: 'credit-card', label: 'Pembayaran' },
  { value: 'gift', label: 'Hadiah / Bonus' },
  { value: 'headphones', label: 'Layanan pelanggan' },
  { value: 'heart', label: 'Favorit / Kepuasan' },
  { value: 'map-pin', label: 'Lokasi' },
  { value: 'message-circle', label: 'Komunikasi' },
  { value: 'package', label: 'Produk / Paket' },
  { value: 'shield-check', label: 'Keamanan / Kepercayaan' },
  { value: 'shopping-bag', label: 'Belanja' },
  { value: 'smartphone', label: 'Digital / Smartphone' },
  { value: 'sparkles', label: 'Fitur unggulan' },
  { value: 'star', label: 'Rating / Kualitas' },
  { value: 'store', label: 'Toko / Usaha' },
  { value: 'truck', label: 'Pengiriman' },
  { value: 'wallet', label: 'Dompet / Pembayaran' },
  { value: 'zap', label: 'Kecepatan' },
  { value: 'clipboard-list', label: 'Daftar / Pemesanan' },
];

/* =========================================================
   FIELD LABELS AND SECTION TEXT FIELDS
========================================================= */

const FIELD_LABELS = {
  eyebrow: 'Teks kecil / eyebrow',
  title: 'Judul',
  heading: 'Judul alternatif',
  subtitle: 'Subjudul',
  description: 'Deskripsi',
  question: 'Pertanyaan',
  answer: 'Jawaban',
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
  badge: 'Badge / Label tambahan',
  price: 'Harga penawaran',
  originalPrice: 'Harga sebelum diskon',
  url: 'URL / Link',
  href: 'URL / Link',
  platform: 'Platform',
  value: 'Nilai statistik',
  icon: 'Ikon',
};

const TEXT_FIELDS = {
  header: ['businessName', 'tagline', 'buttonText', 'buttonUrl'],
  hero: [
    'eyebrow', 'title', 'subtitle', 'description', 'imageAlt',
    'imageCaption', 'buttonText', 'buttonUrl',
    'secondaryButtonText', 'secondaryButtonUrl',
  ],
  about: ['eyebrow', 'title', 'heading', 'description', 'imageAlt', 'imageCaption'],
  products: [
    'eyebrow', 'title', 'description', 'allCategoriesLabel',
    'orderButtonText', 'addToCartButtonText', 'unavailableLabel',
    'emptyStateTitle', 'emptyStateDescription',
  ],
  categories: ['eyebrow', 'title', 'description'],
  gallery: ['eyebrow', 'title', 'description'],
  testimonials: ['eyebrow', 'title', 'description'],
  stats: ['eyebrow', 'title', 'description'],
  features: ['eyebrow', 'title', 'description'],
  faq: ['eyebrow', 'title', 'description'],
  location: [
    'eyebrow', 'title', 'description', 'addressLabel', 'address',
    'googleMapsUrl', 'mapEmbedUrl', 'mapTitle', 'buttonText',
  ],
  contact: [
    'eyebrow', 'title', 'description', 'whatsappNumber',
    'whatsappLabel', 'whatsappMessage', 'phoneNumber',
    'phoneLabel', 'email', 'emailLabel', 'address',
    'addressLabel', 'buttonText', 'buttonUrl',
  ],
  footer: ['businessName', 'description', 'copyrightPrefix', 'copyright', 'backToTopText'],
  'promo-banner': ['eyebrow', 'title', 'description', 'buttonText'],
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
  const content = contentConfig?.sections?.[identity] || {};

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
  if (!storagePath || typeof storagePath !== 'string') {
    return '';
  }

  try {
    return getStorageImageUrl(storagePath) || '';
  } catch (error) {
    console.error('Resolve image preview error:', error);
    return '';
  }
}

function getSimpleItemLabel(item, index, fallback = 'Item') {
  return (
    item?.label ||
    item?.title ||
    item?.name ||
    item?.text ||
    `${fallback} ${index + 1}`
  );
}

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

function getEditorCategoryId(category) {
  return String(
    category?.id ??
    category?.category_id ??
    ''
  );
}

function getEditorCategoryName(category) {
  return (
    category?.name ||
    category?.title ||
    ''
  );
}

function getEditorProductCategoryId(product) {
  return String(
    product?.category_id ??
    product?.categoryId ??
    product?.product_category_id ??
    ''
  );
}

function getThemeSectionColors(designConfig) {
  const activePalette = PALETTES.find(
    (palette) => palette.id === designConfig?.themeId
  ) || PALETTES[0];

  const colors = activePalette.colors;

  return {
    background: colors.background,
    surface: colors.surface,
    title: colors.text,
    text: colors.text,
    muted: colors.muted,
    accent: colors.accent,
    buttonBackground: colors.primary,
    buttonText: '#ffffff',
    border: colors.border,
  };
}

/**
 * Mengubah path Storage menjadi URL publik.
 * Digunakan untuk gambar banner bisnis pada preview editor.
 */
function getBusinessBannerImageUrl(supabase, path) {
  if (
    !path ||
    typeof path !== 'string' ||
    !path.trim()
  ) {
    return '';
  }

  const { data } = supabase.storage
    .from('business-assets')
    .getPublicUrl(path);

  return data?.publicUrl || '';
}

/**
 * Format tanggal banner untuk informasi pada galeri editor.
 */
function formatBannerDate(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toLocaleString('id-ID');
  }
}

/**
 * Status ini hanya untuk informasi di editor.
 * Status jadwal tetap diperiksa kembali oleh RPC publik.
 */
function getEditorBannerStatus(banner) {
  if (!banner?.is_active) {
    return { label: 'Nonaktif', type: 'inactive' };
  }

  const now = Date.now();

  if (banner.starts_at) {
    const startsAt = new Date(banner.starts_at).getTime();

    if (Number.isFinite(startsAt) && now < startsAt) {
      return { label: 'Terjadwal', type: 'scheduled' };
    }
  }

  if (banner.ends_at) {
    const endsAt = new Date(banner.ends_at).getTime();

    if (Number.isFinite(endsAt) && now >= endsAt) {
      return { label: 'Melewati jadwal', type: 'expired' };
    }
  }

  return { label: 'Aktif', type: 'active' };
}

function normalizeCustomRatioValue(value, fallback) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.min(10000, Math.max(1, Math.round(parsed)));
}

/**
 * Menormalkan posisi fokus gambar dalam rentang 0–100.
 * Mendukung angka biasa maupun string persentase seperti "45%".
 */
function normalizeFocalPointValue(value, fallback = 50) {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) {
    return fallback;
  }

  const normalizedValue =
    typeof value === 'string'
      ? value.trim().replace(/%$/, '')
      : value;

  const parsed = Number(normalizedValue);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.min(100, Math.max(0, Math.round(parsed)));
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
        <LoaderCircle size={15} className={styles.spin} />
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
      <LoaderCircle size={15} className={styles.spin} />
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
    'answer',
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
            (isUrl
              ? 'https://...'
              : `Masukkan ${label.toLowerCase()}`)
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
   SECTION COLOR FIELD
========================================================= */

function SectionColorField({
  label,
  value,
  defaultColor,
  onChange,
}) {
  const currentColor = value || defaultColor || '#ffffff';
  const isValidHex = /^#[0-9a-fA-F]{6}$/.test(currentColor);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        alignItems: 'center',
        gap: 10,
        padding: '10px 0',
        borderBottom: '1px solid #edf1ee',
      }}
    >
      <div
        style={{
          display: 'grid',
          gap: 3,
          minWidth: 0,
        }}
      >
        <strong
          style={{
            color: '#34483a',
            fontSize: 12,
            fontWeight: 650,
          }}
        >
          {label}
        </strong>

        <span
          style={{
            color: '#8a978f',
            fontSize: 10,
          }}
        >
          {value ? currentColor.toUpperCase() : 'Mengikuti warna tema'}
        </span>
      </div>

      <label
        title={`Pilih ${label.toLowerCase()}`}
        style={{
          position: 'relative',
          width: 42,
          height: 36,
          overflow: 'hidden',
          display: 'block',
          border: '1px solid #dce5df',
          borderRadius: 9,
          background: currentColor,
          cursor: 'pointer',
        }}
      >
        <input
          type="color"
          value={isValidHex ? currentColor : '#ffffff'}
          onChange={(event) => onChange(event.target.value)}
          aria-label={label}
          style={{
            position: 'absolute',
            inset: -8,
            width: 60,
            height: 52,
            padding: 0,
            border: 0,
            opacity: 0,
            cursor: 'pointer',
          }}
        />
      </label>
    </div>
  );
}

/* =========================================================
   SECTION TYPOGRAPHY FIELD
========================================================= */

function SectionTypographyField({
  label,
  value,
  defaultValue,
  options,
  onChange,
}) {
  return (
    <label
      className={styles.field}
      style={{ marginBottom: 12 }}
    >
      <span className={styles.fieldLabel}>
        {label}
      </span>

      <select
        className={styles.input}
        value={value || defaultValue}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>

      {!value && (
        <small
          style={{
            display: 'block',
            marginTop: 4,
            color: '#89968e',
            fontSize: 10,
          }}
        >
          Menggunakan pengaturan default.
        </small>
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
          cursor: disabled || uploading ? 'not-allowed' : 'pointer',
          opacity: disabled || uploading ? 0.6 : 1,
        }}
      >
        {uploading ? (
          <LoaderCircle size={15} className={styles.spin} />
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
            const files = Array.from(event.target.files || []);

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
  const activeId = designConfig?.themeId || 'fresh-green';

  return (
    <div className={styles.paletteList}>
      {PALETTES.map((palette) => (
        <button
          key={palette.id}
          type="button"
          className={[
            styles.paletteButton,
            activeId === palette.id ? styles.paletteActive : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onChange(palette)}
        >
          <span className={styles.paletteDots}>
            <span style={{ background: palette.colors.primary }} />
            <span style={{ background: palette.colors.soft }} />
            <span style={{ background: palette.colors.text }} />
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

  const line = (width = '70%', height = 4, color = muted) => (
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
        background: 'linear-gradient(135deg, #dce9df, #b8d5c2)',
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
    if (id.includes('offer-cards')) {
      preview = (
        <div
          style={{
            ...base,
            background: 'linear-gradient(145deg, #f4faf6, #e6f2e9)',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {line('25%', 3, primary)}
            {line('55%', 7, dark)}
            {line('38%', 3)}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 5,
              flex: 1,
              minHeight: 0,
            }}
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  minWidth: 0,
                  padding: 4,
                  border: '1px solid #dce9df',
                  borderRadius: 6,
                  background: '#fff',
                }}
              >
                {image('100%', 22)}
                {line('75%', 3, dark)}
                {line('55%', 3, primary)}
              </span>
            ))}
          </div>
        </div>
      );
    } else if (id.includes('gaming-store-hero')) {
      preview = (
        <div
          style={{
            ...base,
            position: 'relative',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #111827, #1b2940)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 8,
              right: 10,
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #294e43, #132b28)',
              border: '1px solid rgba(74,222,128,.35)',
              transform: 'rotate(8deg)',
            }}
          />

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                width: 30,
                height: 4,
                borderRadius: 5,
                background: '#4ade80',
              }}
            />

            <span
              style={{
                width: '60%',
                height: 8,
                borderRadius: 5,
                background: '#ffffff',
              }}
            />

            <span
              style={{
                width: '48%',
                height: 4,
                borderRadius: 5,
                background: '#879aab',
              }}
            />

            <span
              style={{
                width: 34,
                height: 9,
                marginTop: 2,
                borderRadius: 4,
                background: '#22c55e',
              }}
            />
          </div>
        </div>
      );
    } else if (id.includes('center') || id.includes('minimal')) {
      preview = (
        <div style={{ ...base, alignItems: 'center', justifyContent: 'center' }}>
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
            background: 'linear-gradient(135deg, #d9e9de, #a8cbb4)',
          }}
        >
          {line('55%', 6, dark)}
          {line('40%', 4, '#819c89')}
          {button()}
        </div>
      );
    } else {
      preview = (
        <div style={{ ...base, flexDirection: 'row', alignItems: 'center' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                  background: 'linear-gradient(135deg, #c8e2d1, #8dbb9d)',
                }}
              />
            ) : (
              image('100%', 62)
            )}
          </div>
        </div>
      );
    }
  } else if (['products', 'categories', 'gallery'].includes(sectionType)) {
    preview = (
      <div style={base}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {line('32%', 3, primary)}
          {line('58%', 6, dark)}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: id.includes('list') ? '1fr' : 'repeat(3, 1fr)',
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
                border: id.includes('card') ? '1px solid #e3ebe5' : 0,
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
      <div style={{ ...base, gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ width: 18, height: 18, borderRadius: 5, background: primary }} />

          <div style={{ display: 'flex', gap: 4 }}>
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
            background: id.includes('overlay') ? '#dce9df' : '#fff',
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
          flexDirection: id.includes('center') ? 'column' : 'row',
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
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {line('55%', 4, primary)}
              {line('85%', 7, dark)}
              {line('95%', 3)}
              {line('75%', 3)}
            </div>
            <div style={{ flex: 1 }}>{image('100%', 65)}</div>
          </>
        )}
      </div>
    );
  } else if (sectionType === 'testimonials') {
    preview = (
      <div style={{ ...base, justifyContent: 'center', alignItems: 'center' }}>
        {line('28%', 4, primary)}
        {line('55%', 6, dark)}

        <div style={{ display: 'flex', gap: 5, width: '100%' }}>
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
  } else if (sectionType === 'stats') {
    preview = (
      <div style={{ ...base, flexDirection: 'row', alignItems: 'center' }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            style={{
              flex: 1,
              height: 60,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              border: '1px solid #e4ebe6',
              borderRadius: 6,
              background: '#fff',
            }}
          >
            <span style={{ width: 20, height: 5, borderRadius: 4, background: primary }} />
            <span style={{ width: '65%', height: 8, borderRadius: 4, background: dark }} />
            <span style={{ width: '75%', height: 3, borderRadius: 4, background: muted }} />
          </span>
        ))}
      </div>
    );
  } else if (sectionType === 'features') {
    preview = (
      <div style={{ ...base, flexDirection: 'row', alignItems: 'center' }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            style={{
              flex: 1,
              height: 64,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: 5,
              border: '1px solid #e4ebe6',
              borderRadius: id.includes('step') ? 5 : 8,
              background: '#fff',
            }}
          >
            <span
              style={{
                width: id.includes('step') ? 16 : 21,
                height: id.includes('step') ? 16 : 21,
                borderRadius: id.includes('step') ? '50%' : 6,
                background: soft,
              }}
            />
            <span style={{ width: '70%', height: 5, borderRadius: 4, background: dark }} />
            <span style={{ width: '85%', height: 3, borderRadius: 4, background: muted }} />
          </span>
        ))}
      </div>
    );
  } else if (sectionType === 'faq') {
    preview = (
      <div style={{ ...base, justifyContent: 'center' }}>
        {line('28%', 4, primary)}
        {line('62%', 6, dark)}

        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 5,
              width: '100%',
              minHeight: 13,
              padding: '3px 6px',
              border: '1px solid #e4ebe6',
              borderRadius: id.includes('cards') ? 5 : 3,
              background: '#fff',
            }}
          >
            <span
              style={{
                width: `${58 + index * 8}%`,
                height: 3,
                borderRadius: 4,
                background: index === 0 ? dark : muted,
              }}
            />

            <span
              style={{
                width: 7,
                height: 7,
                flexShrink: 0,
                borderRadius: '50%',
                background: soft,
              }}
            />
          </span>
        ))}
      </div>
    );
  } else if (sectionType === 'location') {
    preview = (
      <div
        style={{
          ...base,
          flexDirection: id.includes('center') ? 'column' : 'row',
        }}
      >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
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
      <div style={{ ...base, alignItems: 'center', justifyContent: 'center' }}>
        {line('35%', 4, primary)}
        {line('65%', 7, dark)}

        <div style={{ display: 'flex', width: '85%', gap: 5 }}>
          {card(25)}
          {card(25)}
        </div>

        {button()}
      </div>
    );
  } else if (sectionType === 'footer') {
    preview = (
      <div style={{ ...base, justifyContent: 'flex-end', background: '#30483a' }}>
        {line('30%', 5, '#fff')}

        <div style={{ display: 'flex', gap: 8 }}>
          {Array.from({
            length: id.includes('columns') ? 3 : 2,
          }).map((_, index) => (
            <span
              key={index}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}
            >
              {line('75%', 3, '#d4e4d9')}
              {line('55%', 3, '#8eaa98')}
              {line('65%', 3, '#8eaa98')}
            </span>
          ))}
        </div>
      </div>
    );
  } else if (sectionType === 'promo-banner') {
    preview = (
      <div
        style={{
          ...base,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
        }}
      >
        {id.includes('grid') ? (
          <>
            {card(60)}
            {card(60)}
            {card(60)}
          </>
        ) : id.includes('strip') ? (
          <>
            {image('42%', 52)}
            {image('42%', 52)}
          </>
        ) : id.includes('coverflow') ? (
          <>
            {image('20%', 35)}
            {image('58%', 65)}
            {image('20%', 35)}
          </>
        ) : id.includes('slider') || id.includes('slide') ? (
          <>
            {image('78%', 65)}
            <span style={{ color: primary, fontSize: 13, fontWeight: 800 }}>›</span>
          </>
        ) : (
          image('100%', 68)
        )}
      </div>
    );
  } else {
    preview = (
      <div style={{ ...base, justifyContent: 'center', alignItems: 'center' }}>
        {line('55%', 6, dark)}

        <div style={{ display: 'flex', width: '90%', gap: 5 }}>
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
                  <CheckCircle2 size={14} className={styles.variantCheck} />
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

  const supabase = useMemo(
    () => createClient(),
    []
  );

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [leftPanelTab, setLeftPanelTab] = useState('sections');
  const [rightPanelTab, setRightPanelTab] = useState('content');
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

  const [editorProducts, setEditorProducts] = useState([]);
  const [editorCategories, setEditorCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');

  const [editorBanners, setEditorBanners] = useState([]);
  const [bannerCatalogLoading, setBannerCatalogLoading] = useState(false);
  const [bannerCatalogError, setBannerCatalogError] = useState('');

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

  const selectedSectionStyle = (
    selectedSection?.style &&
    typeof selectedSection.style === 'object' &&
    !Array.isArray(selectedSection.style)
  )
    ? selectedSection.style
    : {};

  const selectedSectionSettings = (
    selectedSection?.settings &&
    typeof selectedSection.settings === 'object' &&
    !Array.isArray(selectedSection.settings)
  )
    ? selectedSection.settings
    : {};

  const themeSectionColors = useMemo(
    () => getThemeSectionColors(designConfig),
    [designConfig]
  );

  const editorLayoutClass = [
    styles.editorLayout,
    !showLeftPanel ? styles.leftPanelHidden : '',
    !showRightPanel ? styles.rightPanelHidden : '',
  ]
    .filter(Boolean)
    .join(' ');

  /* -------------------------------------------------------
     LOAD EDITOR CATALOG
  ------------------------------------------------------- */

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
        const {
          data: productRows,
          error: productsError,
        } = await supabase
          .from('products')
          .select('*')
          .eq('business_id', businessRecord.id)
          .order('sort_order')
          .order('created_at');

        if (productsError) throw productsError;

        const productList = productRows || [];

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

        const denominationsMap = new Map();

        for (const item of denominations) {
          if (!denominationsMap.has(item.product_id)) {
            denominationsMap.set(item.product_id, []);
          }

          denominationsMap.get(item.product_id).push(item);
        }

        const formFieldsMap = new Map();

        for (const item of formFields) {
          if (!formFieldsMap.has(item.product_id)) {
            formFieldsMap.set(item.product_id, []);
          }

          formFieldsMap.get(item.product_id).push(item);
        }

        const productsWithDetails = productList.map(
          (product) => ({
            ...product,
            denominations:
              denominationsMap.get(product.id) || [],
            form_fields:
              formFieldsMap.get(product.id) || [],
          })
        );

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

  /* -------------------------------------------------------
     LOAD BUSINESS BANNER GALLERY FOR EDITOR PREVIEW
  ------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;

    async function loadEditorBanners() {
      if (!isLoaded || !businessRecord?.id) {
        setEditorBanners([]);
        setBannerCatalogError('');
        setBannerCatalogLoading(false);
        return;
      }

      setBannerCatalogLoading(true);
      setBannerCatalogError('');

      try {
        const {
          data: bannerRows,
          error: bannerError,
        } = await supabase
          .from('business_banners')
          .select(`
            id,
            business_id,
            title,
            image_path,
            mobile_image_path,
            target_url,
            alt_text,
            sort_order,
            is_active,
            starts_at,
            ends_at,
            created_at,
            updated_at
          `)
          .eq('business_id', businessRecord.id)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });

        if (bannerError) throw bannerError;

        const normalizedBanners = (bannerRows || []).map(
          (banner) => ({
            ...banner,
            image_url: getBusinessBannerImageUrl(
              supabase,
              banner.image_path
            ),
            mobile_image_url: getBusinessBannerImageUrl(
              supabase,
              banner.mobile_image_path
            ),
          })
        );

        if (cancelled) return;

        setEditorBanners(normalizedBanners);
        setBannerCatalogError('');
      } catch (error) {
        console.error(
          'Gagal memuat Galeri Banner preview:',
          error
        );

        if (cancelled) return;

        setEditorBanners([]);
        setBannerCatalogError(
          error?.message ||
          'Galeri Banner gagal dimuat. Periksa akses dan kebijakan RLS.'
        );
      } finally {
        if (!cancelled) {
          setBannerCatalogLoading(false);
        }
      }
    }

    loadEditorBanners();

    return () => {
      cancelled = true;
    };
  }, [
    supabase,
    businessRecord?.id,
    isLoaded,
  ]);

  /* -------------------------------------------------------
     BUSINESS PREVIEW DATA
  ------------------------------------------------------- */

  const business = useMemo(() => {
    const record = businessRecord || {};
    const content = contentConfig?.business || {};

    return {
      ...record,

      name: getPreviewBusinessValue(content, 'name', record, 'name'),
      description: getPreviewBusinessValue(content, 'description', record, 'description'),
      tagline: getPreviewBusinessValue(content, 'tagline', record, 'tagline'),
      logo_url: getPreviewBusinessValue(content, 'logo', record, 'logo_url'),
      cover_url: getPreviewBusinessValue(content, 'cover', record, 'cover_url'),
      whatsapp_number: getPreviewBusinessValue(content, 'whatsappNumber', record, 'whatsapp_number'),
      phone_number: getPreviewBusinessValue(content, 'phoneNumber', record, 'phone_number'),
      email: getPreviewBusinessValue(content, 'email', record, 'email'),
      address: getPreviewBusinessValue(content, 'address', record, 'address'),
      google_maps_url: getPreviewBusinessValue(content, 'googleMapsUrl', record, 'google_maps_url'),
      instagram_url: getPreviewBusinessValue(content, 'instagramUrl', record, 'instagram_url'),
      facebook_url: getPreviewBusinessValue(content, 'facebookUrl', record, 'facebook_url'),
      tiktok_url: getPreviewBusinessValue(content, 'tiktokUrl', record, 'tiktok_url'),
      shopee_url: getPreviewBusinessValue(content, 'shopeeUrl', record, 'shopee_url'),
      tokopedia_url: getPreviewBusinessValue(content, 'tokopediaUrl', record, 'tokopedia_url'),
      additional_contact: getPreviewBusinessValue(content, 'additionalContact', record, 'additional_contact'),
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
    setRightPanelTab('content');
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
     PROMO BANNER SELECTION HANDLERS
  ------------------------------------------------------- */

  const handleBannerSelectionChange = (
    bannerId,
    checked
  ) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'promo-banner' ||
      !bannerId
    ) {
      return;
    }

    const currentIds = Array.isArray(selectedContent.bannerIds)
      ? selectedContent.bannerIds
          .map((item) => (
            typeof item === 'string' ? item : item?.id
          ))
          .filter(Boolean)
      : [];

    const nextIds = checked
      ? [
          ...currentIds.filter(
            (id) => String(id) !== String(bannerId)
          ),
          String(bannerId),
        ]
      : currentIds.filter(
          (id) => String(id) !== String(bannerId)
        );

    handleContentChange('bannerIds', nextIds);
  };

  const handleMoveSelectedBanner = (
    bannerId,
    direction
  ) => {
    if (!selectedSection) return;

    const currentIds = Array.isArray(selectedContent.bannerIds)
      ? selectedContent.bannerIds
          .map((item) => (
            typeof item === 'string' ? item : item?.id
          ))
          .filter(Boolean)
      : [];

    const currentIndex = currentIds.findIndex(
      (id) => String(id) === String(bannerId)
    );

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= currentIds.length) {
      return;
    }

    const nextIds = [...currentIds];

    [nextIds[currentIndex], nextIds[nextIndex]] = [
      nextIds[nextIndex],
      nextIds[currentIndex],
    ];

    handleContentChange('bannerIds', nextIds);
  };

  /* -------------------------------------------------------
     STATS ITEM ORDER HANDLER
  ------------------------------------------------------- */

  /**
   * Memindahkan item statistik ke atas atau ke bawah.
   * Urutan baru disimpan sebagai array items di contentConfig.
   */
  const handleMoveStatItem = (itemId, direction) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'stats'
    ) {
      return;
    }

    const currentItems = Array.isArray(selectedContent.items)
      ? [...selectedContent.items]
      : [];

    const currentIndex = currentItems.findIndex(
      (item) => String(item?.id) === String(itemId)
    );

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= currentItems.length
    ) {
      return;
    }

    [
      currentItems[currentIndex],
      currentItems[nextIndex],
    ] = [
      currentItems[nextIndex],
      currentItems[currentIndex],
    ];

    handleContentChange('items', currentItems);
  };

  /* -------------------------------------------------------
     FEATURES ITEM ORDER HANDLER
  ------------------------------------------------------- */

  /**
   * Memindahkan item fitur atau layanan ke atas/bawah.
   * Urutan baru disimpan pada contentConfig.sections[instanceId].items.
   */
  const handleMoveFeatureItem = (itemId, direction) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'features'
    ) {
      return;
    }

    const currentItems = Array.isArray(selectedContent.items)
      ? [...selectedContent.items]
      : [];

    const currentIndex = currentItems.findIndex(
      (item) => String(item?.id) === String(itemId)
    );

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= currentItems.length
    ) {
      return;
    }

    [
      currentItems[currentIndex],
      currentItems[nextIndex],
    ] = [
      currentItems[nextIndex],
      currentItems[currentIndex],
    ];

    handleContentChange('items', currentItems);
  };

  /* -------------------------------------------------------
     FAQ ITEM ORDER HANDLER
  ------------------------------------------------------- */

  /**
   * Memindahkan item FAQ ke atas atau ke bawah.
   *
   * Pertanyaan dan jawaban tetap menjadi satu item
   * agar pasangan Q&A tidak terpisah ketika diurutkan.
   */
  const handleMoveFaqItem = (itemId, direction) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'faq'
    ) {
      return;
    }

    const currentItems = Array.isArray(selectedContent.items)
      ? [...selectedContent.items]
      : [];

    const currentIndex = currentItems.findIndex(
      (item) => String(item?.id) === String(itemId)
    );

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= currentItems.length
    ) {
      return;
    }

    [
      currentItems[currentIndex],
      currentItems[nextIndex],
    ] = [
      currentItems[nextIndex],
      currentItems[currentIndex],
    ];

    handleContentChange('items', currentItems);
  };

  /* -------------------------------------------------------
     HERO OFFER ITEM HANDLERS
  ------------------------------------------------------- */

  /**
   * Memindahkan kartu penawaran Hero ke atas atau ke bawah.
   *
   * Urutan disimpan langsung pada array offers milik
   * instance Hero yang sedang dipilih.
   */
  const handleMoveHeroOffer = (itemId, direction) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'hero'
    ) {
      return;
    }

    const currentItems = Array.isArray(selectedContent.offers)
      ? [...selectedContent.offers]
      : [];

    const currentIndex = currentItems.findIndex(
      (item) => String(item?.id) === String(itemId)
    );

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= currentItems.length
    ) {
      return;
    }

    [
      currentItems[currentIndex],
      currentItems[nextIndex],
    ] = [
      currentItems[nextIndex],
      currentItems[currentIndex],
    ];

    handleContentChange('offers', currentItems);
  };

  /**
   * Mengunggah gambar untuk satu kartu penawaran Hero.
   *
   * Path gambar disimpan pada offers[].image.
   * Preview URL disimpan sementara pada state editor.
   */
  const uploadHeroOfferImage = async (
    itemId,
    file
  ) => {
    if (
      !selectedSection ||
      selectedSection.type !== 'hero' ||
      !itemId ||
      !file
    ) {
      return;
    }

    const sectionId = selectedSection.instanceId;

    const key = getImageKey(
      sectionId,
      'hero-offers',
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
        'Fungsi upload gambar belum tersedia pada useWebsiteDraft.'
      );

      return;
    }

    if (isImageUploading(key)) return;

    setImageError(key, '');
    setImageUploading(key, true);

    try {
      const result = await uploadSectionImage(
        file,
        sectionId,
        `hero-offer-${itemId}-image`
      );

      if (!result?.path) {
        throw new Error(
          'Path gambar penawaran tidak ditemukan dari hasil upload.'
        );
      }

      setContentConfig((current) =>
        updateSectionItem(
          current,
          sectionId,
          'offers',
          itemId,
          { image: result.path },
          'hero'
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
        'Upload hero offer image error:',
        error
      );

      setImageError(
        key,
        error?.message || 'Gagal mengunggah gambar penawaran.'
      );
    } finally {
      setImageUploading(key, false);
    }
  };

  const handleRemoveHeroOfferImage = (itemId) => {
    if (!selectedSection) return;

    handleArrayItemChange(
      'offers',
      itemId,
      { image: '' }
    );

    removeImagePreview(
      getImageKey(
        selectedSection.instanceId,
        'hero-offers',
        itemId
      )
    );
  };

  /* -------------------------------------------------------
     SECTION STYLE HANDLERS
  ------------------------------------------------------- */

  const handleSectionStyleChange = (
    field,
    value
  ) => {
    if (!selectedSection) return;

    const selectedId = getSectionIdentity(selectedSection);

    setDesignConfig((current) => {
      if (!current || !Array.isArray(current.sections)) {
        return current;
      }

      return {
        ...current,
        sections: current.sections.map((section) => {
          if (getSectionIdentity(section) !== selectedId) {
            return section;
          }

          const currentStyle = (
            section.style &&
            typeof section.style === 'object' &&
            !Array.isArray(section.style)
          )
            ? section.style
            : {};

          return {
            ...section,
            style: {
              ...currentStyle,
              [field]: value,
            },
          };
        }),
      };
    });
  };

  /* -------------------------------------------------------
     SECTION SETTINGS HANDLERS
  ------------------------------------------------------- */

  /**
   * Pengaturan teknis section disimpan di:
   * designConfig.sections[].settings
   *
   * Pengaturan rasio banner dan posisi fokus gambar
   * menggunakan fungsi ini. Style warna dan tipografi
   * tetap disimpan terpisah pada .style.
   */
  const handleSectionSettingsChange = (
    field,
    value
  ) => {
    if (!selectedSection || !field) return;

    const selectedId = getSectionIdentity(selectedSection);

    setDesignConfig((current) => {
      if (!current || !Array.isArray(current.sections)) {
        return current;
      }

      return {
        ...current,
        sections: current.sections.map((section) => {
          if (getSectionIdentity(section) !== selectedId) {
            return section;
          }

          const currentSettings = (
            section.settings &&
            typeof section.settings === 'object' &&
            !Array.isArray(section.settings)
          )
            ? section.settings
            : {};

          return {
            ...section,
            settings: {
              ...currentSettings,
              [field]: value,
            },
          };
        }),
      };
    });
  };

  const handleResetSectionStyle = () => {
    if (!selectedSection) return;

    const selectedId = getSectionIdentity(selectedSection);

    setDesignConfig((current) => {
      if (!current || !Array.isArray(current.sections)) {
        return current;
      }

      return {
        ...current,
        sections: current.sections.map((section) => {
          if (getSectionIdentity(section) !== selectedId) {
            return section;
          }

          const {
            style,
            ...sectionWithoutStyle
          } = section;

          return sectionWithoutStyle;
        }),
      };
    });
  };

  /* -------------------------------------------------------
     IMAGE STATE HELPERS
  ------------------------------------------------------- */

  const getImageKey = (
    sectionId,
    field,
    itemId = ''
  ) => `${sectionId}:${field}:${itemId || 'main'}`;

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
      console.error('Upload section image error:', error);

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
          throw new Error('Path gambar tidak ditemukan.');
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
        console.error('Upload gallery image error:', error);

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
      console.error('Upload testimonial avatar error:', error);

      setImageError(
        key,
        error?.message || 'Gagal mengunggah foto pelanggan.'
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
      (section) => !existingIds.has(section.instanceId)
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
    setRightPanelTab('content');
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
    setRightPanelTab('content');
    setMobileEditorTab('properties');
  };

  const handleRemoveSection = (section) => {
    const sectionId = getSectionIdentity(section);
    const sectionType = getSectionType(section);

    if (!sectionId || !sectionType) {
      console.error('Identitas section tidak valid:', section);
      return;
    }

    const confirmed = window.confirm(
      `Hapus section ${getTypeName(sectionType)} dari website?`
    );

    if (!confirmed) return;

    setDesignConfig((current) => {
      if (!current || !Array.isArray(current.sections)) {
        return current;
      }

      const nextSections = current.sections.filter(
        (item) => getSectionIdentity(item) !== sectionId
      );

      if (nextSections.length === current.sections.length) {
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

    if (String(selectedSectionId || '') === sectionId) {
      setSelectedSectionId(null);
      setRightPanelTab('content');
      setMobileEditorTab('sections');
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  /* -------------------------------------------------------
     VISIBILITY HANDLER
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
    event.dataTransfer.setData('text/plain', sectionId);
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

    if (!sourceId || !targetId || sourceId === targetId) {
      setDraggedSectionId(null);
      setDragOverSectionId(null);
      return;
    }

    const targetRect = event.currentTarget.getBoundingClientRect();

    const dropAfter =
      event.clientY > targetRect.top + targetRect.height / 2;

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

      if (sourceIndex < 0 || targetIndex < 0) {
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
        targetIndexAfterRemoval + (dropAfter ? 1 : 0);

      reorderedIds.splice(insertionIndex, 0, sourceId);

      const reorderedConfig = reorderSections(
        current,
        reorderedIds
      );

      if (Array.isArray(reorderedConfig?.sections)) {
        const orderById = new Map(
          reorderedIds.map((id, index) => [id, index])
        );

        return {
          ...reorderedConfig,
          sections: reorderedConfig.sections.map((item) => {
            const id = getSectionIdentity(item);
            const order = orderById.get(id);

            if (order === undefined) return item;

            return {
              ...item,
              order,
              sortOrder: order,
            };
          }),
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
      const themed = changeTheme(current, palette.id);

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
      console.error('Publish website error:', error);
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
      console.error('Reload website draft error:', error);
    }
  };

  /* -------------------------------------------------------
     FIELD RENDERERS
  ------------------------------------------------------- */

  const renderTextFields = () => {
    if (!selectedSection || !selectedFields.length) {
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

    const items = Array.isArray(selectedContent[field])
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
          {addButtonLabel || `Tambah ${title.toLowerCase()}`}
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
            {emptyMessage || `Belum ada ${title.toLowerCase()}.`}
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
                  {getSimpleItemLabel(item, index, title)}
                </strong>

                <button
                  type="button"
                  className={styles.panelToggleButton}
                  style={{ color: '#d34b4b' }}
                  onClick={() =>
                    handleArrayItemRemove(field, itemId)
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

    const columns = Array.isArray(selectedContent.columns)
      ? selectedContent.columns
      : [];

    const updateColumn = (columnId, updates) => {
      handleArrayItemChange('columns', columnId, updates);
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
          (link) => String(link.id) !== String(linkId)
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
          const columnId = getItemId(column, index);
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
                    handleArrayItemRemove('columns', columnId)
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
                  updateColumn(columnId, { title: value })
                }
              />

              <FieldEditor
                field="heading"
                value={column.heading || ''}
                onChange={(value) =>
                  updateColumn(columnId, { heading: value })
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
                  onClick={() => addColumnLink(column)}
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
                  const linkId = getItemId(link, linkIndex);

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
                        <strong>Tautan {linkIndex + 1}</strong>

                        <button
                          type="button"
                          className={styles.panelToggleButton}
                          style={{ color: '#d34b4b' }}
                          onClick={() =>
                            removeColumnLink(column, linkId)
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

          const storagePath = selectedContent[field] || '';

          return (
            <ImageUploadField
              key={field}
              label={label}
              previewUrl={getImagePreview(key, storagePath)}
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
     HERO OFFER CARDS EDITOR
  ------------------------------------------------------- */

  const renderHeroOffersEditor = () => {
    if (
      selectedSection?.type !== 'hero' ||
      getVariantId(selectedSection) !== 'offer-cards'
    ) {
      return null;
    }

    const offers = Array.isArray(selectedContent.offers)
      ? selectedContent.offers
      : [];

    const handleAddOffer = () => {
      handleArrayItemAdd('offers', {
        id: createEditorId('hero-offer'),
        badge: '',
        title: '',
        description: '',
        image: '',
        imageAlt: '',
        price: '',
        originalPrice: '',
        buttonText: '',
        buttonUrl: '',
      });
    };

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Kelola kartu penawaran
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Tambahkan kartu untuk menonjolkan promo, paket layanan, produk unggulan, atau penawaran khusus. Setiap kartu dapat memiliki gambar, harga, label, dan tombol tujuan sendiri.
          </p>
        </div>

        <div className={styles.subPanelHeading}>
          <strong>Daftar penawaran</strong>
          <span>{offers.length} kartu</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleAddOffer}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah kartu penawaran
        </button>

        {offers.length === 0 && (
          <div
            style={{
              padding: 16,
              marginBottom: 12,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 11,
              lineHeight: 1.7,
              textAlign: 'center',
            }}
          >
            <strong
              style={{
                display: 'block',
                color: '#46584c',
                fontSize: 12,
                marginBottom: 5,
              }}
            >
              Belum ada kartu penawaran
            </strong>

            Tambahkan minimal satu kartu untuk mulai menyusun tampilan Offer Cards.
          </div>
        )}

        {offers.map((item, index) => {
          const itemId = getItemId(item, index);

          const imageKey = getImageKey(
            selectedSection.instanceId,
            'hero-offers',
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      borderRadius: 7,
                      background: '#eaf5ee',
                      color: '#16845b',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <strong
                      style={{
                        display: 'block',
                        color: '#34483a',
                        fontSize: 12,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {item?.title?.trim()
                        ? item.title
                        : `Penawaran ${index + 1}`}
                    </strong>

                    <span
                      style={{
                        display: 'block',
                        color: '#89968e',
                        fontSize: 10,
                        marginTop: 2,
                      }}
                    >
                      Kartu penawaran
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      handleMoveHeroOffer(itemId, -1)
                    }
                    aria-label={`Pindahkan penawaran ${index + 1} ke atas`}
                    title="Pindahkan ke atas"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color: index === 0 ? '#c3ccc6' : '#52675a',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={index === offers.length - 1}
                    onClick={() =>
                      handleMoveHeroOffer(itemId, 1)
                    }
                    aria-label={`Pindahkan penawaran ${index + 1} ke bawah`}
                    title="Pindahkan ke bawah"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color:
                        index === offers.length - 1
                          ? '#c3ccc6'
                          : '#52675a',
                      cursor:
                        index === offers.length - 1
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className={styles.panelToggleButton}
                    style={{ color: '#d34b4b' }}
                    onClick={() => {
                      handleArrayItemRemove('offers', itemId);
                      removeImagePreview(imageKey);
                    }}
                    aria-label={`Hapus penawaran ${index + 1}`}
                    title="Hapus penawaran"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <ImageUploadField
                label="Gambar penawaran"
                previewUrl={getImagePreview(
                  imageKey,
                  item?.image || ''
                )}
                uploading={isImageUploading(imageKey)}
                error={getImageError(imageKey)}
                onUpload={(files) =>
                  uploadHeroOfferImage(itemId, files[0])
                }
                onRemove={() =>
                  handleRemoveHeroOfferImage(itemId)
                }
              />

              <FieldEditor
                field="imageAlt"
                value={item?.imageAlt || ''}
                placeholder="Jelaskan gambar secara singkat untuk aksesibilitas."
                onChange={(value) =>
                  handleArrayItemChange(
                    'offers',
                    itemId,
                    { imageAlt: value }
                  )
                }
              />

              <FieldEditor
                field="badge"
                value={item?.badge || ''}
                placeholder="Contoh: PROMO, TERBATAS, BEST SELLER"
                onChange={(value) =>
                  handleArrayItemChange(
                    'offers',
                    itemId,
                    { badge: value }
                  )
                }
              />

              <FieldEditor
                field="title"
                value={item?.title || ''}
                placeholder="Contoh: Paket Spesial Akhir Tahun"
                onChange={(value) =>
                  handleArrayItemChange(
                    'offers',
                    itemId,
                    { title: value }
                  )
                }
              />

              <FieldEditor
                field="description"
                value={item?.description || ''}
                placeholder="Jelaskan isi penawaran secara singkat."
                onChange={(value) =>
                  handleArrayItemChange(
                    'offers',
                    itemId,
                    { description: value }
                  )
                }
              />

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 9,
                  marginTop: 2,
                }}
              >
                <FieldEditor
                  field="price"
                  value={item?.price || ''}
                  placeholder="Contoh: Rp50.000"
                  onChange={(value) =>
                    handleArrayItemChange(
                      'offers',
                      itemId,
                      { price: value }
                    )
                  }
                />

                <FieldEditor
                  field="originalPrice"
                  value={item?.originalPrice || ''}
                  placeholder="Opsional"
                  onChange={(value) =>
                    handleArrayItemChange(
                      'offers',
                      itemId,
                      { originalPrice: value }
                    )
                  }
                />
              </div>

              <div
                style={{
                  marginTop: 7,
                  paddingTop: 11,
                  borderTop: '1px solid #edf1ee',
                }}
              >
                <strong
                  style={{
                    display: 'block',
                    color: '#405348',
                    fontSize: 11,
                    marginBottom: 9,
                  }}
                >
                  Tombol penawaran
                </strong>

                <FieldEditor
                  field="buttonText"
                  value={item?.buttonText || ''}
                  placeholder="Contoh: Lihat Promo"
                  onChange={(value) =>
                    handleArrayItemChange(
                      'offers',
                      itemId,
                      { buttonText: value }
                    )
                  }
                />

                <FieldEditor
                  field="buttonUrl"
                  value={item?.buttonUrl || ''}
                  placeholder="https://... atau tautan tujuan lainnya"
                  onChange={(value) =>
                    handleArrayItemChange(
                      'offers',
                      itemId,
                      { buttonUrl: value }
                    )
                  }
                />
              </div>
            </div>
          );
        })}

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Data kartu disimpan per instance Hero. Kartu tanpa judul dapat disimpan sebagai draft, tetapi renderer publik nantinya hanya menampilkan kartu yang memenuhi persyaratan kontennya. Tombol yang tidak memiliki URL tidak boleh menghasilkan tautan kosong.
        </div>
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

    const galleryUploading = Object.entries(uploadingImages)
      .some(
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
                previewUrl={getImagePreview(key, imagePath)}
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
    if (selectedSection?.type !== 'testimonials') {
      return null;
    }

    const testimonials = Array.isArray(selectedContent.items)
      ? selectedContent.items
      : [];

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>Daftar testimoni</strong>
          <span>{testimonials.length} testimoni</span>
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
                <strong>Pelanggan {index + 1}</strong>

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
                  uploadTestimonialAvatar(itemId, files[0])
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
                        rating: Number(event.target.value),
                      }
                    )
                  }
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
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
     STATS EDITOR
  ------------------------------------------------------- */

  const renderStatsEditor = () => {
    if (selectedSection?.type !== 'stats') {
      return null;
    }

    const items = Array.isArray(selectedContent.items)
      ? selectedContent.items
      : [];

    const displayOptions = [
      {
        field: 'showSectionHeading',
        label: 'Tampilkan judul dan deskripsi section',
        defaultChecked: true,
      },
      {
        field: 'showIcons',
        label: 'Tampilkan ikon statistik',
        defaultChecked: true,
      },
      {
        field: 'showDescriptions',
        label: 'Tampilkan keterangan statistik',
        defaultChecked: true,
      },
    ];

    const handleAddStat = () => {
      handleArrayItemAdd('items', {
        id: createEditorId('stat'),
        icon: 'users',
        value: '',
        label: '',
        description: '',
      });
    };

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Kelola statistik usaha
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Masukkan angka dan informasi yang benar-benar menggambarkan usaha Anda. Statistik tidak dibuat otomatis oleh sistem.
          </p>
        </div>

        <div className={styles.subPanelHeading}>
          <strong>Daftar statistik</strong>
          <span>{items.length} item</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleAddStat}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah statistik
        </button>

        {items.length === 0 && (
          <div
            style={{
              padding: 16,
              marginBottom: 12,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 11,
              lineHeight: 1.7,
              textAlign: 'center',
            }}
          >
            <strong
              style={{
                display: 'block',
                color: '#46584c',
                fontSize: 12,
                marginBottom: 5,
              }}
            >
              Belum ada statistik
            </strong>

            Tambahkan statistik seperti jumlah pelanggan, pesanan selesai, produk, rating, atau lama pengalaman usaha.
          </div>
        )}

        {items.map((item, index) => {
          const itemId = getItemId(item, index);

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 11,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      width: 27,
                      height: 27,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      borderRadius: 7,
                      background: '#eaf5ee',
                      color: '#16845b',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </span>

                  <strong
                    style={{
                      color: '#34483a',
                      fontSize: 12,
                    }}
                  >
                    Statistik {index + 1}
                  </strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      handleMoveStatItem(itemId, -1)
                    }
                    aria-label={`Pindahkan statistik ${index + 1} ke atas`}
                    title="Pindahkan ke atas"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color: index === 0 ? '#c3ccc6' : '#52675a',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={index === items.length - 1}
                    onClick={() =>
                      handleMoveStatItem(itemId, 1)
                    }
                    aria-label={`Pindahkan statistik ${index + 1} ke bawah`}
                    title="Pindahkan ke bawah"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color:
                        index === items.length - 1
                          ? '#c3ccc6'
                          : '#52675a',
                      cursor:
                        index === items.length - 1
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className={styles.panelToggleButton}
                    style={{ color: '#d34b4b' }}
                    onClick={() =>
                      handleArrayItemRemove('items', itemId)
                    }
                    aria-label={`Hapus statistik ${index + 1}`}
                    title="Hapus statistik"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>
                  Ikon statistik
                </span>

                <select
                  className={styles.input}
                  value={item?.icon || 'users'}
                  onChange={(event) =>
                    handleArrayItemChange(
                      'items',
                      itemId,
                      { icon: event.target.value }
                    )
                  }
                >
                  {STATS_ICON_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <FieldEditor
                field="value"
                value={item?.value ?? ''}
                placeholder="Contoh: 1.200+, 4.9/5, 24/7"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { value }
                  )
                }
              />

              <FieldEditor
                field="label"
                value={item?.label || ''}
                placeholder="Contoh: Pelanggan"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { label: value }
                  )
                }
              />

              <FieldEditor
                field="description"
                value={item?.description || ''}
                placeholder="Keterangan tambahan (opsional)"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { description: value }
                  )
                }
              />
            </div>
          );
        })}

        <div
          style={{
            marginTop: 16,
            paddingTop: 13,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <div className={styles.subPanelHeading}>
            <strong>Pengaturan tampilan</strong>
          </div>

          {displayOptions.map((option) => (
            <label
              key={option.field}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '8px 0',
                color: '#52675a',
                fontSize: 11,
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={
                  selectedContent[option.field] === undefined
                    ? option.defaultChecked
                    : Boolean(selectedContent[option.field])
                }
                onChange={(event) =>
                  handleContentChange(
                    option.field,
                    event.target.checked
                  )
                }
                style={{
                  marginTop: 2,
                  accentColor: '#16845b',
                }}
              />

              {option.label}
            </label>
          ))}
        </div>

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Item dengan nilai atau label kosong dapat disimpan sebagai draft, tetapi renderer nantinya hanya akan menampilkan statistik yang memiliki nilai dan label.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     FEATURES / SERVICES EDITOR
  ------------------------------------------------------- */

  const renderFeaturesEditor = () => {
    if (selectedSection?.type !== 'features') {
      return null;
    }

    const items = Array.isArray(selectedContent.items)
      ? selectedContent.items
      : [];

    const displayOptions = [
      {
        field: 'showSectionHeading',
        label: 'Tampilkan judul dan deskripsi section',
        defaultChecked: true,
      },
      {
        field: 'showIcons',
        label: 'Tampilkan ikon fitur atau layanan',
        defaultChecked: true,
      },
      {
        field: 'showDescriptions',
        label: 'Tampilkan deskripsi item',
        defaultChecked: true,
      },
      {
        field: 'showBadges',
        label: 'Tampilkan badge atau label tambahan',
        defaultChecked: true,
      },
    ];

    const handleAddFeature = () => {
      handleArrayItemAdd('items', {
        id: createEditorId('feature'),
        icon: 'sparkles',
        title: '',
        description: '',
        badge: '',
      });
    };

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Kelola fitur dan layanan
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Tambahkan keunggulan usaha, fasilitas, layanan yang tersedia, atau langkah pemesanan. Isi informasi yang benar-benar disediakan oleh usaha Anda.
          </p>
        </div>

        <div className={styles.subPanelHeading}>
          <strong>Daftar fitur dan layanan</strong>
          <span>{items.length} item</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleAddFeature}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah fitur / layanan
        </button>

        {items.length === 0 && (
          <div
            style={{
              padding: 16,
              marginBottom: 12,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 11,
              lineHeight: 1.7,
              textAlign: 'center',
            }}
          >
            <strong
              style={{
                display: 'block',
                color: '#46584c',
                fontSize: 12,
                marginBottom: 5,
              }}
            >
              Belum ada fitur atau layanan
            </strong>

            Tambahkan contoh seperti pembayaran aman, pengiriman, layanan pelanggan, garansi, fasilitas, atau tahapan pemesanan.
          </div>
        )}

        {items.map((item, index) => {
          const itemId = getItemId(item, index);

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 11,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      width: 27,
                      height: 27,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      borderRadius: 7,
                      background: '#eaf5ee',
                      color: '#16845b',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </span>

                  <strong
                    style={{
                      color: '#34483a',
                      fontSize: 12,
                    }}
                  >
                    {item?.title?.trim()
                      ? item.title
                      : `Fitur / Layanan ${index + 1}`}
                  </strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      handleMoveFeatureItem(itemId, -1)
                    }
                    aria-label={`Pindahkan fitur ${index + 1} ke atas`}
                    title="Pindahkan ke atas"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color: index === 0 ? '#c3ccc6' : '#52675a',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={index === items.length - 1}
                    onClick={() =>
                      handleMoveFeatureItem(itemId, 1)
                    }
                    aria-label={`Pindahkan fitur ${index + 1} ke bawah`}
                    title="Pindahkan ke bawah"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color:
                        index === items.length - 1
                          ? '#c3ccc6'
                          : '#52675a',
                      cursor:
                        index === items.length - 1
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className={styles.panelToggleButton}
                    style={{ color: '#d34b4b' }}
                    onClick={() =>
                      handleArrayItemRemove('items', itemId)
                    }
                    aria-label={`Hapus fitur atau layanan ${index + 1}`}
                    title="Hapus fitur atau layanan"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>
                  Ikon fitur / layanan
                </span>

                <select
                  className={styles.input}
                  value={item?.icon || 'sparkles'}
                  onChange={(event) =>
                    handleArrayItemChange(
                      'items',
                      itemId,
                      { icon: event.target.value }
                    )
                  }
                >
                  {FEATURES_ICON_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <FieldEditor
                field="title"
                value={item?.title || ''}
                placeholder="Contoh: Pembayaran Aman"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { title: value }
                  )
                }
              />

              <FieldEditor
                field="description"
                value={item?.description || ''}
                placeholder="Jelaskan fitur atau layanan secara singkat."
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { description: value }
                  )
                }
              />

              <FieldEditor
                field="badge"
                value={item?.badge || ''}
                placeholder="Contoh: Populer, Gratis, Unggulan (opsional)"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { badge: value }
                  )
                }
              />
            </div>
          );
        })}

        <div
          style={{
            marginTop: 16,
            paddingTop: 13,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <div className={styles.subPanelHeading}>
            <strong>Pengaturan tampilan</strong>
          </div>

          {displayOptions.map((option) => (
            <label
              key={option.field}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '8px 0',
                color: '#52675a',
                fontSize: 11,
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={
                  selectedContent[option.field] === undefined
                    ? option.defaultChecked
                    : Boolean(selectedContent[option.field])
                }
                onChange={(event) =>
                  handleContentChange(
                    option.field,
                    event.target.checked
                  )
                }
                style={{
                  marginTop: 2,
                  accentColor: '#16845b',
                }}
              />

              {option.label}
            </label>
          ))}
        </div>

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Item yang belum memiliki judul dapat disimpan sebagai draft, tetapi tidak akan ditampilkan pada website publik. Deskripsi dan badge bersifat opsional.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     FAQ EDITOR
  ------------------------------------------------------- */

  const renderFaqEditor = () => {
    if (selectedSection?.type !== 'faq') {
      return null;
    }

    const items = Array.isArray(selectedContent.items)
      ? selectedContent.items
      : [];

    const displayOptions = [
      {
        field: 'showSectionHeading',
        label: 'Tampilkan judul dan deskripsi section',
        defaultChecked: true,
      },
      {
        field: 'showSectionIcon',
        label: 'Tampilkan ikon pada heading FAQ',
        defaultChecked: true,
      },
      {
        field: 'showQuestionIcons',
        label: 'Tampilkan ikon pada pertanyaan',
        defaultChecked: true,
      },
    ];

    const handleAddFaq = () => {
      handleArrayItemAdd('items', {
        id: createEditorId('faq'),
        question: '',
        answer: '',
      });
    };

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Kelola pertanyaan dan jawaban
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Buat daftar pertanyaan yang sering diajukan pelanggan, misalnya tentang cara pemesanan, pembayaran, pengiriman, produk, atau layanan usaha. Setiap pertanyaan dipasangkan dengan jawabannya.
          </p>
        </div>

        <div className={styles.subPanelHeading}>
          <strong>Daftar FAQ</strong>
          <span>{items.length} pertanyaan</span>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleAddFaq}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          <Plus size={15} />
          Tambah pertanyaan
        </button>

        {items.length === 0 && (
          <div
            style={{
              padding: 16,
              marginBottom: 12,
              border: '1px dashed #d8e4dc',
              borderRadius: 10,
              background: '#f8fbf9',
              color: '#78877e',
              fontSize: 11,
              lineHeight: 1.7,
              textAlign: 'center',
            }}
          >
            <strong
              style={{
                display: 'block',
                color: '#46584c',
                fontSize: 12,
                marginBottom: 5,
              }}
            >
              Belum ada pertanyaan
            </strong>

            Tambahkan pertanyaan dan jawaban yang dapat membantu pelanggan memahami usaha Anda sebelum melakukan pemesanan.
          </div>
        )}

        {items.map((item, index) => {
          const itemId = getItemId(item, index);

          return (
            <div
              key={itemId}
              style={{
                padding: 12,
                marginBottom: 11,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      width: 27,
                      height: 27,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      borderRadius: 7,
                      background: '#eaf5ee',
                      color: '#16845b',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </span>

                  <strong
                    style={{
                      color: '#34483a',
                      fontSize: 12,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {item?.question?.trim()
                      ? item.question
                      : `Pertanyaan ${index + 1}`}
                  </strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      handleMoveFaqItem(itemId, -1)
                    }
                    aria-label={`Pindahkan pertanyaan ${index + 1} ke atas`}
                    title="Pindahkan ke atas"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color: index === 0 ? '#c3ccc6' : '#52675a',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={index === items.length - 1}
                    onClick={() =>
                      handleMoveFaqItem(itemId, 1)
                    }
                    aria-label={`Pindahkan pertanyaan ${index + 1} ke bawah`}
                    title="Pindahkan ke bawah"
                    style={{
                      width: 27,
                      height: 27,
                      border: '1px solid #dce5df',
                      borderRadius: 6,
                      background: '#fff',
                      color:
                        index === items.length - 1
                          ? '#c3ccc6'
                          : '#52675a',
                      cursor:
                        index === items.length - 1
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className={styles.panelToggleButton}
                    style={{ color: '#d34b4b' }}
                    onClick={() =>
                      handleArrayItemRemove('items', itemId)
                    }
                    aria-label={`Hapus pertanyaan ${index + 1}`}
                    title="Hapus pertanyaan"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <FieldEditor
                field="question"
                value={item?.question || ''}
                placeholder="Contoh: Bagaimana cara melakukan pemesanan?"
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { question: value }
                  )
                }
              />

              <FieldEditor
                field="answer"
                value={item?.answer || ''}
                placeholder="Tuliskan jawaban yang jelas dan mudah dipahami pelanggan."
                onChange={(value) =>
                  handleArrayItemChange(
                    'items',
                    itemId,
                    { answer: value }
                  )
                }
              />

              <div
                style={{
                  marginTop: 7,
                  color: '#89968e',
                  fontSize: 10,
                  lineHeight: 1.5,
                }}
              >
                Pertanyaan dan jawaban disimpan sebagai satu item. Keduanya dapat diedit kapan saja.
              </div>
            </div>
          );
        })}

        <div
          style={{
            marginTop: 16,
            paddingTop: 13,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <div className={styles.subPanelHeading}>
            <strong>Pengaturan tampilan</strong>
          </div>

          {displayOptions.map((option) => (
            <label
              key={option.field}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '8px 0',
                color: '#52675a',
                fontSize: 11,
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={
                  selectedContent[option.field] === undefined
                    ? option.defaultChecked
                    : Boolean(selectedContent[option.field])
                }
                onChange={(event) =>
                  handleContentChange(
                    option.field,
                    event.target.checked
                  )
                }
                style={{
                  marginTop: 2,
                  accentColor: '#16845b',
                }}
              />

              {option.label}
            </label>
          ))}
        </div>

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Pertanyaan atau jawaban yang masih kosong tetap tersimpan sebagai draft. FAQ pada website publik hanya menampilkan pasangan pertanyaan dan jawaban yang sudah terisi.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     CATEGORIES EDITOR
  ------------------------------------------------------- */

  const renderCategoriesEditor = () => {
    if (selectedSection?.type !== 'categories') {
      return null;
    }

    const categories = (
      Array.isArray(editorCategories)
        ? editorCategories
        : []
    )
      .filter((category) => (
        category &&
        category.is_active !== false &&
        category.isActive !== false
      ))
      .map((category) => ({
        id: getEditorCategoryId(category),
        name: getEditorCategoryName(category),
      }))
      .filter((category) => (
        category.id &&
        category.name
      ));

    const selectedCategoryId = String(
      selectedSectionSettings.categoryId ??
      selectedSectionSettings.category_id ??
      selectedSectionSettings.productCategoryId ??
      ''
    );

    const selectedCategory = categories.find(
      (category) =>
        category.id === selectedCategoryId
    );

    const matchingProducts = selectedCategoryId
      ? editorProducts.filter((product) => (
          product &&
          product.is_active !== false &&
          getEditorProductCategoryId(product) ===
            selectedCategoryId
        ))
      : [];

    /* -----------------------------------------
       CATEGORY CARD SIZE OPTIONS
    ----------------------------------------- */

    const cardSizeOptions = [
      {
        value: 'small',
        label: 'Small',
        description: 'Kartu lebih kecil agar lebih banyak produk terlihat.',
      },
      {
        value: 'medium',
        label: 'Medium',
        description: 'Ukuran seimbang untuk tampilan kategori.',
      },
      {
        value: 'large',
        label: 'Large',
        description: 'Kartu lebih besar dengan area visual lebih luas.',
      },
      {
        value: 'extra-large',
        label: 'Extra Large',
        description: 'Kartu paling besar untuk menonjolkan setiap produk.',
      },
    ];

    // Mendukung card_size sebagai alias konfigurasi lama.
    const configuredCardSize = (
      selectedSectionSettings.cardSize ??
      selectedSectionSettings.card_size
    );

    const selectedCardSize = cardSizeOptions.some(
      (option) => option.value === configuredCardSize
    )
      ? configuredCardSize
      : 'medium';

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Pilih kategori produk
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Satu section hanya menampilkan produk dari satu
            kategori. Untuk menampilkan kategori lainnya,
            duplikasikan section ini lalu pilih kategori berbeda.
          </p>
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>
            Kategori yang ditampilkan
          </span>

          <select
            className={styles.input}
            value={selectedCategoryId}
            onChange={(event) =>
              handleSectionSettingsChange(
                'categoryId',
                event.target.value
              )
            }
            disabled={catalogLoading}
          >
            <option value="">
              Pilih kategori produk
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </label>

        {/* UKURAN KARTU PRODUK CATEGORIES */}

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Ukuran card produk
          </strong>

          <p
            style={{
              margin: '0 0 11px',
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Atur ukuran kartu produk yang ditampilkan pada
            kategori ini. Pengaturan berlaku khusus untuk
            instance Categories yang sedang dipilih.
          </p>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>
              Pilih ukuran kartu
            </span>

            <select
              className={styles.input}
              value={selectedCardSize}
              onChange={(event) =>
                handleSectionSettingsChange(
                  'cardSize',
                  event.target.value
                )
              }
            >
              {cardSizeOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div
            style={{
              padding: 11,
              borderRadius: 9,
              background: '#f8faf9',
              color: '#718078',
              fontSize: 10,
              lineHeight: 1.6,
            }}
          >
            {cardSizeOptions.find(
              (option) => option.value === selectedCardSize
            )?.description}
          </div>
        </div>

        {catalogLoading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 11,
              borderRadius: 8,
              background: '#f8faf9',
              color: '#718078',
              fontSize: 11,
            }}
          >
            <LoaderCircle
              size={14}
              className={styles.spin}
            />
            Memuat kategori dan produk...
          </div>
        )}

        {!catalogLoading && catalogError && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: 11,
              border: '1px solid #f1d2d2',
              borderRadius: 9,
              background: '#fff7f7',
              color: '#b44444',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            <AlertCircle
              size={15}
              style={{
                flexShrink: 0,
                marginTop: 1,
              }}
            />

            <span>{catalogError}</span>
          </div>
        )}

        {!catalogLoading &&
          !catalogError &&
          categories.length === 0 && (
            <div
              style={{
                padding: 15,
                border: '1px dashed #d8e4dc',
                borderRadius: 10,
                background: '#f8fbf9',
                textAlign: 'center',
              }}
            >
              <strong
                style={{
                  display: 'block',
                  color: '#46584c',
                  fontSize: 12,
                  marginBottom: 5,
                }}
              >
                Belum ada kategori aktif
              </strong>

              <p
                style={{
                  margin: '0 0 11px',
                  color: '#78877e',
                  fontSize: 11,
                  lineHeight: 1.6,
                }}
              >
                Buat kategori dan hubungkan produk melalui
                halaman pengelolaan produk terlebih dahulu.
              </p>

              <a
                href="/dashboard/produk"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '9px 13px',
                  borderRadius: 8,
                  background: '#16845b',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 750,
                  textDecoration: 'none',
                }}
              >
                <Plus size={14} />
                Kelola produk
              </a>
            </div>
          )}

        {!catalogLoading &&
          !catalogError &&
          categories.length > 0 &&
          selectedCategoryId &&
          !selectedCategory && (
            <div
              role="status"
              style={{
                padding: 11,
                border: '1px solid #f1dfbd',
                borderRadius: 9,
                background: '#fffaf0',
                color: '#89621b',
                fontSize: 11,
                lineHeight: 1.6,
              }}
            >
              Kategori yang sebelumnya dipilih tidak
              ditemukan atau sudah tidak aktif. Silakan
              pilih kategori lain.
            </div>
          )}

        {selectedCategory && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              border: '1px solid #dcebe1',
              borderRadius: 9,
              background: '#f8fbf9',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: 'block',
                    color: '#89968e',
                    fontSize: 10,
                    marginBottom: 4,
                  }}
                >
                  Kategori terpilih
                </span>

                <strong
                  style={{
                    display: 'block',
                    color: '#34483a',
                    fontSize: 13,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {selectedCategory.name}
                </strong>
              </div>

              <span
                style={{
                  flexShrink: 0,
                  padding: '5px 9px',
                  borderRadius: 999,
                  background: '#e7f6ec',
                  color: '#187344',
                  fontSize: 10,
                  fontWeight: 750,
                }}
              >
                {matchingProducts.length} produk
              </span>
            </div>

            {matchingProducts.length === 0 && (
              <p
                style={{
                  margin: '10px 0 0',
                  color: '#89968e',
                  fontSize: 10,
                  lineHeight: 1.6,
                }}
              >
                Belum ada produk aktif yang terhubung
                dengan kategori ini. Tambahkan produk atau
                periksa kategori produk pada halaman
                pengelolaan produk.
              </p>
            )}
          </div>
        )}

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Produk akan difilter menggunakan ID kategori
          yang terhubung pada data produk. Section ini
          hanya menampilkan foto dan nama produk.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     PROMO BANNER ASPECT RATIO SETTINGS
  ------------------------------------------------------- */

  const renderBannerAspectRatioSettings = () => {
    if (selectedSection?.type !== 'promo-banner') {
      return null;
    }

    const settings = selectedSectionSettings;

    const ratioDevices = [
      {
        id: 'desktop',
        label: 'Rasio Desktop',
        description: 'Digunakan pada tampilan desktop dan layar lebar.',
        modeKey: 'aspectRatio',
        widthKey: 'aspectRatioWidth',
        heightKey: 'aspectRatioHeight',
        defaults: BANNER_CUSTOM_RATIO_DEFAULTS.desktop,
      },
      {
        id: 'mobile',
        label: 'Rasio Mobile',
        description: 'Dapat menggunakan rasio tersendiri untuk gambar mobile.',
        modeKey: 'mobileAspectRatio',
        widthKey: 'mobileAspectRatioWidth',
        heightKey: 'mobileAspectRatioHeight',
        defaults: BANNER_CUSTOM_RATIO_DEFAULTS.mobile,
      },
    ];

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Atur rasio gambar banner
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Mode Auto mengikuti ukuran asli gambar sehingga banner pendek dan lebar tidak menyisakan ruang kosong berlebihan. Rasio desktop dan mobile dapat diatur secara terpisah.
          </p>
        </div>

        {ratioDevices.map((device) => {
          const currentMode = settings[device.modeKey] || 'auto';

          const customWidth = normalizeCustomRatioValue(
            settings[device.widthKey],
            device.defaults.width
          );

          const customHeight = normalizeCustomRatioValue(
            settings[device.heightKey],
            device.defaults.height
          );

          return (
            <div
              key={device.id}
              style={{
                padding: 12,
                marginBottom: 12,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 9,
                }}
              >
                <span
                  style={{
                    width: 29,
                    height: 29,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 8,
                    background: '#eaf5ee',
                    color: '#16845b',
                    flexShrink: 0,
                  }}
                >
                  {device.id === 'desktop' ? (
                    <Monitor size={15} />
                  ) : (
                    <Smartphone size={15} />
                  )}
                </span>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      color: '#34483a',
                      fontSize: 12,
                    }}
                  >
                    {device.label}
                  </strong>

                  <span
                    style={{
                      display: 'block',
                      color: '#89968e',
                      fontSize: 10,
                    }}
                  >
                    {device.description}
                  </span>
                </div>
              </div>

              <label
                className={styles.field}
                style={{
                  display: 'block',
                  marginBottom: 10,
                }}
              >
                <span className={styles.fieldLabel}>
                  Pilih rasio
                </span>

                <select
                  className={styles.input}
                  value={currentMode}
                  onChange={(event) =>
                    handleSectionSettingsChange(
                      device.modeKey,
                      event.target.value
                    )
                  }
                >
                  {BANNER_ASPECT_RATIO_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {currentMode === 'custom' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 10,
                    padding: 11,
                    border: '1px solid #e8eee9',
                    borderRadius: 9,
                    background: '#f8faf9',
                  }}
                >
                  <label
                    style={{
                      display: 'grid',
                      gap: 5,
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        color: '#52675a',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      Lebar rasio
                    </span>

                    <input
                      className={styles.input}
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      value={
                        settings[device.widthKey] ??
                        device.defaults.width
                      }
                      onChange={(event) => {
                        const raw = event.target.value;

                        handleSectionSettingsChange(
                          device.widthKey,
                          raw === ''
                            ? ''
                            : normalizeCustomRatioValue(
                                raw,
                                device.defaults.width
                              )
                        );
                      }}
                    />
                  </label>

                  <label
                    style={{
                      display: 'grid',
                      gap: 5,
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        color: '#52675a',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      Tinggi rasio
                    </span>

                    <input
                      className={styles.input}
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      value={
                        settings[device.heightKey] ??
                        device.defaults.height
                      }
                      onChange={(event) => {
                        const raw = event.target.value;

                        handleSectionSettingsChange(
                          device.heightKey,
                          raw === ''
                            ? ''
                            : normalizeCustomRatioValue(
                                raw,
                                device.defaults.height
                              )
                        );
                      }}
                    />
                  </label>

                  <div
                    style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      paddingTop: 2,
                    }}
                  >
                    <span
                      style={{
                        color: '#718078',
                        fontSize: 10,
                      }}
                    >
                      Perbandingan rasio
                    </span>

                    <strong
                      style={{
                        color: '#16845b',
                        fontSize: 12,
                      }}
                    >
                      {customWidth}:{customHeight}
                    </strong>
                  </div>
                </div>
              )}

              {currentMode === 'auto' && (
                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#f2f8f4',
                    color: '#547260',
                    fontSize: 10,
                    lineHeight: 1.6,
                  }}
                >
                  Gambar akan ditampilkan mengikuti rasio intrinsiknya. Cocok untuk banner yang sangat lebar atau gambar dengan ukuran berbeda-beda.
                </div>
              )}
            </div>
          );
        })}

        <div
          style={{
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Catatan: pilihan rasio manual membentuk area gambar sesuai perbandingan yang dipilih. Pengaturan cara gambar mengisi area (Cover atau Contain), tinggi khusus, dan titik fokus gambar tetap merupakan pengaturan terpisah.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     PROMO BANNER FOCAL POINT SETTINGS
  ------------------------------------------------------- */

  const renderBannerFocalPointSettings = () => {
    if (selectedSection?.type !== 'promo-banner') {
      return null;
    }

    const settings = selectedSectionSettings;

    const focusDevices = [
      {
        id: 'desktop',
        label: 'Posisi Fokus Desktop',
        description: 'Mengatur bagian gambar yang diprioritaskan pada layar desktop dan layar lebar.',
        xKey: 'focalPointX',
        yKey: 'focalPointY',
        fallbackX: 'focalPointX',
        fallbackY: 'focalPointY',
      },
      {
        id: 'mobile',
        label: 'Posisi Fokus Mobile',
        description: 'Mengatur bagian gambar yang diprioritaskan pada layar ponsel. Nilai awal mengikuti posisi Desktop sampai diubah.',
        xKey: 'mobileFocalPointX',
        yKey: 'mobileFocalPointY',
        fallbackX: 'focalPointX',
        fallbackY: 'focalPointY',
      },
    ];

    const renderFocusSlider = ({
      label,
      value,
      settingKey,
    }) => (
      <div
        style={{
          display: 'grid',
          gap: 7,
          padding: '10px 0',
          borderBottom: '1px solid #edf1ee',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <strong
            style={{
              color: '#405348',
              fontSize: 11,
            }}
          >
            {label}
          </strong>

          <strong
            style={{
              minWidth: 46,
              padding: '5px 7px',
              borderRadius: 7,
              background: '#edf7f0',
              color: '#16845b',
              fontSize: 11,
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            {value}%
          </strong>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={value}
          aria-label={label}
          onChange={(event) =>
            handleSectionSettingsChange(
              settingKey,
              Number(event.target.value)
            )
          }
          style={{
            width: '100%',
            margin: 0,
            accentColor: '#16845b',
            cursor: 'pointer',
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: '#9aa69e',
            fontSize: 9,
          }}
        >
          <span>
            {settingKey.endsWith('X') ? 'Kiri (0%)' : 'Atas (0%)'}
          </span>
          <span>
            {settingKey.endsWith('X') ? 'Kanan (100%)' : 'Bawah (100%)'}
          </span>
        </div>
      </div>
    );

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Atur posisi fokus gambar
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Geser pengaturan horizontal dan vertikal untuk menentukan bagian gambar yang ingin ditonjolkan ketika gambar menggunakan mode Cover. Posisi Desktop dan Mobile dapat diatur secara terpisah.
          </p>
        </div>

        {focusDevices.map((device) => {
          const fallbackX = (
            settings[device.fallbackX] ??
            settings.focusX ??
            50
          );

          const fallbackY = (
            settings[device.fallbackY] ??
            settings.focusY ??
            50
          );

          const xValue = normalizeFocalPointValue(
            settings[device.xKey] ?? fallbackX,
            50
          );

          const yValue = normalizeFocalPointValue(
            settings[device.yKey] ?? fallbackY,
            50
          );

          return (
            <div
              key={device.id}
              style={{
                padding: 12,
                marginBottom: 12,
                border: '1px solid #e5ece7',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 9,
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      width: 29,
                      height: 29,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 8,
                      background: '#eaf5ee',
                      color: '#16845b',
                      flexShrink: 0,
                    }}
                  >
                    {device.id === 'desktop' ? (
                      <Monitor size={15} />
                    ) : (
                      <Smartphone size={15} />
                    )}
                  </span>

                  <strong
                    style={{
                      color: '#34483a',
                      fontSize: 12,
                    }}
                  >
                    {device.label}
                  </strong>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleSectionSettingsChange(device.xKey, 50);
                    handleSectionSettingsChange(device.yKey, 50);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    minHeight: 29,
                    padding: '5px 8px',
                    border: '1px solid #dce9e0',
                    borderRadius: 7,
                    background: '#f8fbf9',
                    color: '#547260',
                    fontSize: 9,
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                  title="Kembalikan posisi fokus ke tengah"
                >
                  <RefreshCw size={11} />
                  Reset tengah
                </button>
              </div>

              <p
                style={{
                  margin: '5px 0 7px',
                  color: '#89968e',
                  fontSize: 10,
                  lineHeight: 1.5,
                }}
              >
                {device.description}
              </p>

              {renderFocusSlider({
                label: 'Posisi horizontal (X)',
                value: xValue,
                settingKey: device.xKey,
              })}

              {renderFocusSlider({
                label: 'Posisi vertikal (Y)',
                value: yValue,
                settingKey: device.yKey,
              })}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginTop: 9,
                  padding: '8px 9px',
                  borderRadius: 7,
                  background: '#f8faf9',
                  color: '#718078',
                  fontSize: 10,
                }}
              >
                <span>Posisi fokus saat ini</span>

                <strong
                  style={{
                    color: '#16845b',
                    fontSize: 11,
                  }}
                >
                  X: {xValue}% · Y: {yValue}%
                </strong>
              </div>
            </div>
          );
        })}

        <div
          style={{
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Catatan: 0% berarti sisi kiri atau atas, 50% berarti tengah, dan 100% berarti sisi kanan atau bawah. Pengaturan ini mengubah titik fokus, bukan ukuran atau rasio banner. Efek pemotongan paling terlihat ketika mode gambar menggunakan Cover.
        </div>
      </div>
    );
  };

  /* -------------------------------------------------------
     PROMO BANNER GALLERY SELECTOR
  ------------------------------------------------------- */

  const renderPromoBannerEditor = () => {
    if (selectedSection?.type !== 'promo-banner') {
      return null;
    }

    const selectedIds = Array.isArray(selectedContent.bannerIds)
      ? selectedContent.bannerIds
          .map((item) => (
            typeof item === 'string' ? item : item?.id
          ))
          .filter(Boolean)
          .map(String)
      : [];

    const selectedBannerList = selectedIds
      .map((id) => (
        editorBanners.find(
          (banner) => String(banner.id) === id
        )
      ))
      .filter(Boolean);

    return (
      <div className={styles.propertyGroup}>
        <div className={styles.subPanelHeading}>
          <strong>Galeri Banner Bisnis</strong>
          <span>{selectedIds.length} dipilih</span>
        </div>

        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Pilih banner untuk section ini
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Pilih satu atau beberapa banner dari Galeri Banner. Urutan banner pada daftar pilihan juga menentukan urutan banner yang digunakan oleh section ini.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 12,
          }}
        >
          <span style={{ color: '#718078', fontSize: 11 }}>
            {editorBanners.length} banner tersedia
          </span>

          <a
            href="/dashboard/banner"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: '#16845b',
              fontSize: 11,
              fontWeight: 750,
              textDecoration: 'none',
            }}
          >
            <ImagePlus size={14} />
            Kelola Galeri Banner
          </a>
        </div>

        {bannerCatalogLoading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 13,
              marginBottom: 10,
              borderRadius: 9,
              background: '#f8faf9',
              color: '#718078',
              fontSize: 12,
            }}
          >
            <LoaderCircle size={15} className={styles.spin} />
            Memuat Galeri Banner...
          </div>
        )}

        {bannerCatalogError && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: 12,
              marginBottom: 12,
              border: '1px solid #f1d2d2',
              borderRadius: 9,
              background: '#fff7f7',
              color: '#b44444',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            <AlertCircle
              size={16}
              style={{ flexShrink: 0, marginTop: 1 }}
            />
            <span>{bannerCatalogError}</span>
          </div>
        )}

        {!bannerCatalogLoading &&
          !bannerCatalogError &&
          editorBanners.length === 0 && (
            <div
              style={{
                padding: 18,
                border: '1px dashed #d8e4dc',
                borderRadius: 10,
                background: '#f8fbf9',
                color: '#78877e',
                textAlign: 'center',
              }}
            >
              <ImagePlus
                size={25}
                style={{
                  margin: '0 auto 9px',
                  color: '#91a398',
                }}
              />

              <strong
                style={{
                  display: 'block',
                  color: '#46584c',
                  fontSize: 12,
                  marginBottom: 5,
                }}
              >
                Galeri Banner masih kosong
              </strong>

              <p
                style={{
                  margin: '0 0 12px',
                  fontSize: 11,
                  lineHeight: 1.6,
                }}
              >
                Tambahkan banner melalui Galeri Banner Bisnis terlebih dahulu.
              </p>

              <a
                href="/dashboard/banner"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '9px 13px',
                  borderRadius: 8,
                  background: '#16845b',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 750,
                  textDecoration: 'none',
                }}
              >
                <Plus size={14} />
                Buka Galeri Banner
              </a>
            </div>
          )}

        {!bannerCatalogLoading &&
          editorBanners.map((banner) => {
            const bannerId = String(banner.id);
            const checked = selectedIds.includes(bannerId);
            const status = getEditorBannerStatus(banner);
            const scheduleParts = [];

            if (banner.starts_at) {
              scheduleParts.push(
                `Mulai ${formatBannerDate(banner.starts_at)}`
              );
            }

            if (banner.ends_at) {
              scheduleParts.push(
                `Berakhir ${formatBannerDate(banner.ends_at)}`
              );
            }

            return (
              <label
                key={banner.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '20px 76px minmax(0, 1fr)',
                  alignItems: 'start',
                  gap: 10,
                  padding: 10,
                  marginBottom: 9,
                  border: checked
                    ? '1px solid #9bc9aa'
                    : '1px solid #e5ece7',
                  borderRadius: 10,
                  background: checked ? '#f4faf6' : '#ffffff',
                  cursor: 'pointer',
                  minWidth: 0,
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) =>
                    handleBannerSelectionChange(
                      bannerId,
                      event.target.checked
                    )
                  }
                  style={{
                    width: 16,
                    height: 16,
                    margin: '3px 0 0',
                    accentColor: '#16845b',
                    cursor: 'pointer',
                  }}
                />

                <div
                  style={{
                    width: 76,
                    height: 58,
                    overflow: 'hidden',
                    border: '1px solid #e5ece7',
                    borderRadius: 7,
                    background: '#f4f7f5',
                  }}
                >
                  {banner.image_url ? (
                    <img
                      src={banner.image_url}
                      alt={banner.alt_text || banner.title || 'Banner'}
                      loading="lazy"
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        display: 'grid',
                        width: '100%',
                        height: '100%',
                        placeItems: 'center',
                        color: '#9aa79e',
                      }}
                    >
                      <ImagePlus size={19} />
                    </div>
                  )}
                </div>

                <span style={{ display: 'block', minWidth: 0 }}>
                  <strong
                    style={{
                      display: 'block',
                      color: '#34483a',
                      fontSize: 11,
                      lineHeight: 1.5,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {banner.title}
                  </strong>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      marginTop: 5,
                      padding: '3px 7px',
                      borderRadius: 999,
                      background:
                        status.type === 'active'
                          ? '#e7f6ec'
                          : status.type === 'scheduled'
                            ? '#fff5df'
                            : status.type === 'expired'
                              ? '#fceaea'
                              : '#eef1ef',
                      color:
                        status.type === 'active'
                          ? '#187344'
                          : status.type === 'scheduled'
                            ? '#98600a'
                            : status.type === 'expired'
                              ? '#b13b3b'
                              : '#68746d',
                      fontSize: 9,
                      fontWeight: 750,
                    }}
                  >
                    {status.label}
                  </span>

                  {scheduleParts.length > 0 && (
                    <span
                      style={{
                        display: 'block',
                        marginTop: 5,
                        color: '#89968e',
                        fontSize: 9,
                        lineHeight: 1.5,
                      }}
                    >
                      {scheduleParts.join(' · ')}
                    </span>
                  )}

                  {banner.mobile_image_path && (
                    <span
                      style={{
                        display: 'block',
                        marginTop: 4,
                        color: '#718078',
                        fontSize: 9,
                      }}
                    >
                      Memiliki gambar mobile
                    </span>
                  )}
                </span>
              </label>
            );
          })}

        {selectedIds.length > 0 && (
          <div
            style={{
              marginTop: 15,
              paddingTop: 13,
              borderTop: '1px solid #e8eee9',
            }}
          >
            <div className={styles.subPanelHeading}>
              <strong>Urutan banner terpilih</strong>
              <span>{selectedBannerList.length} banner</span>
            </div>

            {selectedBannerList.length === 0 ? (
              <p
                style={{
                  color: '#89968e',
                  fontSize: 11,
                  lineHeight: 1.6,
                }}
              >
                Banner yang dipilih tidak ditemukan dalam Galeri Banner saat ini. Pilih ulang banner yang tersedia.
              </p>
            ) : (
              selectedBannerList.map((banner, index) => (
                <div
                  key={banner.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '24px minmax(0, 1fr) auto',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 0',
                    borderBottom: '1px solid #edf1ee',
                  }}
                >
                  <span
                    style={{
                      color: '#89968e',
                      fontSize: 10,
                      fontWeight: 750,
                    }}
                  >
                    {index + 1}.
                  </span>

                  <span
                    style={{
                      color: '#405348',
                      fontSize: 11,
                      fontWeight: 650,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {banner.title}
                  </span>

                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        handleMoveSelectedBanner(banner.id, -1)
                      }
                      aria-label={`Pindahkan ${banner.title} ke atas`}
                      title="Pindahkan ke atas"
                      style={{
                        width: 25,
                        height: 25,
                        border: '1px solid #dce5df',
                        borderRadius: 6,
                        background: '#fff',
                        color: index === 0 ? '#c3ccc6' : '#52675a',
                        cursor: index === 0 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      disabled={index === selectedBannerList.length - 1}
                      onClick={() =>
                        handleMoveSelectedBanner(banner.id, 1)
                      }
                      aria-label={`Pindahkan ${banner.title} ke bawah`}
                      title="Pindahkan ke bawah"
                      style={{
                        width: 25,
                        height: 25,
                        border: '1px solid #dce5df',
                        borderRadius: 6,
                        background: '#fff',
                        color:
                          index === selectedBannerList.length - 1
                            ? '#c3ccc6'
                            : '#52675a',
                        cursor:
                          index === selectedBannerList.length - 1
                            ? 'not-allowed'
                            : 'pointer',
                      }}
                    >
                      ↓
                    </button>
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 9,
            }}
          >
            Ukuran dan rasio banner
          </strong>

          {renderBannerAspectRatioSettings()}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 9,
            }}
          >
            Posisi fokus gambar
          </strong>

          {renderBannerFocalPointSettings()}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #e8eee9',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 9,
            }}
          >
            Pengaturan teks section
          </strong>

          {[
            {
              field: 'showSectionHeading',
              label: 'Tampilkan judul dan deskripsi section',
              defaultChecked: true,
            },
            {
              field: 'showBannerTitle',
              label: 'Tampilkan judul banner',
              defaultChecked: true,
            },
            {
              field: 'showButton',
              label: 'Tampilkan tombol pada banner',
              defaultChecked: false,
            },
          ].map((option) => (
            <label
              key={option.field}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '7px 0',
                color: '#52675a',
                fontSize: 11,
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={
                  selectedContent[option.field] === undefined
                    ? option.defaultChecked
                    : Boolean(selectedContent[option.field])
                }
                onChange={(event) =>
                  handleContentChange(
                    option.field,
                    event.target.checked
                  )
                }
                style={{
                  marginTop: 2,
                  accentColor: '#16845b',
                }}
              />
              {option.label}
            </label>
          ))}
        </div>

        <div
          style={{
            marginTop: 12,
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#7b8980',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Banner nonaktif dan banner yang belum atau sudah melewati jadwal tetap dapat dilihat pada preview editor. Banner tersebut tidak otomatis ditampilkan kepada pengunjung website publik.
        </div>
      </div>
    );
  };
/* -------------------------------------------------------
   GAMING STORE HERO SETTINGS
------------------------------------------------------- */

const renderGamingStoreSettings = () => {
  const variantId = getVariantId(selectedSection);

  const isLegacyGamingHero =
    variantId === 'gaming-store-hero';

  const presetModes = [
    'floating-stack',
    'product-grid',
    'product-carousel',
    'full-image-carousel',
  ];

  const isGamingHeroPreset = [
    'gaming-store-hero',
    ...presetModes,
  ].includes(variantId);

  if (
    selectedSection?.type !== 'hero' ||
    !isGamingHeroPreset
  ) {
    return null;
  }

  const settings = selectedSectionSettings || {};

  const modes = [
    ['floating-stack', 'Floating Stack'],
    ['product-grid', 'Product Grid'],
    ['product-carousel', 'Product Carousel'],
    ['full-image-carousel', 'Full Image Carousel'],
  ];

  // Preset baru menggunakan mode sesuai ID preset.
  // Gaming Store Hero lama tetap memakai mode tersimpan.
  const savedMode = String(
    settings.gamingStoreMode || 'floating-stack'
  );

  const mode = isLegacyGamingHero
    ? (
        presetModes.includes(savedMode)
          ? savedMode
          : 'floating-stack'
      )
    : variantId;

  const presetNames = {
    'floating-stack': 'Floating Stack',
    'product-grid': 'Product Grid',
    'product-carousel': 'Product Carousel',
    'full-image-carousel': 'Full Image Carousel',
  };

  const showProductSettings =
    mode !== 'full-image-carousel';

  const showProductLimit = [
    'product-grid',
    'product-carousel',
  ].includes(mode);

  const showGallerySettings =
    mode === 'full-image-carousel';

  const gallerySections = sections.filter(
    (section) => section.type === 'gallery'
  );

  const galleryId = String(
    settings.galleryInstanceId || ''
  );

  const update = handleSectionSettingsChange;

  const checkbox = (
    field,
    label,
    defaultValue = true
  ) => (
    <label
      key={field}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 0',
        fontSize: 11,
        color: '#52675a',
      }}
    >
      <input
        type="checkbox"
        checked={
          settings[field] === undefined
            ? defaultValue
            : Boolean(settings[field])
        }
        onChange={(event) =>
          update(field, event.target.checked)
        }
        style={{ accentColor: '#16845b' }}
      />

      {label}
    </label>
  );

  return (
    <div className={styles.propertyGroup}>
      {/* HEADER */}

      <div
        style={{
          padding: 12,
          marginBottom: 13,
          border: '1px solid #dcebe1',
          borderRadius: 10,
          background: '#f6faf7',
        }}
      >
        <strong
          style={{
            fontSize: 12,
            color: '#34483a',
          }}
        >
          {isLegacyGamingHero
            ? 'Pengaturan Gaming Store Hero'
            : `Pengaturan ${presetNames[variantId]}`}
        </strong>

        <p
          style={{
            margin: '5px 0 0',
            fontSize: 11,
            lineHeight: 1.6,
            color: '#718078',
          }}
        >
          {isLegacyGamingHero
            ? 'Atur mode tampilan produk dan gambar. Pengaturan berlaku khusus untuk Hero ini.'
            : 'Atur tampilan dan konten sesuai variasi Hero yang dipilih.'}
        </p>
      </div>

      {/* MODE TAMPILAN LAMA */}

      {isLegacyGamingHero && (
        <label className={styles.field}>
          <span className={styles.fieldLabel}>
            Mode tampilan
          </span>

          <select
            className={styles.input}
            value={mode}
            onChange={(event) =>
              update(
                'gamingStoreMode',
                event.target.value
              )
            }
          >
            {modes.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* PENGATURAN PRODUK */}

      {showProductSettings && (
        <>
          {showProductLimit && (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>
                Maksimal produk
              </span>

              <select
                className={styles.input}
                value={settings.productLimit ?? 8}
                onChange={(event) =>
                  update(
                    'productLimit',
                    Number(event.target.value)
                  )
                }
              >
                {[2, 3, 4, 5, 6, 8, 10, 12].map(
                  (value) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {value} produk
                    </option>
                  )
                )}
              </select>
            </label>
          )}

          {checkbox(
            'showProductPrice',
            'Tampilkan harga produk',
            true
          )}

          {checkbox(
            'showProductDescription',
            'Tampilkan deskripsi produk',
            false
          )}
        </>
      )}

      {/* PENGATURAN FULL IMAGE CAROUSEL */}

      {showGallerySettings && (
        <>
          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid #e8eee9',
            }}
          >
            <strong
              style={{
                display: 'block',
                fontSize: 12,
                color: '#34483a',
                marginBottom: 8,
              }}
            >
              Sumber gambar Gallery
            </strong>

            <label className={styles.field}>
              <span className={styles.fieldLabel}>
                Pilih Gallery
              </span>

              <select
                className={styles.input}
                value={galleryId}
                onChange={(event) =>
                  update(
                    'galleryInstanceId',
                    event.target.value
                  )
                }
              >
                <option value="">
                  Otomatis - Gallery pertama
                </option>

                {gallerySections.map(
                  (gallery, index) => {
                    const id =
                      getSectionIdentity(gallery);

                    const galleryContent =
                      contentConfig?.sections?.[id] || {};

                    return (
                      <option
                        key={id}
                        value={id}
                      >
                        {galleryContent.title ||
                          `Gallery ${index + 1}`}
                      </option>
                    );
                  }
                )}
              </select>
            </label>

            {gallerySections.length === 0 && (
              <p
                style={{
                  fontSize: 10,
                  color: '#b47727',
                  lineHeight: 1.6,
                }}
              >
                Tambahkan section Gallery terlebih dahulu.
              </p>
            )}
          </div>

          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid #e8eee9',
            }}
          >
            <strong
              style={{
                display: 'block',
                fontSize: 12,
                color: '#34483a',
                marginBottom: 8,
              }}
            >
              Pergantian gambar
            </strong>

            {checkbox(
              'galleryAutoplay',
              'Aktifkan autoplay',
              true
            )}

            {settings.galleryAutoplay !== false && (
              <label className={styles.field}>
                <span className={styles.fieldLabel}>
                  Interval pergantian
                </span>

                <select
                  className={styles.input}
                  value={settings.galleryInterval ?? 5000}
                  onChange={(event) =>
                    update(
                      'galleryInterval',
                      Number(event.target.value)
                    )
                  }
                >
                  {[
                    2500,
                    3000,
                    4000,
                    5000,
                    7000,
                    10000,
                    15000,
                  ].map((value) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {value / 1000} detik
                    </option>
                  ))}
                </select>
              </label>
            )}

            {checkbox(
              'galleryShowNavigation',
              'Tampilkan tombol navigasi',
              true
            )}

            {checkbox(
              'galleryShowPagination',
              'Tampilkan indikator gambar',
              true
            )}

            {checkbox(
              'galleryLoop',
              'Ulangi dari gambar pertama',
              true
            )}
          </div>
        </>
      )}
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
          initialItem: { label: '', url: '' },
          emptyMessage:
            'Belum ada menu navigasi. Tambahkan menu yang ingin ditampilkan pada header.',
          addButtonLabel: 'Tambah menu',
        });

      case 'about':
        return renderSimpleArrayEditor({
          field: 'highlights',
          title: 'Highlight usaha',
          itemFields: ['title', 'description'],
          initialItem: { title: '', description: '' },
          emptyMessage:
            'Belum ada highlight. Tambahkan keunggulan atau informasi singkat tentang usaha.',
          addButtonLabel: 'Tambah highlight',
        });

      case 'contact':
        return renderSimpleArrayEditor({
          field: 'socialLinks',
          title: 'Social links',
          itemFields: ['platform', 'label', 'url'],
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
              initialItem: { label: '', url: '' },
              emptyMessage:
                'Belum ada tautan tambahan pada footer.',
              addButtonLabel: 'Tambah tautan footer',
            })}

            {renderSimpleArrayEditor({
              field: 'socialLinks',
              title: 'Media sosial footer',
              itemFields: ['platform', 'label', 'url'],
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
     COLOR SETTINGS PANEL
  ------------------------------------------------------- */

  const renderColorSettingsPanel = () => {
    if (!selectedSection) return null;

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 12,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Warna khusus section
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Atur warna bagian ini tanpa mengubah section lain. Warna yang belum diubah tetap mengikuti tema website.
          </p>
        </div>

        {SECTION_COLOR_FIELDS.map((field) => (
          <SectionColorField
            key={field.key}
            label={field.label}
            value={selectedSectionStyle[field.key] || ''}
            defaultColor={
              themeSectionColors[field.key] ||
              field.defaultColor
            }
            onChange={(value) =>
              handleSectionStyleChange(field.key, value)
            }
          />
        ))}

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleResetSectionStyle}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            width: '100%',
            marginTop: 16,
          }}
        >
          <RefreshCw size={14} />
          Kembalikan style ke default
        </button>
      </div>
    );
  };

  /* -------------------------------------------------------
     TYPOGRAPHY SETTINGS PANEL
  ------------------------------------------------------- */

  const renderTypographySettingsPanel = () => {
    if (!selectedSection) return null;

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 14,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Tipografi khusus section
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Atur karakter tulisan section ini. Pengaturan tipografi tidak mengubah section lainnya.
          </p>
        </div>

        <SectionTypographyField
          label="Jenis font"
          value={selectedSectionStyle.fontFamily || ''}
          defaultValue={FONT_FAMILIES[0].value}
          options={FONT_FAMILIES.map((font) => [
            font.value,
            font.label,
          ])}
          onChange={(value) =>
            handleSectionStyleChange('fontFamily', value)
          }
        />

        {TYPOGRAPHY_FIELDS.map((field) => (
          <SectionTypographyField
            key={field.key}
            label={field.label}
            value={selectedSectionStyle[field.key] || ''}
            defaultValue={field.defaultValue}
            options={field.options}
            onChange={(value) =>
              handleSectionStyleChange(field.key, value)
            }
          />
        ))}

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleResetSectionStyle}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            width: '100%',
            marginTop: 6,
          }}
        >
          <RefreshCw size={14} />
          Kembalikan style ke default
        </button>
      </div>
    );
  };

  /* -------------------------------------------------------
     PRODUCTS CARD SIZE SETTINGS
  ------------------------------------------------------- */

  const renderProductsCardSizeSettings = () => {
    if (selectedSection?.type !== 'products') {
      return null;
    }

    const cardSizeOptions = [
      {
        value: 'small',
        label: 'Small',
        description: 'Kartu lebih kecil agar lebih banyak produk terlihat.',
      },
      {
        value: 'medium',
        label: 'Medium',
        description: 'Ukuran seimbang untuk tampilan katalog.',
      },
      {
        value: 'large',
        label: 'Large',
        description: 'Kartu lebih besar dengan area visual lebih luas.',
      },
      {
        value: 'extra-large',
        label: 'Extra Large',
        description: 'Kartu paling besar untuk menonjolkan setiap produk.',
      },
    ];

    const selectedCardSize = cardSizeOptions.some(
      (option) => option.value === selectedSectionSettings.cardSize
    )
      ? selectedSectionSettings.cardSize
      : 'medium';

    return (
      <div className={styles.propertyGroup}>
        <div
          style={{
            padding: 12,
            marginBottom: 13,
            border: '1px solid #dcebe1',
            borderRadius: 10,
            background: '#f6faf7',
          }}
        >
          <strong
            style={{
              display: 'block',
              color: '#34483a',
              fontSize: 12,
              marginBottom: 5,
            }}
          >
            Atur ukuran kartu produk
          </strong>

          <p
            style={{
              margin: 0,
              color: '#718078',
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Ukuran ini berlaku khusus untuk section Products yang sedang dipilih. Setiap section Products dapat memiliki ukuran kartu yang berbeda.
          </p>
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>
            Ukuran card produk
          </span>

          <select
            className={styles.input}
            value={selectedCardSize}
            onChange={(event) =>
              handleSectionSettingsChange(
                'cardSize',
                event.target.value
              )
            }
          >
            {cardSizeOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div
          style={{
            padding: 11,
            borderRadius: 9,
            background: '#f8faf9',
            color: '#718078',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          {cardSizeOptions.find(
            (option) => option.value === selectedCardSize
          )?.description}
        </div>

        <div
          style={{
            marginTop: 10,
            padding: 11,
            border: '1px solid #e5ece7',
            borderRadius: 9,
            background: '#ffffff',
            color: '#718078',
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Pengaturan ukuran kartu terpisah dari pilihan tampilan. Anda tetap dapat menggunakan ukuran Small, Medium, Large, atau Extra Large pada variant Card Slider.
        </div>
      </div>
    );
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

    const sectionImageEditor = renderSectionImage();

    const propertyTabs = [
      {
        id: 'content',
        label: 'Konten',
        icon: <Settings2 size={14} />,
      },
      {
        id: 'colors',
        label: 'Warna',
        icon: <Palette size={14} />,
      },
      {
        id: 'typography',
        label: 'Tipografi',
        icon: <Type size={14} />,
      },
    ];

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

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 5,
            padding: '10px 12px',
            borderBottom: '1px solid #e8eee9',
            background: '#fff',
          }}
        >
          {propertyTabs.map((tab) => {
            const active = rightPanelTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRightPanelTab(tab.id)}
                aria-pressed={active}
                style={{
                  minWidth: 0,
                  minHeight: 37,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '7px 5px',
                  border: active
                    ? '1px solid #b9ddc6'
                    : '1px solid transparent',
                  borderRadius: 8,
                  background: active ? '#eaf5ee' : '#f7f9f7',
                  color: active ? '#16845b' : '#738078',
                  fontSize: 11,
                  fontWeight: active ? 750 : 600,
                  cursor: 'pointer',
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.propertyContent}>
          {/* =====================================
              TAB KONTEN
          ===================================== */}

          {rightPanelTab === 'content' && (
            <>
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
              {/* GAMING STORE HERO SETTINGS */}

{selectedSection.type === 'hero' &&
  getVariantId(selectedSection) === 'gaming-store-hero' && (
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
        <h4>Gaming Store Hero</h4>
        {renderGamingStoreSettings()}
      </div>
    </>
  )}

              {/* Pengaturan khusus ukuran kartu Products */}
              {selectedSection.type === 'products' && (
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
                    <h4>Ukuran card produk</h4>
                    {renderProductsCardSizeSettings()}
                  </div>
                </>
              )}

              {selectedSection.type === 'categories' && (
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
                    <h4>Pengaturan kategori produk</h4>
                    {renderCategoriesEditor()}
                  </div>
                </>
              )}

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

              {/* Kartu penawaran hanya tersedia pada variant Offer Cards */}
              {selectedSection.type === 'hero' &&
                getVariantId(selectedSection) === 'offer-cards' && (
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
                      <h4>Offer Cards</h4>
                      {renderHeroOffersEditor()}
                    </div>
                  </>
                )}

              {selectedSection.type === 'promo-banner' && (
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
                    <h4>Pilih banner</h4>
                    {renderPromoBannerEditor()}
                  </div>
                </>
              )}

              {selectedSection.type === 'stats' && (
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
                    <h4>Kelola statistik</h4>
                    {renderStatsEditor()}
                  </div>
                </>
              )}

              {selectedSection.type === 'features' && (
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
                    <h4>Kelola fitur dan layanan</h4>
                    {renderFeaturesEditor()}
                  </div>
                </>
              )}

              {selectedSection.type === 'faq' && (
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
                    <h4>Kelola FAQ</h4>
                    {renderFaqEditor()}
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
            </>
          )}

          {/* =====================================
              TAB WARNA
          ===================================== */}

          {rightPanelTab === 'colors' && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    borderRadius: 9,
                    background: '#eaf5ee',
                    color: '#16845b',
                  }}
                >
                  <Palette size={17} />
                </span>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      color: '#26382e',
                      fontSize: 13,
                    }}
                  >
                    Pengaturan warna
                  </strong>

                  <span
                    style={{
                      color: '#89968e',
                      fontSize: 10,
                    }}
                  >
                    {getTypeName(selectedSection.type)}
                  </span>
                </div>
              </div>

              {renderColorSettingsPanel()}
            </>
          )}

          {/* =====================================
              TAB TIPOGRAFI
          ===================================== */}

          {rightPanelTab === 'typography' && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    borderRadius: 9,
                    background: '#eaf5ee',
                    color: '#16845b',
                  }}
                >
                  <Type size={17} />
                </span>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      color: '#26382e',
                      fontSize: 13,
                    }}
                  >
                    Pengaturan tipografi
                  </strong>

                  <span
                    style={{
                      color: '#89968e',
                      fontSize: 10,
                    }}
                  >
                    {getTypeName(selectedSection.type)}
                  </span>
                </div>
              </div>

              {renderTypographySettingsPanel()}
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
          onClick={() => setMobileEditorTab('sections')}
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
          onClick={() => setMobileEditorTab('preview')}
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
          onClick={() => setMobileEditorTab('properties')}
        >
          <Settings2 size={16} />
          Pengaturan
        </button>
      </nav>

      <div className={editorLayoutClass}>
        {/* =====================================
            LEFT PANEL
        ===================================== */}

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
              onClick={() => setLeftPanelTab('sections')}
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
              onClick={() => setLeftPanelTab('colors')}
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
                  onClick={() => setShowAddSection(true)}
                  aria-label="Tambah section"
                  title="Tambah section"
                >
                  <Plus size={17} />
                </button>
              </div>

              <div className={styles.sectionList}>
                {sections.map((section, index) => {
                  const sectionId = getSectionIdentity(section);
                  const sectionType = getSectionType(section);
                  const active = selectedSectionId === sectionId;
                  const isHidden = section.visible === false;
                  const isDragging = draggedSectionId === sectionId;
                  const isDropTarget =
                    dragOverSectionId === sectionId &&
                    draggedSectionId !== sectionId;

                  return (
                    <div
                      key={sectionId || `section-${index}`}
                      className={[
                        styles.sectionItem,
                        active ? styles.sectionItemActive : '',
                        isHidden ? styles.sectionItemHidden : '',
                        isDragging ? styles.sectionDragging : '',
                        isDropTarget ? styles.sectionDragOver : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onDragOver={(event) =>
                        handleSectionDragOver(event, section)
                      }
                      onDrop={(event) =>
                        handleSectionDrop(event, section)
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
                          handleSectionDragStart(event, section);
                        }}
                        onDragEnd={handleSectionDragEnd}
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
                        <span className={styles.sectionItemText}>
                          <strong>
                            {getSectionTitle(section, contentConfig)}
                          </strong>

                          <small>
                            {getTypeName(sectionType)}
                            {isHidden ? ' · Tersembunyi' : ''}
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
                onClick={() => setShowAddSection(true)}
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
                    Pilih kombinasi warna untuk seluruh website.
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

        {/* =====================================
            CENTER PREVIEW
        ===================================== */}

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
                  <LoaderCircle size={12} className={styles.spin} />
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

              {bannerCatalogLoading && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: '#849188',
                    fontSize: 10,
                  }}
                >
                  <LoaderCircle size={12} className={styles.spin} />
                  Memuat banner...
                </span>
              )}

              {bannerCatalogError && (
                <span
                  title={bannerCatalogError}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: '#c04444',
                    fontSize: 10,
                  }}
                >
                  <AlertCircle size={12} />
                  Banner gagal dimuat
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
                  onClick={() => setPreviewDevice('desktop')}
                  aria-label="Preview desktop"
                  aria-pressed={previewDevice === 'desktop'}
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
                  onClick={() => setPreviewDevice('tablet')}
                  aria-label="Preview tablet"
                  aria-pressed={previewDevice === 'tablet'}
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
                  onClick={() => setPreviewDevice('mobile')}
                  aria-label="Preview mobile"
                  aria-pressed={previewDevice === 'mobile'}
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
                businessBanners={editorBanners}
                cartEnabled={false}
                previewMode
                selectedSectionId={selectedSectionId}
                onSectionClick={handleSelectSection}
              />
            </div>
          </div>
        </main>

        {/* =====================================
            RIGHT PANEL
        ===================================== */}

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

      {/* =====================================
          ADD SECTION MODAL
      ===================================== */}

      {showAddSection && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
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
                onClick={() => setShowAddSection(false)}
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
                      active ? styles.variantCardActive : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setAddingType(type)}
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
                onClick={() => setShowAddSection(false)}
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => handleAddSection(addingType)}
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
