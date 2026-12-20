
import { redirect } from 'next/navigation';
import {
  ImagePlus,
  Monitor,
  Smartphone,
  Pencil,
  Trash2,
  ExternalLink,
  CalendarClock,
  Images,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';

import {
  saveBusinessBanner,
  deleteBusinessBanner,
} from '@/lib/actions/business-banners';

export const metadata = {
  title: 'Manajemen Banner',
};

const compactInput = {
  width: '100%',
  minHeight: 40,
  padding: '9px 11px',
  fontSize: 13,
  borderRadius: 8,
};

const compactLabel = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  marginBottom: 6,
};

const compactButton = {
  minHeight: 36,
  padding: '8px 13px',
  fontSize: 12,
  borderRadius: 8,
};

const fieldStyle = {
  display: 'grid',
  gap: 5,
  minWidth: 0,
};

function Status({ status }) {
  const config = {
    active: {
      label: 'Aktif',
      background: '#e9f7ef',
      color: '#21834e',
      dot: '#2b9b5d',
    },
    inactive: {
      label: 'Nonaktif',
      background: '#f1f2f3',
      color: '#737980',
      dot: '#969da4',
    },
    scheduled: {
      label: 'Terjadwal',
      background: '#fff5e8',
      color: '#a76319',
      dot: '#e5a13e',
    },
    expired: {
      label: 'Kedaluwarsa',
      background: '#fff0ef',
      color: '#ad4540',
      dot: '#d75a52',
    },
  };

  const item = config[status] || config.inactive;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '5px 9px',
        borderRadius: 20,
        background: item.background,
        color: item.color,
        fontSize: 11,
        fontWeight: 650,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: item.dot,
        }}
      />
      {item.label}
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  count,
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
      }}
    >
      <div>
        {eyebrow && (
          <div
            className="eyebrow"
            style={{ fontSize: 10 }}
          >
            {eyebrow}
          </div>
        )}

        <h2
          style={{
            fontSize: 16,
            margin: '4px 0',
          }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="muted"
            style={{
              fontSize: 12,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {description}
          </p>
        )}
      </div>

      {count !== undefined && (
        <span
          style={{
            padding: '5px 10px',
            borderRadius: 20,
            background: '#eef8f1',
            color: '#287c4c',
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {count}
        </span>
      )}
    </div>
  );
}

function formatJakartaDateTime(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return (
    `${values.year}-${values.month}-${values.day}` +
    `T${values.hour}:${values.minute}:00+07:00`
  );
}

function formatDisplayDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function getBannerStatus(banner, now) {
  if (!banner.is_active) {
    return 'inactive';
  }

  if (
    banner.starts_at &&
    new Date(banner.starts_at) > now
  ) {
    return 'scheduled';
  }

  if (
    banner.ends_at &&
    new Date(banner.ends_at) <= now
  ) {
    return 'expired';
  }

  return 'active';
}

function getImageUrl(supabase, path) {
  if (!path) return null;

  const { data } = supabase.storage
    .from('business-assets')
    .getPublicUrl(path);

  return data?.publicUrl || null;
}

function FormField({
  label,
  htmlFor,
  children,
  help,
}) {
  return (
    <div className="field" style={fieldStyle}>
      <label
        htmlFor={htmlFor}
        style={compactLabel}
      >
        {label}
      </label>

      {children}

      {help && (
        <small
          className="muted"
          style={{
            fontSize: 10,
            lineHeight: 1.5,
          }}
        >
          {help}
        </small>
      )}
    </div>
  );
}

function ImagePreview({
  url,
  title,
  type,
}) {
  const isMobile = type === 'mobile';

  return (
    <div
      style={{
        display: 'grid',
        gap: 7,
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11,
          fontWeight: 650,
          color: 'var(--text)',
        }}
      >
        {isMobile ? (
          <Smartphone size={14} />
        ) : (
          <Monitor size={14} />
        )}

        {isMobile ? 'Gambar Mobile' : 'Gambar Desktop'}
      </div>

      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          minHeight: isMobile ? 125 : 125,
          padding: 8,
          border: '1px solid var(--line)',
          borderRadius: 9,
          background: '#f7f9f7',
          overflow: 'hidden',
        }}
      >
        {url ? (
          <img
            src={url}
            alt={title || 'Preview banner'}
            style={{
              display: 'block',
              width: '100%',
              maxHeight: 180,
              objectFit: 'contain',
              borderRadius: 5,
            }}
          />
        ) : (
          <div
            style={{
              display: 'grid',
              justifyItems: 'center',
              gap: 7,
              color: '#929b95',
              fontSize: 11,
            }}
          >
            <ImagePlus size={24} />
            Belum ada gambar
          </div>
        )}
      </div>
    </div>
  );
}

