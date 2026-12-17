
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  Eye,
  Monitor,
  Smartphone,
  Tablet,
  LayoutTemplate,
  Layers3,
  Palette,
  Settings2,
  GripVertical,
  Plus,
  ChevronRight,
  Store,
  Image as ImageIcon,
  Type,
  ShoppingBag,
  MapPin,
  MessageCircle,
  Star,
  Camera,
  PanelLeftClose,
  PanelRightClose,
  Check,
  Tags,
  Menu,
  X,
  Globe,
  LoaderCircle,
} from 'lucide-react';

import TemplatePicker from '@/components/website-builder/template-picker';
import { useWebsiteDraft } from '@/lib/website-builder/use-website-draft';
import WebsiteRenderer from '@/components/website-builder/website-renderer';

import {
  changeTemplate,
  changeTheme,
  changeSectionPreset,
  setSectionVisibility,
  reorderSections,
  getOrderedSections,
} from '@/lib/website-builder/preset-engine';

import {
  getSectionPresets,
  sectionCatalog,
} from '@/lib/website-builder/section-catalog';

import {
  updateBusinessContent,
  updateSectionContent,
  updateSectionItem,
} from '@/lib/website-builder/content-config';

import { getTemplate } from '@/lib/website-builder/template-catalog';

import styles from './editor.module.css';

// ==========================================
// SECTION ICONS
// ==========================================

const sectionIcons = {
  header: Store,
  hero: ImageIcon,
  about: Type,
  products: ShoppingBag,
  categories: Tags,
  gallery: Camera,
  testimonials: Star,
  location: MapPin,
  contact: MessageCircle,
  footer: Store,
};

// ==========================================
// THEME OPTIONS
// ==========================================

const themeOptions = [
  { id: 'fresh-green', name: 'Fresh Green', color: '#16845b' },
  { id: 'ocean-blue', name: 'Ocean Blue', color: '#2879c7' },
  { id: 'warm-orange', name: 'Warm Orange', color: '#df812e' },
  { id: 'soft-purple', name: 'Soft Purple', color: '#8766c5' },
  { id: 'rose', name: 'Rose', color: '#d65d83' },
];

// ==========================================
// HEADER PRESET MAPPING
// ==========================================

const headerPresetMap = {
  clean: 'clean',
  floating: 'floating',
  classic: 'classic',
  overlay: 'overlay',
  minimal: 'clean',
  simple: 'clean',
  compact: 'clean',
  bold: 'overlay',
};

// ==========================================
// EDITOR FIELD
// ==========================================

