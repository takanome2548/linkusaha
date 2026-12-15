
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

import { deleteBlogPost } from '@/lib/actions/blog';

export const metadata = {
  title: 'Manajemen Blog',
  description:
    'Kelola artikel, kategori, dan konten edukasi LinkUsaha.',
};

// ========================================
// DEFAULT COVER IMAGE
// ========================================

const DEFAULT_BLOG_COVER = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e8f5ee"/>
        <stop offset="100%" stop-color="#d1eadc"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#bg)"/>
    <circle cx="490" cy="75" r="110" fill="#16845b" opacity=".08"/>
    <circle cx="80" cy="350" r="140" fill="#16845b" opacity=".08"/>
    <rect x="205" y="105" width="190" height="145" rx="18" fill="#ffffff" opacity=".9"/>
    <rect x="230" y="135" width="140" height="12" rx="6" fill="#16845b" opacity=".8"/>
    <rect x="230" y="165" width="110" height="9" rx="4" fill="#9abdaa"/>
    <rect x="230" y="187" width="125" height="9" rx="4" fill="#9abdaa"/>
    <rect x="230" y="209" width="75" height="9" rx="4" fill="#9abdaa"/>
    <text x="300" y="300" font-family="Arial, sans-serif" font-size="30" font-weight="bold" text-anchor="middle" fill="#16845b">LinkUsaha</text>
    <text x="300" y="330" font-family="Arial, sans-serif" font-size="15" text-anchor="middle" fill="#527665">Blog &amp; Inspirasi Usaha</text>
  </svg>
`)}`;

function formatDate(date) {
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

function getStatus(status) {
  const statuses = {
    published: {
      label: 'Terbit',
      color: '#15803d',
      background: '#dcfce7',
    },
    draft: {
      label: 'Draft',
      color: '#a16207',
      background: '#fef9c3',
    },
    archived: {
      label: 'Arsip',
      color: '#64748b',
      background: '#f1f5f9',
    },
  };

  return statuses[status] || statuses.draft;
}

function StatusBadge({ status }) {
  const item = getStatus(status);

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '5px 10px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        color: item.color,
        background: item.background,
        whiteSpace: 'nowrap',
      }}
    >
      {item.label}
    </span>
  );
}

