
import { redirect } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';

import {
  saveGalleryItem,
  deleteGalleryItem,
} from '@/lib/actions/website-sections';

import {
  normalizeContentConfig,
} from '@/lib/website-builder/content-config';

import styles from './gallery.module.css';

// ==========================================
// GENERAL HELPERS
// ==========================================

function isObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

// ==========================================
// DESIGN SECTION HELPERS
// ==========================================

function getDesignSectionType(section) {
  if (!isObject(section)) {
    return '';
  }

  const candidates = [
    section.type,
    section.sectionType,
    section.id,
  ];

  return candidates.find((value) => {
    return (
      value === 'gallery' ||
      value === 'testimonials'
    );
  }) || '';
}

function getDesignSectionInstanceId(section) {
  if (!isObject(section)) {
    return '';
  }

  const directIdentity =
    section.instanceId ||
    section.instance_id ||
    section.sectionInstanceId;

  if (
    directIdentity !== undefined &&
    directIdentity !== null &&
    String(directIdentity).trim()
  ) {
    return String(directIdentity);
  }

  const legacyId = section.id;
  const sectionType = getDesignSectionType(section);

  if (
    legacyId !== undefined &&
    legacyId !== null &&
    String(legacyId).trim() &&
    String(legacyId) !== sectionType
  ) {
    return String(legacyId);
  }

  return '';
}

function getGalleryInstanceId(designConfig) {
  const sections = Array.isArray(designConfig?.sections)
    ? designConfig.sections
    : [];

  const gallerySection = sections.find((section) => {
    return (
      getDesignSectionType(section) === 'gallery' &&
      getDesignSectionInstanceId(section)
    );
  });

  return gallerySection
    ? getDesignSectionInstanceId(gallerySection)
    : '';
}

// ==========================================
// IMAGE HELPERS
// ==========================================

function getImageUrl(supabase, image) {
  if (!image) return '';

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return supabase.storage
    .from('business-assets')
    .getPublicUrl(image).data.publicUrl;
}

// ==========================================
// PAGE METADATA
// ==========================================

export const metadata = {
  title: 'Galeri Usaha',
  description:
    'Kelola foto galeri usaha Anda untuk ditampilkan pada website LinkUsaha.',
};

// ==========================================
// GALLERY PAGE
// ==========================================

