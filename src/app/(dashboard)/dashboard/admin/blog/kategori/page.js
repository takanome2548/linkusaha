
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import {
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
} from '@/lib/actions/blog-categories';

export const metadata = {
  title: 'Kategori Blog',
  description: 'Kelola kategori artikel blog LinkUsaha.',
};

const inputStyle = {
  width: '100%',
  minHeight: 42,
  boxSizing: 'border-box',
  padding: '0 13px',
  border: '1px solid var(--line)',
  borderRadius: 9,
  background: 'var(--panel)',
  color: 'inherit',
  fontSize: 13,
  outline: 'none',
};

const labelStyle = {
  display: 'block',
  marginBottom: 8,
  fontSize: 12,
  fontWeight: 700,
};

const buttonStyle = {
  minHeight: 40,
  padding: '0 16px',
  border: 0,
  borderRadius: 9,
  background: '#16845b',
  color: '#fff',
  fontSize: 12,
  fontWeight: 750,
  cursor: 'pointer',
};

export default async function BlogCategoriesPage({
  searchParams,
}) {
  const params = await searchParams;

  const editId =
    typeof params?.edit === 'string'
      ? params.edit
      : '';

  const errorMessage =
    typeof params?.error === 'string'
      ? params.error
      : '';

  const successMessage =
    typeof params?.success === 'string'
      ? params.success
      : '';

  // ========================================
  // AUTHENTICATION
  // ========================================

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  // ========================================
  // LOAD CATEGORIES
  // ========================================

  const { data: categories, error: categoriesError } =
    await supabase
      .from('blog_categories')
      .select('id, name, slug, description, created_at')
      .order('name', { ascending: true });

  if (categoriesError) {
    throw new Error(categoriesError.message);
  }

  // ========================================
  // SELECT EDIT CATEGORY
  // ========================================

  const editingCategory = editId
    ? categories?.find((category) => category.id === editId)
    : null;

  if (editId && !editingCategory) {
    // ID tidak ditemukan, tampilkan daftar kategori.
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>

      {/* HEADER */}

      <div style={{ marginBottom: 25 }}>
        <Link
          href="/dashboard/admin/blog"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 15,
            color: 'var(--muted)',
            fontSize: 12,
            textDecoration: 'none',
          }}
        >
          ← Kembali ke Manajemen Blog
        </Link>

        <div className="eyebrow">KONTEN PLATFORM</div>

        <h1
          style={{
            fontSize: 27,
            fontWeight: 750,
            letterSpacing: '-0.7px',
            margin: '7px 0',
          }}
        >
          Kategori Blog
        </h1>

        <p
          className="muted"
          style={{
            margin: 0,
            fontSize: 13,
          }}
        >
          Kelola kategori untuk mengelompokkan artikel LinkUsaha.
        </p>
      </div>

      {/* NOTIFICATIONS */}

      {errorMessage && (
        <div
          className="notice error"
          style={{ marginBottom: 18 }}
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          style={{
            padding: '12px 15px',
            marginBottom: 18,
            borderRadius: 10,
            background: '#ecfdf5',
            border: '1px solid #bbf7d0',
            color: '#166534',
            fontSize: 12,
          }}
        >
          {successMessage}
        </div>
      )}

      {/* SUMMARY */}

      <div
        className="panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: 18,
          borderRadius: 13,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            width: 43,
            height: 43,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 11,
            background: '#eaf5ef',
            color: '#16845b',
            fontSize: 21,
          }}
        >
          #
        </div>

        <div>
          <div
            className="muted"
            style={{ fontSize: 11 }}
          >
            Total Kategori
          </div>

          <strong style={{ fontSize: 22 }}>
            {categories?.length || 0}
          </strong>
        </div>
      </div>

      {/* MAIN LAYOUT */}

      <div
        className="blog-category-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 330px',
          gap: 20,
          alignItems: 'start',
        }}
      >

        {/* CATEGORY LIST */}

        <section
          className="panel"
          style={{
            padding: 20,
            borderRadius: 15,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: 15,
                  fontWeight: 750,
                  margin: 0,
                }}
              >
                Daftar Kategori
              </h2>

              <p
                className="muted"
                style={{
                  fontSize: 11,
                  margin: '5px 0 0',
                }}
              >
                Semua kategori artikel yang tersedia.
              </p>
            </div>

            <span
              style={{
                padding: '5px 9px',
                borderRadius: 20,
                background: 'var(--surface, #f3f5f4)',
                color: 'var(--muted)',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {categories?.length || 0} kategori
            </span>
          </div>

          {categories?.length ? (
            <div style={{ display: 'grid', gap: 0 }}>
              {categories.map((category) => (
                <div
                  key={category.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 15,
                    padding: '15px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 750,
                        marginBottom: 5,
                      }}
                    >
                      {category.name}
                    </div>

                    <div
                      className="muted"
                      style={{
                        fontSize: 11,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      /{category.slug}
                    </div>

                    {category.description && (
                      <p
                        className="muted"
                        style={{
                          fontSize: 11,
                          lineHeight: 1.6,
                          margin: '6px 0 0',
                        }}
                      >
                        {category.description}
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      flexShrink: 0,
                    }}
                  >
                    <Link
                      href={`/dashboard/admin/blog/kategori?edit=${category.id}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 33,
                        padding: '0 10px',
                        border: '1px solid var(--line)',
                        borderRadius: 8,
                        color: 'inherit',
                        fontSize: 11,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      Edit
                    </Link>

                    <form action={deleteBlogCategory}>
                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />

                      <button
                        type="submit"
                        style={{
                          minHeight: 33,
                          padding: '0 10px',
                          border: '1px solid #fecaca',
                          borderRadius: 8,
                          background: '#fef2f2',
                          color: '#dc2626',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: '35px 15px',
                textAlign: 'center',
                borderTop: '1px solid var(--line)',
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 10 }}>
                #
              </div>

              <strong style={{ fontSize: 13 }}>
                Belum ada kategori
              </strong>

              <p
                className="muted"
                style={{
                  fontSize: 11,
                  margin: '7px 0 0',
                }}
              >
                Tambahkan kategori pertama untuk artikel blog.
              </p>
            </div>
          )}
        </section>

        {/* ADD / EDIT FORM */}

        <section
          className="panel"
          style={{
            padding: 20,
            borderRadius: 15,
          }}
        >
          <h2
            style={{
              fontSize: 15,
              fontWeight: 750,
              margin: '0 0 6px',
            }}
          >
            {editingCategory
              ? 'Edit Kategori'
              : 'Tambah Kategori'}
          </h2>

          <p
            className="muted"
            style={{
              fontSize: 11,
              lineHeight: 1.6,
              margin: '0 0 20px',
            }}
          >
            {editingCategory
              ? 'Perbarui informasi kategori yang dipilih.'
              : 'Buat kategori baru untuk mengelompokkan artikel.'}
          </p>

          <form
            action={
              editingCategory
                ? updateBlogCategory
                : createBlogCategory
            }
          >
            {editingCategory && (
              <input
                type="hidden"
                name="id"
                value={editingCategory.id}
              />
            )}

            <div style={{ marginBottom: 17 }}>
              <label
                htmlFor="category-name"
                style={labelStyle}
              >
                Nama Kategori *
              </label>

              <input
                id="category-name"
                name="name"
                type="text"
                required
                maxLength={100}
                defaultValue={editingCategory?.name || ''}
                placeholder="Contoh: Tips Bisnis"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 17 }}>
              <label
                htmlFor="category-slug"
                style={labelStyle}
              >
                Slug
              </label>

              <input
                id="category-slug"
                name="slug"
                type="text"
                maxLength={180}
                defaultValue={editingCategory?.slug || ''}
                placeholder="tips-bisnis"
                style={inputStyle}
              />

              <p
                className="muted"
                style={{
                  fontSize: 10,
                  lineHeight: 1.6,
                  margin: '6px 0 0',
                }}
              >
                Boleh dikosongkan. Slug akan dibuat otomatis
                dari nama kategori.
              </p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label
                htmlFor="category-description"
                style={labelStyle}
              >
                Deskripsi
              </label>

              <textarea
                id="category-description"
                name="description"
                rows={4}
                maxLength={500}
                defaultValue={
                  editingCategory?.description || ''
                }
                placeholder="Deskripsi singkat kategori..."
                style={{
                  ...inputStyle,
                  padding: 12,
                  resize: 'vertical',
                  lineHeight: 1.6,
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                ...buttonStyle,
                width: '100%',
              }}
            >
              {editingCategory
                ? 'Simpan Perubahan'
                : 'Tambah Kategori'}
            </button>

            {editingCategory && (
              <Link
                href="/dashboard/admin/blog/kategori"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 39,
                  marginTop: 9,
                  border: '1px solid var(--line)',
                  borderRadius: 9,
                  color: 'inherit',
                  fontSize: 12,
                  textDecoration: 'none',
                }}
              >
                Batal Edit
              </Link>
            )}
          </form>
        </section>
      </div>

      <style>{`
        @media (max-width: 850px) {
          .blog-category-layout {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}