function BannerImageUpload({
  name,
  label,
  required = false,
  existingUrl = null,
  helperText,
}) {
  return (
    <div
      style={{
        display: 'grid',
        gap: 8,
      }}
    >
      <label
        className="upload-area"
        style={{
          display: 'grid',
          justifyItems: 'center',
          gap: 6,
          padding: 15,
          border: '1px dashed #b8c9bd',
          borderRadius: 9,
          background: '#f8fbf8',
          cursor: 'pointer',
          textAlign: 'center',
        }}
      >
        <ImagePlus size={23} color="#43845b" />

        <strong
          style={{
            fontSize: 12,
            color: 'var(--text)',
          }}
        >
          {label}
        </strong>

        <span
          className="muted"
          style={{ fontSize: 10 }}
        >
          Klik untuk memilih gambar
        </span>

        <input
          type="file"
          name={name}
          accept="image/jpeg,image/png,image/webp"
          required={required}
          style={{
            width: '100%',
            maxWidth: 220,
            fontSize: 10,
          }}
        />
      </label>

      {helperText && (
        <small
          className="muted"
          style={{
            fontSize: 10,
            lineHeight: 1.5,
          }}
        >
          {helperText}
        </small>
      )}

      {existingUrl && (
        <div
          style={{
            fontSize: 10,
            color: '#398454',
          }}
        >
          Gambar saat ini tersedia. Kosongkan upload untuk mempertahankannya.
        </div>
      )}
    </div>
  );
}

