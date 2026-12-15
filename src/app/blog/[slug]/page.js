
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

const BANNER_BUCKET = 'site-banners';

const DEFAULT_BLOG_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='630' viewBox='0 0 1200 630'%3E%3Crect width='1200' height='630' fill='%23eaf5ef'/%3E%3Ccircle cx='980' cy='120' r='240' fill='%23d5ebdd'/%3E%3Ccircle cx='120' cy='590' r='260' fill='%23d5ebdd'/%3E%3Ctext x='600' y='300' text-anchor='middle' font-family='Arial' font-size='76' font-weight='bold' fill='%2316845b'%3ELinkUsaha%3C/text%3E%3Ctext x='600' y='365' text-anchor='middle' font-family='Arial' font-size='28' fill='%23566b5e'%3EInspirasi dan tips usaha%3C/text%3E%3C/svg%3E";

function formatDate(date) {
  if (!date) return '';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

function getExcerpt(article) {
  const source = article.excerpt || article.content || '';

  return source
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_`~\[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

/* ==========================================
   BANNER COMPONENTS
========================================== */

function BlogBanner({ banner, location = 'inline' }) {
  if (!banner?.image_url) return null;

  const variant = banner.design_variant || 'auto';
  const isExternal = /^https?:\/\//i.test(banner.target_url || '');

  const image = (
    <img
      src={banner.image_url}
      alt={banner.alt_text || banner.title || 'Banner LinkUsaha'}
      loading="lazy"
    />
  );

  return (
    <div
      className={[
        'detail-banner',
        `detail-banner-${location}`,
        `detail-banner-${variant}`,
      ].join(' ')}
    >
      {banner.target_url ? (
        <a
          href={banner.target_url}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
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
      className={[
        'detail-banner-placement',
        `detail-banner-${placement}`,
      ].join(' ')}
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

/* ==========================================
   ARTICLE DATA
========================================== */

async function getPublishedArticle(slug) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('blog_posts')
    .select(`
      id,
      title,
      slug,
      excerpt,
      content,
      cover_image,
      meta_title,
      meta_description,
      published_at,
      created_at,
      updated_at,
      category_id,
      blog_categories (
        name,
        slug
      )
    `)
    .eq('slug', slug)
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', new Date().toISOString())
    .maybeSingle();

  if (error) {
    console.error('Gagal mengambil artikel blog:', error);
    return null;
  }

  return data;
}

async function getRelatedArticles(article) {
  if (!article.category_id) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('blog_posts')
    .select(`
      id,
      title,
      slug,
      excerpt,
      cover_image,
      published_at,
      blog_categories (
        name,
        slug
      )
    `)
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', new Date().toISOString())
    .eq('category_id', article.category_id)
    .neq('id', article.id)
    .order('published_at', { ascending: false })
    .limit(3);

  if (error) {
    console.error('Gagal mengambil artikel terkait:', error);
    return [];
  }

  return data || [];
}

/* ==========================================
   BANNER DATA
========================================== */

async function getArticleBanners() {
  const supabase = await createClient();

  const { data, error } = await supabase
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
    .eq('page_type', 'article')
    .eq('is_active', true)
    .order('placement', { ascending: true })
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('Gagal mengambil banner artikel:', error);
    return {};
  }

  const banners = (data || [])
    .map((banner) => {
      const { data: imageData } = supabase.storage
        .from(BANNER_BUCKET)
        .getPublicUrl(banner.image_path);

      return {
        ...banner,
        image_url: imageData?.publicUrl || '',
        design_variant: banner.design_variant || 'auto',
      };
    })
    .filter((banner) => banner.image_url);

  return banners.reduce((result, banner) => {
    if (!result[banner.placement]) {
      result[banner.placement] = [];
    }

    result[banner.placement].push(banner);

    return result;
  }, {});
}

/* ==========================================
   MARKDOWN RENDERER
========================================== */

function renderInline(text, keyPrefix = 'inline') {
  const tokens = text.split(
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  );

  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={key}>{token.slice(2, -2)}</strong>;
    }

    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={key}>{token.slice(1, -1)}</em>;
    }

    if (token.startsWith('`') && token.endsWith('`')) {
      return <code key={key}>{token.slice(1, -1)}</code>;
    }

    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);

    if (linkMatch) {
      const [, label, href] = linkMatch;

      if (/^(https?:\/\/|\/)/i.test(href)) {
        return (
          <a
            key={key}
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            {label}
          </a>
        );
      }
    }

    return token;
  });
}

function renderMarkdown(content, sectionBanners = []) {
  const lines = String(content || '')
    .replace(/\r\n/g, '\n')
    .split('\n');

  const elements = [];

  let paragraph = [];
  let listItems = [];
  let listType = null;

  let headingCount = 0;
  let bannerIndex = 0;

  function flushParagraph() {
    if (!paragraph.length) return;

    elements.push(
      <p key={`p-${elements.length}`}>
        {paragraph.map((line, index) => (
          <span key={index}>
            {index > 0 && <br />}
            {renderInline(line, `p-${elements.length}-${index}`)}
          </span>
        ))}
      </p>
    );

    paragraph = [];
  }

  function flushList() {
    if (!listItems.length) return;

    const ListTag = listType === 'ordered' ? 'ol' : 'ul';

    elements.push(
      <ListTag key={`list-${elements.length}`}>
        {listItems.map((item, index) => (
          <li key={index}>
            {renderInline(item, `list-${elements.length}-${index}`)}
          </li>
        ))}
      </ListTag>
    );

    listItems = [];
    listType = null;
  }

  function insertSectionBanner() {
    /*
      Banner pertama ditempatkan setelah bagian pertama
      dan sebelum heading bagian berikutnya.
    */
    if (headingCount > 0 && sectionBanners[bannerIndex]) {
      const banner = sectionBanners[bannerIndex];

      elements.push(
        <BannerPlacement
          key={`section-banner-${banner.id}`}
          banners={[banner]}
          placement="between_article_sections"
        />
      );

      bannerIndex += 1;
    }

    headingCount += 1;
  }

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      return;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      flushParagraph();
      flushList();

      insertSectionBanner();

      const level = heading[1].length;
      const headingText = heading[2];
      const key = `heading-${elements.length}`;

      if (level === 1) {
        elements.push(
          <h2 key={key}>
            {renderInline(headingText, key)}
          </h2>
        );
      } else if (level === 2) {
        elements.push(
          <h3 key={key}>
            {renderInline(headingText, key)}
          </h3>
        );
      } else {
        elements.push(
          <h4 key={key}>
            {renderInline(headingText, key)}
          </h4>
        );
      }

      return;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      flushParagraph();
      flushList();

      elements.push(<hr key={`hr-${elements.length}`} />);

      return;
    }

    if (trimmed.startsWith('> ')) {
      flushParagraph();
      flushList();

      const quote = trimmed.slice(2);

      elements.push(
        <blockquote key={`quote-${elements.length}`}>
          {renderInline(quote, `quote-${elements.length}`)}
        </blockquote>
      );

      return;
    }

    const unordered = trimmed.match(/^[-*+]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+\.\s+(.+)$/);

    if (unordered || ordered) {
      flushParagraph();

      const nextType = ordered ? 'ordered' : 'unordered';

      if (listType && listType !== nextType) {
        flushList();
      }

      listType = nextType;
      listItems.push((unordered || ordered)[1]);

      return;
    }

    flushList();
    paragraph.push(trimmed);
  });

  flushParagraph();
  flushList();

  return elements;
}

/* ==========================================
   SEO METADATA
========================================== */

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) {
    return {
      title: 'Artikel Tidak Ditemukan',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const title = article.meta_title || article.title;

  const description =
    article.meta_description || getExcerpt(article);

  const canonical = `${siteUrl}/blog/${article.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      siteName: 'LinkUsaha',
      publishedTime: article.published_at,
      images: article.cover_image
        ? [{ url: article.cover_image }]
        : undefined,
    },
    twitter: {
      card: article.cover_image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: article.cover_image ? [article.cover_image] : undefined,
    },
  };
}

