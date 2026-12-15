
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
  MousePointerClick,
} from 'lucide-react';

import styles from './banner-manager.module.css';

const DEFAULT_PAGE_OPTIONS = [
  { value: 'homepage', label: 'Homepage' },
  { value: 'blog', label: 'Blog' },
  { value: 'article', label: 'Detail Artikel' },
];

const DEFAULT_PLACEMENT_OPTIONS = {
  homepage: [
    { value: 'below_header', label: 'Di bawah header' },
    { value: 'below_hero', label: 'Di bawah hero' },
    { value: 'between_features', label: 'Di antara fitur' },
    { value: 'between_showcase', label: 'Di antara showcase' },
    { value: 'above_pricing', label: 'Di atas harga' },
    { value: 'between_pricing_faq', label: 'Di antara harga dan FAQ' },
    { value: 'above_faq', label: 'Di atas FAQ' },
    { value: 'above_footer', label: 'Di atas footer' },
  ],
  blog: [
    { value: 'below_header', label: 'Di bawah header blog' },
    { value: 'below_hero', label: 'Di bawah hero blog' },
    { value: 'left_sidebar', label: 'Sidebar kiri' },
    { value: 'right_sidebar', label: 'Sidebar kanan' },
    { value: 'above_articles', label: 'Di atas daftar artikel' },
    { value: 'between_articles', label: 'Di antara artikel' },
    { value: 'below_articles', label: 'Di bawah daftar artikel' },
    { value: 'above_footer', label: 'Di atas footer' },
  ],
  article: [
    { value: 'below_header', label: 'Di bawah header' },
    { value: 'below_article_title', label: 'Di bawah judul artikel' },
    { value: 'left_sidebar', label: 'Sidebar kiri' },
    { value: 'right_sidebar', label: 'Sidebar kanan' },
    { value: 'between_article_sections', label: 'Di antara bagian artikel' },
    { value: 'below_article', label: 'Di bawah artikel' },
    { value: 'above_related', label: 'Di atas artikel terkait' },
    { value: 'between_related', label: 'Di antara artikel terkait' },
    { value: 'above_footer', label: 'Di atas footer' },
  ],
};

