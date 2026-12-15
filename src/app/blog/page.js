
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

// ========================================
// BANNER COMPONENT
// ========================================

function BlogBanner({ banner, location = 'inline' }) {
  const variant = banner.design_variant || 'auto';

  const image = (
    <img
      src={banner.image_url}
      alt={banner.alt_text || banner.title || 'Banner LinkUsaha'}
      loading="lazy"
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        objectFit: 'contain',
      }}
    />
  );

  return (
    <div
      className={`blogBanner blogBanner-${location} blogBanner-${variant}`}
    >
      {banner.target_url ? (
        <a
          href={banner.target_url}
          target={
            banner.target_url.startsWith('http') ? '_blank' : undefined
          }
          rel={
            banner.target_url.startsWith('http')
              ? 'noopener noreferrer'
              : undefined
          }
          aria-label={banner.alt_text || banner.title || 'Lihat informasi'}
        >
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
}

function BannerPlacement({
  banners,
  placement,
  location = 'inline',
}) {
  if (!banners?.length) return null;

  return (
    <div
      className={`blogBannerPlacement blogBannerPlacement-${placement}`}
    >
      {banners.map((banner) => (
        <BlogBanner
          key={banner.id}
          banner={banner}
          location={location}
        />
      ))}
    </div>
  );
}

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;

  const rawPage = Number(params?.page || 1);

  const currentPage =
    Number.isInteger(rawPage) && rawPage > 0
      ? rawPage
      : 1;

  const supabase = await createClient();
  const now = new Date().toISOString();

  // ========================================
  // FETCH ARTICLE COUNT
  // ========================================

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

  // ========================================
  // FETCH ARTICLES
  // ========================================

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

  // ========================================
  // FETCH ACTIVE BLOG BANNERS
  // ========================================

  const { data: bannerRows } = await supabase
    .from('site_banners')
    .select(`
      id,
      title,
      placement,
      image_path,
      target_url,
      alt_text,
      sort_order,
      design_variant
    `)
    .eq('page_type', 'blog')
    .eq('is_active', true)
    .order('placement', { ascending: true })
    .order('sort_order', { ascending: true });

  const banners = (bannerRows || []).map((banner) => {
    const { data } = supabase.storage
      .from('site-banners')
      .getPublicUrl(banner.image_path);

    return {
      ...banner,
      image_url: data?.publicUrl || '',
    };
  }).filter((banner) => banner.image_url);

  const bannersByPlacement = banners.reduce((result, banner) => {
    if (!result[banner.placement]) {
      result[banner.placement] = [];
    }

    result[banner.placement].push(banner);
    return result;
  }, {});

  const getBanners = (placement) => bannersByPlacement[placement] || [];

  const leftSidebarBanners = getBanners('left_sidebar');
  const rightSidebarBanners = getBanners('right_sidebar');

  // ========================================
  // RENDER
  // ========================================

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#f8faf9',
        color: '#17211d',
      }}
    >
      <style>{`
        .blogBannerPlacement {
          width: 100%;
        }

        .blogBanner {
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border-radius: 12px;
        }

        .blogBanner a {
          display: block;
          width: 100%;
        }

        .blogBanner img {
          display: block;
          width: 100%;
          height: auto;
          max-width: 100%;
          object-fit: contain;
        }

        .blogBanner-horizontal {
          width: 100%;
          max-width: 100%;
          margin-left: auto;
          margin-right: auto;
        }

        .blogBanner-vertical {
          width: 100%;
          max-width: 100%;
        }

        .blogBanner-compact {
          width: 100%;
          max-width: 680px;
          margin-left: auto;
          margin-right: auto;
        }

        .blogBanner-auto {
          width: 100%;
        }

        .blogBannerPlacement-below_header,
        .blogBannerPlacement-below_hero,
        .blogBannerPlacement-above_footer {
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
          padding-left: 24px;
          padding-right: 24px;
        }

        .blogBannerPlacement-below_header {
          padding-top: 14px;
        }

        .blogBannerPlacement-below_hero {
          padding-top: 22px;
        }

        .blogBannerPlacement-above_footer {
          padding-top: 0;
          padding-bottom: 35px;
        }

        .blogBannerPlacement-above_articles {
          margin-bottom: 24px;
        }

        .blogBannerPlacement-between_articles {
          grid-column: 1 / -1;
          margin: 2px 0;
        }

        .blogBannerPlacement-below_articles {
          margin-top: 28px;
        }

        .blogBannerPlacement-left_sidebar,
        .blogBannerPlacement-right_sidebar {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .blogBannerPlacement-left_sidebar .blogBanner,
        .blogBannerPlacement-right_sidebar .blogBanner {
          position: sticky;
          top: 90px;
        }

        .blogContentLayout {
          display: grid;
          grid-template-areas: "left main right";
          grid-template-columns: 190px minmax(0, 1fr) 190px;
          align-items: start;
          gap: 24px;
        }

        .blogContentLayout.no-left-sidebar {
          grid-template-areas: "main right";
          grid-template-columns: minmax(0, 1fr) 190px;
        }

        .blogContentLayout.no-right-sidebar {
          grid-template-areas: "left main";
          grid-template-columns: 190px minmax(0, 1fr);
        }

        .blogContentLayout.no-left-sidebar.no-right-sidebar {
          grid-template-areas: "main";
          grid-template-columns: minmax(0, 1fr);
        }

        .blogSidebarLeft {
          grid-area: left;
          min-width: 0;
        }

        .blogSidebarRight {
          grid-area: right;
          min-width: 0;
        }

        .blogMainContent {
          grid-area: main;
          min-width: 0;
        }

        @media (max-width: 1050px) {
          .blogContentLayout,
          .blogContentLayout.no-left-sidebar,
          .blogContentLayout.no-right-sidebar,
          .blogContentLayout.no-left-sidebar.no-right-sidebar {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas:
              "main"
              "left"
              "right";
            gap: 25px;
          }

          .blogBannerPlacement-left_sidebar,
          .blogBannerPlacement-right_sidebar {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            align-items: start;
          }

          .blogBannerPlacement-left_sidebar .blogBanner,
          .blogBannerPlacement-right_sidebar .blogBanner {
            position: static;
          }
        }

        @media (max-width: 600px) {
          .blogBannerPlacement-below_header,
          .blogBannerPlacement-below_hero,
          .blogBannerPlacement-above_footer {
            padding-left: 16px;
            padding-right: 16px;
          }

          .blogBannerPlacement-left_sidebar,
          .blogBannerPlacement-right_sidebar {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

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

      {/* BANNER: BELOW HEADER */}

      <BannerPlacement
        banners={getBanners('below_header')}
        placement="below_header"
      />

      {/* HERO */}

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

      {/* BANNER: BELOW HERO */}

      <BannerPlacement
        banners={getBanners('below_hero')}
        placement="below_hero"
      />

      {/* BLOG CONTENT */}

      <section
        style={{
          width: '100%',
          maxWidth: 1200,
          margin: '0 auto',
          padding: '55px 24px 85px',
        }}
      >
        <div
          className={`blogContentLayout ${
            leftSidebarBanners.length ? '' : 'no-left-sidebar'
          } ${
            rightSidebarBanners.length ? '' : 'no-right-sidebar'
          }`}
        >
          {/* LEFT SIDEBAR */}

          {leftSidebarBanners.length > 0 && (
            <aside className="blogSidebarLeft" aria-label="Banner sisi kiri">
              <BannerPlacement
                banners={leftSidebarBanners}
                placement="left_sidebar"
                location="sidebar"
              />
            </aside>
          )}

          {/* MAIN CONTENT */}

          <div className="blogMainContent">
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

            {/* BANNER: ABOVE ARTICLES */}

            <BannerPlacement
              banners={getBanners('above_articles')}
              placement="above_articles"
            />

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
                      'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                    gap: 24,
                  }}
                >
                  {posts.map((article, index) => {
                    const category = Array.isArray(article.blog_categories)
                      ? article.blog_categories[0]
                      : article.blog_categories;

                    const betweenBanners = getBanners('between_articles');
                    const bannerIndex = Math.floor((index + 1) / 3) - 1;
                    const shouldShowBanner =
                      (index + 1) % 3 === 0 &&
                      betweenBanners[bannerIndex];

                    return (
                      <div
                        key={article.id}
                        style={{
                          display: 'contents',
                        }}
                      >
                        <article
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

                        {shouldShowBanner && (
                          <BannerPlacement
                            banners={[betweenBanners[bannerIndex]]}
                            placement="between_articles"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                />
              </>
            )}

            {/* BANNER: BELOW ARTICLES */}

            <BannerPlacement
              banners={getBanners('below_articles')}
              placement="below_articles"
            />
          </div>

          {/* RIGHT SIDEBAR */}

          {rightSidebarBanners.length > 0 && (
            <aside className="blogSidebarRight" aria-label="Banner sisi kanan">
              <BannerPlacement
                banners={rightSidebarBanners}
                placement="right_sidebar"
                location="sidebar"
              />
            </aside>
          )}
        </div>
      </section>

      {/* BANNER: ABOVE FOOTER */}

      <BannerPlacement
        banners={getBanners('above_footer')}
        placement="above_footer"
      />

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