function EditorField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  type = 'text',
  min,
}) {
  return (
    <label className={styles.fieldLabel}>
      {label}

      {multiline ? (
        <textarea
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={4}
        />
      ) : (
        <input
          type={type}
          min={min}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

// ==========================================
// PRESET VISUAL THUMBNAIL
// ==========================================

function PresetThumbnail({ sectionId, presetId }) {
  const presetName = String(presetId || '').toLowerCase();

  const palettes = {
    header: ['#7895a5', '#dce7ec'],
    hero: ['#2879c7', '#dceaf7'],
    about: ['#9caa91', '#e2e9dd'],
    products: ['#8eac9c', '#dce8df'],
    categories: ['#b39acb', '#eee5f5'],
    gallery: ['#c29b83', '#f1e1d7'],
    testimonials: ['#b9a27f', '#eee4d3'],
    location: ['#8fa9ba', '#dfeaf0'],
    contact: ['#bc8b91', '#f3e1e4'],
    footer: ['#738b83', '#dce5e0'],
  };

  let palette = palettes[sectionId] || ['#9aa9a0', '#e4eae6'];

  if (sectionId === 'hero') {
    if (presetName.includes('full')) {
      palette = ['#747e88', '#c1c9d0'];
    } else if (presetName.includes('center')) {
      palette = ['#b8a48f', '#e8ded2'];
    } else if (presetName.includes('product')) {
      palette = ['#a7b9a1', '#dce6d8'];
    } else if (presetName.includes('shape')) {
      palette = ['#a78acb', '#e1d5f0'];
    } else if (presetName.includes('layer')) {
      palette = ['#8e9ebc', '#d4dced'];
    } else if (presetName.includes('editorial')) {
      palette = ['#ad927c', '#eadfd4'];
    }
  }

  if (sectionId === 'products') {
    if (presetName.includes('editorial')) {
      palette = ['#b9a48d', '#e9ded0'];
    } else if (presetName.includes('minimal')) {
      palette = ['#aab7c8', '#e2e8f0'];
    } else if (presetName.includes('simple')) {
      palette = ['#a5b99b', '#e3ebde'];
    } else if (presetName.includes('compact')) {
      palette = ['#b5a0c8', '#e9e0f0'];
    } else if (presetName.includes('masonry')) {
      palette = ['#c59d8c', '#f0dfd7'];
    } else if (presetName.includes('colorful')) {
      palette = ['#d49b70', '#f4e1c9'];
    }
  }

  const isFull =
    presetName.includes('full') ||
    presetName.includes('overlay');

  const isCentered =
    presetName.includes('center') ||
    presetName.includes('minimal');

  const isMasonry = presetName.includes('masonry');

  const baseStyle = {
    width: '100%',
    height: 86,
    padding: 7,
    overflow: 'hidden',
    borderRadius: 7,
    background: palette[1],
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 5,
    position: 'relative',
    boxSizing: 'border-box',
  };

  if (sectionId === 'hero') {
    if (isFull) {
      return (
        <div style={baseStyle}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: palette[0],
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: '70%',
              margin: 'auto',
            }}
          >
            <div
              style={{
                height: 7,
                background: '#fff',
                borderRadius: 4,
                width: '75%',
                margin: 'auto',
              }}
            />

            <div
              style={{
                height: 4,
                background: '#fff',
                opacity: 0.65,
                borderRadius: 4,
                width: '55%',
                margin: '5px auto',
              }}
            />

            <div
              style={{
                height: 10,
                background: '#fff',
                borderRadius: 3,
                width: '30%',
                margin: 'auto',
              }}
            />
          </div>
        </div>
      );
    }

    if (isCentered) {
      return (
        <div style={baseStyle}>
          <div
            style={{
              height: 7,
              background: palette[0],
              borderRadius: 4,
              width: '55%',
              margin: '0 auto',
            }}
          />

          <div
            style={{
              height: 4,
              background: palette[0],
              opacity: 0.5,
              borderRadius: 4,
              width: '75%',
              margin: '0 auto',
            }}
          />

          <div
            style={{
              height: 19,
              background: palette[0],
              borderRadius: 4,
              width: '30%',
              margin: '4px auto 0',
            }}
          />
        </div>
      );
    }

    return (
      <div style={baseStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            height: '100%',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'grid',
              gap: 5,
            }}
          >
            <div
              style={{
                height: 7,
                background: palette[0],
                borderRadius: 4,
                width: '90%',
              }}
            />

            <div
              style={{
                height: 4,
                background: palette[0],
                opacity: 0.5,
                borderRadius: 4,
                width: '70%',
              }}
            />

            <div
              style={{
                height: 13,
                background: palette[0],
                borderRadius: 3,
                width: '45%',
              }}
            />
          </div>

          <div
            style={{
              width: '42%',
              height: 65,
              background: palette[0],
              borderRadius: 5,
            }}
          />
        </div>
      </div>
    );
  }

  if (sectionId === 'products') {
    return (
      <div style={baseStyle}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMasonry
              ? '1fr 1fr 1fr'
              : 'repeat(3, minmax(0, 1fr))',
            alignItems: 'center',
            gap: 5,
            height: '100%',
          }}
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              style={{
                display: 'grid',
                gap: 4,
              }}
            >
              <div
                style={{
                  height: isMasonry && item === 1 ? 55 : 38,
                  background: palette[0],
                  borderRadius: 4,
                }}
              />

              <div
                style={{
                  height: 4,
                  background: palette[0],
                  opacity: 0.65,
                  borderRadius: 4,
                }}
              />

              <div
                style={{
                  height: 4,
                  background: palette[0],
                  opacity: 0.35,
                  borderRadius: 4,
                  width: '65%',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={baseStyle}>
      <div
        style={{
          height: 7,
          width: '45%',
          background: palette[0],
          borderRadius: 4,
          marginBottom: 3,
        }}
      />

      <div
        style={{
          display: 'flex',
          gap: 5,
          flex: 1,
        }}
      >
        <div
          style={{
            flex: 1,
            background: palette[0],
            opacity: 0.85,
            borderRadius: 4,
          }}
        />

        <div
          style={{
            flex: 1,
            background: palette[0],
            opacity: 0.55,
            borderRadius: 4,
          }}
        />

        <div
          style={{
            flex: 1,
            background: palette[0],
            opacity: 0.3,
            borderRadius: 4,
          }}
        />
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function WebsiteEditorPage() {
  const router = useRouter();

  // ========================================
  // DATABASE DRAFT
  // ========================================

  const {
    designConfig,
    setDesignConfig,
    contentConfig,
    setContentConfig,
    isLoaded,
    saveStatus,
    loadError,
    publishWebsite,
    publishStatus,
  } = useWebsiteDraft();

  // ========================================
  // TEMPLATE REFRESH CONTROL
  // ========================================

  const pendingTemplateRefresh = useRef(false);
  const templateSaveStarted = useRef(false);
  const previousTemplateId = useRef(null);

  // ========================================
  // LOCAL UI STATE
  // ========================================

  const [activeTab, setActiveTab] = useState('sections');
  const [activeSection, setActiveSection] = useState('hero');
  const [previewMode, setPreviewMode] = useState('desktop');

  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const [draggingSectionId, setDraggingSectionId] = useState(null);
  const [dragOverSectionId, setDragOverSectionId] = useState(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [publishMessage, setPublishMessage] = useState('');
  const [publishMessageType, setPublishMessageType] = useState('');

  // ========================================
  // CONTENT REFERENCES
  // ========================================

  const business = contentConfig.business;
  const content = contentConfig.sections;

  // ========================================
  // REFRESH SIDEBAR AFTER TEMPLATE SAVE
  // ========================================

  useEffect(() => {
    if (!pendingTemplateRefresh.current) return;

    if (saveStatus === 'saving') {
      templateSaveStarted.current = true;
      return;
    }

    if (saveStatus === 'error') {
      pendingTemplateRefresh.current = false;
      templateSaveStarted.current = false;

      console.error(
        'Template berubah, tetapi draft gagal disimpan.'
      );

      return;
    }

    if (
      saveStatus === 'saved' &&
      templateSaveStarted.current
    ) {
      pendingTemplateRefresh.current = false;
      templateSaveStarted.current = false;

      router.refresh();
    }
  }, [saveStatus, router]);

  // ========================================
  // MOBILE EDITOR MODE
  // ========================================

  const mobileEditorMode =
    showLeftPanel && !showRightPanel
      ? 'sections'
      : !showLeftPanel && showRightPanel
        ? 'settings'
        : 'preview';

  // ========================================
  // CONTENT HANDLERS
  // ========================================

  const updateBusiness = (field, value) => {
    setContentConfig((current) =>
      updateBusinessContent(current, field, value)
    );
  };

  const updateContent = (sectionId, field, value) => {
    setContentConfig((current) =>
      updateSectionContent(current, sectionId, field, value)
    );
  };

  const updateItem = (sectionId, itemId, updates) => {
    setContentConfig((current) =>
      updateSectionItem(current, sectionId, itemId, updates)
    );
  };

  // ========================================
  // PUBLISH WEBSITE
  // ========================================

  const handlePublish = async () => {
    if (publishStatus === 'publishing') return;

    setPublishMessage('');
    setPublishMessageType('');

    try {
      const result = await publishWebsite();

      if (result?.success === false) {
        throw new Error(
          result.message || 'Website gagal dipublikasikan.'
        );
      }

      setPublishMessage(
        'Website berhasil dipublikasikan! Perubahan draft sekarang sudah diterbitkan.'
      );

      setPublishMessageType('success');
    } catch (error) {
      console.error('Publish website error:', error);

      const message = error?.message || '';

      if (message.includes('ACTIVE_SUBSCRIPTION_REQUIRED')) {
        setPublishMessage(
          'Langganan belum aktif atau sudah kedaluwarsa. Aktifkan langganan terlebih dahulu untuk menerbitkan website.'
        );
      } else if (message.includes('DRAFT_CONFIG_NOT_FOUND')) {
        setPublishMessage(
          'Draft website belum tersedia. Silakan tunggu proses penyimpanan selesai.'
        );
      } else if (message.includes('PERMISSION_DENIED')) {
        setPublishMessage(
          'Anda tidak memiliki izin untuk menerbitkan website ini.'
        );
      } else if (message.includes('AUTHENTICATION_REQUIRED')) {
        setPublishMessage(
          'Sesi login tidak ditemukan. Silakan login kembali.'
        );
      } else {
        setPublishMessage(
          message || 'Terjadi kesalahan saat menerbitkan website.'
        );
      }

      setPublishMessageType('error');
    }
  };

  // ========================================
  // SECTION CONFIGURATION
  // ========================================

  const sections = useMemo(
    () =>
      getOrderedSections(designConfig).map((configSection) => {
        const definition = sectionCatalog.find(
          (item) => item.id === configSection.id
        );

        return {
          ...configSection,
          name: definition?.name || configSection.id,
          icon: sectionIcons[configSection.id] || Layers3,
          required: Boolean(definition?.required),
        };
      }),
    [designConfig]
  );

  const selectedSection = sections.find(
    (item) => item.id === activeSection
  );

  const activeTemplate = useMemo(
    () => getTemplate(designConfig.templateId),
    [designConfig.templateId]
  );

  const activeTheme =
    themeOptions.find(
      (theme) => theme.id === designConfig.themeId
    ) || themeOptions[0];

  const selectedSectionDefinition = sectionCatalog.find(
    (item) => item.id === activeSection
  );

  const selectedSectionPresets = getSectionPresets(activeSection);

  const SectionIcon = selectedSection?.icon || Layers3;

  // ========================================
  // TEMPLATE & THEME HANDLERS
  // ========================================

  const handleTemplateSelect = (templateId) => {
    const template = getTemplate(templateId);

    if (!template || template.id !== templateId) return;

    if (designConfig.templateId === templateId) return;

    // Tandai perubahan template yang harus disimpan.
    pendingTemplateRefresh.current = true;
    templateSaveStarted.current = false;

    setDesignConfig((current) => {
      let next = changeTemplate(current, templateId);

      if (template.headerVariant) {
        next = changeSectionPreset(
          next,
          'header',
          headerPresetMap[template.headerVariant] || 'clean'
        );
      }

      if (template.heroVariant) {
        next = changeSectionPreset(
          next,
          'hero',
          template.heroVariant
        );
      }

      if (template.productVariant) {
        next = changeSectionPreset(
          next,
          'products',
          template.productVariant
        );
      }

      return next;
    });
  };

  const handleThemeSelect = (themeId) => {
    setDesignConfig((current) =>
      changeTheme(current, themeId)
    );
  };

  const handlePresetSelect = (presetId) => {
    setDesignConfig((current) =>
      changeSectionPreset(current, activeSection, presetId)
    );
  };

  const toggleSection = (sectionId) => {
    const target = sections.find(
      (section) => section.id === sectionId
    );

    if (!target || target.required) return;

    setDesignConfig((current) =>
      setSectionVisibility(
        current,
        sectionId,
        !current.sections.find(
          (section) => section.id === sectionId
        )?.visible
      )
    );
  };

  // ========================================
  // MOBILE NAVIGATION HANDLERS
  // ========================================

  const openMobileSections = () => {
    setShowLeftPanel(true);
    setShowRightPanel(false);
    setActiveTab('sections');
    setMobileMenuOpen(false);
  };

  const openMobilePreview = () => {
    setShowLeftPanel(false);
    setShowRightPanel(false);
    setPreviewMode('mobile');
    setMobileMenuOpen(false);
  };

  const openMobileSettings = () => {
    setShowLeftPanel(false);
    setShowRightPanel(true);
    setMobileMenuOpen(false);
  };

  // ========================================
  // DRAG AND DROP
  // ========================================

  const handleSectionDragStart = (event, sectionId) => {
    setDraggingSectionId(sectionId);
    setDragOverSectionId(null);

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', sectionId);
  };

  const handleSectionDragOver = (event, sectionId) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    if (dragOverSectionId !== sectionId) {
      setDragOverSectionId(sectionId);
    }
  };

  const handleSectionDrop = (event, targetSectionId) => {
    event.preventDefault();

    const sourceSectionId =
      event.dataTransfer.getData('text/plain') ||
      draggingSectionId;

    if (!sourceSectionId || sourceSectionId === targetSectionId) {
      setDraggingSectionId(null);
      setDragOverSectionId(null);
      return;
    }

    setDesignConfig((current) => {
      const orderedIds = getOrderedSections(current).map(
        (section) => section.id
      );

      const sourceIndex = orderedIds.indexOf(sourceSectionId);
      const targetIndex = orderedIds.indexOf(targetSectionId);

      if (sourceIndex === -1 || targetIndex === -1) {
        return current;
      }

      const nextIds = [...orderedIds];

      nextIds.splice(sourceIndex, 1);
      nextIds.splice(targetIndex, 0, sourceSectionId);

      return reorderSections(current, nextIds);
    });

    setDraggingSectionId(null);
    setDragOverSectionId(null);
  };

  const handleSectionDragEnd = () => {
    setDraggingSectionId(null);
    setDragOverSectionId(null);
  };

  // ========================================
  // RIGHT PANEL SETTINGS
  // ========================================

  const renderSectionSettings = () => {
    switch (activeSection) {
      case 'header':
        return (
          <>
            <EditorField
              label="Nama Usaha"
              value={business.name}
              onChange={(value) => updateBusiness('name', value)}
              placeholder="Nama usaha Anda"
            />

            <EditorField
              label="Tagline"
              value={business.tagline}
              onChange={(value) => updateBusiness('tagline', value)}
              placeholder="Slogan singkat usaha"
            />

            <EditorField
              label="Nomor WhatsApp"
              value={business.whatsapp}
              onChange={(value) => updateBusiness('whatsapp', value)}
              placeholder="Contoh: 628123456789"
            />
          </>
        );

      case 'hero':
        return (
          <>
            <EditorField
              label="Judul Hero"
              value={content.hero.title}
              onChange={(value) =>
                updateContent('hero', 'title', value)
              }
              placeholder="Judul utama website"
            />

            <EditorField
              label="Deskripsi"
              value={content.hero.description}
              onChange={(value) =>
                updateContent('hero', 'description', value)
              }
              placeholder="Deskripsi singkat usaha"
              multiline
            />

            <EditorField
              label="Teks Tombol"
              value={content.hero.buttonText}
              onChange={(value) =>
                updateContent('hero', 'buttonText', value)
              }
              placeholder="Hubungi Kami"
            />
          </>
        );

      case 'about':
        return (
          <>
            <EditorField
              label="Judul"
              value={content.about.title}
              onChange={(value) =>
                updateContent('about', 'title', value)
              }
              placeholder="Tentang Kami"
            />

            <EditorField
              label="Deskripsi Usaha"
              value={content.about.description}
              onChange={(value) =>
                updateContent('about', 'description', value)
              }
              placeholder="Ceritakan usaha Anda"
              multiline
            />
          </>
        );

      case 'products':
        return (
          <>
            <EditorField
              label="Judul Section"
              value={content.products.title}
              onChange={(value) =>
                updateContent('products', 'title', value)
              }
            />

            <EditorField
              label="Deskripsi Section"
              value={content.products.description}
              onChange={(value) =>
                updateContent('products', 'description', value)
              }
              multiline
            />

            <div className={styles.propertyGroup}>
              <a
                href="/dashboard/produk"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  width: '100%',
                  padding: '11px 14px',
                  marginTop: 12,
                  borderRadius: 9,
                  background: '#2879c7',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'background .2s',
                }}
              >
                <Plus size={16} />
                Tambah Produk
              </a>
            </div>
          </>
        );

      case 'categories':
        return (
          <>
            <EditorField
              label="Judul Section"
              value={content.categories.title}
              onChange={(value) =>
                updateContent('categories', 'title', value)
              }
            />

            {content.categories.items.map((category) => (
              <EditorField
                key={category.id}
                label="Nama Kategori"
                value={category.name}
                onChange={(value) =>
                  updateItem('categories', category.id, {
                    name: value,
                  })
                }
              />
            ))}
          </>
        );

      case 'gallery':
        return (
          <>
            <EditorField
              label="Judul Galeri"
              value={content.gallery.title}
              onChange={(value) =>
                updateContent('gallery', 'title', value)
              }
            />

            <EditorField
              label="Deskripsi"
              value={content.gallery.description}
              onChange={(value) =>
                updateContent('gallery', 'description', value)
              }
              multiline
            />

            <div className={styles.editorNote}>
              <ImageIcon size={16} />

              <span>
                Upload foto galeri akan dibuat melalui pengelolaan media.
              </span>
            </div>
          </>
        );

      case 'testimonials':
        return (
          <>
            <EditorField
              label="Judul Section"
              value={content.testimonials.title}
              onChange={(value) =>
                updateContent('testimonials', 'title', value)
              }
            />

            {content.testimonials.items.map((item) => (
              <div
                key={item.id}
                className={styles.propertyGroup}
              >
                <EditorField
                  label="Nama Pelanggan"
                  value={item.name}
                  onChange={(value) =>
                    updateItem('testimonials', item.id, {
                      name: value,
                    })
                  }
                />

                <EditorField
                  label="Testimoni"
                  value={item.message}
                  onChange={(value) =>
                    updateItem('testimonials', item.id, {
                      message: value,
                    })
                  }
                  multiline
                />

                <EditorField
                  label="Rating (1–5)"
                  type="number"
                  min="1"
                  value={item.rating}
                  onChange={(value) =>
                    updateItem('testimonials', item.id, {
                      rating: Math.min(
                        5,
                        Math.max(1, Number(value) || 1)
                      ),
                    })
                  }
                />
              </div>
            ))}
          </>
        );

      case 'location':
        return (
          <>
            <EditorField
              label="Judul"
              value={content.location.title}
              onChange={(value) =>
                updateContent('location', 'title', value)
              }
            />

            <EditorField
              label="Alamat Usaha"
              value={content.location.address}
              onChange={(value) =>
                updateContent('location', 'address', value)
              }
              multiline
            />

            <EditorField
              label="Link Google Maps"
              value={content.location.googleMapsUrl}
              onChange={(value) =>
                updateContent('location', 'googleMapsUrl', value)
              }
              placeholder="https://maps.google.com/..."
            />

            <EditorField
              label="Keterangan"
              value={content.location.description}
              onChange={(value) =>
                updateContent('location', 'description', value)
              }
              multiline
            />
          </>
        );

      case 'contact':
        return (
          <>
            <EditorField
              label="Judul"
              value={content.contact.title}
              onChange={(value) =>
                updateContent('contact', 'title', value)
              }
            />

            <EditorField
              label="Deskripsi"
              value={content.contact.description}
              onChange={(value) =>
                updateContent('contact', 'description', value)
              }
              multiline
            />

            <EditorField
              label="Teks Tombol"
              value={content.contact.buttonText}
              onChange={(value) =>
                updateContent('contact', 'buttonText', value)
              }
            />

            <EditorField
              label="Nomor WhatsApp"
              value={content.contact.whatsapp}
              onChange={(value) =>
                updateContent('contact', 'whatsapp', value)
              }
              placeholder="628123456789"
            />
          </>
        );

      case 'footer':
        return (
          <>
            <EditorField
              label="Deskripsi Footer"
              value={content.footer.description}
              onChange={(value) =>
                updateContent('footer', 'description', value)
              }
              multiline
            />

            <EditorField
              label="Teks Copyright"
              value={content.footer.copyright}
              onChange={(value) =>
                updateContent('footer', 'copyright', value)
              }
              placeholder="© 2026 Nama Usaha"
            />
          </>
        );

      default:
        return null;
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (!isLoaded) {
    return (
      <main className={styles.editor}>
        <div className={styles.editorNote}>
          {loadError || 'Sedang memuat konfigurasi website...'}
        </div>
      </main>
    );
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <main className={styles.editor}>
      {/* TOPBAR */}

      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <a
            href="/dashboard"
            className={styles.backButton}
            aria-label="Kembali ke dashboard"
          >
            <ArrowLeft size={18} />
          </a>

          <div className={styles.brandBlock}>
            <div className={styles.brandIcon}>
              <Store size={17} />
            </div>

            <div>
              <strong>Website Builder</strong>
              <span>{business.name || 'Nama Usaha Anda'}</span>
            </div>
          </div>
        </div>

        <div className={styles.saveStatus}>
          <span className={styles.statusDot} />

          {saveStatus === 'saving'
            ? 'Menyimpan...'
            : saveStatus === 'saved'
              ? 'Tersimpan'
              : saveStatus === 'error'
                ? 'Gagal menyimpan'
                : 'Memuat draft...'}
        </div>

        <div className={styles.topbarActions}>
          <button
            className={styles.iconButton}
            onClick={() => setShowLeftPanel((value) => !value)}
            aria-label="Tampilkan atau sembunyikan panel kiri"
          >
            <PanelLeftClose size={18} />
          </button>

          <div className={styles.deviceSwitch}>
            <button
              className={
                previewMode === 'desktop' ? styles.deviceActive : ''
              }
              onClick={() => setPreviewMode('desktop')}
              aria-label="Preview desktop"
            >
              <Monitor size={17} />
            </button>

            <button
              className={
                previewMode === 'tablet' ? styles.deviceActive : ''
              }
              onClick={() => setPreviewMode('tablet')}
              aria-label="Preview tablet"
            >
              <Tablet size={17} />
            </button>

            <button
              className={
                previewMode === 'mobile' ? styles.deviceActive : ''
              }
              onClick={() => setPreviewMode('mobile')}
              aria-label="Preview mobile"
            >
              <Smartphone size={17} />
            </button>
          </div>

          <button
            className={styles.iconButton}
            onClick={() => setShowRightPanel((value) => !value)}
            aria-label="Tampilkan atau sembunyikan panel kanan"
          >
            <PanelRightClose size={18} />
          </button>

          <button
            className={styles.previewButton}
            onClick={() => {
              setShowLeftPanel(false);
              setShowRightPanel(false);
              setPreviewMode('desktop');
            }}
          >
            <Eye size={16} />
            Preview
          </button>

          <button
            type="button"
            className={styles.previewButton}
            onClick={handlePublish}
            disabled={
              publishStatus === 'publishing' ||
              saveStatus === 'saving' ||
              saveStatus === 'error'
            }
            title="Terbitkan perubahan draft ke website"
            style={{
              opacity:
                publishStatus === 'publishing' ||
                saveStatus === 'saving' ||
                saveStatus === 'error'
                  ? 0.6
                  : 1,
              cursor:
                publishStatus === 'publishing' ||
                saveStatus === 'saving' ||
                saveStatus === 'error'
                  ? 'not-allowed'
                  : 'pointer',
            }}
          >
            {publishStatus === 'publishing' ? (
              <LoaderCircle size={16} />
            ) : (
              <Globe size={16} />
            )}

            {publishStatus === 'publishing'
              ? 'Menerbitkan...'
              : 'Terbitkan'}
          </button>

          <button
            type="button"
            className={styles.mobileMenuButton}
            onClick={() => setMobileMenuOpen((value) => !value)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {/* PUBLISH NOTIFICATION */}

      {publishMessage && (
        <div
          role="status"
          style={{
            padding: '12px 20px',
            fontSize: '13px',
            background:
              publishMessageType === 'success'
                ? '#ecfdf3'
                : '#fff1f0',
            color:
              publishMessageType === 'success'
                ? '#16845b'
                : '#c0392b',
            borderBottom: '1px solid #e7ece8',
          }}
        >
          {publishMessage}
        </div>
      )}

      {/* MOBILE MENU */}

      {mobileMenuOpen && (
        <>
          <button
            type="button"
            className={styles.mobileMenuBackdrop}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu"
          />

          <div className={styles.mobileMenu}>
            <div className={styles.mobileMenuHeading}>
              <strong>Menu Editor</strong>
              <span>Pilih panel yang ingin dibuka</span>
            </div>

            <button
              type="button"
              className={
                mobileEditorMode === 'sections'
                  ? styles.mobileMenuActive
                  : ''
              }
              onClick={openMobileSections}
            >
              <Layers3 size={19} />

              <span>
                <strong>Section</strong>
                <small>Kelola bagian website</small>
              </span>
            </button>

            <button
              type="button"
              className={
                mobileEditorMode === 'preview'
                  ? styles.mobileMenuActive
                  : ''
              }
              onClick={openMobilePreview}
            >
              <Smartphone size={19} />

              <span>
                <strong>Preview</strong>
                <small>Lihat tampilan website</small>
              </span>
            </button>

            <button
              type="button"
              className={
                mobileEditorMode === 'settings'
                  ? styles.mobileMenuActive
                  : ''
              }
              onClick={openMobileSettings}
            >
              <Settings2 size={19} />

              <span>
                <strong>Pengaturan</strong>
                <small>Atur konten dan desain</small>
              </span>
            </button>
          </div>
        </>
      )}

      {/* WORKSPACE */}

      <div
        className={`${styles.workspace} ${
          mobileEditorMode === 'sections'
            ? styles.mobileSectionsOpen
            : mobileEditorMode === 'settings'
              ? styles.mobileSettingsOpen
              : styles.mobilePreviewOpen
        }`}
      >
        {/* LEFT PANEL */}

        {showLeftPanel && (
          <aside className={styles.leftPanel}>
            <div className={styles.panelHeading}>
              <div>
                <span className={styles.eyebrow}>EDITOR WEBSITE</span>
                <h2>Desain Website</h2>
              </div>
            </div>

            <div className={styles.tabNavigation}>
              <button
                className={
                  activeTab === 'sections' ? styles.tabActive : ''
                }
                onClick={() => setActiveTab('sections')}
              >
                <Layers3 size={16} />
                Section
              </button>

              <button
                className={
                  activeTab === 'templates' ? styles.tabActive : ''
                }
                onClick={() => setActiveTab('templates')}
              >
                <LayoutTemplate size={16} />
                Template
              </button>

              <button
                className={
                  activeTab === 'themes' ? styles.tabActive : ''
                }
                onClick={() => setActiveTab('themes')}
              >
                <Palette size={16} />
                Warna
              </button>
            </div>

            {/* SECTION TAB */}

            {activeTab === 'sections' && (
              <div className={styles.panelContent}>
                <div className={styles.sectionIntro}>
                  <strong>Bagian Website</strong>
                  <span>Atur bagian yang ingin ditampilkan.</span>
                </div>

                <div className={styles.sectionList}>
                  {sections.map((section) => {
                    const Icon = section.icon;

                    const isDragging =
                      draggingSectionId === section.id;

                    const isDragOver =
                      dragOverSectionId === section.id;

                    return (
                      <div
                        key={section.id}
                        className={`${styles.sectionItem} ${
                          activeSection === section.id
                            ? styles.sectionSelected
                            : ''
                        } ${
                          isDragging ? styles.sectionDragging : ''
                        } ${
                          isDragOver ? styles.sectionDragOver : ''
                        }`}
                        onDragOver={(event) =>
                          handleSectionDragOver(event, section.id)
                        }
                        onDrop={(event) =>
                          handleSectionDrop(event, section.id)
                        }
                      >
                        <button
                          className={styles.sectionSelect}
                          draggable
                          onDragStart={(event) =>
                            handleSectionDragStart(event, section.id)
                          }
                          onDragEnd={handleSectionDragEnd}
                          onClick={() => setActiveSection(section.id)}
                          title="Geser untuk mengubah urutan section"
                        >
                          <GripVertical
                            size={15}
                            className={styles.grip}
                          />

                          <Icon size={17} />
                          <span>{section.name}</span>

                          {section.required && (
                            <span className={styles.requiredMark}>
                              *
                            </span>
                          )}
                        </button>

                        <button
                          className={`${styles.visibilityButton} ${
                            section.visible ? styles.isVisible : ''
                          }`}
                          onClick={() => toggleSection(section.id)}
                          disabled={section.required}
                          title={
                            section.required
                              ? 'Bagian utama tidak dapat disembunyikan'
                              : section.visible
                                ? 'Sembunyikan section'
                                : 'Tampilkan section'
                          }
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.editorNote}>
                  <GripVertical size={15} />

                  <span>
                    Tekan dan tahan ikon geser untuk mengubah urutan
                    bagian website.
                  </span>
                </div>

                <button
                  className={styles.addSectionButton}
                  disabled
                >
                  <Plus size={16} />
                  Tambah Section
                  <span>Segera hadir</span>
                </button>
              </div>
            )}

            {/* TEMPLATE TAB */}

            {activeTab === 'templates' && (
              <div className={styles.panelContent}>
                <div className={styles.sectionIntro}>
                  <strong>Pilih Template</strong>

                  <span>
                    Pilih desain awal untuk tampilan website usaha.
                  </span>
                </div>

                <TemplatePicker
                  selectedTemplateId={designConfig.templateId}
                  onSelect={handleTemplateSelect}
                />
              </div>
            )}

            {/* THEME TAB */}

            {activeTab === 'themes' && (
              <div className={styles.panelContent}>
                <div className={styles.sectionIntro}>
                  <strong>Warna Website</strong>

                  <span>
                    Pilih warna utama untuk identitas usaha.
                  </span>
                </div>

                <div className={styles.colorList}>
                  {themeOptions.map((theme) => (
                    <button
                      key={theme.id}
                      className={`${
                        styles.colorOption
                      } ${
                        designConfig.themeId === theme.id
                          ? styles.colorSelected
                          : ''
                      }`}
                      onClick={() => handleThemeSelect(theme.id)}
                    >
                      <span
                        style={{ background: theme.color }}
                      />

                      {theme.name}

                      {designConfig.themeId === theme.id && (
                        <Check size={16} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* CENTER PREVIEW */}

        <section className={styles.previewArea}>
          <div className={styles.previewToolbar}>
            <div>
              <span className={styles.previewDot} />
              Preview langsung
            </div>

            <span>
              {previewMode === 'desktop'
                ? 'Desktop'
                : previewMode === 'tablet'
                  ? 'Tablet'
                  : 'Mobile'}
            </span>
          </div>

          <div className={styles.previewCanvas}>
            <div
              className={`${styles.websiteFrame} ${
                previewMode === 'mobile'
                  ? styles.mobileFrame
                  : previewMode === 'tablet'
                    ? styles.tabletFrame
                    : ''
              }`}
              data-template={activeTemplate.id}
              data-category={activeTemplate.category}
              data-layout={activeTemplate.layout}
              data-theme={designConfig.themeId}
            >
              <WebsiteRenderer
                business={business}
                designConfig={designConfig}
                contentConfig={contentConfig}
                products={(content.products?.items || [])
                  .filter((product) => product.isActive !== false)
                  .map((product) => ({
                    ...product,
                    is_active: true,
                    is_available: true,
                    image_url:
                      product.image_url ||
                      product.imageUrl ||
                      product.image_path ||
                      product.imagePath ||
                      product.photo_url ||
                      product.photo_path ||
                      product.photo ||
                      product.image ||
                      '',
                  }))}
                cartEnabled={false}
                previewMode={true}
                onSectionClick={(sectionId) => {
                  setActiveSection(sectionId);
                  setShowRightPanel(true);
                }}
                selectedSectionId={activeSection}
              />
            </div>
          </div>
        </section>

        {/* RIGHT PANEL */}

        {showRightPanel && (
          <aside className={styles.rightPanel}>
            <div className={styles.rightPanelHeading}>
              <div>
                <span className={styles.eyebrow}>PENGATURAN</span>
                <h2>Properti Section</h2>
              </div>

              <Settings2 size={19} />
            </div>

            <div className={styles.propertyContent}>
              {/* SELECTED SECTION */}

              <div className={styles.selectedSectionCard}>
                <div className={styles.selectedIcon}>
                  <SectionIcon size={20} />
                </div>

                <div>
                  <strong>{selectedSection?.name}</strong>
                  <span>Section yang sedang dipilih</span>
                </div>
              </div>

              {/* VARIASI DESAIN */}

              {selectedSectionDefinition && (
                <div className={styles.propertyGroup}>
                  <strong>Variasi Desain</strong>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(2, minmax(0, 1fr))',
                      gap: 10,
                      marginTop: 10,
                    }}
                  >
                    {selectedSectionPresets.map((preset) => {
                      const selected =
                        selectedSection?.presetId === preset.id;

                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            handlePresetSelect(preset.id)
                          }
                          aria-pressed={selected}
                          style={{
                            minWidth: 0,
                            padding: 7,
                            borderRadius: 10,
                            border: selected
                              ? '2px solid #2879c7'
                              : '1px solid #e1e7e3',
                            background: selected
                              ? '#f1f7fd'
                              : '#fff',
                            color: '#26342d',
                            textAlign: 'left',
                            cursor: 'pointer',
                            transition:
                              'border-color .2s, background .2s',
                          }}
                        >
                          <PresetThumbnail
                            sectionId={activeSection}
                            presetId={preset.id}
                          />

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 4,
                              marginTop: 8,
                            }}
                          >
                            <strong
                              style={{
                                fontSize: 12,
                                lineHeight: 1.4,
                              }}
                            >
                              {preset.name}
                            </strong>

                            {selected && (
                              <Check
                                size={15}
                                color="#2879c7"
                                strokeWidth={3}
                              />
                            )}
                          </div>

                          {preset.description && (
                            <span
                              style={{
                                display: 'block',
                                fontSize: 10,
                                color: '#77817b',
                                marginTop: 4,
                                lineHeight: 1.4,
                              }}
                            >
                              {preset.description}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION CONTENT SETTINGS */}

              <div className={styles.propertyGroup}>
                <strong>Konten Section</strong>

                {renderSectionSettings()}
              </div>

              {/* INFORMATION */}

              <div className={styles.editorNote}>
                <Check size={15} />

                <span>
                  Perubahan langsung terlihat di preview dan disimpan
                  otomatis sebagai draft website. Website yang sudah
                  dipublikasikan tidak berubah sampai proses publikasi
                  dilakukan.
                </span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