/* ==========================================
   ARTICLE DETAIL PAGE
========================================== */

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;

  const article = await getPublishedArticle(slug);

  if (!article) {
    notFound();
  }

  const [relatedArticles, bannersByPlacement] = await Promise.all([
    getRelatedArticles(article),
    getArticleBanners(),
  ]);

  const category = Array.isArray(article.blog_categories)
    ? article.blog_categories[0]
    : article.blog_categories;

  const canonical = `${siteUrl}/blog/${article.slug}`;

  const getBanners = (placement) =>
    bannersByPlacement[placement] || [];

  const leftSidebarBanners = getBanners('left_sidebar');
  const rightSidebarBanners = getBanners('right_sidebar');
  const sectionBanners = getBanners('between_article_sections');
  const relatedBanners = getBanners('between_related');

  const hasLeftSidebar = leftSidebarBanners.length > 0;
  const hasRightSidebar = rightSidebarBanners.length > 0;

  const layoutColumns =
    hasLeftSidebar && hasRightSidebar
      ? '160px minmax(0, 900px) 160px'
      : hasLeftSidebar
        ? '160px minmax(0, 900px)'
        : hasRightSidebar
          ? 'minmax(0, 900px) 160px'
          : 'minmax(0, 900px)';

  // ==========================================
  // STRUCTURED DATA: BLOG POSTING + BREADCRUMB
  // ==========================================

  const breadcrumbItems = [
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
  ];

  if (category?.name && category?.slug) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: category.name,
      item: `${siteUrl}/blog/kategori/${category.slug}`,
    });
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: article.title,
    item: canonical,
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.meta_description || getExcerpt(article),
        image: article.cover_image || undefined,
        datePublished: article.published_at,
        dateModified: article.updated_at || article.published_at,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonical,
        },
        author: {
          '@type': 'Organization',
          name: 'LinkUsaha',
          url: siteUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: 'LinkUsaha',
          url: siteUrl,
        },
        articleSection: category?.name || undefined,
        inLanguage: 'id-ID',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  };

  return (
    <main className="blog-detail-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      {/* HEADER */}
      <header className="site-header lu-header">
        <Link href="/" className="lu-header-brand">
          <span>LinkUsaha</span>
          <small>Website Usaha Sendiri</small>
        </Link>

        <nav className="lu-header-nav">
          <Link href="/#fitur" className="lu-nav-link">
            Fitur
          </Link>

          <Link href="/#cara-kerja" className="lu-nav-link">
            Cara kerja
          </Link>

          <Link href="/#harga" className="lu-nav-link">
            Harga
          </Link>

          <Link href="/blog" className="lu-nav-link active">
            Blog
          </Link>

          <Link href="/#faq" className="lu-nav-link">
            FAQ
          </Link>
        </nav>

        <div className="lu-header-actions">
          <Link href="/login" className="lu-login-link">
            Masuk
          </Link>

          <Link href="/register" className="lu-header-cta">
            Buat website
            <ArrowRight size={17} />
          </Link>
        </div>
      </header>

      {/* BANNER: BELOW HEADER */}
      <BannerPlacement
        banners={getBanners('below_header')}
        placement="below_header"
      />

      <div className="blog-detail-container">
        <div className="blog-breadcrumb">
          <Link href="/">Beranda</Link>
          <span>/</span>
          <Link href="/blog">Blog</Link>

          {category?.name && category?.slug && (
            <>
              <span>/</span>
              <Link href={`/blog/kategori/${category.slug}`}>
                {category.name}
              </Link>
            </>
          )}

          <span>/</span>
          <span>{article.title}</span>
        </div>

        <div
          className="blog-detail-layout"
          style={{
            gridTemplateColumns: layoutColumns,
          }}
        >
          {/* LEFT SIDEBAR */}
          {hasLeftSidebar && (
            <aside className="blog-detail-sidebar blog-detail-sidebar-left">
              <BannerPlacement
                banners={leftSidebarBanners}
                placement="left_sidebar"
                location="sidebar"
              />
            </aside>
          )}

          {/* MAIN CONTENT */}
          <div className="blog-detail-main">
            <article>
              <header className="blog-article-heading">
                {category?.name && (
                  category?.slug ? (
                    <Link
                      href={`/blog/kategori/${category.slug}`}
                      className="blog-article-category"
                      aria-label={`Lihat artikel kategori ${category.name}`}
                    >
                      {category.name}
                    </Link>
                  ) : (
                    <span className="blog-article-category">
                      {category.name}
                    </span>
                  )
                )}

                <h1>{article.title}</h1>

                {article.excerpt && (
                  <p className="blog-article-excerpt">
                    {article.excerpt}
                  </p>
                )}

                <div className="blog-article-meta">
                  <span>LinkUsaha</span>
                  <span>•</span>
                  <time dateTime={article.published_at}>
                    {formatDate(article.published_at)}
                  </time>
                </div>
              </header>

              {/* BANNER: BELOW ARTICLE TITLE */}
              <BannerPlacement
                banners={getBanners('below_article_title')}
                placement="below_article_title"
              />

              <div className="blog-article-cover">
                <img
                  src={article.cover_image || DEFAULT_BLOG_COVER}
                  alt={article.title}
                  fetchPriority="high"
                />
              </div>

              <div className="blog-article-body">
                {renderMarkdown(article.content, sectionBanners)}
              </div>
            </article>

            {/* BANNER: BELOW ARTICLE */}
            <BannerPlacement
              banners={getBanners('below_article')}
              placement="below_article"
            />

            {/* TOMBOL KEMBALI */}
            <div className="blog-back-link">
              <Link href="/blog" className="blog-back-button">
                <ArrowLeft size={17} />
                <span>Kembali ke semua artikel</span>
              </Link>
            </div>

            {/* BANNER: ABOVE RELATED ARTICLES */}
            {relatedArticles.length > 0 && (
              <BannerPlacement
                banners={getBanners('above_related')}
                placement="above_related"
              />
            )}

            {/* ARTIKEL TERKAIT */}
            {relatedArticles.length > 0 && (
              <section className="blog-related-section">
                <div className="blog-related-heading">
                  <div>
                    <span className="blog-section-eyebrow">
                      BACA JUGA
                    </span>
                    <h2>Artikel lainnya</h2>
                  </div>

                  <Link href="/blog">
                    Lihat semua artikel →
                  </Link>
                </div>

                <div className="blog-related-grid">
                  {relatedArticles.map((item, index) => {
                    const itemCategory = Array.isArray(item.blog_categories)
                      ? item.blog_categories[0]
                      : item.blog_categories;

                    return (
                      <div
                        className="blog-related-item"
                        key={item.id}
                      >
                        <article className="blog-related-card">
                          <Link
                            href={`/blog/${item.slug}`}
                            className="blog-related-card-link"
                          >
                            <div className="blog-related-image">
                              <img
                                src={item.cover_image || DEFAULT_BLOG_COVER}
                                alt={item.title}
                                loading="lazy"
                              />
                            </div>
                          </Link>

                          <div className="blog-related-content">
                            {itemCategory?.name && (
                              itemCategory?.slug ? (
                                <Link
                                  href={`/blog/kategori/${itemCategory.slug}`}
                                  className="blog-related-category"
                                >
                                  {itemCategory.name}
                                </Link>
                              ) : (
                                <span className="blog-related-category">
                                  {itemCategory.name}
                                </span>
                              )
                            )}

                            <h3>
                              <Link href={`/blog/${item.slug}`}>
                                {item.title}
                              </Link>
                            </h3>

                            <time dateTime={item.published_at}>
                              {formatDate(item.published_at)}
                            </time>
                          </div>
                        </article>

                        {/* BANNER: BETWEEN RELATED ARTICLES */}
                        {index === 0 && relatedBanners.length > 0 && (
                          <BannerPlacement
                            banners={relatedBanners}
                            placement="between_related"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          {hasRightSidebar && (
            <aside className="blog-detail-sidebar blog-detail-sidebar-right">
              <BannerPlacement
                banners={rightSidebarBanners}
                placement="right_sidebar"
                location="sidebar"
              />
            </aside>
          )}
        </div>
      </div>

      {/* BANNER: ABOVE FOOTER */}
      <BannerPlacement
        banners={getBanners('above_footer')}
        placement="above_footer"
      />

      <footer className="blog-detail-footer">
        <p>
          © {new Date().getFullYear()} LinkUsaha. Semua hak dilindungi.
        </p>

        <Link href="/">
          Buat website usaha sendiri
        </Link>
      </footer>

      <style>{`
        .blog-detail-page {
          min-height: 100vh;
          background: #fff;
          color: #17211d;
        }

        /* HEADER LANDING PAGE */
        .blog-detail-page .lu-header {
          position: sticky;
          top: 0;
          z-index: 20;
          width: 100%;
          max-width: none;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
          padding: 15px max(24px, calc((100% - 1160px) / 2));
          background: rgba(255, 255, 255, .96);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid #edf1ee;
        }

        .blog-detail-page .lu-header-brand {
          display: inline-flex;
          flex-direction: column;
          align-items: flex-start;
          flex-shrink: 0;
          color: #17211d;
          font-size: 21px;
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.7px;
          text-decoration: none;
        }

        .blog-detail-page .lu-header-brand span {
          color: #16845b;
        }

        .blog-detail-page .lu-header-brand small {
          margin-top: 4px;
          color: #87928b;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: .1px;
        }

        .blog-detail-page .lu-header-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 28px;
        }

        .blog-detail-page .lu-nav-link {
          color: #65736b;
          font-size: 13px;
          font-weight: 650;
          text-decoration: none;
          transition: color .2s ease;
        }

        .blog-detail-page .lu-nav-link:hover,
        .blog-detail-page .lu-nav-link.active {
          color: #16845b;
        }

        .blog-detail-page .lu-header-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 20px;
          flex-shrink: 0;
        }

        .blog-detail-page .lu-login-link {
          color: #35433b;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: color .2s ease;
        }

        .blog-detail-page .lu-login-link:hover {
          color: #16845b;
        }

        .blog-detail-page .lu-header-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 43px;
          padding: 0 17px;
          border-radius: 11px;
          background: #16845b;
          color: #fff;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          transition: background .2s ease, transform .2s ease;
        }

        .blog-detail-page .lu-header-cta:hover {
          background: #106744;
          transform: translateY(-1px);
        }

        .blog-detail-container {
          width: min(100% - 40px, 1200px);
          margin: 0 auto;
          padding: 34px 0 80px;
        }

        .blog-breadcrumb {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          align-items: center;
          margin-bottom: 34px;
          color: #89958e;
          font-size: 13px;
        }

        .blog-breadcrumb a {
          color: #16845b;
          text-decoration: none;
        }

        .blog-breadcrumb span:last-child {
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* ARTICLE LAYOUT */
        .blog-detail-layout {
          display: grid;
          grid-template-columns: minmax(0, 900px);
          justify-content: center;
          align-items: start;
          gap: 24px;
        }

        .blog-detail-main {
          width: 100%;
          min-width: 0;
        }

        .blog-detail-sidebar {
          width: 100%;
          min-width: 0;
        }

        .blog-detail-sidebar .detail-banner-placement {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .blog-detail-sidebar .detail-banner {
          position: sticky;
          top: 90px;
        }

        .blog-article-heading {
          max-width: 780px;
          margin: 0 auto 30px;
          text-align: center;
        }

        .blog-article-category {
          display: inline-flex;
          padding: 7px 13px;
          border-radius: 30px;
          background: #eaf5ef;
          color: #16845b;
          font-size: 12px;
          font-weight: 750;
          margin-bottom: 18px;
          text-decoration: none;
          transition: background .2s ease, color .2s ease;
        }

        a.blog-article-category:hover {
          background: #d8eddf;
          color: #106744;
        }

        .blog-article-heading h1 {
          margin: 0;
          font-size: clamp(30px, 5vw, 48px);
          line-height: 1.17;
          letter-spacing: -1.5px;
          font-weight: 850;
        }

        .blog-article-excerpt {
          max-width: 680px;
          margin: 20px auto 0;
          color: #68766e;
          font-size: 17px;
          line-height: 1.75;
        }

        .blog-article-meta {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          margin-top: 22px;
          color: #87928b;
          font-size: 13px;
        }

        .blog-article-meta span:first-child {
          color: #16845b;
          font-weight: 750;
        }

        .blog-article-cover {
          width: 100%;
          aspect-ratio: 16 / 8.5;
          overflow: hidden;
          border-radius: 22px;
          background: #eaf5ef;
          margin-bottom: 42px;
        }

        .blog-article-cover img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .blog-article-body {
          max-width: 760px;
          margin: 0 auto;
          color: #35433b;
          font-size: 17px;
          line-height: 1.9;
          overflow-wrap: anywhere;
        }

        .blog-article-body p {
          margin: 0 0 22px;
        }

        .blog-article-body h2 {
          margin: 42px 0 16px;
          color: #17211d;
          font-size: 29px;
          line-height: 1.3;
          letter-spacing: -.5px;
        }

        .blog-article-body h3 {
          margin: 32px 0 13px;
          color: #17211d;
          font-size: 23px;
          line-height: 1.4;
        }

        .blog-article-body h4 {
          margin: 26px 0 12px;
          color: #17211d;
          font-size: 19px;
        }

        .blog-article-body ul,
        .blog-article-body ol {
          margin: 0 0 24px;
          padding-left: 28px;
        }

        .blog-article-body li {
          margin-bottom: 9px;
          padding-left: 5px;
        }

        .blog-article-body blockquote {
          margin: 28px 0;
          padding: 18px 24px;
          border-left: 4px solid #16845b;
          border-radius: 0 12px 12px 0;
          background: #f1f7f3;
          color: #426151;
          font-size: 18px;
        }

        .blog-article-body a {
          color: #16845b;
          font-weight: 650;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .blog-article-body code {
          padding: 3px 7px;
          border-radius: 5px;
          background: #f0f3f1;
          font-size: .9em;
        }

        .blog-article-body hr {
          border: 0;
          border-top: 1px solid #e7ece8;
          margin: 32px 0;
        }

        /* TOMBOL KEMBALI */
        .blog-back-link {
          max-width: 760px;
          margin: 45px auto 0;
          padding-top: 25px;
          border-top: 1px solid #edf1ee;
          display: flex;
          justify-content: center;
        }

        .blog-back-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 46px;
          padding: 12px 18px;
          border: 1px solid #16845b;
          border-radius: 12px;
          background: #16845b;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: background .2s ease, transform .2s ease;
        }

        .blog-back-button:hover {
          background: #106744;
          border-color: #106744;
          color: #fff;
          transform: translateY(-2px);
        }

        /* RELATED ARTICLES */
        .blog-related-section {
          margin-top: 80px;
          padding-top: 38px;
          border-top: 1px solid #edf1ee;
        }

        .blog-related-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .blog-section-eyebrow {
          color: #16845b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.3px;
        }

        .blog-related-heading h2 {
          margin: 7px 0 0;
          font-size: 27px;
          letter-spacing: -.6px;
        }

        .blog-related-heading > a {
          color: #16845b;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }

        .blog-related-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          align-items: start;
        }

        .blog-related-item {
          min-width: 0;
        }

        .blog-related-item > .detail-banner-placement {
          margin-top: 18px;
        }

        .blog-related-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e9eeea;
          border-radius: 15px;
          background: #fff;
          color: inherit;
          transition: transform .2s, box-shadow .2s;
        }

        .blog-related-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(23, 50, 35, .08);
        }

        .blog-related-card-link {
          display: block;
          color: inherit;
          text-decoration: none;
        }

        .blog-related-image {
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #eaf5ef;
        }

        .blog-related-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .blog-related-content {
          padding: 17px;
        }

        .blog-related-category {
          display: inline-flex;
          color: #16845b;
          font-size: 11px;
          font-weight: 750;
          text-decoration: none;
        }

        a.blog-related-category:hover {
          color: #106744;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .blog-related-content h3 {
          margin: 8px 0 13px;
          font-size: 16px;
          line-height: 1.45;
        }

        .blog-related-content h3 a {
          color: #17211d;
          text-decoration: none;
        }

        .blog-related-content h3 a:hover {
          color: #16845b;
        }

        .blog-related-content time {
          color: #87928b;
          font-size: 12px;
        }

        /* FOOTER */
        .blog-detail-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 25px max(24px, calc((100% - 1160px) / 2));
          border-top: 1px solid #edf1ee;
          color: #87928b;
          font-size: 13px;
        }

        .blog-detail-footer p {
          margin: 0;
        }

        .blog-detail-footer a {
          color: #16845b;
          font-weight: 700;
          text-decoration: none;
        }

        /* =====================================
           BANNER STYLING
        ===================================== */

        .detail-banner-placement {
          width: 100%;
          min-width: 0;
        }

        .detail-banner {
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border-radius: 12px;
        }

        .detail-banner a {
          display: block;
          width: 100%;
        }

        .detail-banner img {
          display: block;
          width: 100%;
          height: auto;
          max-width: 100%;
          object-fit: contain;
        }

        .detail-banner-horizontal {
          width: 100%;
        }

        .detail-banner-vertical {
          width: 100%;
        }

        .detail-banner-compact {
          width: 100%;
          max-width: 680px;
          margin-left: auto;
          margin-right: auto;
        }

        .detail-banner-auto {
          width: 100%;
        }

        .detail-banner-below_header,
        .detail-banner-above_footer {
          width: min(100% - 40px, 1200px);
          margin: 18px auto;
        }

        .detail-banner-below_article_title {
          margin: 0 auto 30px;
        }

        .detail-banner-above_related {
          margin-top: 35px;
        }

        .detail-banner-between_article_sections {
          margin: 30px 0;
        }

        .detail-banner-between_related {
          margin: 12px 0;
        }

        .detail-banner-below_article {
          margin: 35px 0;
        }

        .detail-banner-left_sidebar,
        .detail-banner-right_sidebar {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        /* RESPONSIVE */
        @media (max-width: 1100px) {
          .blog-detail-layout {
            grid-template-columns: minmax(0, 900px) !important;
          }

          .blog-detail-sidebar {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
          }

          .blog-detail-sidebar .detail-banner {
            position: static;
          }

          .blog-detail-sidebar .detail-banner-placement {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
          }
        }

        @media (max-width: 700px) {
          .blog-detail-page .lu-header {
            padding: 13px 18px;
            gap: 12px;
          }

          .blog-detail-page .lu-header-brand {
            font-size: 18px;
          }

          .blog-detail-page .lu-header-brand small {
            font-size: 9px;
          }

          .blog-detail-page .lu-header-actions {
            gap: 12px;
          }

          .blog-detail-page .lu-login-link {
            font-size: 12px;
          }

          .blog-detail-page .lu-header-cta {
            min-height: 39px;
            padding: 0 12px;
            font-size: 11px;
            gap: 5px;
          }

          .blog-detail-container {
            width: min(100% - 32px, 900px);
            padding-top: 25px;
          }

          .blog-article-heading h1 {
            letter-spacing: -.8px;
          }

          .blog-article-excerpt {
            font-size: 15px;
          }

          .blog-article-cover {
            border-radius: 15px;
            margin-bottom: 30px;
          }

          .blog-article-body {
            font-size: 16px;
            line-height: 1.85;
          }

          .blog-article-body h2 {
            font-size: 25px;
          }

          .blog-related-grid {
            grid-template-columns: 1fr;
          }

          .blog-related-heading {
            align-items: start;
            flex-direction: column;
          }

          .blog-detail-footer {
            align-items: flex-start;
            flex-direction: column;
            padding: 22px 18px;
          }
        }

        @media (max-width: 640px) {
          .blog-detail-page .lu-header-nav {
            display: none;
          }
        }

        @media (max-width: 600px) {
          .detail-banner-below_header,
          .detail-banner-above_footer {
            width: calc(100% - 32px);
          }

          .blog-detail-sidebar {
            grid-template-columns: minmax(0, 1fr);
          }

          .blog-detail-sidebar .detail-banner-placement {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 420px) {
          .blog-detail-page .lu-header-brand {
            font-size: 16px;
          }

          .blog-detail-page .lu-header-actions {
            gap: 9px;
          }

          .blog-detail-page .lu-header-cta {
            min-height: 37px;
            padding: 0 10px;
            font-size: 10px;
          }
        }
      `}</style>
    </main>
  );
}
