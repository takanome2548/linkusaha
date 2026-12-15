
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

const ARTICLES_PER_PAGE = 9;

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
  if (!date) return '';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

function getExcerpt(article) {
  if (article.excerpt?.trim()) {
    return article.excerpt;
  }

  const plainText = (article.content || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_`>\[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plainText) return 'Baca artikel selengkapnya di LinkUsaha.';

  return plainText.length > 145
    ? `${plainText.slice(0, 145).trim()}...`
    : plainText;
}

function getPageHref(slug, page) {
  return page <= 1
    ? `/blog/kategori/${slug}`
    : `/blog/kategori/${slug}?page=${page}`;
}

async function getCategory(slug) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('blog_categories')
    .select('id, name, slug, description, updated_at')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('Gagal mengambil kategori blog:', error);
    return null;
  }

  return data;
}

async function getCategoryArticleCount(categoryId) {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { count, error } = await supabase
    .from('blog_posts')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', categoryId)
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', now);

  if (error) {
    console.error('Gagal menghitung artikel kategori:', error);
    return null;
  }

  return count || 0;
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;

  const rawPage = Number(query?.page || 1);
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;

  const category = await getCategory(slug);

  if (!category) {
    return {
      title: 'Kategori Tidak Ditemukan',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const totalArticles = await getCategoryArticleCount(category.id);

  const title =
    page > 1
      ? `${category.name} - Halaman ${page}`
      : category.name;

  const description =
    category.description?.trim() ||
    `Temukan artikel dan informasi seputar ${category.name} di Blog LinkUsaha.`;

  const canonical =
    page > 1
      ? `${siteUrl}/blog/kategori/${slug}?page=${page}`
      : `${siteUrl}/blog/kategori/${slug}`;

  return {
    title: `${title} | Blog LinkUsaha`,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: totalArticles === null || totalArticles === 0 ? false : true,
      follow: true,
    },
    openGraph: {
      title: `${title} | Blog LinkUsaha`,
      description,
      url: canonical,
      siteName: 'LinkUsaha',
      type: 'website',
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary',
      title: `${title} | Blog LinkUsaha`,
      description,
    },
  };
}

function Pagination({ slug, currentPage, totalPages }) {
  if (totalPages <= 1) return null;

  let start = Math.max(1, currentPage - 2);
  let end = Math.min(totalPages, currentPage + 2);

  if (currentPage <= 2) {
    end = Math.min(totalPages, 5);
  }

  if (currentPage >= totalPages - 1) {
    start = Math.max(1, totalPages - 4);
  }

  const pages = [];

  for (let page = start; page <= end; page++) {
    pages.push(page);
  }

  const buttonStyle = {
    minWidth: 38,
    minHeight: 38,
    padding: '9px 12px',
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    border: '1px solid #e2eae4',
    borderRadius: 9,
    background: '#fff',
    color: '#53635a',
    fontSize: 12,
    fontWeight: 700,
    textDecoration: 'none',
  };

  return (
    <nav
      aria-label="Navigasi halaman artikel"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 45,
      }}
    >
      <Link
        href={getPageHref(slug, currentPage - 1)}
        aria-disabled={currentPage === 1}
        style={{
          ...buttonStyle,
          opacity: currentPage === 1 ? 0.4 : 1,
          pointerEvents: currentPage === 1 ? 'none' : 'auto',
        }}
      >
        ← Sebelumnya
      </Link>

      {start > 1 && (
        <>
          <Link href={getPageHref(slug, 1)} style={buttonStyle}>
            1
          </Link>
          {start > 2 && <span style={{ color: '#89958e' }}>...</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={getPageHref(slug, page)}
          aria-current={page === currentPage ? 'page' : undefined}
          style={{
            ...buttonStyle,
            ...(page === currentPage
              ? {
                  background: '#16845b',
                  color: '#fff',
                  borderColor: '#16845b',
                }
              : {}),
          }}
        >
          {page}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span style={{ color: '#89958e' }}>...</span>
          )}
          <Link href={getPageHref(slug, totalPages)} style={buttonStyle}>
            {totalPages}
          </Link>
        </>
      )}

      <Link
        href={getPageHref(slug, currentPage + 1)}
        aria-disabled={currentPage === totalPages}
        style={{
          ...buttonStyle,
          opacity: currentPage === totalPages ? 0.4 : 1,
          pointerEvents: currentPage === totalPages ? 'none' : 'auto',
        }}
      >
        Selanjutnya →
      </Link>
    </nav>
  );
}

export default async function BlogCategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;

  const rawPage = Number(query?.page || 1);

  const currentPage =
    Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  const supabase = await createClient();
  const now = new Date().toISOString();

  const baseQuery = () =>
    supabase
      .from('blog_posts')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', category.id)
      .eq('status', 'published')
      .not('published_at', 'is', null)
      .lte('published_at', now);

  const { count, error: countError } = await baseQuery();

  const totalArticles = count || 0;
  const totalPages = Math.ceil(totalArticles / ARTICLES_PER_PAGE);

  if (totalPages > 0 && currentPage > totalPages) {
    redirect(getPageHref(slug, totalPages));
  }

  const from = (currentPage - 1) * ARTICLES_PER_PAGE;
  const to = from + ARTICLES_PER_PAGE - 1;

  const { data: articles, error } = await supabase
    .from('blog_posts')
    .select(`
      id,
      title,
      slug,
      excerpt,
      content,
      cover_image,
      published_at,
      blog_categories (
        name,
        slug
      )
    `)
    .eq('category_id', category.id)
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', now)
    .order('published_at', { ascending: false })
    .range(from, to);

  const posts = articles || [];

  // ==========================================
  // STRUCTURED DATA: BREADCRUMB
  // ==========================================

  const canonical =
    currentPage > 1
      ? `${siteUrl}/blog/kategori/${slug}?page=${currentPage}`
      : `${siteUrl}/blog/kategori/${slug}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Beranda',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${siteUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.name,
        item: `${siteUrl}/blog/kategori/${category.slug}`,
      },
    ],
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#f8faf9',
        color: '#17211d',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      {/* HEADER */}

      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(255,255,255,.94)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid #e8eee9',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 1200,
            minHeight: 70,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <Link
            href="/"
            style={{
              color: '#16845b',
              fontSize: 23,
              fontWeight: 850,
              letterSpacing: '-1px',
              textDecoration: 'none',
            }}
          >
            linkusaha
          </Link>

          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              fontSize: 13,
              fontWeight: 650,
            }}
          >
            <Link href="/" style={{ color: '#64736a', textDecoration: 'none' }}>
              Beranda
            </Link>

            <Link href="/blog" style={{ color: '#16845b', textDecoration: 'none' }}>
              Blog
            </Link>

            <Link
              href="/login"
              style={{
                padding: '10px 15px',
                borderRadius: 9,
                background: '#16845b',
                color: '#fff',
                textDecoration: 'none',
              }}
            >
              Masuk
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO */}

      <section
        style={{
          padding: '65px 24px',
          background:
            'radial-gradient(circle at 85% 15%, rgba(22,132,91,.12), transparent 32%), linear-gradient(135deg,#f0f8f3,#ffffff)',
          borderBottom: '1px solid #e8eee9',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 9,
              marginBottom: 22,
              color: '#849087',
              fontSize: 12,
            }}
          >
            <Link
              href="/"
              style={{ color: '#16845b', textDecoration: 'none' }}
            >
              Beranda
            </Link>
            <span>/</span>
            <Link
              href="/blog"
              style={{ color: '#16845b', textDecoration: 'none' }}
            >
              Blog
            </Link>
            <span>/</span>
            <span>{category.name}</span>
          </div>

          <span
            style={{
              display: 'inline-flex',
              padding: '7px 13px',
              borderRadius: 30,
              background: '#e1f2e8',
              color: '#16845b',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '.7px',
            }}
          >
            KATEGORI BLOG
          </span>

          <h1
            style={{
              margin: '20px 0 14px',
              fontSize: 'clamp(32px, 5vw, 46px)',
              lineHeight: 1.15,
              letterSpacing: '-1.8px',
              fontWeight: 850,
            }}
          >
            {category.name}
          </h1>

          <p
            style={{
              maxWidth: 590,
              margin: '0 auto',
              color: '#718078',
              fontSize: 15,
              lineHeight: 1.8,
            }}
          >
            {category.description ||
              `Jelajahi artikel dan informasi seputar ${category.name} di Blog LinkUsaha.`}
          </p>
        </div>
      </section>

      {/* ARTICLES */}

      <section
        style={{
          width: '100%',
          maxWidth: 1200,
          margin: '0 auto',
          padding: '55px 24px 85px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'end',
            gap: 15,
            flexWrap: 'wrap',
            marginBottom: 25,
          }}
        >
          <div>
            <div
              style={{
                color: '#16845b',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '.8px',
              }}
            >
              ARTIKEL KATEGORI
            </div>

            <h2
              style={{
                margin: '7px 0 0',
                fontSize: 25,
                letterSpacing: '-.7px',
                fontWeight: 800,
              }}
            >
              Artikel {category.name}
            </h2>
          </div>

          <span style={{ color: '#849087', fontSize: 12 }}>
            {totalArticles} artikel tersedia
            {totalPages > 1 && ` · Halaman ${currentPage} dari ${totalPages}`}
          </span>
        </div>

        {error || countError ? (
          <div
            style={{
              padding: 25,
              borderRadius: 14,
              border: '1px solid #fecaca',
              background: '#fff7f7',
              color: '#b91c1c',
              fontSize: 13,
            }}
          >
            Artikel belum dapat dimuat. Silakan coba kembali beberapa saat
            lagi.
          </div>
        ) : posts.length === 0 ? (
          <div
            style={{
              padding: '65px 20px',
              textAlign: 'center',
              border: '1px solid #e8eee9',
              borderRadius: 17,
              background: '#fff',
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 15 }}>📝</div>

            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 750 }}>
              Belum ada artikel
            </h3>

            <p style={{ margin: '0 0 20px', color: '#849087', fontSize: 13 }}>
              Belum ada artikel yang diterbitkan dalam kategori ini.
            </p>

            <Link
              href="/blog"
              style={{
                color: '#16845b',
                fontSize: 13,
                fontWeight: 750,
                textDecoration: 'none',
              }}
            >
              ← Lihat semua artikel
            </Link>
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: 24,
              }}
            >
              {posts.map((article) => (
                <article
                  key={article.id}
                  style={{
                    minWidth: 0,
                    overflow: 'hidden',
                    borderRadius: 16,
                    border: '1px solid #e8eee9',
                    background: '#fff',
                    boxShadow: '0 5px 22px rgba(20,50,35,.035)',
                  }}
                >
                  <Link
                    href={`/blog/${article.slug}`}
                    style={{
                      display: 'block',
                      aspectRatio: '16 / 10',
                      overflow: 'hidden',
                      background: '#e8f5ee',
                    }}
                  >
                    <img
                      src={article.cover_image || DEFAULT_BLOG_COVER}
                      alt={`Cover ${article.title}`}
                      loading="lazy"
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </Link>

                  <div style={{ padding: 21 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        padding: '5px 9px',
                        marginBottom: 12,
                        borderRadius: 6,
                        background: '#e8f5ee',
                        color: '#16845b',
                        fontSize: 10,
                        fontWeight: 750,
                      }}
                    >
                      {category.name}
                    </span>

                    <div
                      style={{
                        marginBottom: 10,
                        color: '#929d95',
                        fontSize: 11,
                      }}
                    >
                      {formatDate(article.published_at)}
                    </div>

                    <h3
                      style={{
                        margin: '0 0 10px',
                        fontSize: 18,
                        lineHeight: 1.45,
                        letterSpacing: '-.3px',
                        fontWeight: 780,
                      }}
                    >
                      <Link
                        href={`/blog/${article.slug}`}
                        style={{
                          color: '#17211d',
                          textDecoration: 'none',
                        }}
                      >
                        {article.title}
                      </Link>
                    </h3>

                    <p
                      style={{
                        margin: '0 0 19px',
                        color: '#78857d',
                        fontSize: 13,
                        lineHeight: 1.75,
                      }}
                    >
                      {getExcerpt(article)}
                    </p>

                    <Link
                      href={`/blog/${article.slug}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        color: '#16845b',
                        fontSize: 12,
                        fontWeight: 750,
                        textDecoration: 'none',
                      }}
                    >
                      Baca selengkapnya →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              slug={slug}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </>
        )}
      </section>

      {/* FOOTER */}

      <footer
        style={{
          padding: '28px 24px',
          borderTop: '1px solid #e8eee9',
          background: '#fff',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 15,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ color: '#16845b', fontSize: 18, fontWeight: 850 }}>
            linkusaha
          </span>

          <span style={{ color: '#849087', fontSize: 12 }}>
            © {new Date().getFullYear()} LinkUsaha. Semua hak dilindungi.
          </span>

          <Link
            href="/blog"
            style={{
              color: '#64736a',
              fontSize: 12,
              textDecoration: 'none',
            }}
          >
            Kembali ke Blog
          </Link>
        </div>
      </footer>
    </main>
  );
}
