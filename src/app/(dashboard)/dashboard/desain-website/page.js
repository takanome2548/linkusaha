
'use client';

import { useMemo, useState } from 'react';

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
// HELPERS
// ==========================================

const currency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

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
// MAIN PAGE
// ==========================================

export default function WebsiteEditorPage() {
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
  // LOCAL UI STATE
  // ========================================

  const [activeTab, setActiveTab] = useState('sections');
  const [activeSection, setActiveSection] = useState('hero');
  const [previewMode, setPreviewMode] = useState('desktop');

  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const [draggingSectionId, setDraggingSectionId] = useState(null);
  const [dragOverSectionId, setDragOverSectionId] = useState(null);

  // Mobile hamburger
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Publish notification
  const [publishMessage, setPublishMessage] = useState('');
  const [publishMessageType, setPublishMessageType] = useState('');

  // ========================================
  // CONTENT REFERENCES
  // ========================================

  const business = contentConfig.business;
  const content = contentConfig.sections;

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

  // ==========================================
  // PUBLISH WEBSITE
  // ==========================================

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

  const themeColor = activeTheme.color;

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
  // SECTION PREVIEW RENDERER
  // ========================================

  // const renderPreviewSection = (section) => {
  //   const sectionId = section.id;
  //   const presetId = section.presetId;

  //   if (!section.visible) return null;

  //   switch (sectionId) {
  //     case 'header':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.siteHeader}
  //           data-header-preset={presetId}
  //           data-section-preset={presetId}
  //         >
  //           <div
  //             className={styles.siteLogo}
  //             style={{ background: themeColor }}
  //           >
  //             <Store size={17} color="#fff" />
  //           </div>

  //           <strong>
  //             {business.name || 'Nama Usaha Anda'}
  //           </strong>

  //           <nav>
  //             <span>Beranda</span>
  //             <span>Produk</span>
  //             <span>Kontak</span>
  //           </nav>
  //         </div>
  //       );

  //     case 'hero':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.heroPreview}
  //           data-hero-preset={presetId}
  //           data-section-preset={presetId}
  //           data-template={activeTemplate.id}
  //         >
  //           <div className={styles.heroContent}>
  //             <span className={styles.heroLabel}>
  //               SELAMAT DATANG
  //             </span>

  //             <h1>{content.hero.title}</h1>

  //             <p>{content.hero.description}</p>

  //             <button style={{ background: themeColor }}>
  //               <MessageCircle size={15} />
  //               {content.hero.buttonText}
  //             </button>
  //           </div>

  //           <div className={styles.heroArtwork}>
  //             <div className={styles.artworkCircle}>
  //               <Store size={48} />
  //             </div>

  //             <span>Foto usaha Anda</span>
  //           </div>
  //         </div>
  //       );

  //     case 'about':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.aboutPreview}
  //           data-section-preset={presetId}
  //         >
  //           <span className={styles.previewEyebrow}>
  //             TENTANG KAMI
  //           </span>

  //           <h2>{content.about.title}</h2>
  //           <p>{content.about.description}</p>
  //         </div>
  //       );

  //     case 'categories':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.galleryPreview}
  //           data-section-preset={presetId}
  //         >
  //           <span className={styles.previewEyebrow}>
  //             KATEGORI PRODUK
  //           </span>

  //           <h2>{content.categories.title}</h2>

  //           <div className={styles.categoryPreviewList}>
  //             {content.categories.items.map((category) => (
  //               <span
  //                 key={category.id}
  //                 style={{
  //                   background: `${themeColor}18`,
  //                   color: themeColor,
  //                 }}
  //               >
  //                 {category.name}
  //               </span>
  //             ))}
  //           </div>
  //         </div>
  //       );

  //     case 'products':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.productsPreview}
  //           data-section-preset={presetId}
  //         >
  //           <div className={styles.previewSectionHeading}>
  //             <div>
  //               <span className={styles.previewEyebrow}>
  //                 KOLEKSI KAMI
  //               </span>

  //               <h2>{content.products.title}</h2>
  //             </div>

  //             <span>
  //               Lihat semua <ChevronRight size={13} />
  //             </span>
  //           </div>

  //           {content.products.description && (
  //             <p>{content.products.description}</p>
  //           )}

  //           <div className={styles.productGrid}>
  //             {content.products.items
  //               .filter((product) => product.isActive !== false)
  //               .map((product, index) => (
  //                 <div
  //                   className={styles.productCard}
  //                   key={product.id}
  //                 >
  //                   <div
  //                     className={styles.productImage}
  //                     style={{
  //                       background: [
  //                         '#e9d5bd',
  //                         '#d9e5d6',
  //                         '#ead8dc',
  //                       ][index % 3],
  //                     }}
  //                   >
  //                     <ShoppingBag size={28} />
  //                   </div>

  //                   <strong>{product.name}</strong>
  //                   <span>{currency(product.price)}</span>
  //                 </div>
  //               ))}
  //           </div>
  //         </div>
  //       );

  //     case 'gallery':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.galleryPreview}
  //           data-section-preset={presetId}
  //         >
  //           <span className={styles.previewEyebrow}>
  //             GALERI
  //           </span>

  //           <h2>{content.gallery.title}</h2>
  //           <p>{content.gallery.description}</p>

  //           <div className={styles.galleryGrid}>
  //             <div><ImageIcon size={23} /></div>
  //             <div><ImageIcon size={23} /></div>
  //             <div><ImageIcon size={23} /></div>
  //           </div>
  //         </div>
  //       );

  //     case 'testimonials':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.aboutPreview}
  //           data-section-preset={presetId}
  //         >
  //           <span className={styles.previewEyebrow}>
  //             TESTIMONI
  //           </span>

  //           <h2>{content.testimonials.title}</h2>

  //           {content.testimonials.items.map((item) => (
  //             <div key={item.id}>
  //               <p>“{item.message}”</p>
  //               <strong>{item.name}</strong>

  //               <div
  //                 style={{
  //                   color: themeColor,
  //                   marginTop: 5,
  //                 }}
  //               >
  //                 {'★'.repeat(
  //                   Math.min(5, Math.max(0, Number(item.rating) || 5))
  //                 )}
  //               </div>
  //             </div>
  //           ))}
  //         </div>
  //       );

  //     case 'location':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.locationPreview}
  //           data-section-preset={presetId}
  //         >
  //           <MapPin size={23} />

  //           <div>
  //             <strong>{content.location.title}</strong>
  //             <span>{content.location.address}</span>

  //             {content.location.description && (
  //               <span>{content.location.description}</span>
  //             )}
  //           </div>
  //         </div>
  //       );

  //     case 'contact':
  //       return (
  //         <div
  //           key={sectionId}
  //           className={styles.contactPreview}
  //           data-section-preset={presetId}
  //           style={{ background: themeColor }}
  //         >
  //           <h2>{content.contact.title}</h2>
  //           <p>{content.contact.description}</p>

  //           <button>
  //             <MessageCircle size={15} />
  //             {content.contact.buttonText}
  //           </button>
  //         </div>
  //       );

  //     case 'footer':
  //       return (
  //         <footer
  //           key={sectionId}
  //           className={styles.siteFooter}
  //           data-section-preset={presetId}
  //         >
  //           <strong>
  //             {business.name || 'Nama Usaha Anda'}
  //           </strong>

  //           <span>{content.footer.description}</span>

  //           <span>
  //             {content.footer.copyright ||
  //               `© ${new Date().getFullYear()} ${
  //                 business.name || 'Nama Usaha Anda'
  //               }`}
  //           </span>
  //         </footer>
  //       );

  //     default:
  //       return null;
  //   }
  // };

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
              onChange={(value) => updateContent('hero', 'title', value)}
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
              onChange={(value) => updateContent('about', 'title', value)}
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
              <strong>Daftar Produk</strong>

              {content.products.items.map((product) => (
                <div
                  key={product.id}
                  className={styles.propertyGroup}
                >
                  <EditorField
                    label="Nama Produk"
                    value={product.name}
                    onChange={(value) =>
                      updateItem('products', product.id, { name: value })
                    }
                  />

                  <EditorField
                    label="Harga Produk (Rp)"
                    type="number"
                    min="0"
                    value={product.price}
                    onChange={(value) =>
                      updateItem('products', product.id, {
                        price: Math.max(0, Number(value) || 0),
                      })
                    }
                  />

                  <EditorField
                    label="Deskripsi Produk"
                    value={product.description}
                    onChange={(value) =>
                      updateItem('products', product.id, {
                        description: value,
                      })
                    }
                    multiline
                  />
                </div>
              ))}

              <span className={styles.helperText}>
                Pengelolaan produk lengkap dan upload foto akan
                dihubungkan pada tahap berikutnya.
              </span>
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
                Upload foto galeri akan dibuat pada tahap
                pengelolaan media.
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
                    updateItem('testimonials', item.id, { name: value })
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
      {/* ================================== */}
      {/* TOPBAR */}
      {/* ================================== */}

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

              <span>
                {business.name || 'Nama Usaha Anda'}
              </span>
            </div>
          </div>
        </div>

        {/* SAVE STATUS */}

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

        {/* TOPBAR ACTIONS */}

        <div className={styles.topbarActions}>
          <button
            className={styles.iconButton}
            onClick={() =>
              setShowLeftPanel((value) => !value)
            }
            aria-label="Tampilkan atau sembunyikan panel kiri"
          >
            <PanelLeftClose size={18} />
          </button>

          <div className={styles.deviceSwitch}>
            <button
              className={
                previewMode === 'desktop'
                  ? styles.deviceActive
                  : ''
              }
              onClick={() => setPreviewMode('desktop')}
              aria-label="Preview desktop"
            >
              <Monitor size={17} />
            </button>

            <button
              className={
                previewMode === 'tablet'
                  ? styles.deviceActive
                  : ''
              }
              onClick={() => setPreviewMode('tablet')}
              aria-label="Preview tablet"
            >
              <Tablet size={17} />
            </button>

            <button
              className={
                previewMode === 'mobile'
                  ? styles.deviceActive
                  : ''
              }
              onClick={() => setPreviewMode('mobile')}
              aria-label="Preview mobile"
            >
              <Smartphone size={17} />
            </button>
          </div>

          <button
            className={styles.iconButton}
            onClick={() =>
              setShowRightPanel((value) => !value)
            }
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

          {/* PUBLISH BUTTON */}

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

          {/* MOBILE HAMBURGER BUTTON */}

          <button
            type="button"
            className={styles.mobileMenuButton}
            onClick={() =>
              setMobileMenuOpen((value) => !value)
            }
            aria-label={
              mobileMenuOpen ? 'Tutup menu' : 'Buka menu'
            }
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>
        </div>
      </header>

      {/* ================================== */}
      {/* PUBLISH NOTIFICATION */}
      {/* ================================== */}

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

      {/* ================================== */}
      {/* MOBILE HAMBURGER MENU */}
      {/* ================================== */}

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

      {/* ================================== */}
      {/* WORKSPACE */}
      {/* ================================== */}

      <div
        className={`${styles.workspace} ${
          mobileEditorMode === 'sections'
            ? styles.mobileSectionsOpen
            : mobileEditorMode === 'settings'
              ? styles.mobileSettingsOpen
              : styles.mobilePreviewOpen
        }`}
      >
        {/* ================================= */}
        {/* LEFT PANEL */}
        {/* ================================= */}

        {showLeftPanel && (
          <aside className={styles.leftPanel}>
            <div className={styles.panelHeading}>
              <div>
                <span className={styles.eyebrow}>
                  EDITOR WEBSITE
                </span>

                <h2>Desain Website</h2>
              </div>
            </div>

            <div className={styles.tabNavigation}>
              <button
                className={
                  activeTab === 'sections'
                    ? styles.tabActive
                    : ''
                }
                onClick={() => setActiveTab('sections')}
              >
                <Layers3 size={16} />
                Section
              </button>

              <button
                className={
                  activeTab === 'templates'
                    ? styles.tabActive
                    : ''
                }
                onClick={() => setActiveTab('templates')}
              >
                <LayoutTemplate size={16} />
                Template
              </button>

              <button
                className={
                  activeTab === 'themes'
                    ? styles.tabActive
                    : ''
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
                  <span>
                    Atur bagian yang ingin ditampilkan.
                  </span>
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
                          isDragging
                            ? styles.sectionDragging
                            : ''
                        } ${
                          isDragOver
                            ? styles.sectionDragOver
                            : ''
                        }`}
                        onDragOver={(event) =>
                          handleSectionDragOver(
                            event,
                            section.id
                          )
                        }
                        onDrop={(event) =>
                          handleSectionDrop(
                            event,
                            section.id
                          )
                        }
                      >
                        <button
                          className={styles.sectionSelect}
                          draggable
                          onDragStart={(event) =>
                            handleSectionDragStart(
                              event,
                              section.id
                            )
                          }
                          onDragEnd={handleSectionDragEnd}
                          onClick={() =>
                            setActiveSection(section.id)
                          }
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
                          className={`${
                            styles.visibilityButton
                          } ${
                            section.visible
                              ? styles.isVisible
                              : ''
                          }`}
                          onClick={() =>
                            toggleSection(section.id)
                          }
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
                    Tekan dan tahan ikon geser untuk mengubah
                    urutan bagian website.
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
                      onClick={() =>
                        handleThemeSelect(theme.id)
                      }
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

        {/* ================================= */}
        {/* CENTER PREVIEW */}
        {/* ================================= */}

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
                      product.image ||
                      '',
                  }))}
                cartEnabled={false}
                previewMode={true}
              />
            </div>
          </div>
        </section>


        {/* ================================= */}
        {/* RIGHT PANEL */}
        {/* ================================= */}

        {showRightPanel && (
          <aside className={styles.rightPanel}>
            <div className={styles.rightPanelHeading}>
              <div>
                <span className={styles.eyebrow}>
                  PENGATURAN
                </span>

                <h2>Properti Section</h2>
              </div>

              <Settings2 size={19} />
            </div>

            <div className={styles.propertyContent}>
              <div className={styles.selectedSectionCard}>
                <div className={styles.selectedIcon}>
                  <SectionIcon size={20} />
                </div>

                <div>
                  <strong>{selectedSection?.name}</strong>

                  <span>
                    Section yang sedang dipilih
                  </span>
                </div>
              </div>

              {renderSectionSettings()}

              {selectedSectionDefinition && (
                <div className={styles.propertyGroup}>
                  <strong>Variasi Desain</strong>

                  <label className={styles.fieldLabel}>
                    Pilih preset

                    <select
                      value={selectedSection?.presetId || ''}
                      onChange={(event) =>
                        handlePresetSelect(event.target.value)
                      }
                    >
                      {selectedSectionPresets.map((preset) => (
                        <option
                          key={preset.id}
                          value={preset.id}
                        >
                          {preset.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <span className={styles.helperText}>
                    {selectedSectionPresets.find(
                      (preset) =>
                        preset.id === selectedSection?.presetId
                    )?.description ||
                      selectedSectionDefinition.description}
                  </span>
                </div>
              )}

              <div className={styles.editorNote}>
                <Check size={15} />

                <span>
                  Perubahan langsung terlihat di preview dan
                  disimpan otomatis sebagai draft website.
                  Website yang sudah dipublikasikan tidak
                  berubah sampai proses publikasi dilakukan.
                </span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