function BannerEditorForm({
  banner = null,
  desktopUrl = null,
  mobileUrl = null,
  submitLabel,
}) {
  const isEditing = Boolean(banner);

  return (
    <form
      action={saveBusinessBanner}
      style={{
        display: 'grid',
        gap: 15,
      }}
    >
      {banner && (
        <input
          type="hidden"
          name="id"
          value={banner.id}
        />
      )}

      {/* INFORMASI BANNER */}

      <div
        style={{
          display: 'grid',
          gap: 12,
        }}
      >
        <FormField
          label="Nama banner *"
          htmlFor={`banner-title-${banner?.id || 'new'}`}
        >
          <input
            id={`banner-title-${banner?.id || 'new'}`}
            name="title"
            type="text"
            required
            maxLength={150}
            defaultValue={banner?.title || ''}
            placeholder="Contoh: Promo akhir tahun"
            style={compactInput}
          />
        </FormField>

        <FormField
          label="URL tujuan ketika banner diklik"
          htmlFor={`banner-url-${banner?.id || 'new'}`}
          help="Bisa menggunakan URL website lengkap atau link internal seperti /produk."
        >
          <input
            id={`banner-url-${banner?.id || 'new'}`}
            name="target_url"
            type="text"
            maxLength={2048}
            defaultValue={banner?.target_url || ''}
            placeholder="https://contoh.com/promo"
            style={compactInput}
          />
        </FormField>

        <FormField
          label="Teks alternatif gambar"
          htmlFor={`banner-alt-${banner?.id || 'new'}`}
          help="Deskripsikan isi gambar untuk aksesibilitas dan SEO."
        >
          <input
            id={`banner-alt-${banner?.id || 'new'}`}
            name="alt_text"
            type="text"
            maxLength={250}
            defaultValue={banner?.alt_text || ''}
            placeholder="Contoh: Promo diskon produk akhir tahun"
            style={compactInput}
          />
        </FormField>
      </div>

      {/* IMAGE UPLOAD */}

      <div
        style={{
          display: 'grid',
          gap: 12,
        }}
      >
        <div>
          <strong style={{ fontSize: 12 }}>
            Materi gambar
          </strong>

          <p
            className="muted"
            style={{
              margin: '4px 0 0',
              fontSize: 11,
              lineHeight: 1.5,
            }}
          >
            Kamu dapat menggunakan satu gambar untuk semua perangkat atau menyediakan gambar khusus mobile.
          </p>
        </div>

        {isEditing && (
          <div
            className="grid-auto"
            style={{
              alignItems: 'start',
              gap: 12,
            }}
          >
            <ImagePreview
              url={desktopUrl}
              title={banner.title}
              type="desktop"
            />

            <ImagePreview
              url={mobileUrl}
              title={banner.title}
              type="mobile"
            />
          </div>
        )}

        <div
          className="grid-auto"
          style={{
            alignItems: 'start',
            gap: 12,
          }}
        >
          <div>
            <BannerImageUpload
              name="image"
              label={
                isEditing
                  ? 'Ganti gambar desktop'
                  : 'Upload gambar desktop'
              }
              required={!isEditing}
              existingUrl={desktopUrl}
              helperText="Gambar desktop wajib untuk banner baru. JPG, PNG, WebP. Maksimal 5 MB."
            />
          </div>

          <div>
            <BannerImageUpload
              name="mobile_image"
              label="Upload gambar mobile"
              existingUrl={mobileUrl}
              helperText="Opsional. Gambar khusus untuk layar mobile. Maksimal 5 MB."
            />

            {isEditing && banner.mobile_image_path && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  marginTop: 10,
                  fontSize: 11,
                }}
              >
                <input
                  type="checkbox"
                  name="remove_mobile_image"
                />
                Hapus gambar mobile saat disimpan
              </label>
            )}
          </div>
        </div>
      </div>

      {/* SCHEDULE */}

      <div
        style={{
          display: 'grid',
          gap: 12,
          padding: 13,
          border: '1px solid var(--line)',
          borderRadius: 9,
          background: '#fbfdfb',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <CalendarClock size={16} color="#43845b" />

          <strong style={{ fontSize: 12 }}>
            Jadwal penayangan
          </strong>
        </div>

        <p
          className="muted"
          style={{
            margin: 0,
            fontSize: 10,
            lineHeight: 1.6,
          }}
        >
          Kosongkan tanggal mulai dan berakhir jika banner tidak menggunakan jadwal khusus. Gunakan format ISO 8601 dengan zona waktu WIB, contohnya 2026-12-20T10:00:00+07:00.
        </p>

        <div className="grid-auto">
          <FormField
            label="Mulai ditayangkan"
            htmlFor={`banner-start-${banner?.id || 'new'}`}
          >
            <input
              id={`banner-start-${banner?.id || 'new'}`}
              name="starts_at"
              type="text"
              defaultValue={formatJakartaDateTime(
                banner?.starts_at
              )}
              placeholder="2026-12-20T10:00:00+07:00"
              style={compactInput}
            />
          </FormField>

          <FormField
            label="Berakhir"
            htmlFor={`banner-end-${banner?.id || 'new'}`}
          >
            <input
              id={`banner-end-${banner?.id || 'new'}`}
              name="ends_at"
              type="text"
              defaultValue={formatJakartaDateTime(
                banner?.ends_at
              )}
              placeholder="2026-12-31T23:59:00+07:00"
              style={compactInput}
            />
          </FormField>
        </div>
      </div>

      {/* SORT ORDER AND STATUS */}

      <div className="grid-auto">
        <FormField
          label="Urutan tampil"
          htmlFor={`banner-sort-${banner?.id || 'new'}`}
        >
          <input
            id={`banner-sort-${banner?.id || 'new'}`}
            name="sort_order"
            type="number"
            min="0"
            max="100000"
            defaultValue={banner?.sort_order ?? 0}
            style={compactInput}
          />
        </FormField>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            paddingTop: 22,
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={banner?.is_active ?? true}
            />

            Aktifkan banner
          </label>
        </div>
      </div>

      {/* SUBMIT */}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          paddingTop: 12,
          borderTop: '1px solid var(--line)',
        }}
      >
        <button
          type="submit"
          className="btn"
          style={compactButton}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default async function BannerPage({ searchParams }) {
  const params = await searchParams;

  const supabase = await createClient();

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // ==========================================
  // BUSINESS
  // ==========================================

  const {
    data: business,
    error: businessError,
  } = await supabase
    .from('businesses')
    .select('id,slug,name')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (businessError) {
    console.error(
      'Gagal mengambil data bisnis:',
      businessError
    );
  }

  if (!business) {
    redirect('/dashboard');
  }

  // ==========================================
  // LOAD BANNERS
  // ==========================================

  const {
    data: banners,
    error: bannersError,
  } = await supabase
    .from('business_banners')
    .select('*')
    .eq('business_id', business.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (bannersError) {
    console.error(
      'Gagal mengambil banner bisnis:',
      bannersError
    );
  }

  const bannerList = banners || [];

  // ==========================================
  // IMAGE URLS
  // ==========================================

  const preparedBanners = bannerList.map((banner) => ({
    ...banner,
    image_url: getImageUrl(
      supabase,
      banner.image_path
    ),
    mobile_image_url: getImageUrl(
      supabase,
      banner.mobile_image_path
    ),
  }));

  // ==========================================
  // STATISTICS
  // ==========================================

  const now = new Date();

  const activeBanners = bannerList.filter(
    (banner) =>
      getBannerStatus(banner, now) === 'active'
  ).length;

  const inactiveBanners = bannerList.filter(
    (banner) => !banner.is_active
  ).length;

  const scheduledBanners = bannerList.filter(
    (banner) =>
      getBannerStatus(banner, now) === 'scheduled'
  ).length;

  const expiredBanners = bannerList.filter(
    (banner) =>
      getBannerStatus(banner, now) === 'expired'
  ).length;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div
      style={{
        display: 'grid',
        gap: 18,
        minWidth: 0,
      }}
    >
      {/* HEADER */}

      <div
        className="dash-top"
        style={{
          alignItems: 'center',
          marginBottom: 0,
        }}
      >
        <div>
          <div className="eyebrow">
            Media promosi
          </div>

          <h1
            style={{
              fontSize: 22,
              margin: '5px 0',
            }}
          >
            Manajemen Banner
          </h1>

          <p
            className="muted"
            style={{
              fontSize: 12,
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            Kelola banner promosi yang dapat digunakan pada website usahamu.
          </p>
        </div>

        <span
          style={{
            padding: '6px 11px',
            borderRadius: 20,
            background: '#eef8f1',
            color: '#287c4c',
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {bannerList.length} banner
        </span>
      </div>

      {/* NOTIFICATIONS */}

      {params?.error && (
        <div
          className="notice error"
          style={{ fontSize: 12 }}
          role="alert"
        >
          {params.error}
        </div>
      )}

      {params?.message && (
        <div
          className="notice success"
          style={{ fontSize: 12 }}
          role="status"
        >
          {params.message}
        </div>
      )}

      {bannersError && (
        <div
          className="notice error"
          style={{ fontSize: 12 }}
        >
          Data banner gagal dimuat. Silakan muat ulang halaman.
        </div>
      )}

      {/* STATISTICS */}

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: 10,
        }}
      >
        {[
          {
            label: 'Total banner',
            value: bannerList.length,
            color: '#287c4c',
            background: '#eef8f1',
          },
          {
            label: 'Sedang aktif',
            value: activeBanners,
            color: '#21834e',
            background: '#e9f7ef',
          },
          {
            label: 'Terjadwal',
            value: scheduledBanners,
            color: '#a76319',
            background: '#fff5e8',
          },
          {
            label: 'Nonaktif / habis',
            value: inactiveBanners + expiredBanners,
            color: '#737980',
            background: '#f1f2f3',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="panel"
            style={{
              padding: 13,
              display: 'grid',
              gap: 5,
            }}
          >
            <span
              className="muted"
              style={{ fontSize: 11 }}
            >
              {item.label}
            </span>

            <strong
              style={{
                fontSize: 23,
                lineHeight: 1.2,
                color: item.color,
              }}
            >
              {item.value}
            </strong>

            <span
              style={{
                width: 'fit-content',
                padding: '3px 7px',
                borderRadius: 20,
                background: item.background,
                color: item.color,
                fontSize: 9,
                fontWeight: 600,
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </section>

      {/* ADD BANNER */}

      <section
        className="panel"
        style={{
          padding: 18,
          display: 'grid',
          gap: 15,
        }}
      >
        <SectionHeading
          eyebrow="Galeri banner"
          title="Tambah banner baru"
          description="Unggah materi promosi untuk digunakan pada website usahamu."
        />

        <details
          open={bannerList.length === 0}
          style={{
            border: '1px solid var(--line)',
            borderRadius: 10,
            overflow: 'hidden',
            background: '#fbfdfb',
          }}
        >
          <summary
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '13px 14px',
              cursor: 'pointer',
              listStyle: 'none',
              fontSize: 12,
              fontWeight: 650,
            }}
          >
            <span
              style={{
                width: 29,
                height: 29,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 8,
                background: '#e9f6ed',
                color: '#25804a',
              }}
            >
              <ImagePlus size={16} />
            </span>

            <span style={{ flex: 1 }}>
              Buat materi banner

              <span
                className="muted"
                style={{
                  display: 'block',
                  marginTop: 3,
                  fontSize: 10,
                  fontWeight: 400,
                }}
              >
                Tambahkan gambar desktop dan mobile jika diperlukan.
              </span>
            </span>

            <span
              className="muted"
              style={{ fontSize: 10 }}
            >
              Buka form ↓
            </span>
          </summary>

          <div
            style={{
              borderTop: '1px solid var(--line)',
              padding: 14,
            }}
          >
            <BannerEditorForm
              submitLabel="Simpan banner"
            />
          </div>
        </details>
      </section>

      {/* BANNER GALLERY */}

      <section
        className="panel"
        style={{
          padding: 18,
          display: 'grid',
          gap: 14,
        }}
      >
        <SectionHeading
          eyebrow="Materi promosi"
          title="Galeri banner"
          description="Pilih banner untuk melihat informasi, mengubah materi, atau menghapusnya."
          count={`${bannerList.length} banner`}
        />

        {!preparedBanners.length ? (
          <div
            className="empty"
            style={{
              padding: 25,
              fontSize: 12,
            }}
          >
            <Images
              size={28}
              style={{
                margin: '0 auto 9px',
                color: '#8a9c90',
              }}
            />

            <strong
              style={{
                display: 'block',
                marginBottom: 5,
              }}
            >
              Belum ada banner
            </strong>

            Buat banner pertama untuk mulai mengelola materi promosi usahamu.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {preparedBanners.map((banner) => {
              const status = getBannerStatus(
                banner,
                now
              );

              const startDisplay = formatDisplayDate(
                banner.starts_at
              );

              const endDisplay = formatDisplayDate(
                banner.ends_at
              );

              return (
                <div
                  key={banner.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 11,
                    overflow: 'hidden',
                    background: '#fff',
                    minWidth: 0,
                  }}
                >
                  {/* BANNER SUMMARY */}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr)',
                      gap: 12,
                      padding: 13,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 9,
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
                        <strong
                          style={{
                            fontSize: 13,
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {banner.title}
                        </strong>

                        <Status status={status} />
                      </div>

                      <span
                        className="muted"
                        style={{
                          fontSize: 10,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Urutan {banner.sort_order}
                      </span>
                    </div>

                    <div
                      className="grid-auto"
                      style={{
                        alignItems: 'start',
                        gap: 12,
                      }}
                    >
                      <ImagePreview
                        url={banner.image_url}
                        title={banner.title}
                        type="desktop"
                      />

                      <ImagePreview
                        url={banner.mobile_image_url}
                        title={banner.title}
                        type="mobile"
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 10,
                        color: '#6c7770',
                      }}
                    >
                      {banner.target_url ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <ExternalLink size={12} />
                          Memiliki link tujuan
                        </span>
                      ) : (
                        <span>Tidak memiliki link tujuan</span>
                      )}

                      {banner.alt_text && (
                        <span>· Alt text tersedia</span>
                      )}

                      {banner.mobile_image_path && (
                        <span>· Gambar mobile tersedia</span>
                      )}
                    </div>

                    {(startDisplay || endDisplay) && (
                      <div
                        style={{
                          padding: 10,
                          borderRadius: 8,
                          background: '#f8faf8',
                          fontSize: 10,
                          lineHeight: 1.7,
                        }}
                      >
                        {startDisplay && (
                          <div>
                            Mulai: {startDisplay} WIB
                          </div>
                        )}

                        {endDisplay && (
                          <div>
                            Berakhir: {endDisplay} WIB
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* EDIT AREA */}

                  <details>
                    <summary
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '11px 13px',
                        borderTop: '1px solid var(--line)',
                        background: '#fcfdfc',
                        cursor: 'pointer',
                        listStyle: 'none',
                        fontSize: 11,
                        fontWeight: 650,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 7,
                        }}
                      >
                        <Pencil size={14} color="#3478b8" />
                        Edit pengaturan banner
                      </span>

                      <span className="muted">
                        Buka editor ↓
                      </span>
                    </summary>

                    <div
                      style={{
                        padding: 14,
                        borderTop: '1px solid var(--line)',
                        background: '#fcfdfc',
                      }}
                    >
                      <BannerEditorForm
                        banner={banner}
                        desktopUrl={banner.image_url}
                        mobileUrl={banner.mobile_image_url}
                        submitLabel="Simpan perubahan"
                      />
                    </div>
                  </details>

                  {/* DELETE */}

                  <div
                    style={{
                      padding: '10px 13px',
                      borderTop: '1px solid var(--line)',
                      display: 'flex',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <form action={deleteBusinessBanner}>
                      <input
                        type="hidden"
                        name="id"
                        value={banner.id}
                      />

                      <button
                        type="submit"
                        className="btn outline"
                        style={{
                          ...compactButton,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          color: '#b23e3e',
                          borderColor: '#efcecb',
                        }}
                      >
                        <Trash2 size={13} />
                        Hapus banner
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* INFORMATION */}

      <section
        className="panel"
        style={{
          padding: 15,
          display: 'grid',
          gap: 8,
          background: '#f8fbf8',
        }}
      >
        <strong
          style={{
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <Images size={15} color="#43845b" />
          Informasi Galeri Banner
        </strong>

        <ul
          className="muted"
          style={{
            margin: 0,
            paddingLeft: 18,
            fontSize: 11,
            lineHeight: 1.8,
          }}
        >
          <li>
            Setiap banner menyimpan gambar desktop dan dapat memiliki gambar mobile terpisah.
          </li>

          <li>
            Format gambar yang didukung JPG, PNG, dan WebP dengan ukuran maksimal 5 MB per file.
          </li>

          <li>
            Banner dapat digunakan kembali pada section Promo Banner Website Builder.
          </li>

          <li>
            Status aktif dan jadwal menentukan kelayakan banner untuk ditampilkan.
          </li>

          <li>
            Ukuran, slider, promo slide, coverflow, grid, dan strip akan diatur melalui Website Builder.
          </li>
        </ul>
      </section>
    </div>
  );
}
