
import Link from 'next/link';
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

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const rawPage = Number(params?.page || 1);
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;

  const title =
    page > 1
      ? `Blog dan Inspirasi Usaha - Halaman ${page}`
      : 'Blog dan Inspirasi Usaha';

  return {
    title,
    description:
      'Temukan tips, informasi, dan inspirasi untuk mengembangkan usaha bersama LinkUsaha.',
    alternates: {
      canonical: page > 1 ? `/blog?page=${page}` : '/blog',
    },
    openGraph: {
      title: `${title} | LinkUsaha`,
      description:
        'Tips, informasi, dan inspirasi untuk membantu mengembangkan usaha.',
      url: page > 1 ? `${siteUrl}/blog?page=${page}` : `${siteUrl}/blog`,
      siteName: 'LinkUsaha',
      type: 'website',
    },
  };
}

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

function getPageHref(page) {
  return page <= 1 ? '/blog' : `/blog?page=${page}`;
}

function Pagination({ currentPage, totalPages }) {
  if (totalPages <= 1) return null;

  const pages = [];

  let start = Math.max(1, currentPage - 2);
  let end = Math.min(totalPages, currentPage + 2);

  if (currentPage <= 2) {
    end = Math.min(totalPages, 5);
  }

  if (currentPage >= totalPages - 1) {
    start = Math.max(1, totalPages - 4);
  }

  for (let page = start; page <= end; page++) {
    pages.push(page);
  }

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
        href={getPageHref(currentPage - 1)}
        aria-disabled={currentPage === 1}
        style={{
          ...paginationButtonStyle,
          opacity: currentPage === 1 ? 0.4 : 1,
          pointerEvents: currentPage === 1 ? 'none' : 'auto',
        }}
      >
        ← Sebelumnya
      </Link>

      {start > 1 && (
        <>
          <Link href="/blog" style={paginationButtonStyle}>
            1
          </Link>
          {start > 2 && <span style={{ color: '#89958e' }}>...</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={getPageHref(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          style={{
            ...paginationButtonStyle,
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
          <Link href={getPageHref(totalPages)} style={paginationButtonStyle}>
            {totalPages}
          </Link>
        </>
      )}

      <Link
        href={getPageHref(currentPage + 1)}
        aria-disabled={currentPage === totalPages}
        style={{
          ...paginationButtonStyle,
          opacity: currentPage === totalPages ? 0.4 : 1,
          pointerEvents: currentPage === totalPages ? 'none' : 'auto',
        }}
      >
        Selanjutnya →
      </Link>
    </nav>
  );
}

const paginationButtonStyle = {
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

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;

  const rawPage = Number(params?.page || 1);

  const currentPage =
    Number.isInteger(rawPage) && rawPage > 0
      ? rawPage
      : 1;

  const supabase = await createClient();
  const now = new Date().toISOString();

  const { count, error: countError } = await supabase
    .from('blog_posts')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', now);

  const totalArticles = count || 0;
  const totalPages = Math.ceil(totalArticles / ARTICLES_PER_PAGE);

  if (totalPages > 0 && currentPage > totalPages) {
    const { redirect } = await import('next/navigation');
    redirect(getPageHref(totalPages));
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
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', now)
    .order('published_at', { ascending: false })
    .range(from, to);

  const posts = articles || [];

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#f8faf9',
        color: '#17211d',
      }}
    >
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

      <section
        style={{
          padding: '75px 24px 65px',
          background:
            'radial-gradient(circle at 85% 15%, rgba(22,132,91,.12), transparent 32%), linear-gradient(135deg,#f0f8f3,#ffffff)',
          borderBottom: '1px solid #e8eee9',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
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
            BLOG LINKUSAHA
          </span>

          <h1
            style={{
              margin: '20px 0 14px',
              fontSize: 'clamp(32px, 5vw, 48px)',
              lineHeight: 1.15,
              letterSpacing: '-1.8px',
              fontWeight: 850,
            }}
          >
            Ide dan Inspirasi untuk
            <span style={{ color: '#16845b' }}> Mengembangkan Usaha</span>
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
            Temukan tips, informasi, dan wawasan praktis untuk membantu
            perjalanan bisnis dan usaha Anda.
          </p>
        </div>
      </section>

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
              ARTIKEL TERBARU
            </div>

            <h2
              style={{
                margin: '7px 0 0',
                fontSize: 25,
                letterSpacing: '-.7px',
                fontWeight: 800,
              }}
            >
              Jelajahi Blog Kami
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

            <p style={{ margin: 0, color: '#849087', fontSize: 13 }}>
              Artikel menarik akan segera hadir di sini.
            </p>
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
              {posts.map((article) => {
                const category = Array.isArray(article.blog_categories)
                  ? article.blog_categories[0]
                  : article.blog_categories;

                return (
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
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 9,
                          marginBottom: 12,
                        }}
                      >
                        {category?.name && (
                          category?.slug ? (
                            <Link
                              href={`/blog/kategori/${category.slug}`}
                              aria-label={`Lihat artikel kategori ${category.name}`}
                              style={{
                                padding: '5px 9px',
                                borderRadius: 6,
                                background: '#e8f5ee',
                                color: '#16845b',
                                fontSize: 10,
                                fontWeight: 750,
                                textDecoration: 'none',
                                transition: 'background .2s ease',
                              }}
                            >
                              {category.name}
                            </Link>
                          ) : (
                            <span
                              style={{
                                padding: '5px 9px',
                                borderRadius: 6,
                                background: '#e8f5ee',
                                color: '#16845b',
                                fontSize: 10,
                                fontWeight: 750,
                              }}
                            >
                              {category.name}
                            </span>
                          )
                        )}

                        <span style={{ color: '#929d95', fontSize: 11 }}>
                          {formatDate(article.published_at)}
                        </span>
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
                        Baca selengkapnya
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </>
        )}
      </section>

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
            href="/"
            style={{
              color: '#64736a',
              fontSize: 12,
              textDecoration: 'none',
            }}
          >
            Kembali ke Beranda
          </Link>
        </div>
      </footer>
    </main>
  );
}
