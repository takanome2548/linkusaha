
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  Gamepad2,
  Plus,
  Save,
  Trash2,
  Image as ImageIcon,
  Package,
  Layers3,
  CheckCircle2,
  XCircle,
  Pencil,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';

import {
  saveCategory,
  deleteCategory,
} from '@/lib/actions/products';

export const metadata = {
  title: 'Kategori Produk',
};

export default async function CategoryProductsPage({ searchParams }) {
  const params = await searchParams;

  const supabase = await createClient();

  // ==========================================
  // AUTENTIKASI
  // ==========================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: business } = await supabase
    .from('businesses')
    .select('id, name, slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (!business) redirect('/dashboard');

  // ==========================================
  // PASTIKAN TEMPLATE GAMING STORE
  // ==========================================

  const { data: websiteConfig } = await supabase
    .from('business_website_configs')
    .select('draft_config')
    .eq('business_id', business.id)
    .maybeSingle();

  const isGamingStore =
    websiteConfig?.draft_config?.design?.templateId === 'gaming-01';

  if (!isGamingStore) {
    redirect('/dashboard');
  }

  // ==========================================
  // AMBIL KATEGORI
  // ==========================================

  const { data: categories, error: categoryFetchError } =
    await supabase
      .from('product_categories')
      .select('*')
      .eq('business_id', business.id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

  // ==========================================
  // AMBIL PRODUK UNTUK MENGHITUNG JUMLAH
  // ==========================================

  const { data: products, error: productFetchError } =
    await supabase
      .from('products')
      .select('id, category_id')
      .eq('business_id', business.id);

  const categoryCounts = {};

  (products || []).forEach((product) => {
    if (product.category_id) {
      categoryCounts[product.category_id] =
        (categoryCounts[product.category_id] || 0) + 1;
    }
  });

  // ==========================================
  // STORAGE IMAGE URL
  // ==========================================

  const imageUrl = (path) => {
    if (!path) return null;

    return supabase.storage
      .from('business-assets')
      .getPublicUrl(path).data.publicUrl;
  };

  const categoryList = categories || [];
  const totalProducts = (products || []).length;

  const activeCategories = categoryList.filter(
    (category) => category.is_active
  ).length;

  const inactiveCategories = categoryList.length - activeCategories;

  // ==========================================
  // NOTIFIKASI
  // ==========================================

  const errorMessage =
    params?.error ||
    (categoryFetchError ? 'Gagal mengambil data kategori.' : null) ||
    (productFetchError ? 'Gagal mengambil data produk.' : null);

  const successMessage = params?.message;

  return (
    <div>
      {/* ======================================
          HEADER
      ====================================== */}

      <div className="dash-top">
        <div>
          <div className="eyebrow">
            <Gamepad2 size={14} />
            GAMING STORE
          </div>

          <h1
            style={{
              margin: '9px 0 5px',
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: '-0.04em',
            }}
          >
            Kategori Produk
          </h1>

          <p
            style={{
              margin: 0,
              color: 'var(--muted)',
              fontSize: 14,
            }}
          >
            Kelola kategori untuk mengelompokkan produk di website usaha.
          </p>
        </div>

        <Link
          href="/dashboard/produk"
          className="btn secondary"
        >
          <ArrowLeft size={17} />
          Kembali ke Produk
        </Link>
      </div>

      {/* ======================================
          NOTIFIKASI
      ====================================== */}

      {successMessage && (
        <div
          className="notice success"
          style={{ marginBottom: 20 }}
        >
          <CheckCircle2
            size={17}
            style={{
              display: 'inline',
              verticalAlign: 'middle',
              marginRight: 7,
            }}
          />
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          className="notice error"
          style={{ marginBottom: 20 }}
        >
          <XCircle
            size={17}
            style={{
              display: 'inline',
              verticalAlign: 'middle',
              marginRight: 7,
            }}
          />
          {errorMessage}
        </div>
      )}

      {/* ======================================
          STATISTIK
      ====================================== */}

      <div
        className="grid-auto"
        style={{ marginBottom: 26 }}
      >
        <div className="panel stat">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="muted" style={{ fontSize: 13 }}>
              Total kategori
            </span>

            <Layers3
              size={20}
              color="var(--green)"
            />
          </div>

          <strong>{categoryList.length}</strong>
          <span className="muted" style={{ fontSize: 12 }}>
            Semua kategori
          </span>
        </div>

        <div className="panel stat">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="muted" style={{ fontSize: 13 }}>
              Kategori aktif
            </span>

            <CheckCircle2
              size={20}
              color="#16845b"
            />
          </div>

          <strong>{activeCategories}</strong>
          <span className="muted" style={{ fontSize: 12 }}>
            Ditampilkan di website
          </span>
        </div>

        <div className="panel stat">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="muted" style={{ fontSize: 13 }}>
              Kategori nonaktif
            </span>

            <XCircle
              size={20}
              color="#a5322b"
            />
          </div>

          <strong>{inactiveCategories}</strong>
          <span className="muted" style={{ fontSize: 12 }}>
            Tidak ditampilkan di website
          </span>
        </div>

        <div className="panel stat">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="muted" style={{ fontSize: 13 }}>
              Total produk
            </span>

            <Package
              size={20}
              color="#2879c7"
            />
          </div>

          <strong>{totalProducts}</strong>
          <span className="muted" style={{ fontSize: 12 }}>
            Semua produk usaha
          </span>
        </div>
      </div>

      {/* ======================================
          FORM TAMBAH KATEGORI
      ====================================== */}

      <section
        className="panel"
        style={{
          padding: 24,
          marginBottom: 26,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'var(--mint)',
              color: 'var(--green)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Plus size={21} />
          </div>

          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>
              Tambah Kategori
            </h2>

            <p
              style={{
                margin: '4px 0 0',
                fontSize: 13,
                color: 'var(--muted)',
              }}
            >
              Buat kategori baru untuk produk Gaming Store.
            </p>
          </div>
        </div>

        <form
          action={saveCategory}
          style={{
            display: 'grid',
            gap: 18,
          }}
        >
          <div className="grid-auto">
            <div className="field">
              <label htmlFor="new-category-name">
                Nama kategori *
              </label>

              <input
                id="new-category-name"
                type="text"
                name="name"
                placeholder="Contoh: Mobile Legends"
                maxLength={80}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="new-category-order">
                Urutan tampil
              </label>

              <input
                id="new-category-order"
                type="number"
                name="sort_order"
                min="0"
                max="100000"
                defaultValue="0"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="new-category-description">
              Deskripsi kategori
            </label>

            <textarea
              id="new-category-description"
              name="description"
              placeholder="Jelaskan kategori produk ini..."
              maxLength={500}
              rows={3}
            />
          </div>

          <div className="field">
            <label htmlFor="new-category-image">
              Gambar kategori
            </label>

            <input
              id="new-category-image"
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
            />

            <small className="muted">
              JPG, PNG, atau WebP. Maksimal 5 MB.
            </small>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              name="is_active"
              defaultChecked
              style={{
                width: 17,
                height: 17,
                accentColor: 'var(--green)',
              }}
            />

            Aktifkan kategori setelah disimpan
          </label>

          <div>
            <button
              type="submit"
              className="btn"
            >
              <Plus size={17} />
              Simpan Kategori
            </button>
          </div>
        </form>
      </section>

      {/* ======================================
          DAFTAR KATEGORI
      ====================================== */}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>
            Daftar Kategori
          </h2>

          <p
            style={{
              margin: '5px 0 0',
              fontSize: 13,
              color: 'var(--muted)',
            }}
          >
            Atur kategori yang tersedia pada website usaha.
          </p>
        </div>

        <span
          className="muted"
          style={{
            fontSize: 13,
            whiteSpace: 'nowrap',
          }}
        >
          {categoryList.length} kategori
        </span>
      </div>

      {categoryList.length === 0 ? (
        <div
          className="panel empty"
          style={{ padding: '50px 24px' }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              margin: '0 auto 16px',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 18,
              background: 'var(--mint)',
              color: 'var(--green)',
            }}
          >
            <Gamepad2 size={29} />
          </div>

          <h3 style={{ margin: '0 0 8px', color: 'var(--ink)' }}>
            Belum ada kategori
          </h3>

          <p
            style={{
              maxWidth: 380,
              margin: '0 auto',
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            Mulai dengan menambahkan kategori pertama untuk mengelompokkan
            produk Gaming Store kamu.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gap: 18,
          }}
        >
          {categoryList.map((category) => {
            const categoryImage = imageUrl(category.image_path);
            const productCount = categoryCounts[category.id] || 0;

            return (
              <section
                className="panel"
                key={category.id}
                style={{
                  padding: 20,
                  minWidth: 0,
                }}
              >
                {/* IDENTITAS KATEGORI */}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    marginBottom: 20,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      width: 76,
                      height: 76,
                      flexShrink: 0,
                      overflow: 'hidden',
                      borderRadius: 14,
                      background: 'var(--mint)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {categoryImage ? (
                      <img
                        src={categoryImage}
                        alt={category.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <ImageIcon
                        size={27}
                        color="var(--green)"
                      />
                    )}
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 5,
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: 17,
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {category.name}
                      </h3>

                      {category.is_active ? (
                        <span
                          style={{
                            padding: '4px 9px',
                            borderRadius: 20,
                            background: '#eaf6ef',
                            color: '#126b49',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          Aktif
                        </span>
                      ) : (
                        <span
                          style={{
                            padding: '4px 9px',
                            borderRadius: 20,
                            background: '#f1f2f3',
                            color: '#68756e',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          Nonaktif
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '6px 14px',
                        color: 'var(--muted)',
                        fontSize: 12,
                      }}
                    >
                      <span>
                        <Package
                          size={13}
                          style={{
                            display: 'inline',
                            verticalAlign: 'middle',
                            marginRight: 4,
                          }}
                        />
                        {productCount} produk
                      </span>

                      <span>
                        Urutan: {category.sort_order ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* FORM EDIT KATEGORI */}

                <form
                  action={saveCategory}
                  style={{
                    display: 'grid',
                    gap: 15,
                    borderTop: '1px solid var(--line)',
                    paddingTop: 18,
                  }}
                >
                  <input
                    type="hidden"
                    name="id"
                    value={category.id}
                  />

                  <div className="grid-auto">
                    <div className="field">
                      <label htmlFor={`category-name-${category.id}`}>
                        Nama kategori
                      </label>

                      <input
                        id={`category-name-${category.id}`}
                        type="text"
                        name="name"
                        defaultValue={category.name}
                        maxLength={80}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor={`category-order-${category.id}`}>
                        Urutan tampil
                      </label>

                      <input
                        id={`category-order-${category.id}`}
                        type="number"
                        name="sort_order"
                        min="0"
                        max="100000"
                        defaultValue={category.sort_order ?? 0}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor={`category-description-${category.id}`}>
                      Deskripsi
                    </label>

                    <textarea
                      id={`category-description-${category.id}`}
                      name="description"
                      defaultValue={category.description || ''}
                      maxLength={500}
                      rows={3}
                      placeholder="Deskripsi kategori..."
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`category-image-${category.id}`}>
                      Ganti gambar kategori
                    </label>

                    <input
                      id={`category-image-${category.id}`}
                      type="file"
                      name="image"
                      accept="image/jpeg,image/png,image/webp"
                    />

                    <small className="muted">
                      Kosongkan jika tidak ingin mengganti gambar.
                      Maksimal 5 MB.
                    </small>
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={category.is_active}
                      style={{
                        width: 17,
                        height: 17,
                        accentColor: 'var(--green)',
                      }}
                    />

                    Kategori aktif
                  </label>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <button
                      type="submit"
                      className="btn"
                    >
                      <Save size={16} />
                      Simpan Perubahan
                    </button>
                  </div>
                </form>

                {/* HAPUS KATEGORI */}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 16,
                    paddingTop: 15,
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: 'var(--muted)',
                      fontSize: 12,
                      lineHeight: 1.6,
                      flex: 1,
                      minWidth: 180,
                    }}
                  >
                    Menghapus kategori tidak akan menghapus produk.
                    Produk terkait akan menjadi tanpa kategori.
                  </p>

                  <form action={deleteCategory}>
                    <input
                      type="hidden"
                      name="id"
                      value={category.id}
                    />

                    <button
                      type="submit"
                      className="btn outline"
                      style={{
                        color: '#a5322b',
                        borderColor: '#f0d4d1',
                      }}
                    >
                      <Trash2 size={16} />
                      Hapus
                    </button>
                  </form>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ======================================
          INFORMASI
      ====================================== */}

      <div
        className="notice"
        style={{
          marginTop: 24,
          lineHeight: 1.7,
        }}
      >
        <strong>Informasi kategori:</strong>
        <br />
        Kategori aktif akan ditampilkan pada website Gaming Store.
        Produk yang tidak memiliki kategori tetap tersimpan dan dapat
        dikelola melalui halaman Produk.
      </div>
    </div>
  );
}