const DESIGN_OPTIONS = [
  { value: 'auto', label: 'Auto — mengikuti posisi' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertikal' },
  { value: 'compact', label: 'Compact — ukuran ringkas' },
];

const DESIGN_LABELS = {
  auto: 'Auto',
  horizontal: 'Horizontal',
  vertical: 'Vertikal',
  compact: 'Compact',
};

const PAGE_LABELS = {
  homepage: 'Homepage',
  blog: 'Blog',
  article: 'Detail Artikel',
};

function getDesignPreviewStyle(variant, placement) {
  const isSidebar = [
    'left_sidebar',
    'right_sidebar',
  ].includes(placement);

  const effectiveVariant =
    variant === 'auto'
      ? isSidebar
        ? 'vertical'
        : 'horizontal'
      : variant;

  if (effectiveVariant === 'vertical') {
    return { width: '70%', maxWidth: '220px' };
  }

  if (effectiveVariant === 'compact') {
    return { width: '60%', maxWidth: '180px' };
  }

  return { width: '100%', maxWidth: '100%' };
}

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

  // Filter halaman panel kiri dipisahkan dari halaman preview/editor.
  const [listPageFilter, setListPageFilter] = useState('all');

  const [selectedPage, setSelectedPage] = useState(
    pageOptions[0]?.value || 'homepage'
  );

  const [selectedPlacement, setSelectedPlacement] = useState('');
  const [selectedDesignVariant, setSelectedDesignVariant] = useState('auto');
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showInactive, setShowInactive] = useState(true);
  const [formVersion, setFormVersion] = useState(0);

  const currentPlacements = placementOptions[selectedPage] || [];

  const selectedBanner = useMemo(
    () => banners.find((banner) => banner.id === selectedId) || null,
    [banners, selectedId]
  );

  // Filter daftar banner di panel kiri.
  // Saat memilih seluruh halaman, posisi tidak dibatasi.
  const visibleBanners = useMemo(
    () =>
      banners.filter(
        (banner) =>
          (listPageFilter === 'all' ||
            banner.page_type === listPageFilter) &&
          (listPageFilter === 'all' ||
            banner.placement === selectedPlacement) &&
          (showInactive || banner.is_active)
      ),
    [
      banners,
      listPageFilter,
      selectedPlacement,
      showInactive,
    ]
  );

  // Seluruh banner pada halaman terpilih ditampilkan di preview,
  // termasuk banner nonaktif agar tetap dapat diedit.
  const activePreviewBanners = useMemo(
    () =>
      banners.filter(
        (banner) => banner.page_type === selectedPage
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
    if (
      !currentPlacements.some(
        (item) => item.value === selectedPlacement
      )
    ) {
      setSelectedPlacement(currentPlacements[0]?.value || '');
    }
  }, [selectedPage, selectedPlacement, currentPlacements]);

  useEffect(() => {
    setBanners(initialBanners);
  }, [initialBanners]);

  function clearEditor() {
    setSelectedId(null);
    setPreviewFile(null);
    setSelectedDesignVariant('auto');
    setFormVersion((version) => version + 1);
  }

  function startNewBanner() {
    clearEditor();
  }

  function selectBanner(banner) {
    setSelectedId(banner.id);
    setSelectedPage(banner.page_type);
    setSelectedPlacement(banner.placement);
    setSelectedDesignVariant(banner.design_variant || 'auto');
    setPreviewFile(null);
  }

  function handlePageChange(value) {
    setSelectedPage(value);
    setSelectedId(null);
    setPreviewFile(null);
    setSelectedDesignVariant('auto');
    setFormVersion((version) => version + 1);
  }

  function handlePlacementChange(value) {
    setSelectedPlacement(value);
    setSelectedId(null);
    setPreviewFile(null);
    setSelectedDesignVariant('auto');
    setFormVersion((version) => version + 1);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null;
    setPreviewFile(file);
  }

  function getPageLabel(pageType) {
    return (
      pageOptions.find((page) => page.value === pageType)?.label ||
      PAGE_LABELS[pageType] ||
      pageType
    );
  }

  function getPlacementLabel(pageType, placementValue) {
    return (
      (placementOptions[pageType] || []).find(
        (item) => item.value === placementValue
      )?.label || placementValue
    );
  }

  function renderPreviewSlot(placement) {
    const slotBanners = activePreviewBanners.filter(
      (banner) => banner.placement === placement.value
    );

    const isSelected = selectedPlacement === placement.value;

    const previewStyle = getDesignPreviewStyle(
      selectedDesignVariant,
      placement.value
    );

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
              Preview gambar baru · {DESIGN_LABELS[selectedDesignVariant]}
            </span>

            <img
              src={previewUrl}
              alt="Preview gambar banner baru"
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
                objectFit: 'contain',
                ...previewStyle,
              }}
            />
          </div>
        ) : slotBanners.length > 0 ? (
          <div className={styles.mockBannerStack}>
            {slotBanners.map((banner) => {
              const bannerStyle = getDesignPreviewStyle(
                banner.design_variant || 'auto',
                placement.value
              );

              const isBannerSelected = selectedId === banner.id;

              return (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => selectBanner(banner)}
                  className={`${styles.mockBannerPreview} ${
                    isBannerSelected
                      ? styles.mockBannerPreviewSelected
                      : ''
                  }`}
                  aria-label={`Edit banner ${banner.title}`}
                  title={`Klik untuk edit ${banner.title}`}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: isBannerSelected
                      ? '2px solid #2879c7'
                      : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '6px',
                    background: isBannerSelected
                      ? 'rgba(40, 121, 199, 0.08)'
                      : 'transparent',
                  }}
                >
                  {banner.image_url ? (
                    <img
                      src={banner.image_url}
                      alt={banner.alt_text || banner.title}
                      style={{
                        display: 'block',
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain',
                        opacity: banner.is_active ? 1 : 0.45,
                        ...bannerStyle,
                      }}
                    />
                  ) : (
                    <span>Gambar belum tersedia</span>
                  )}

                  <span style={{ display: 'block' }}>
                    {banner.title} ·{' '}
                    {DESIGN_LABELS[banner.design_variant || 'auto']}
                    {!banner.is_active ? ' · Nonaktif' : ''}
                    {isBannerSelected ? ' · Sedang diedit' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <span>Area banner</span>
        )}
      </div>
    );
  }

  const isHomepage = selectedPage === 'homepage';
  const isArticle = selectedPage === 'article';

  const sidebarPlacements = currentPlacements.filter((item) =>
    ['left_sidebar', 'right_sidebar'].includes(item.value)
  );

  const mainPlacements = currentPlacements.filter(
    (item) =>
      ![
        'below_header',
        'left_sidebar',
        'right_sidebar',
      ].includes(item.value)
  );

  const leftSidebarPlacement = sidebarPlacements.find(
    (item) => item.value === 'left_sidebar'
  );

  const rightSidebarPlacement = sidebarPlacements.find(
    (item) => item.value === 'right_sidebar'
  );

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
              <p>{visibleBanners.length} banner ditampilkan</p>
            </div>

            <Images size={19} />
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="banner-page-filter">Halaman</label>

            <select
              id="banner-page-filter"
              value={listPageFilter}
              onChange={(event) =>
                setListPageFilter(event.target.value)
              }
            >
              <option value="all">Seluruh Halaman</option>

              {pageOptions.map((page) => (
                <option key={page.value} value={page.value}>
                  {page.label}
                </option>
              ))}
            </select>
          </div>

          {listPageFilter !== 'all' && (
            <div className={styles.filterGroup}>
              <label htmlFor="banner-placement-filter">
                Posisi banner
              </label>

              <select
                id="banner-placement-filter"
                value={selectedPlacement}
                onChange={(event) =>
                  handlePlacementChange(event.target.value)
                }
              >
                {(placementOptions[listPageFilter] || []).map(
                  (placement) => (
                    <option
                      key={placement.value}
                      value={placement.value}
                    >
                      {placement.label}
                    </option>
                  )
                )}
              </select>
            </div>
          )}

          <label className={styles.toggleFilter}>
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) =>
                setShowInactive(event.target.checked)
              }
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

                    <span
                      className={
                        banner.is_active
                          ? styles.activeStatus
                          : styles.inactiveStatus
                      }
                    >
                      {banner.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>

                    <span>
                      {getPageLabel(banner.page_type)}
                    </span>

                    <span>
                      {getPlacementLabel(
                        banner.page_type,
                        banner.placement
                      )}
                    </span>

                    <span>
                      {DESIGN_LABELS[banner.design_variant || 'auto']}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className={styles.emptyList}>
                <ImagePlus size={25} />
                <p>
                  {showInactive
                    ? 'Belum ada banner pada pilihan ini.'
                    : 'Tidak ada banner aktif pada pilihan ini.'}
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* PANEL TENGAH: SKETSA LAYOUT */}
        <section className={styles.previewPanel}>
          <div className={styles.panelHeading}>
            <div>
              <h2>Preview Layout</h2>
              <p>
                Klik gambar banner untuk langsung membuka pengaturannya.
              </p>
            </div>

            <Monitor size={19} />
          </div>

          <div className={styles.previewCanvas}>
            <div className={styles.browserBar}>
              <span />
              <span />
              <span />

              <div>
                {isHomepage
                  ? 'linkusaha.id'
                  : isArticle
                    ? 'linkusaha.id/blog/judul-artikel'
                    : 'linkusaha.id/blog'}
              </div>
            </div>

            {isHomepage ? (
              <div className={styles.mockPage}>
                <div className={styles.mockHeader}>
                  <strong>LinkUsaha</strong>
                  <span>Fitur　Harga　FAQ</span>
                </div>

                {currentPlacements
                  .filter((item) => item.value === 'below_header')
                  .map(renderPreviewSlot)}

                <div className={styles.mockHero}>
                  <small>HERO SECTION</small>
                  <strong>Website usaha sendiri</strong>
                  <span>Tanpa ribet, mulai dari sini.</span>

                  <div className={styles.mockButton}>
                    Mulai sekarang
                  </div>
                </div>

                {mainPlacements.map(renderPreviewSlot)}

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

                {currentPlacements
                  .filter((item) => item.value === 'below_header')
                  .map(renderPreviewSlot)}

                <div className={styles.mockBlogTitle}>
                  <small>
                    {isArticle
                      ? 'DETAIL ARTIKEL'
                      : 'INFORMASI DAN TIPS USAHA'}
                  </small>

                  <strong>
                    {isArticle
                      ? 'Judul artikel dan informasi'
                      : 'Artikel dan inspirasi UMKM'}
                  </strong>
                </div>

                <div
                  className={styles.mockBlogLayout}
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'minmax(0, 0.7fr) minmax(0, 2fr) minmax(0, 0.7fr)',
                    gap: '10px',
                    alignItems: 'start',
                  }}
                >
                  <div
                    className={styles.mockSidebarColumn}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      minWidth: 0,
                    }}
                  >
                    {leftSidebarPlacement &&
                      renderPreviewSlot(leftSidebarPlacement)}
                  </div>

                  <div
                    className={styles.mockMainColumn}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      minWidth: 0,
                    }}
                  >
                    {mainPlacements.map(renderPreviewSlot)}

                    <div className={styles.mockContent}>
                      <strong>
                        {isArticle ? 'Isi artikel' : 'Daftar artikel'}
                      </strong>
                      <div />
                      <div />
                      <div />
                    </div>
                  </div>

                  <div
                    className={styles.mockSidebarColumn}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      minWidth: 0,
                    }}
                  >
                    {rightSidebarPlacement &&
                      renderPreviewSlot(rightSidebarPlacement)}
                  </div>
                </div>

                <div className={styles.mockFooter}>
                  {isArticle ? 'FOOTER ARTIKEL' : 'FOOTER BLOG'}
                </div>
              </div>
            )}
          </div>

          <div className={styles.previewLegend}>
            <span className={styles.legendActive} />
            Posisi yang sedang dipilih

            <span className={styles.legendFilled} />
            Banner aktif

            <span>
              <MousePointerClick size={14} />
              Klik banner untuk edit
            </span>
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
                onChange={(event) =>
                  handlePageChange(event.target.value)
                }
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
              <label htmlFor="banner-design-variant">
                Variasi desain
              </label>

              <select
                id="banner-design-variant"
                name="design_variant"
                value={selectedDesignVariant}
                onChange={(event) =>
                  setSelectedDesignVariant(event.target.value)
                }
                required
              >
                {DESIGN_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <small>
                Auto mengikuti posisi banner. Rasio gambar asli tetap
                dipertahankan.
              </small>
            </div>

            <div className={styles.formGroup}>
              <label>Gambar banner</label>

              <label className={styles.uploadArea}>
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Preview gambar baru"
                      style={{
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain',
                      }}
                    />

                    <strong>Gambar baru dipilih</strong>
                    <span>Klik untuk mengganti gambar</span>
                  </>
                ) : selectedBanner?.image_url ? (
                  <>
                    <img
                      src={selectedBanner.image_url}
                      alt={selectedBanner.alt_text || selectedBanner.title}
                      style={{
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain',
                      }}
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
