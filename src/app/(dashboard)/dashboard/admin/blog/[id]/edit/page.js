
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import {
  updateBlogPost,
  deleteBlogPost,
} from '@/lib/actions/blog';

import EditBlogCoverPicker from './edit-blog-cover-picker';

export const metadata = {
  title: 'Edit Artikel Blog',
};

const labelStyle = {
  display: 'block',
  marginBottom: 8,
  fontSize: 12,
  fontWeight: 700,
};

const inputStyle = {
  display: 'block',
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

const hintStyle = {
  margin: '7px 0 0',
  color: 'var(--muted)',
  fontSize: 11,
  lineHeight: 1.6,
};

function formatDate(date) {
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export default async function EditBlogPage({
  params,
  searchParams,
}) {
  const { id } = await params;
  const queryParams = await searchParams;

  if (!id || id === 'undefined') {
    notFound();
  }

  const errorMessage =
    typeof queryParams?.error === 'string'
      ? queryParams.error
      : '';

  // ========================================
  // AUTHENTICATION & AUTHORIZATION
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
  // LOAD ARTICLE
  // ========================================

  const { data: article, error: articleError } =
    await supabase
      .from('blog_posts')
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        cover_image,
        cover_credit,
        cover_credit_url,
        cover_unsplash_url,
        category_id,
        meta_title,
        meta_description,
        status,
        published_at,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .maybeSingle();

  if (articleError) {
    throw new Error(articleError.message);
  }

  if (!article) notFound();

  // ========================================
  // LOAD CATEGORIES
  // ========================================

  const { data: categories, error: categoryError } =
    await supabase
      .from('blog_categories')
      .select('id, name')
      .order('name', { ascending: true });

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>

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
          Edit Artikel
        </h1>

        <p
          className="muted"
          style={{ margin: 0, fontSize: 13 }}
        >
          Perbarui informasi dan konten artikel LinkUsaha.
        </p>
      </div>

      {/* ERROR */}

      {errorMessage && (
        <div
          className="notice error"
          style={{ marginBottom: 18 }}
        >
          {errorMessage}
        </div>
      )}

      {categoryError && (
        <div
          className="notice error"
          style={{ marginBottom: 18 }}
        >
          Kategori gagal dimuat: {categoryError.message}
        </div>
      )}

      {/* ARTICLE META */}

      <section
        className="panel"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          padding: 17,
          borderRadius: 13,
          marginBottom: 18,
        }}
      >
        <div>
          <div className="muted" style={{ fontSize: 10 }}>
            Dibuat
          </div>
          <strong style={{ fontSize: 12 }}>
            {formatDate(article.created_at)}
          </strong>
        </div>

        <div>
          <div className="muted" style={{ fontSize: 10 }}>
            Terakhir diperbarui
          </div>
          <strong style={{ fontSize: 12 }}>
            {formatDate(article.updated_at)}
          </strong>
        </div>

        <div>
          <div className="muted" style={{ fontSize: 10 }}>
            Terakhir diterbitkan
          </div>
          <strong style={{ fontSize: 12 }}>
            {formatDate(article.published_at)}
          </strong>
        </div>
      </section>

      {/* DELETE FORM - TERPISAH DARI FORM EDIT */}

      <form
        id="delete-blog-form"
        action={deleteBlogPost}
      >
        <input
          type="hidden"
          name="id"
          value={article.id}
        />
      </form>

      {/* MAIN EDIT FORM */}

      <form action={updateBlogPost}>
        <input
          type="hidden"
          name="id"
          value={article.id}
        />

        <div
          className="blog-editor-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 290px',
            gap: 20,
            alignItems: 'start',
          }}
        >

          {/* MAIN CONTENT */}

          <div style={{ display: 'grid', gap: 18 }}>

            {/* ARTICLE INFORMATION */}

            <section
              className="panel"
              style={{
                padding: 22,
                borderRadius: 15,
              }}
            >
              <h2
                style={{
                  fontSize: 15,
                  fontWeight: 750,
                  margin: '0 0 20px',
                }}
              >
                Informasi Artikel
              </h2>

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="title" style={labelStyle}>
                  Judul Artikel *
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  maxLength={180}
                  defaultValue={article.title}
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="slug" style={labelStyle}>
                  URL Slug
                </label>

                <input
                  id="slug"
                  name="slug"
                  type="text"
                  maxLength={200}
                  defaultValue={article.slug}
                  style={inputStyle}
                />

                <p style={hintStyle}>
                  URL artikel: /blog/{article.slug}
                </p>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="excerpt" style={labelStyle}>
                  Ringkasan Artikel
                </label>

                <textarea
                  id="excerpt"
                  name="excerpt"
                  rows={3}
                  maxLength={500}
                  defaultValue={article.excerpt || ''}
                  style={{
                    ...inputStyle,
                    padding: '12px 13px',
                    resize: 'vertical',
                    lineHeight: 1.6,
                  }}
                />
              </div>

              <div>
                <label htmlFor="content" style={labelStyle}>
                  Isi Artikel *
                </label>

                <textarea
                  id="content"
                  name="content"
                  rows={22}
                  required
                  maxLength={100000}
                  defaultValue={article.content || ''}
                  style={{
                    ...inputStyle,
                    padding: 14,
                    resize: 'vertical',
                    lineHeight: 1.8,
                    fontFamily: 'monospace',
                    fontSize: 13,
                  }}
                />

                <p style={hintStyle}>
                  Mendukung Markdown: # Judul, ## Subjudul,
                  **teks tebal**, dan daftar menggunakan tanda -.
                </p>
              </div>
            </section>

            {/* SEO */}

            <section
              className="panel"
              style={{
                padding: 22,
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
                Pengaturan SEO
              </h2>

              <p
                className="muted"
                style={{
                  fontSize: 12,
                  margin: '0 0 20px',
                }}
              >
                Informasi untuk mesin pencari.
              </p>

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="meta_title" style={labelStyle}>
                  SEO Title
                </label>

                <input
                  id="meta_title"
                  name="meta_title"
                  type="text"
                  maxLength={180}
                  defaultValue={article.meta_title || ''}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="meta_description"
                  style={labelStyle}
                >
                  SEO Description
                </label>

                <textarea
                  id="meta_description"
                  name="meta_description"
                  rows={3}
                  maxLength={320}
                  defaultValue={article.meta_description || ''}
                  style={{
                    ...inputStyle,
                    padding: '12px 13px',
                    resize: 'vertical',
                    lineHeight: 1.6,
                  }}
                />
              </div>
            </section>
          </div>

          {/* SIDEBAR */}

          <div style={{ display: 'grid', gap: 18 }}>

            {/* PUBLISH SETTINGS */}

            <section
              className="panel"
              style={{
                padding: 19,
                borderRadius: 15,
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 750,
                  margin: '0 0 17px',
                }}
              >
                Publikasi
              </h2>

              <label htmlFor="status" style={labelStyle}>
                Status Artikel
              </label>

              <select
                id="status"
                name="status"
                defaultValue={article.status}
                style={inputStyle}
              >
                <option value="draft">Draft</option>
                <option value="published">Terbit</option>
                <option value="archived">Arsip</option>
              </select>

              <div
                style={{
                  display: 'grid',
                  gap: 9,
                  marginTop: 20,
                }}
              >
                <button
                  type="submit"
                  style={{
                    minHeight: 43,
                    border: 0,
                    borderRadius: 9,
                    background: '#16845b',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 750,
                    cursor: 'pointer',
                  }}
                >
                  Simpan Perubahan
                </button>

                <Link
                  href="/dashboard/admin/blog"
                  style={{
                    minHeight: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--line)',
                    borderRadius: 9,
                    color: 'inherit',
                    fontSize: 12,
                    textDecoration: 'none',
                  }}
                >
                  Batal
                </Link>
              </div>
            </section>

            {/* CATEGORY */}

            <section
              className="panel"
              style={{
                padding: 19,
                borderRadius: 15,
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 750,
                  margin: '0 0 17px',
                }}
              >
                Kategori
              </h2>

              <label
                htmlFor="category_id"
                style={labelStyle}
              >
                Pilih Kategori
              </label>

              <select
                id="category_id"
                name="category_id"
                defaultValue={article.category_id || ''}
                style={inputStyle}
              >
                <option value="">Tanpa kategori</option>

                {(categories || []).map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </section>

            {/* COVER IMAGE */}

            <section
              className="panel"
              style={{
                padding: 19,
                borderRadius: 15,
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 750,
                  margin: '0 0 17px',
                }}
              >
                Gambar Cover
              </h2>

              <EditBlogCoverPicker
                title={article.title}
                excerpt={article.excerpt || ''}
                content={article.content || ''}
                initialImage={article.cover_image || ''}
                initialCredit={article.cover_credit || ''}
                initialCreditUrl={article.cover_credit_url || ''}
                initialUnsplashUrl={article.cover_unsplash_url || ''}
              />
            </section>

            {/* DELETE ARTICLE */}

            <section
              className="panel"
              style={{
                padding: 19,
                borderRadius: 15,
              }}
            >
              <h2
                style={{
                  fontSize: 14,
                  fontWeight: 750,
                  margin: '0 0 14px',
                }}
              >
                Hapus Artikel
              </h2>

              <button
                type="submit"
                form="delete-blog-form"
                style={{
                  width: '100%',
                  minHeight: 40,
                  border: '1px solid #fecaca',
                  borderRadius: 9,
                  background: '#fef2f2',
                  color: '#dc2626',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Hapus Artikel
              </button>
            </section>
          </div>
        </div>
      </form>

      <style>{`
        @media (max-width: 800px) {
          .blog-editor-layout {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}
