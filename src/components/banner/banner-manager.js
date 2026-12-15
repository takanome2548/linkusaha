
'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ImagePlus,
  Images,
  Monitor,
  Plus,
  Save,
  Trash2,
  Upload,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

import styles from './banner-manager.module.css';

const DEFAULT_PAGE_OPTIONS = [
  { value: 'homepage', label: 'Homepage' },
  { value: 'blog', label: 'Blog' },
];

const DEFAULT_PLACEMENT_OPTIONS = {
  homepage: [
    { value: 'below_hero', label: 'Di bawah hero' },
    { value: 'between_features', label: 'Di antara fitur' },
    { value: 'above_pricing', label: 'Di atas harga' },
    { value: 'above_faq', label: 'Di atas FAQ' },
    { value: 'above_footer', label: 'Di atas footer' },
  ],
  blog: [
    { value: 'below_header', label: 'Di bawah header blog' },
    { value: 'above_articles', label: 'Di atas daftar artikel' },
    { value: 'between_articles', label: 'Di antara daftar artikel' },
    { value: 'blog_sidebar', label: 'Sidebar blog' },
    { value: 'below_article', label: 'Di bawah artikel' },
    { value: 'between_related', label: 'Di antara artikel terkait' },
  ],
};

export function BannerManager({
  initialBanners = [],
  pageOptions = DEFAULT_PAGE_OPTIONS,
  placementOptions = DEFAULT_PLACEMENT_OPTIONS,
  saveAction,
  deleteAction,
  heading = 'Manajemen Banner',
  description = 'Atur banner dan posisi tampilnya pada halaman website.',
  successMessage = '',
  errorMessage = '',
}) {
  const [banners, setBanners] = useState(initialBanners);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedPage, setSelectedPage] = useState(
    pageOptions[0]?.value || 'homepage'
  );
  const [selectedPlacement, setSelectedPlacement] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showInactive, setShowInactive] = useState(true);
  const [formVersion, setFormVersion] = useState(0);

  const currentPlacements = placementOptions[selectedPage] || [];

  const selectedBanner = useMemo(
    () => banners.find((banner) => banner.id === selectedId) || null,
    [banners, selectedId]
  );

  const visibleBanners = useMemo(
    () =>
      banners.filter(
        (banner) =>
          banner.page_type === selectedPage &&
          banner.placement === selectedPlacement &&
          (showInactive || banner.is_active)
      ),
    [banners, selectedPage, selectedPlacement, showInactive]
  );

  const activePreviewBanners = useMemo(
    () =>
      banners.filter(
        (banner) =>
          banner.page_type === selectedPage &&
          banner.is_active
      ),
    [banners, selectedPage]
  );

  const formKey = selectedId || `new-${formVersion}`;

  useEffect(() => {
    if (!previewFile) {
      setPreviewUrl('');
      return;
    }

    const url = URL.createObjectURL(previewFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [previewFile]);

  useEffect(() => {
    if (!currentPlacements.some(
      (item) => item.value === selectedPlacement
    )) {
      setSelectedPlacement(currentPlacements[0]?.value || '');
    }
  }, [selectedPage, selectedPlacement, currentPlacements]);

  useEffect(() => {
    setBanners(initialBanners);
  }, [initialBanners]);

  function clearEditor() {
    setSelectedId(null);
    setPreviewFile(null);
    setFormVersion((version) => version + 1);
  }

  function startNewBanner() {
    clearEditor();
  }

  function selectBanner(banner) {
    setSelectedId(banner.id);
    setSelectedPage(banner.page_type);
    setSelectedPlacement(banner.placement);
    setPreviewFile(null);
  }

  function handlePageChange(value) {
    setSelectedPage(value);
    setSelectedId(null);
    setPreviewFile(null);
    setFormVersion((version) => version + 1);
  }

  function handlePlacementChange(value) {
    setSelectedPlacement(value);
    setSelectedId(null);
    setPreviewFile(null);
    setFormVersion((version) => version + 1);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null;
    setPreviewFile(file);
  }

  function renderPreviewSlot(placement) {
    const slotBanners = activePreviewBanners.filter(
      (banner) => banner.placement === placement.value
    );

    const isSelected = selectedPlacement === placement.value;

    return (
      <div
        key={placement.value}
        className={`${styles.mockSlot} ${
          isSelected ? styles.mockSlotSelected : ''
        }`}
      >
        <small>{placement.label}</small>

        {isSelected && previewUrl ? (
          <div className={styles.mockBannerPreview}>
            <span className={styles.previewNewLabel}>
              Preview gambar baru
            </span>
            <img src={previewUrl} alt="Preview banner baru" />
          </div>
        ) : slotBanners.length > 0 ? (
          <div className={styles.mockBannerStack}>
            {slotBanners.map((banner) => (
              <div key={banner.id} className={styles.mockBannerPreview}>
                <img
                  src={banner.image_url}
                  alt={banner.alt_text || banner.title}
                />
                <span>{banner.title}</span>
              </div>
            ))}
          </div>
        ) : (
          <span>Area banner</span>
        )}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{heading}</h1>
          <p>{description}</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={startNewBanner}
        >
          <Plus size={17} />
          Banner baru
        </button>
      </div>

      {successMessage && (
        <div className={styles.successNotice} role="status">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className={styles.errorNotice} role="alert">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className={styles.editor}>
        {/* PANEL KIRI: DAFTAR BANNER */}
        <aside className={styles.sidebar}>
          <div className={styles.panelHeading}>
            <div>
              <h2>Daftar Banner</h2>
              <p>{banners.length} banner tersimpan</p>
            </div>
            <Images size={19} />
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="banner-page-filter">Halaman</label>
            <select
              id="banner-page-filter"
              value={selectedPage}
              onChange={(event) => handlePageChange(event.target.value)}
            >
              {pageOptions.map((page) => (
                <option key={page.value} value={page.value}>
                  {page.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="banner-placement-filter">Posisi banner</label>
            <select
              id="banner-placement-filter"
              value={selectedPlacement}
              onChange={(event) =>
                handlePlacementChange(event.target.value)
              }
            >
              {currentPlacements.map((placement) => (
                <option key={placement.value} value={placement.value}>
                  {placement.label}
                </option>
              ))}
            </select>
          </div>

          <label className={styles.toggleFilter}>
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) => setShowInactive(event.target.checked)}
            />
            Tampilkan banner nonaktif
          </label>

          <div className={styles.bannerList}>
            {visibleBanners.length > 0 ? (
              visibleBanners.map((banner) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => selectBanner(banner)}
                  className={`${styles.bannerItem} ${
                    selectedId === banner.id
                      ? styles.bannerItemActive
                      : ''
                  }`}
                >
                  <div className={styles.bannerThumbnail}>
                    {banner.image_url ? (
                      <img
                        src={banner.image_url}
                        alt={banner.alt_text || banner.title}
                      />
                    ) : (
                      <ImagePlus size={22} />
                    )}
                  </div>

                  <div className={styles.bannerItemInfo}>
                    <strong>{banner.title}</strong>
                    <span className={
                      banner.is_active
                        ? styles.activeStatus
                        : styles.inactiveStatus
                    }>
                      {banner.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className={styles.emptyList}>
                <ImagePlus size={25} />
                <p>Belum ada banner di posisi ini.</p>
              </div>
            )}
          </div>
        </aside>

        {/* PANEL TENGAH: SKETSA LAYOUT */}
        <section className={styles.previewPanel}>
          <div className={styles.panelHeading}>
            <div>
              <h2>Preview Layout</h2>
              <p>Sketsa posisi banner pada halaman website.</p>
            </div>
            <Monitor size={19} />
          </div>

          <div className={styles.previewCanvas}>
            <div className={styles.browserBar}>
              <span />
              <span />
              <span />
              <div>
                {selectedPage === 'homepage'
                  ? 'linkusaha.id'
                  : 'linkusaha.id/blog'}
              </div>
            </div>

            {selectedPage === 'homepage' ? (
              <div className={styles.mockPage}>
                <div className={styles.mockHeader}>
                  <strong>LinkUsaha</strong>
                  <span>Fitur　Harga　FAQ</span>
                </div>

                <div className={styles.mockHero}>
                  <small>HERO SECTION</small>
                  <strong>Website usaha sendiri</strong>
                  <span>Tanpa ribet, mulai dari sini.</span>
                  <div className={styles.mockButton}>
                    Mulai sekarang
                  </div>
                </div>

                {currentPlacements.map(renderPreviewSlot)}

                <div className={styles.mockContent}>
                  <strong>Konten halaman</strong>
                  <div />
                  <div />
                  <div />
                </div>

                <div className={styles.mockFooter}>FOOTER</div>
              </div>
            ) : (
              <div className={styles.mockPage}>
                <div className={styles.mockHeader}>
                  <strong>LinkUsaha Blog</strong>
                  <span>Artikel　Kategori</span>
                </div>

                <div className={styles.mockBlogTitle}>
                  <small>INFORMASI DAN TIPS USAHA</small>
                  <strong>Artikel dan inspirasi UMKM</strong>
                </div>

                {currentPlacements.map(renderPreviewSlot)}

                <div className={styles.mockContent}>
                  <strong>Daftar artikel</strong>
                  <div />
                  <div />
                  <div />
                </div>

                <div className={styles.mockFooter}>FOOTER BLOG</div>
              </div>
            )}
          </div>

          <div className={styles.previewLegend}>
            <span className={styles.legendActive} />
            Posisi yang sedang dipilih
            <span className={styles.legendFilled} />
            Banner aktif
          </div>
        </section>

        {/* PANEL KANAN: PENGATURAN */}
        <section className={styles.settingsPanel}>
          <div className={styles.panelHeading}>
            <div>
              <h2>Pengaturan Banner</h2>
              <p>
                {selectedBanner ? 'Edit banner' : 'Tambah banner baru'}
              </p>
            </div>
            <Upload size={19} />
          </div>

          <form
            key={formKey}
            action={saveAction}
            className={styles.form}
          >
            <input
              type="hidden"
              name="id"
              value={selectedBanner?.id || ''}
            />

            <div className={styles.formGroup}>
              <label htmlFor="banner-title">Nama banner</label>
              <input
                id="banner-title"
                type="text"
                name="title"
                required
                maxLength={150}
                defaultValue={selectedBanner?.title || ''}
                placeholder="Contoh: Promo akhir tahun"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="banner-page">Halaman</label>
              <select
                id="banner-page"
                name="page_type"
                value={selectedPage}
                onChange={(event) => handlePageChange(event.target.value)}
                required
              >
                {pageOptions.map((page) => (
                  <option key={page.value} value={page.value}>
                    {page.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="banner-placement">Posisi banner</label>
              <select
                id="banner-placement"
                name="placement"
                value={selectedPlacement}
                onChange={(event) =>
                  handlePlacementChange(event.target.value)
                }
                required
              >
                {currentPlacements.map((placement) => (
                  <option key={placement.value} value={placement.value}>
                    {placement.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Gambar banner</label>

              <label className={styles.uploadArea}>
                {previewUrl ? (
                  <>
                    <img src={previewUrl} alt="Preview gambar baru" />
                    <strong>Gambar baru dipilih</strong>
                    <span>Klik untuk mengganti gambar</span>
                  </>
                ) : selectedBanner?.image_url ? (
                  <>
                    <img
                      src={selectedBanner.image_url}
                      alt={selectedBanner.alt_text || selectedBanner.title}
                    />
                    <strong>Gambar saat ini</strong>
                    <span>Klik untuk mengganti gambar</span>
                  </>
                ) : (
                  <>
                    <ImagePlus size={27} />
                    <strong>Pilih gambar banner</strong>
                    <span>JPG, PNG atau WebP · Maksimal 5 MB</span>
                  </>
                )}

                <input
                  type="file"
                  name="image"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
              </label>

              {selectedBanner && (
                <input
                  type="hidden"
                  name="current_image_path"
                  value={selectedBanner.image_path || ''}
                />
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="banner-target-url">
                URL tujuan ketika banner diklik
              </label>
              <input
                id="banner-target-url"
                type="url"
                name="target_url"
                defaultValue={selectedBanner?.target_url || ''}
                placeholder="https://contoh.com/promo"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="banner-alt-text">
                Teks alternatif gambar
              </label>
              <input
                id="banner-alt-text"
                type="text"
                name="alt_text"
                maxLength={250}
                defaultValue={selectedBanner?.alt_text || ''}
                placeholder="Deskripsi singkat banner"
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="banner-sort-order">Urutan</label>
                <input
                  id="banner-sort-order"
                  type="number"
                  name="sort_order"
                  min="0"
                  max="100000"
                  defaultValue={selectedBanner?.sort_order ?? 0}
                />
              </div>

              <label className={styles.statusToggle}>
                <input
                  type="checkbox"
                  name="is_active"
                  value="true"
                  defaultChecked={selectedBanner?.is_active ?? true}
                />
                Banner aktif
              </label>
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.primaryButton}
                disabled={!saveAction}
              >
                <Save size={17} />
                Simpan banner
              </button>

              {selectedBanner && deleteAction && (
                <button
                  type="submit"
                  formAction={deleteAction}
                  name="id"
                  value={selectedBanner.id}
                  formNoValidate
                  className={styles.deleteButton}
                >
                  <Trash2 size={17} />
                  Hapus
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
