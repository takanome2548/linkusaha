
/**
 * LinkUsaha — Template Catalog
 * Phase 02: Design System
 *
 * Template = struktur dan karakter layout website.
 * Theme = warna website.
 */

export const templateCategories = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Desain segar dan profesional.',
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Desain berkelas dan eksklusif.',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Desain sederhana dan bersih.',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Desain unik dan ekspresif.',
  },
  {
    id: 'gaming',
    name: 'Gaming Store',
    description: 'Desain futuristik untuk toko game dan top-up digital.',
  },
];

export const templates = [
  // ==========================================
  // MODERN
  // ==========================================

  {
    id: 'modern-01',
    name: 'Modern Fresh',
    category: 'modern',
    description: 'Tampilan modern dengan hero besar dan produk unggulan.',
    layout: 'hero-split',
    style: 'rounded',
    heroVariant: 'split-image',
    productVariant: 'grid-rounded',
    headerVariant: 'clean',
    suitableFor: ['food', 'fashion', 'general'],
    thumbnail: '/images/website-builder/templates/modern-01.webp',
    isActive: true,
    isFeatured: true,
  },
  {
    id: 'modern-02',
    name: 'Modern Showcase',
    category: 'modern',
    description: 'Foto utama lebar dengan fokus pada identitas usaha.',
    layout: 'hero-full',
    style: 'bold',
    heroVariant: 'full-image',
    productVariant: 'grid-standard',
    headerVariant: 'floating',
    suitableFor: ['food', 'fashion', 'service', 'general'],
    thumbnail: '/images/website-builder/templates/modern-02.webp',
    isActive: true,
    isFeatured: false,
  },

  // ==========================================
  // ELEGANT
  // ==========================================

  {
    id: 'elegant-01',
    name: 'Elegant Classic',
    category: 'elegant',
    description: 'Komposisi elegan dengan tipografi berkarakter.',
    layout: 'hero-centered',
    style: 'editorial',
    heroVariant: 'centered',
    productVariant: 'editorial-grid',
    headerVariant: 'classic',
    suitableFor: ['fashion', 'beauty', 'food', 'general'],
    thumbnail: '/images/website-builder/templates/elegant-01.webp',
    isActive: true,
    isFeatured: true,
  },
  {
    id: 'elegant-02',
    name: 'Elegant Boutique',
    category: 'elegant',
    description: 'Tampilan seperti butik dengan ruang visual lapang.',
    layout: 'hero-split',
    style: 'luxury',
    heroVariant: 'split-editorial',
    productVariant: 'minimal-grid',
    headerVariant: 'minimal',
    suitableFor: ['fashion', 'beauty', 'craft', 'general'],
    thumbnail: '/images/website-builder/templates/elegant-02.webp',
    isActive: true,
    isFeatured: false,
  },

  // ==========================================
  // MINIMAL
  // ==========================================

  {
    id: 'minimal-01',
    name: 'Minimal Clean',
    category: 'minimal',
    description: 'Tampilan bersih dan mudah dibaca.',
    layout: 'hero-centered',
    style: 'simple',
    heroVariant: 'minimal-centered',
    productVariant: 'simple-grid',
    headerVariant: 'simple',
    suitableFor: ['food', 'service', 'general'],
    thumbnail: '/images/website-builder/templates/minimal-01.webp',
    isActive: true,
    isFeatured: true,
  },
  {
    id: 'minimal-02',
    name: 'Minimal Product',
    category: 'minimal',
    description: 'Produk menjadi fokus utama halaman.',
    layout: 'hero-product',
    style: 'compact',
    heroVariant: 'product-focus',
    productVariant: 'compact-grid',
    headerVariant: 'compact',
    suitableFor: ['food', 'fashion', 'craft', 'general'],
    thumbnail: '/images/website-builder/templates/minimal-02.webp',
    isActive: true,
    isFeatured: false,
  },

  // ==========================================
  // CREATIVE
  // ==========================================

  {
    id: 'creative-01',
    name: 'Creative Pop',
    category: 'creative',
    description: 'Warna dan komposisi yang ceria.',
    layout: 'hero-asymmetric',
    style: 'playful',
    heroVariant: 'shape-image',
    productVariant: 'colorful-grid',
    headerVariant: 'bold',
    suitableFor: ['food', 'fashion', 'craft', 'general'],
    thumbnail: '/images/website-builder/templates/creative-01.webp',
    isActive: true,
    isFeatured: true,
  },
  {
    id: 'creative-02',
    name: 'Creative Story',
    category: 'creative',
    description: 'Tampilan visual yang kuat dan bercerita.',
    layout: 'hero-full',
    style: 'expressive',
    heroVariant: 'layered-image',
    productVariant: 'masonry',
    headerVariant: 'overlay',
    suitableFor: ['fashion', 'beauty', 'food', 'general'],
    thumbnail: '/images/website-builder/templates/creative-02.webp',
    isActive: true,
    isFeatured: false,
  },

  // ==========================================
  // GAMING STORE
  // ==========================================

  {
    id: 'gaming-01',
    name: 'Gaming Neon',
    category: 'gaming',
    description: 'Toko game futuristik dengan aksen neon dan katalog top-up digital.',
    layout: 'gaming-store',
    style: 'gaming-neon',
    heroVariant: 'gaming-banner',
    productVariant: 'game-cards',
    headerVariant: 'gaming-dark',
    suitableFor: ['gaming', 'digital', 'topup'],
    thumbnail: '/images/website-builder/templates/gaming-01.webp',
    isActive: true,
    isFeatured: true,
  },
];

// ==========================================
// TEMPLATE HELPERS
// ==========================================

export function getTemplate(templateId) {
  return templates.find(
    (template) => template.id === templateId && template.isActive
  ) || templates.find(
    (template) => template.id === 'modern-01'
  );
}

export function getTemplatesByCategory(categoryId) {
  return templates.filter(
    (template) =>
      template.category === categoryId &&
      template.isActive
  );
}

export function getFeaturedTemplates() {
  return templates.filter(
    (template) => template.isActive && template.isFeatured
  );
}

export function getActiveTemplates() {
  return templates.filter((template) => template.isActive);
}

export default templates;
