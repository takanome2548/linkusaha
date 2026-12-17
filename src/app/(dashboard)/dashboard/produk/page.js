
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import {
  saveProduct,
  deleteProduct,
  saveCategory,
  deleteCategory,
} from '@/lib/actions/products';

import { formatRupiah } from '@/lib/utils/format';

export const metadata = {
  title: 'Produk',
};

export default async function ProductsPage({ searchParams }) {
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

  // Deteksi template dari konfigurasi draft.
  const { data: websiteConfig } = await supabase
    .from('business_website_configs')
    .select('draft_config')
    .eq('business_id', business.id)
    .maybeSingle();

  const isGamingStore =
    websiteConfig?.draft_config?.design?.templateId === 'gaming-01';

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('business_id', business.id)
    .order('sort_order')
    .order('created_at');

  let categories = [];

  if (isGamingStore) {
    const { data } = await supabase
      .from('product_categories')
      .select('*')
      .eq('business_id', business.id)
      .order('sort_order')
      .order('created_at');

    categories = data || [];
  }

  const categoryMap = new Map(
    categories.map((category) => [category.id, category])
  );

  const categoryCounts = {};

  (products || []).forEach((product) => {
    if (product.category_id) {
      categoryCounts[product.category_id] =
        (categoryCounts[product.category_id] || 0) + 1;
    }
  });

  const imageUrl = (path) => {
    if (!path) return null;

    return supabase.storage
      .from('business-assets')
      .getPublicUrl(path).data.publicUrl;
  };

  const categoryOptions = categories.map((category) => ({
    ...category,
  }));

  return (
    <>
      <div className="dash-top">
        <div>
          <div className="eyebrow">Katalog usaha</div>
          <h1 style={{ fontSize: 30, margin: '7px 0' }}>
            Produk
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Tambahkan dan atur produk yang ingin ditampilkan.
          </p>
        </div>

        <span className="notice success">
          {products?.length || 0} produk
        </span>
      </div>

      {params?.error && (
        <div className="notice error" style={{ marginBottom: 16 }}>
          {params.error}
        </div>
      )}

      {params?.message && (
        <div className="notice success" style={{ marginBottom: 16 }}>
          {params.message}
        </div>
      )}

      {params?.category_error && (
        <div className="notice error" style={{ marginBottom: 16 }}>
          {params.category_error}
        </div>
      )}

      {params?.category_message && (
        <div className="notice success" style={{ marginBottom: 16 }}>
          {params.category_message}
        </div>
      )}

      {/* ================================== */}
      {/* KATEGORI GAMING */}
      {/* ================================== */}

      {isGamingStore && (
        <section
          className="panel"
          style={{ padding: 22, marginBottom: 22 }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <div>
              <div className="eyebrow">Gaming Store</div>
              <h2 style={{ fontSize: 20, margin: '5px 0' }}>
                Kategori Produk
              </h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Kelompokkan produk berdasarkan game atau layanan.
              </p>
            </div>

            <span className="notice success">
              {categories.length} kategori
            </span>
          </div>

          {/* Form tambah kategori */}

          <details style={{ marginBottom: 20 }}>
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                padding: '12px 14px',
                border: '1px solid var(--line)',
                borderRadius: 10,
              }}
            >
              + Tambah kategori baru
            </summary>

            <form
              action={saveCategory}
              style={{
                display: 'grid',
                gap: 12,
                paddingTop: 16,
              }}
            >
              <div className="grid-auto">
                <div className="field">
                  <label htmlFor="new-category-name">
                    Nama kategori *
                  </label>
                  <input
                    id="new-category-name"
                    name="name"
                    required
                    maxLength="80"
                    placeholder="Contoh: Mobile Legends"
                  />
                </div>

                <div className="field">
                  <label htmlFor="new-category-order">
                    Urutan tampil
                  </label>
                  <input
                    id="new-category-order"
                    name="sort_order"
                    type="number"
                    min="0"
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
                  maxLength="500"
                  placeholder="Deskripsi singkat kategori (opsional)"
                />
              </div>

              <label style={{ fontSize: 14 }}>
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked
                />{' '}
                Aktif
              </label>

              <button
                className="btn"
                type="submit"
                style={{ justifySelf: 'start' }}
              >
                Simpan kategori
              </button>
            </form>
          </details>

          {/* Daftar kategori */}

          {!categories.length ? (
            <div className="empty">
              Belum ada kategori. Tambahkan kategori pertama untuk
              mengelompokkan produk Gaming Store.
            </div>
          ) : (
            <div>
              {categories.map((category) => (
                <details
                  key={category.id}
                  style={{
                    borderTop: '1px solid var(--line)',
                    padding: '15px 0',
                  }}
                >
                  <summary
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                      listStyle: 'none',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>{category.name}</strong>

                      <div
                        className="muted"
                        style={{ fontSize: 13, marginTop: 4 }}
                      >
                        {categoryCounts[category.id] || 0} produk
                        {' · '}
                        {category.is_active ? 'Aktif' : 'Nonaktif'}
                      </div>
                    </div>

                    <span
                      className="muted"
                      style={{ fontSize: 12 }}
                    >
                      Edit⌄
                    </span>
                  </summary>

                  <form
                    action={saveCategory}
                    style={{
                      display: 'grid',
                      gap: 12,
                      padding: '16px 0 4px',
                    }}
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={category.id}
                    />

                    <div className="grid-auto">
                      <div className="field">
                        <label>Nama kategori</label>
                        <input
                          name="name"
                          defaultValue={category.name}
                          required
                          maxLength="80"
                        />
                      </div>

                      <div className="field">
                        <label>Urutan tampil</label>
                        <input
                          name="sort_order"
                          type="number"
                          min="0"
                          defaultValue={category.sort_order}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label>Deskripsi</label>
                      <textarea
                        name="description"
                        maxLength="500"
                        defaultValue={category.description || ''}
                      />
                    </div>

                    <label style={{ fontSize: 14 }}>
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={category.is_active}
                      />{' '}
                      Kategori aktif
                    </label>

                    <button className="btn" type="submit">
                      Simpan kategori
                    </button>
                  </form>

                  <form
                    action={deleteCategory}
                    style={{ marginTop: 10 }}
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={category.id}
                    />

                    <button
                      className="btn outline"
                      type="submit"
                      style={{ color: '#a5322b' }}
                    >
                      Hapus kategori
                    </button>
                  </form>
                </details>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================================== */}
      {/* TAMBAH PRODUK */}
      {/* ================================== */}

      <section
        className="panel"
        style={{ padding: 22, marginBottom: 22 }}
      >
        <h2 style={{ fontSize: 19, marginTop: 0 }}>
          Tambah produk
        </h2>

        <form
          action={saveProduct}
          style={{ display: 'grid', gap: 14 }}
        >
          <div className="grid-auto">
            <div className="field">
              <label htmlFor="name">
                Nama produk *
              </label>
              <input
                id="name"
                name="name"
                required
                maxLength="120"
                placeholder="Contoh: Diamond Mobile Legends"
              />
            </div>

            <div className="field">
              <label htmlFor="price">
                Harga (Rupiah) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="1"
                required
                placeholder="22000"
              />
            </div>

            <div className="field">
              <label htmlFor="sort_order">
                Urutan tampil
              </label>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                min="0"
                defaultValue="0"
              />
            </div>
          </div>

          {isGamingStore && (
            <div className="field">
              <label htmlFor="new-product-category">
                Kategori produk
              </label>

              <select
                id="new-product-category"
                name="category_id"
                defaultValue=""
              >
                <option value="">Tanpa kategori</option>

                {categoryOptions
                  .filter((category) => category.is_active)
                  .map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div className="field">
            <label htmlFor="description">
              Deskripsi
            </label>
            <textarea
              id="description"
              name="description"
              placeholder="Deskripsi singkat produk"
            />
          </div>

          <div className="field">
            <label htmlFor="image">
              Foto produk (JPG, PNG, WebP · maks. 5 MB)
            </label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
            />
          </div>

          <div
            style={{
              display: 'flex',
              gap: 18,
              flexWrap: 'wrap',
              fontSize: 14,
            }}
          >
            <label>
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
              />{' '}
              Tampilkan produk
            </label>

            <label>
              <input
                type="checkbox"
                name="is_available"
                defaultChecked
              />{' '}
              Tersedia
            </label>
          </div>

          <button
            className="btn"
            type="submit"
            style={{ justifySelf: 'start' }}
          >
            Tambah produk
          </button>
        </form>
      </section>

      {/* ================================== */}
      {/* DAFTAR PRODUK */}
      {/* ================================== */}

      <section
        className="panel"
        style={{ padding: '8px 22px' }}
      >
        <h2 style={{ fontSize: 19, margin: '16px 0' }}>
          Daftar produk
        </h2>

        {!products?.length ? (
          <div className="empty">
            Belum ada produk. Tambahkan produk pertamamu di atas.
          </div>
        ) : (
          products.map((product) => {
            const productCategory =
              categoryMap.get(product.category_id);

            return (
              <details
                key={product.id}
                style={{
                  borderBottom: '1px solid var(--line)',
                  padding: '15px 0',
                }}
              >
                <summary
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    cursor: 'pointer',
                    listStyle: 'none',
                  }}
                >
                  <div
                    className="product-thumb"
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {product.image_path ? (
                      <img
                        src={imageUrl(product.image_path)}
                        alt={product.name}
                        className="product-thumb"
                      />
                    ) : (
                      '📦'
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong>{product.name}</strong>

                    <div
                      className="muted"
                      style={{ fontSize: 13, marginTop: 4 }}
                    >
                      {formatRupiah(product.price)}
                      {' · '}
                      {product.is_active
                        ? 'Ditampilkan'
                        : 'Disembunyikan'}
                      {' · '}
                      {product.is_available
                        ? 'Tersedia'
                        : 'Habis'}
                    </div>

                    {isGamingStore && (
                      <div
                        className="muted"
                        style={{ fontSize: 12, marginTop: 3 }}
                      >
                        {productCategory
                          ? `Kategori: ${productCategory.name}`
                          : 'Tanpa kategori'}
                      </div>
                    )}
                  </div>

                  <span
                    className="muted"
                    style={{ fontSize: 12 }}
                  >
                    Edit⌄
                  </span>
                </summary>

                <form
                  action={saveProduct}
                  style={{
                    display: 'grid',
                    gap: 12,
                    padding: '18px 0 4px',
                  }}
                >
                  <input
                    type="hidden"
                    name="id"
                    value={product.id}
                  />

                  <div className="grid-auto">
                    <div className="field">
                      <label>Nama produk</label>
                      <input
                        name="name"
                        defaultValue={product.name}
                        required
                        maxLength="120"
                      />
                    </div>

                    <div className="field">
                      <label>Harga (Rupiah)</label>
                      <input
                        name="price"
                        type="number"
                        min="0"
                        step="1"
                        defaultValue={product.price}
                        required
                      />
                    </div>

                    <div className="field">
                      <label>Urutan tampil</label>
                      <input
                        name="sort_order"
                        type="number"
                        min="0"
                        defaultValue={product.sort_order}
                      />
                    </div>
                  </div>

                  {isGamingStore && (
                    <div className="field">
                      <label>Kategori produk</label>

                      <select
                        name="category_id"
                        defaultValue={product.category_id || ''}
                      >
                        <option value="">Tanpa kategori</option>

                        {categoryOptions.map((category) => (
                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                            {!category.is_active
                              ? ' (Nonaktif)'
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="field">
                    <label>Deskripsi</label>
                    <textarea
                      name="description"
                      defaultValue={product.description}
                    />
                  </div>

                  <div className="field">
                    <label>Ganti foto (opsional)</label>
                    <input
                      name="image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 18,
                      flexWrap: 'wrap',
                      fontSize: 14,
                    }}
                  >
                    <label>
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={product.is_active}
                      />{' '}
                      Tampilkan produk
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        name="is_available"
                        defaultChecked={product.is_available}
                      />{' '}
                      Tersedia
                    </label>
                  </div>

                  <button className="btn" type="submit">
                    Simpan perubahan
                  </button>
                </form>

                <form
                  action={deleteProduct}
                  style={{ marginTop: 12 }}
                >
                  <input
                    type="hidden"
                    name="id"
                    value={product.id}
                  />

                  <button
                    className="btn outline"
                    style={{ color: '#a5322b' }}
                    type="submit"
                  >
                    Hapus produk
                  </button>
                </form>
              </details>
            );
          })
        )}
      </section>
    </>
  );
}
