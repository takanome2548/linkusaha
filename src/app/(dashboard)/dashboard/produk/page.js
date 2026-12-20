import { redirect } from 'next/navigation';
import { Pencil, Trash2, Flame } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';

import {
  saveProduct,
  deleteProduct,
  saveCategory,
  deleteCategory,
} from '@/lib/actions/products';

import { formatRupiah } from '@/lib/utils/format';

import ProductForm from './ProductForm';
import CategoryImageUpload from './CategoryImageUpload';

export const metadata = {
  title: 'Produk',
};

const compactInput = {
  width: '100%',
  minHeight: 39,
  padding: '8px 11px',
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
  minHeight: 34,
  padding: '7px 12px',
  fontSize: 12,
  borderRadius: 8,
};

function Status({ active, children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '4px 8px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        background: active ? '#e9f7ef' : '#f1f2f3',
        color: active ? '#21834e' : '#737980',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: active ? '#2b9b5d' : '#969da4',
        }}
      />
      {children}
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
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div>
        {eyebrow && (
          <div className="eyebrow" style={{ fontSize: 10 }}>
            {eyebrow}
          </div>
        )}

        <h2 style={{ fontSize: 16, margin: '4px 0' }}>
          {title}
        </h2>

        {description && (
          <p
            className="muted"
            style={{
              fontSize: 12,
              margin: 0,
              lineHeight: 1.5,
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

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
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
    .select('id')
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
  // LOAD PRODUCTS
  // ==========================================

  const {
    data: products,
    error: productsError,
  } = await supabase
    .from('products')
    .select('*')
    .eq('business_id', business.id)
    .order('sort_order')
    .order('created_at');

  if (productsError) {
    console.error(
      'Gagal mengambil produk:',
      productsError
    );
  }

  const productList = products || [];

  // ==========================================
  // LOAD CATEGORIES - ALL BUSINESSES
  // ==========================================

  /**
   * Kategori merupakan fitur universal.
   *
   * Tidak membatasi kategori berdasarkan:
   * - templateId
   * - Gaming Store
   * - jenis produk
   */
  const {
    data: categoryData,
    error: categoryError,
  } = await supabase
    .from('product_categories')
    .select('*')
    .eq('business_id', business.id)
    .order('sort_order')
    .order('created_at');

  if (categoryError) {
    console.error(
      'Gagal mengambil kategori:',
      categoryError
    );
  }

  const categories = categoryData || [];

  // ==========================================
  // LOAD DENOMINATIONS & FORM FIELDS
  // ==========================================

  const productIds = productList.map(
    (product) => product.id
  );

  let denominations = [];
  let formFields = [];

  if (productIds.length > 0) {
    const [
      {
        data: denominationData,
        error: denominationError,
      },
      {
        data: fieldData,
        error: fieldError,
      },
    ] = await Promise.all([
      supabase
        .from('product_denominations')
        .select('*')
        .in('product_id', productIds)
        .order('sort_order')
        .order('created_at'),

      supabase
        .from('product_form_fields')
        .select('*')
        .in('product_id', productIds)
        .order('sort_order')
        .order('created_at'),
    ]);

    if (denominationError) {
      console.error(
        'Gagal mengambil nominal produk:',
        denominationError
      );
    }

    if (fieldError) {
      console.error(
        'Gagal mengambil field pelanggan:',
        fieldError
      );
    }

    denominations = denominationData || [];
    formFields = fieldData || [];
  }

  // ==========================================
  // GROUP DENOMINATIONS BY PRODUCT
  // ==========================================

  const denominationsMap = new Map();

  for (const item of denominations) {
    if (!denominationsMap.has(item.product_id)) {
      denominationsMap.set(item.product_id, []);
    }

    denominationsMap.get(item.product_id).push(item);
  }

  // ==========================================
  // GROUP FORM FIELDS BY PRODUCT
  // ==========================================

  const formFieldsMap = new Map();

  for (const item of formFields) {
    if (!formFieldsMap.has(item.product_id)) {
      formFieldsMap.set(item.product_id, []);
    }

    formFieldsMap.get(item.product_id).push(item);
  }

  // ==========================================
  // BUILD PRODUCTS WITH DETAILS
  // ==========================================

  const productsWithDetails = productList.map(
    (product) => ({
      ...product,

      denominations:
        denominationsMap.get(product.id) || [],

      form_fields:
        formFieldsMap.get(product.id) || [],
    })
  );

  // ==========================================
  // CATEGORY HELPERS
  // ==========================================

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category,
    ])
  );

  const categoryCounts = {};

  productList.forEach((product) => {
    if (product.category_id) {
      categoryCounts[product.category_id] =
        (categoryCounts[product.category_id] || 0) + 1;
    }
  });

  const categoryOptions = categories.map(
    (category) => ({
      ...category,
    })
  );

  // Kategori aktif digunakan pada form produk baru.
  // Form edit tetap menerima seluruh kategori agar produk
  // lama yang terhubung ke kategori nonaktif tetap terbaca.
  const activeCategoryOptions = categoryOptions.filter(
    (category) => category.is_active
  );

  // ==========================================
  // IMAGE URL
  // ==========================================

  const imageUrl = (path) => {
    if (!path) return null;

    return supabase.storage
      .from('business-assets')
      .getPublicUrl(path).data.publicUrl;
  };

  // ==========================================
  // PRODUCT STATISTICS
  // ==========================================

  const activeProducts = productList.filter(
    (product) => product.is_active
  ).length;

  const activeCategories = categories.filter(
    (category) => category.is_active
  ).length;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div style={{ display: 'grid', gap: 18 }}>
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
            Katalog usaha
          </div>

          <h1 style={{ fontSize: 22, margin: '5px 0' }}>
            Produk
          </h1>

          <p
            className="muted"
            style={{ fontSize: 12, margin: 0 }}
          >
            Kelola produk dan kategori yang ditampilkan di website usahamu.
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
          }}
        >
          {productList.length} produk
        </span>
      </div>

      {/* NOTIFIKASI */}

      {params?.error && (
        <div
          className="notice error"
          style={{ fontSize: 12 }}
        >
          {params.error}
        </div>
      )}

      {params?.message && (
        <div
          className="notice success"
          style={{ fontSize: 12 }}
        >
          {params.message}
        </div>
      )}

      {/* ==========================================
          CATEGORY MANAGEMENT - UNIVERSAL
      ========================================== */}

      <section
        className="panel"
        style={{
          padding: 18,
          display: 'grid',
          gap: 16,
        }}
      >
        <SectionHeading
          eyebrow="Katalog usaha"
          title="Kategori produk"
          description="Kelompokkan produk berdasarkan jenis, layanan, atau kebutuhan pelanggan."
          count={`${categories.length} kategori · ${activeCategories} aktif`}
        />

        {/* FORM TAMBAH KATEGORI */}

        <details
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
              padding: '12px 14px',
              cursor: 'pointer',
              listStyle: 'none',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 27,
                height: 27,
                borderRadius: 7,
                background: '#e9f6ed',
                color: '#25804a',
                fontSize: 17,
                fontWeight: 400,
              }}
            >
              +
            </span>

            <span style={{ flex: 1 }}>
              Tambah kategori baru

              <span
                className="muted"
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 400,
                  marginTop: 2,
                }}
              >
                Buat kelompok untuk produk sejenis.
              </span>
            </span>

            <span
              className="muted"
              style={{ fontSize: 11 }}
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
            <form
              action={saveCategory}
              style={{
                display: 'grid',
                gap: 12,
              }}
            >
              <div className="grid-auto">
                <div className="field">
                  <label
                    htmlFor="new-category-name"
                    style={compactLabel}
                  >
                    Nama kategori *
                  </label>

                  <input
                    id="new-category-name"
                    name="name"
                    style={compactInput}
                    required
                    maxLength={80}
                    placeholder="Contoh: Makanan, Minuman, Pakaian"
                  />
                </div>

                <div className="field">
                  <label
                    htmlFor="new-category-order"
                    style={compactLabel}
                  >
                    Urutan tampil
                  </label>

                  <input
                    id="new-category-order"
                    name="sort_order"
                    type="number"
                    min="0"
                    defaultValue="0"
                    style={compactInput}
                  />
                </div>
              </div>

              {/* UPLOAD FOTO KATEGORI BARU */}

              <div className="field">
                <label
                  style={compactLabel}
                >
                  Foto kategori
                </label>

                <CategoryImageUpload
                  id="new-category-image"
                  name="image"
                  helperText="JPG, PNG atau WebP. Maksimal 5 MB. Foto akan ditampilkan pada daftar kategori."
                />
              </div>

              <div className="field">
                <label
                  htmlFor="new-category-description"
                  style={compactLabel}
                >
                  Deskripsi kategori (opsional)
                </label>

                <textarea
                  id="new-category-description"
                  name="description"
                  maxLength={500}
                  rows={2}
                  style={{
                    ...compactInput,
                    minHeight: 65,
                    resize: 'vertical',
                  }}
                  placeholder="Tuliskan deskripsi singkat kategori..."
                />
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: 12,
                }}
              >
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked
                />
                Kategori langsung diaktifkan
              </label>

              <div>
                <button
                  className="btn"
                  type="submit"
                  style={compactButton}
                >
                  Simpan kategori
                </button>
              </div>
            </form>
          </div>
        </details>

        {/* DAFTAR KATEGORI */}

        <div style={{ display: 'grid', gap: 9 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong style={{ fontSize: 12 }}>
              Daftar kategori
            </strong>

            <span
              className="muted"
              style={{ fontSize: 11 }}
            >
              {categories.length} kategori
            </span>
          </div>

          {!categories.length ? (
            <div
              className="empty"
              style={{
                padding: 18,
                fontSize: 12,
              }}
            >
              Belum ada kategori. Tambahkan kategori pertama untuk mengelompokkan produk usahamu.
            </div>
          ) : (
            categories.map((category) => {
              const categoryImage = imageUrl(
                category.image_path
              );

              return (
                <details
                  key={category.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 9,
                    overflow: 'hidden',
                    background: '#fff',
                  }}
                >
                  <summary
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '11px 12px',
                      cursor: 'pointer',
                      listStyle: 'none',
                    }}
                  >
                    {/* THUMBNAIL KATEGORI */}

                    <div
                      style={{
                        width: 48,
                        height: 48,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 9,
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: '#f0f7f2',
                        color: '#388255',
                        fontSize: 18,
                        border: '1px solid #edf0ed',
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
                        '▦'
                      )}
                    </div>

                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      <strong style={{ fontSize: 12 }}>
                        {category.name}
                      </strong>

                      <div
                        className="muted"
                        style={{
                          fontSize: 11,
                          marginTop: 3,
                        }}
                      >
                        {categoryCounts[category.id] || 0} produk
                        {' · '}
                        Urutan {category.sort_order ?? 0}
                      </div>
                    </div>

                    <Status active={category.is_active}>
                      {category.is_active
                        ? 'Aktif'
                        : 'Nonaktif'}
                    </Status>

                    <span
                      className="muted"
                      style={{
                        fontSize: 11,
                        marginLeft: 3,
                      }}
                    >
                      Edit⌄
                    </span>
                  </summary>

                  <div
                    style={{
                      borderTop: '1px solid var(--line)',
                      padding: 13,
                      background: '#fcfdfc',
                    }}
                  >
                    <form
                      action={saveCategory}
                      style={{
                        display: 'grid',
                        gap: 11,
                      }}
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />

                      <div className="grid-auto">
                        <div className="field">
                          <label style={compactLabel}>
                            Nama kategori
                          </label>

                          <input
                            name="name"
                            defaultValue={category.name}
                            required
                            maxLength={80}
                            style={compactInput}
                          />
                        </div>

                        <div className="field">
                          <label style={compactLabel}>
                            Urutan tampil
                          </label>

                          <input
                            name="sort_order"
                            type="number"
                            min="0"
                            defaultValue={
                              category.sort_order ?? 0
                            }
                            style={compactInput}
                          />
                        </div>
                      </div>

                      {/* GANTI FOTO KATEGORI */}

                      <div className="field">
                        <label style={compactLabel}>
                          Foto kategori
                        </label>

                        <CategoryImageUpload
                          id={`category-image-${category.id}`}
                          name="image"
                          existingImageUrl={categoryImage}
                          helperText="JPG, PNG atau WebP. Maksimal 5 MB. Pilih foto baru jika ingin mengganti foto yang sekarang."
                        />
                      </div>

                      <div className="field">
                        <label style={compactLabel}>
                          Deskripsi
                        </label>

                        <textarea
                          name="description"
                          maxLength={500}
                          rows={2}
                          defaultValue={
                            category.description || ''
                          }
                          style={{
                            ...compactInput,
                            minHeight: 60,
                            resize: 'vertical',
                          }}
                        />
                      </div>

                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                          fontSize: 12,
                        }}
                      >
                        <input
                          type="checkbox"
                          name="is_active"
                          defaultChecked={category.is_active}
                        />
                        Kategori aktif
                      </label>

                      <div>
                        <button
                          className="btn"
                          type="submit"
                          style={compactButton}
                        >
                          Simpan perubahan
                        </button>
                      </div>
                    </form>

                    <form
                      action={deleteCategory}
                      style={{
                        marginTop: 10,
                        paddingTop: 10,
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />

                      <button
                        className="btn outline"
                        type="submit"
                        style={{
                          ...compactButton,
                          color: '#a5322b',
                        }}
                      >
                        Hapus kategori
                      </button>
                    </form>
                  </div>
                </details>
              );
            })
          )}
        </div>
      </section>
            {/* ==========================================
          TAMBAH PRODUK
      ========================================== */}

      <section
        className="panel"
        style={{
          padding: 18,
          display: 'grid',
          gap: 14,
        }}
      >
        <SectionHeading
          eyebrow="Katalog"
          title="Tambah produk"
          description="Masukkan informasi produk yang ingin ditampilkan."
        />

        <ProductForm
          action={saveProduct}
          categories={activeCategoryOptions}
        />
      </section>

      {/* ==========================================
          DAFTAR PRODUK
      ========================================== */}

      <section
        className="panel"
        style={{
          padding: 18,
          display: 'grid',
          gap: 14,
        }}
      >
        <SectionHeading
          eyebrow="Manajemen katalog"
          title="Daftar produk"
          description="Lihat, edit, dan atur produk yang sudah dibuat."
          count={`${activeProducts} aktif · ${productList.length} total`}
        />

        {!productsWithDetails.length ? (
          <div
            className="empty"
            style={{
              padding: 22,
              fontSize: 12,
            }}
          >
            <div
              style={{
                fontSize: 22,
                marginBottom: 7,
              }}
            >
              📦
            </div>

            <strong
              style={{
                display: 'block',
                marginBottom: 4,
              }}
            >
              Belum ada produk
            </strong>

            Tambahkan produk pertama melalui form di atas.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 9 }}>
            {productsWithDetails.map((product) => {
              const productCategory = categoryMap.get(
                product.category_id
              );

              const isDenomination =
                product.product_type === 'denomination';

              const isFeatured =
                product.is_featured === true;

              const activeDenominations =
                product.denominations.filter(
                  (item) => item.is_active
                );

              const availableDenominations =
                activeDenominations.filter(
                  (item) => item.is_available
                );

              const minPrice = activeDenominations.length
                ? Math.min(
                    ...activeDenominations.map(
                      (item) => Number(item.price)
                    )
                  )
                : null;

              const maxPrice = activeDenominations.length
                ? Math.max(
                    ...activeDenominations.map(
                      (item) => Number(item.price)
                    )
                  )
                : null;

              return (
                <div
                  key={product.id}
                  style={{
                    position: 'relative',
                    border: '1px solid var(--line)',
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: '#fff',
                  }}
                >
                  <details>
                    {/* RINGKASAN PRODUK */}

                    <summary
                      style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 12,
                        paddingRight: 90,
                        cursor: 'pointer',
                        listStyle: 'none',
                        minHeight: 78,
                      }}
                    >
                      {/* FOTO PRODUK */}

                      <div
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 9,
                          overflow: 'hidden',
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                          background: '#f2f5f3',
                          border: '1px solid #edf0ed',
                          color: '#8b9690',
                          fontSize: 20,
                        }}
                      >
                        {product.image_path ? (
                          <img
                            src={imageUrl(product.image_path)}
                            alt={product.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          '📦'
                        )}
                      </div>

                      {/* INFORMASI PRODUK */}

                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: 'grid',
                          gap: 5,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 7,
                            minWidth: 0,
                          }}
                        >
                          <strong
                            style={{
                              fontSize: 13,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '100%',
                            }}
                          >
                            {product.name}
                          </strong>

                          {isFeatured && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 7px',
                                borderRadius: 5,
                                background: '#fff0e9',
                                color: '#e34c28',
                                fontSize: 9,
                                fontWeight: 800,
                                letterSpacing: '.3px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <Flame
                                size={11}
                                fill="currentColor"
                              />
                              HOT PRODUCT
                            </span>
                          )}
                        </div>

                        <div
                          className="muted"
                          style={{
                            fontSize: 11,
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px 8px',
                          }}
                        >
                          <span>
                            {isDenomination
                              ? `${activeDenominations.length} nominal`
                              : 'Produk biasa'}
                          </span>

                          <span>·</span>

                          <span>
                            {productCategory?.name ||
                              'Tanpa kategori'}
                          </span>
                        </div>

                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: 'var(--text)',
                          }}
                        >
                          {isDenomination ? (
                            minPrice !== null ? (
                              minPrice === maxPrice ? (
                                formatRupiah(minPrice)
                              ) : (
                                <>
                                  {formatRupiah(minPrice)}
                                  {' – '}
                                  {formatRupiah(maxPrice)}
                                </>
                              )
                            ) : (
                              <span className="muted">
                                Belum ada nominal aktif
                              </span>
                            )
                          ) : (
                            formatRupiah(product.price)
                          )}
                        </div>
                      </div>

                      {/* STATUS */}

                      <div
                        style={{
                          display: 'grid',
                          justifyItems: 'end',
                          gap: 5,
                          flexShrink: 0,
                        }}
                      >
                        <Status active={product.is_active}>
                          {product.is_active
                            ? 'Aktif'
                            : 'Nonaktif'}
                        </Status>

                        <Status active={product.is_available}>
                          {product.is_available
                            ? 'Tersedia'
                            : 'Habis'}
                        </Status>
                      </div>

                      {/* IKON EDIT */}

                      <span
                        title="Edit produk"
                        style={{
                          position: 'absolute',
                          right: 49,
                          top: 24,
                          width: 30,
                          height: 30,
                          borderRadius: 7,
                          display: 'grid',
                          placeItems: 'center',
                          background: '#eef6ff',
                          color: '#3478b8',
                          pointerEvents: 'none',
                        }}
                      >
                        <Pencil size={15} />
                      </span>
                    </summary>

                    {/* FORM EDIT */}

                    <div
                      style={{
                        borderTop: '1px solid var(--line)',
                        padding: 14,
                        background: '#fcfdfc',
                        display: 'grid',
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 7,
                        }}
                      >
                        <span
                          style={{
                            padding: '5px 8px',
                            borderRadius: 6,
                            background: '#f0f3f1',
                            fontSize: 11,
                            color: '#606b64',
                          }}
                        >
                          {isDenomination
                            ? 'Produk denominasi'
                            : 'Produk reguler'}
                        </span>

                        <span
                          style={{
                            padding: '5px 8px',
                            borderRadius: 6,
                            background: '#eef8f1',
                            color: '#287c4c',
                            fontSize: 11,
                          }}
                        >
                          {productCategory?.name ||
                            'Tanpa kategori'}
                        </span>

                        {isFeatured && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '5px 8px',
                              borderRadius: 6,
                              background: '#fff0e9',
                              color: '#e34c28',
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            <Flame
                              size={12}
                              fill="currentColor"
                            />
                            Produk unggulan
                          </span>
                        )}

                        {isDenomination && (
                          <>
                            <span
                              style={{
                                padding: '5px 8px',
                                borderRadius: 6,
                                background: '#eef6ff',
                                color: '#356d9f',
                                fontSize: 11,
                              }}
                            >
                              {availableDenominations.length} nominal tersedia
                            </span>

                            {product.form_fields.length > 0 && (
                              <span
                                style={{
                                  padding: '5px 8px',
                                  borderRadius: 6,
                                  background: '#f5efff',
                                  color: '#7751a5',
                                  fontSize: 11,
                                }}
                              >
                                {product.form_fields.length} input pelanggan
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <ProductForm
                        action={saveProduct}
                        product={product}
                        categories={categoryOptions}
                        submitLabel="Simpan perubahan"
                      />
                    </div>
                  </details>

                  {/* IKON HAPUS */}

                  <form
                    action={deleteProduct}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: 24,
                      zIndex: 2,
                    }}
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={product.id}
                    />

                    <button
                      type="submit"
                      title="Hapus produk"
                      aria-label={`Hapus produk ${product.name}`}
                      className="btn outline"
                      style={{
                        width: 30,
                        height: 30,
                        minHeight: 30,
                        padding: 0,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 7,
                        color: '#c04444',
                        background: '#fff3f2',
                        border: '1px solid #f3d9d7',
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}