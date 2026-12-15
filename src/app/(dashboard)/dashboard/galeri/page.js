
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import {
  saveGalleryItem,
  deleteGalleryItem,
} from '@/lib/actions/website-sections';

import {
  normalizeContentConfig,
} from '@/lib/website-builder/content-config';

import styles from './gallery.module.css';

export const metadata = {
  title: 'Galeri Usaha',
  description:
    'Kelola foto galeri usaha Anda untuk ditampilkan pada website LinkUsaha.',
};

function getImageUrl(supabase, image) {
  if (!image) return '';

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return supabase.storage
    .from('business-assets')
    .getPublicUrl(image).data.publicUrl;
}

export default async function GalleryPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: business } = await supabase
    .from('businesses')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (!business) redirect('/dashboard');

  const { data: websiteConfig, error } = await supabase
    .from('business_website_configs')
    .select('draft_config')
    .eq('business_id', business.id)
    .maybeSingle();

  if (error) {
    console.error('Gallery config error:', error);
  }

  const content = normalizeContentConfig(
    websiteConfig?.draft_config?.content
  );

  const gallery = content.sections.gallery;
  const images = gallery.images || [];

  const activeCount = images.filter(
    (item) => item.isActive
  ).length;

  return (
    <div className={styles.page}>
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
              Foto galeri <span className={styles.required}>*</span>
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
            <button className={styles.primaryButton} type="submit">
              Tambah foto
            </button>
          </div>
        </form>
      </section>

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
            <div className={styles.emptyIcon}>▧</div>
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

              return (
                <details
                  key={item.id}
                  className={styles.galleryItem}
                >
                  <summary className={styles.gallerySummary}>
                    <div className={styles.thumbnail}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={
                            item.caption ||
                            `Foto galeri ${index + 1}`
                          }
                        />
                      ) : (
                        <span>▧</span>
                      )}
                    </div>

                    <div className={styles.itemInfo}>
                      <strong>
                        {item.caption ||
                          `Foto galeri ${index + 1}`}
                      </strong>

                      <span
                        className={
                          item.isActive
                            ? styles.activeStatus
                            : styles.hiddenStatus
                        }
                      >
                        <span className={styles.statusDot} />
                        {item.isActive
                          ? 'Ditampilkan di website'
                          : 'Disembunyikan'}
                      </span>
                    </div>

                    <span className={styles.editLabel}>
                      Edit <span className={styles.chevron}>⌄</span>
                    </span>
                  </summary>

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
                          defaultValue={item.caption}
                          maxLength={300}
                          rows={3}
                        />
                      </div>

                      <label className={styles.checkbox}>
                        <input
                          type="checkbox"
                          name="is_active"
                          defaultChecked={item.isActive}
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
                      >
                        Hapus foto
                      </button>
                    </form>
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