export default async function GalleryPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // ==========================================
  // OWNED BUSINESS
  // ==========================================

  const { data: business } = await supabase
    .from('businesses')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (!business) redirect('/dashboard');

  // ==========================================
  // LOAD WEBSITE CONFIGURATION
  // ==========================================

  const {
    data: websiteConfig,
    error,
  } = await supabase
    .from('business_website_configs')
    .select('draft_config')
    .eq('business_id', business.id)
    .maybeSingle();

  if (error) {
    console.error('Gallery config error:', error);
  }

  // ==========================================
  // DESIGN CONFIGURATION
  // ==========================================

  const rawConfig = websiteConfig?.draft_config;

  const designConfig = isObject(rawConfig?.design)
    ? rawConfig.design
    : {};

  // ==========================================
  // CONTENT CONFIGURATION V2
  // ==========================================

  const content = normalizeContentConfig(
    rawConfig?.content,
    designConfig
  );

  // ==========================================
  // GALLERY INSTANCE
  // ==========================================

  const galleryInstanceId = getGalleryInstanceId(
    designConfig
  );

  // ==========================================
  // GALLERY CONTENT
  // ==========================================

  const gallery = galleryInstanceId
    ? content.sections?.[galleryInstanceId]
    : null;

  const images = Array.isArray(gallery?.images)
    ? gallery.images
    : [];

  // ==========================================
  // GALLERY STATISTICS
  // ==========================================

  const activeCount = images.filter(
    (item) => item.isActive !== false
  ).length;

  // ==========================================
  // RENDER PAGE
  // ==========================================

  return (
    <div className={styles.page}>
      {/* PAGE HEADER */}

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <span className={styles.eyebrow}>
            Konten website
          </span>

          <h1 className={styles.pageTitle}>
            Galeri
          </h1>

          <p className={styles.pageDescription}>
            Tampilkan foto aktivitas, tempat, dan koleksi usaha Anda
            agar calon pelanggan lebih mengenal bisnis Anda.
          </p>
        </div>

        <div className={styles.totalBadge}>
          <span className={styles.totalNumber}>
            {images.length}
          </span>

          <span>Foto</span>
        </div>
      </header>

      {/* NOTIFICATIONS */}

      {params?.error && (
        <div className={styles.errorNotice}>
          {params.error}
        </div>
      )}

      {params?.message && (
        <div className={styles.successNotice}>
          {params.message}
        </div>
      )}

      {/* ADD GALLERY FORM */}

      <section className={styles.panel}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              Tambah foto galeri
            </h2>

            <p className={styles.sectionDescription}>
              Unggah foto produk, suasana toko, proses produksi,
              atau aktivitas usaha Anda.
            </p>
          </div>
        </div>

        <form
          action={saveGalleryItem}
          className={styles.addForm}
        >
          <div className={styles.field}>
            <label htmlFor="gallery-image">
              Foto galeri{' '}
              <span className={styles.required}>
                *
              </span>
            </label>

            <input
              id="gallery-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              className={styles.fileInput}
            />

            <small>
              JPG, PNG, atau WebP. Maksimal 5 MB.
            </small>
          </div>

          <div className={styles.field}>
            <label htmlFor="gallery-caption">
              Keterangan foto
            </label>

            <textarea
              id="gallery-caption"
              name="caption"
              maxLength={300}
              placeholder="Contoh: Suasana toko kami"
              rows={3}
            />
          </div>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              name="is_active"
              defaultChecked
            />

            <span>Tampilkan di website</span>
          </label>

          <div className={styles.formActions}>
            <button
              className={styles.primaryButton}
              type="submit"
            >
              Tambah foto
            </button>
          </div>
        </form>
      </section>

      {/* GALLERY LIST */}

      <section className={styles.panel}>
        <div className={styles.listHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              Daftar galeri
            </h2>

            <p className={styles.sectionDescription}>
              {activeCount} dari {images.length} foto ditampilkan
              di website.
            </p>
          </div>

          <span className={styles.countBadge}>
            {images.length} foto
          </span>
        </div>

        {!images.length ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              ▧
            </div>

            <h3>Belum ada foto galeri</h3>

            <p>
              Tambahkan foto pertama usaha Anda melalui formulir
              di atas.
            </p>
          </div>
        ) : (
          <div className={styles.galleryList}>
            {images.map((item, index) => {
              const imageUrl = getImageUrl(
                supabase,
                item.image
              );

              const itemLabel =
                item.caption ||
                `Foto galeri ${index + 1}`;

              return (
                <article
                  key={item.id}
                  className={styles.galleryCard}
                >
                  {/* IMAGE AND EDIT ACTION */}

                  <details className={styles.galleryItem}>
                    <summary
                      className={styles.gallerySummary}
                      aria-label={`Edit ${itemLabel}`}
                      title={`Edit ${itemLabel}`}
                    >
                      <div className={styles.thumbnail}>
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={itemLabel}
                            loading="lazy"
                          />
                        ) : (
                          <span>▧</span>
                        )}
                      </div>

                      <span className={styles.editAction}>
                        <Pencil
                          size={16}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </span>
                    </summary>

                    {/* EDIT FORM */}

                    <div className={styles.editContent}>
                      <form
                        action={saveGalleryItem}
                        className={styles.editForm}
                      >
                        <input
                          type="hidden"
                          name="id"
                          value={item.id}
                        />

                        <div className={styles.field}>
                          <label>Ganti foto</label>

                          <input
                            name="image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className={styles.fileInput}
                          />

                          <small>
                            Kosongkan jika ingin mempertahankan foto lama.
                          </small>
                        </div>

                        <div className={styles.field}>
                          <label>Keterangan foto</label>

                          <textarea
                            name="caption"
                            defaultValue={item.caption || ''}
                            maxLength={300}
                            rows={3}
                          />
                        </div>

                        <label className={styles.checkbox}>
                          <input
                            type="checkbox"
                            name="is_active"
                            defaultChecked={item.isActive !== false}
                          />

                          <span>Tampilkan di website</span>
                        </label>

                        <div className={styles.formActions}>
                          <button
                            className={styles.primaryButton}
                            type="submit"
                          >
                            Simpan perubahan
                          </button>
                        </div>
                      </form>
                    </div>
                  </details>

                  {/* DELETE ACTION */}

                  <form
                    action={deleteGalleryItem}
                    className={styles.deleteForm}
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={item.id}
                    />

                    <button
                      className={styles.deleteButton}
                      type="submit"
                      aria-label={`Hapus ${itemLabel}`}
                      title={`Hapus ${itemLabel}`}
                    >
                      <Trash2
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