export default async function AdminBlogPage({ searchParams }) {
  const params = await searchParams;

  const keyword =
    typeof params?.q === 'string' ? params.q.trim() : '';

  const selectedStatus =
    ['draft', 'published', 'archived'].includes(params?.status)
      ? params.status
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
  // FETCH BLOG DATA
  // ========================================

  const admin = createAdminClient();

  let query = admin
    .from('blog_posts')
    .select(`
      id,
      title,
      slug,
      excerpt,
      cover_image,
      status,
      published_at,
      created_at,
      updated_at,
      blog_categories (
        name
      )
    `)
    .order('created_at', { ascending: false });

  if (keyword) {
    query = query.ilike('title', `%${keyword}%`);
  }

  if (selectedStatus) {
    query = query.eq('status', selectedStatus);
  }

  const { data: posts, error } = await query;

  const articles = posts || [];

  const totalArticles = articles.length;

  const totalPublished = articles.filter(
    (item) => item.status === 'published'
  ).length;

  const totalDraft = articles.filter(
    (item) => item.status === 'draft'
  ).length;

  const totalArchived = articles.filter(
    (item) => item.status === 'archived'
  ).length;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>

      {/* HEADER */}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 25,
        }}
      >
        <div>
          <div className="eyebrow">KONTEN PLATFORM</div>

          <h1
            style={{
              fontSize: 28,
              fontWeight: 750,
              letterSpacing: '-0.7px',
              margin: '7px 0',
            }}
          >
            Manajemen Blog
          </h1>

          <p className="muted" style={{ margin: 0 }}>
            Kelola artikel, informasi, dan konten edukasi LinkUsaha.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            flexWrap: 'wrap',
          }}
        >
          <Link
            href="/dashboard/admin/blog/kategori"
            style={{
              minHeight: 43,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 15px',
              border: '1px solid var(--line)',
              borderRadius: 10,
              color: 'inherit',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Kelola Kategori
          </Link>

          <Link
            href="/dashboard/admin/blog/tambah"
            style={{
              minHeight: 43,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '0 17px',
              borderRadius: 10,
              background: '#16845b',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
            Tulis Artikel
          </Link>
        </div>
      </div>

      {/* STATISTICS */}

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 13,
          marginBottom: 22,
        }}
      >
        {[
          {
            label: 'Artikel ditemukan',
            value: totalArticles,
            color: '#2563eb',
            background: '#eff6ff',
            icon: '📝',
          },
          {
            label: 'Sudah terbit',
            value: totalPublished,
            color: '#15803d',
            background: '#f0fdf4',
            icon: '🌐',
          },
          {
            label: 'Draft',
            value: totalDraft,
            color: '#a16207',
            background: '#fffbeb',
            icon: '📄',
          },
          {
            label: 'Diarsipkan',
            value: totalArchived,
            color: '#64748b',
            background: '#f8fafc',
            icon: '📁',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="panel"
            style={{
              padding: 17,
              borderRadius: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                minWidth: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 11,
                background: stat.background,
                fontSize: 19,
              }}
            >
              {stat.icon}
            </div>

            <div>
              <div className="muted" style={{ fontSize: 11 }}>
                {stat.label}
              </div>

              <strong
                style={{
                  display: 'block',
                  marginTop: 3,
                  fontSize: 23,
                  color: stat.color,
                }}
              >
                {stat.value}
              </strong>
            </div>
          </div>
        ))}
      </section>

      {/* ERROR */}

      {error && (
        <div
          className="notice error"
          style={{ marginBottom: 18 }}
        >
          Gagal memuat artikel: {error.message}
        </div>
      )}

      {/* ARTICLE LIST */}

      <section
        className="panel"
        style={{
          padding: 20,
          borderRadius: 16,
        }}
      >
        {/* FILTER */}

        <form
          method="GET"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          <input
            type="search"
            name="q"
            defaultValue={keyword}
            placeholder="Cari judul artikel..."
            style={{
              flex: '1 1 220px',
              minWidth: 0,
              minHeight: 42,
              padding: '0 13px',
              border: '1px solid var(--line)',
              borderRadius: 9,
              background: 'var(--panel)',
              color: 'inherit',
              fontSize: 13,
            }}
          />

          <select
            name="status"
            defaultValue={selectedStatus}
            style={{
              minHeight: 42,
              minWidth: 145,
              padding: '0 12px',
              border: '1px solid var(--line)',
              borderRadius: 9,
              background: 'var(--panel)',
              color: 'inherit',
              fontSize: 13,
            }}
          >
            <option value="">Semua status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draft</option>
            <option value="archived">Arsip</option>
          </select>

          <button
            type="submit"
            style={{
              minHeight: 42,
              padding: '0 17px',
              border: 0,
              borderRadius: 9,
              background: '#16845b',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Cari
          </button>

          {(keyword || selectedStatus) && (
            <Link
              href="/dashboard/admin/blog"
              style={{
                fontSize: 12,
                color: 'var(--muted)',
                textDecoration: 'none',
                padding: 8,
              }}
            >
              Reset
            </Link>
          )}
        </form>

        {/* TABLE */}

        {articles.length === 0 ? (
          <div
            style={{
              padding: '55px 20px',
              textAlign: 'center',
              borderTop: '1px solid var(--line)',
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>
              📝
            </div>

            <h3 style={{ fontSize: 16, margin: '0 0 7px' }}>
              {keyword || selectedStatus
                ? 'Artikel tidak ditemukan'
                : 'Belum ada artikel'}
            </h3>

            <p
              className="muted"
              style={{
                fontSize: 13,
                margin: '0 auto 18px',
                maxWidth: 340,
              }}
            >
              {keyword || selectedStatus
                ? 'Coba ubah kata kunci atau filter pencarian.'
                : 'Mulai buat artikel pertama untuk blog LinkUsaha.'}
            </p>

            {!keyword && !selectedStatus && (
              <Link
                href="/dashboard/admin/blog/tambah"
                style={{
                  color: '#16845b',
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                + Tulis artikel pertama
              </Link>
            )}
          </div>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                minWidth: 790,
                borderCollapse: 'collapse',
                fontSize: 13,
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderTop: '1px solid var(--line)',
                    borderBottom: '1px solid var(--line)',
                  }}
                >
                  {[
                    'Cover',
                    'Artikel',
                    'Kategori',
                    'Status',
                    'Tanggal',
                    'Aksi',
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: '13px 10px',
                        color: 'var(--muted)',
                        fontSize: 11,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {articles.map((article) => (
                  <tr
                    key={article.id}
                    style={{
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    {/* COVER IMAGE */}

                    <td style={{ padding: '12px 10px' }}>
                      <img
                        src={article.cover_image || DEFAULT_BLOG_COVER}
                        alt={`Cover ${article.title}`}
                        loading="lazy"
                        style={{
                          display: 'block',
                          width: 100,
                          height: 68,
                          objectFit: 'cover',
                          borderRadius: 9,
                          border: '1px solid var(--line)',
                          background: '#e8f5ee',
                        }}
                      />
                    </td>

                    {/* ARTICLE */}

                    <td style={{ padding: '15px 10px' }}>
                      <strong
                        style={{
                          display: 'block',
                          maxWidth: 280,
                          overflowWrap: 'anywhere',
                          fontSize: 13,
                        }}
                      >
                        {article.title}
                      </strong>

                      <span
                        className="muted"
                        style={{
                          display: 'block',
                          marginTop: 5,
                          fontSize: 11,
                        }}
                      >
                        /blog/{article.slug}
                      </span>
                    </td>

                    {/* CATEGORY */}

                    <td
                      style={{
                        padding: '15px 10px',
                        color: 'var(--muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {article.blog_categories?.name || '-'}
                    </td>

                    {/* STATUS */}

                    <td style={{ padding: '15px 10px' }}>
                      <StatusBadge status={article.status} />
                    </td>

                    {/* DATE */}

                    <td
                      style={{
                        padding: '15px 10px',
                        color: 'var(--muted)',
                        whiteSpace: 'nowrap',
                        fontSize: 12,
                      }}
                    >
                      {formatDate(
                        article.published_at || article.created_at
                      )}
                    </td>

                    {/* ACTIONS */}

                    <td style={{ padding: '15px 10px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                        }}
                      >
                        <Link
                          href={`/dashboard/admin/blog/${article.id}/edit`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 33,
                            padding: '0 11px',
                            borderRadius: 7,
                            border: '1px solid var(--line)',
                            color: 'inherit',
                            fontSize: 11,
                            fontWeight: 650,
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Edit
                        </Link>

                        <form action={deleteBlogPost}>
                          <input
                            type="hidden"
                            name="id"
                            value={article.id}
                          />

                          <button
                            type="submit"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              minHeight: 33,
                              padding: '0 11px',
                              borderRadius: 7,
                              border: '1px solid #fecaca',
                              background: '#fef2f2',
                              color: '#dc2626',
                              fontSize: 11,
                              fontWeight: 650,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Hapus
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          className="muted"
          style={{
            marginTop: 16,
            paddingTop: 13,
            borderTop: '1px solid var(--line)',
            fontSize: 11,
          }}
        >
          Menampilkan {articles.length} artikel
        </div>
      </section>
    </div>
  );
}
