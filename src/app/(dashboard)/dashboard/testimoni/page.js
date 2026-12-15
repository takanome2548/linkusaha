
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import {
  saveTestimonialItem,
  deleteTestimonialItem,
} from '@/lib/actions/website-sections';

import {
  normalizeContentConfig,
} from '@/lib/website-builder/content-config';

import styles from './testimonial.module.css';

export const metadata = {
  title: 'Testimoni Pelanggan',
  description:
    'Kelola ulasan dan testimoni pelanggan untuk ditampilkan pada website LinkUsaha.',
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

function Rating({ value = 5 }) {
  return (
    <span className={styles.rating} aria-label={`${value} dari 5 bintang`}>
      {'★'.repeat(value)}
      <span className={styles.emptyStars}>
        {'★'.repeat(5 - value)}
      </span>
    </span>
  );
}

export default async function TestimonialsPage({ searchParams }) {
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
    console.error('Testimonial config error:', error);
  }

  const content = normalizeContentConfig(
    websiteConfig?.draft_config?.content
  );

  const testimonials = content.sections.testimonials;
  const items = testimonials.items || [];

  const activeCount = items.filter(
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
            Testimoni
          </h1>

          <p className={styles.pageDescription}>
            Tampilkan ulasan pelanggan untuk membangun
            kepercayaan calon pelanggan terhadap usaha Anda.
          </p>
        </div>

        <div className={styles.totalBadge}>
          <span className={styles.totalNumber}>
            {items.length}
          </span>
          <span>Testimoni</span>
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
              Tambah testimoni
            </h2>

            <p className={styles.sectionDescription}>
              Masukkan ulasan pelanggan yang ingin ditampilkan
              pada website usaha Anda.
            </p>
          </div>
        </div>

        <form
          action={saveTestimonialItem}
          className={styles.form}
        >
          <div className={styles.field}>
            <label htmlFor="testimonial-name">
              Nama pelanggan <span className={styles.required}>*</span>
            </label>

            <input
              id="testimonial-name"
              name="name"
              type="text"
              maxLength={120}
              placeholder="Contoh: Ibu Siti"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="testimonial-message">
              Ulasan pelanggan <span className={styles.required}>*</span>
            </label>

            <textarea
              id="testimonial-message"
              name="message"
              maxLength={1000}
              rows={4}
              placeholder="Tuliskan pengalaman pelanggan..."
              required
            />

            <small>Maksimal 1.000 karakter.</small>
          </div>

          <div className={styles.field}>
            <label htmlFor="testimonial-rating">
              Penilaian
            </label>

            <select
              id="testimonial-rating"
              name="rating"
              defaultValue="5"
            >
              <option value="5">★★★★★ — Sangat baik</option>
              <option value="4">★★★★☆ — Baik</option>
              <option value="3">★★★☆☆ — Cukup</option>
              <option value="2">★★☆☆☆ — Kurang</option>
              <option value="1">★☆☆☆☆ — Buruk</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="testimonial-image">
              Foto pelanggan (opsional)
            </label>

            <input
              id="testimonial-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
            />

            <small>
              JPG, PNG, atau WebP. Maksimal 5 MB.
            </small>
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
              Tambah testimoni
            </button>
          </div>
        </form>
      </section>

      <section className={styles.panel}>
        <div className={styles.listHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              Daftar testimoni
            </h2>

            <p className={styles.sectionDescription}>
              {activeCount} dari {items.length} testimoni
              ditampilkan di website.
            </p>
          </div>

          <span className={styles.countBadge}>
            {items.length} testimoni
          </span>
        </div>

        {!items.length ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>★</div>
            <h3>Belum ada testimoni</h3>
            <p>
              Tambahkan ulasan pelanggan pertama untuk
              meningkatkan kepercayaan calon pelanggan.
            </p>
          </div>
        ) : (
          <div className={styles.testimonialList}>
            {items.map((item, index) => {
              const imageUrl = getImageUrl(
                supabase,
                item.image
              );

              return (
                <details
                  key={item.id}
                  className={styles.testimonialItem}
                >
                  <summary className={styles.testimonialSummary}>
                    <div className={styles.avatar}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`Foto ${item.name}`}
                        />
                      ) : (
                        <span>
                          {(item.name || '?')
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className={styles.itemInfo}>
                      <strong>
                        {item.name || `Pelanggan ${index + 1}`}
                      </strong>

                      <Rating value={item.rating} />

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
                      action={saveTestimonialItem}
                      className={styles.form}
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={item.id}
                      />

                      <div className={styles.field}>
                        <label>Nama pelanggan</label>

                        <input
                          name="name"
                          type="text"
                          maxLength={120}
                          defaultValue={item.name}
                          required
                        />
                      </div>

                      <div className={styles.field}>
                        <label>Ulasan pelanggan</label>

                        <textarea
                          name="message"
                          maxLength={1000}
                          rows={4}
                          defaultValue={item.message}
                          required
                        />
                      </div>

                      <div className={styles.field}>
                        <label>Penilaian</label>

                        <select
                          name="rating"
                          defaultValue={String(item.rating || 5)}
                        >
                          <option value="5">★★★★★ — Sangat baik</option>
                          <option value="4">★★★★☆ — Baik</option>
                          <option value="3">★★★☆☆ — Cukup</option>
                          <option value="2">★★☆☆☆ — Kurang</option>
                          <option value="1">★☆☆☆☆ — Buruk</option>
                        </select>
                      </div>

                      <div className={styles.field}>
                        <label>Ganti foto pelanggan</label>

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
                      action={deleteTestimonialItem}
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
                        Hapus testimoni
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
