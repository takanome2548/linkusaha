
import Link from 'next/link';
import { ActionButton } from '@/components/ui/action-button';
import { createClient } from '@/lib/supabase/server';

import {
  ArrowRight,
  Check,
  MessageCircle,
  Palette,
  Smartphone,
  Store,
  ShoppingBag,
  Sparkles,
  Globe,
  MousePointerClick,
  Rocket,
  ShieldCheck,
  ChevronDown,
  Image as ImageIcon,
  Star,
  MapPin,
  Instagram,
  LayoutTemplate,
  CalendarDays,
  BookOpen,
} from 'lucide-react';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

const siteDescription =
  'LinkUsaha membantu UMKM memiliki website usaha sendiri tanpa coding. Tampilkan profil, katalog produk, galeri, testimoni, lokasi, dan terima pesanan melalui WhatsApp mulai Rp10.000 per 30 hari.';

const DEFAULT_BLOG_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='750' viewBox='0 0 1200 750'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%2316845b'/%3E%3Cstop offset='1' stop-color='%232879c7'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='750' fill='url(%23g)'/%3E%3Ccircle cx='980' cy='130' r='230' fill='%23ffffff' opacity='.08'/%3E%3Ccircle cx='180' cy='700' r='280' fill='%23ffffff' opacity='.07'/%3E%3Ctext x='600' y='365' font-family='Arial,sans-serif' font-size='82' font-weight='700' text-anchor='middle' fill='white'%3ELinkUsaha%3C/text%3E%3Ctext x='600' y='435' font-family='Arial,sans-serif' font-size='30' text-anchor='middle' fill='white' opacity='.9'%3EArtikel dan Inspirasi UMKM%3C/text%3E%3C/svg%3E";

export const metadata = {
  title: {
    absolute: 'LinkUsaha — Buat Website UMKM Sendiri, Tanpa Ribet',
  },
  description: siteDescription,
  applicationName: 'LinkUsaha',
  keywords: [
    'LinkUsaha',
    'website UMKM',
    'buat website UMKM',
    'website usaha sendiri',
    'website bisnis',
    'website toko online',
    'katalog produk online',
    'website usaha kecil',
    'website kuliner',
    'website toko online WhatsApp',
    'digitalisasi UMKM',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: siteUrl,
    siteName: 'LinkUsaha',
    title: 'LinkUsaha — Buat Website UMKM Sendiri, Tanpa Ribet',
    description: siteDescription,
    images: [
      {
        url: '/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'LinkUsaha - Website usaha sendiri, tanpa ribet',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LinkUsaha — Buat Website UMKM Sendiri, Tanpa Ribet',
    description: siteDescription,
    images: ['/opengraph-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'LinkUsaha',
      url: siteUrl,
      description: siteDescription,
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'LinkUsaha',
      url: siteUrl,
      description: siteDescription,
      inLanguage: 'id-ID',
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/#webpage`,
      url: siteUrl,
      name: 'LinkUsaha — Buat Website UMKM Sendiri, Tanpa Ribet',
      description: siteDescription,
      inLanguage: 'id-ID',
      isPartOf: {
        '@id': `${siteUrl}/#website`,
      },
    },
  ],
};

const showcases = [
  {
    name: 'Kedai Senja',
    category: 'KEDAI KOPI',
    image:
      'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=900&q=85',
    theme: '#9b6849',
    label: 'Kopi & Kuliner',
    className: 'showcase-main',
  },
  {
    name: 'Ruang Fashion',
    category: 'FASHION',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=85',
    theme: '#b47b85',
    label: 'Fashion',
    className: 'showcase-top',
  },
  {
    name: 'Dapur Ibu',
    category: 'MAKANAN',
    image:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=85',
    theme: '#d28b45',
    label: 'Kuliner',
    className: 'showcase-bottom',
  },
];

const features = [
  {
    icon: Store,
    title: 'Website usaha sendiri',
    description:
      'Miliki halaman khusus untuk memperkenalkan profil, informasi bisnis, dan produk kepada pelanggan.',
  },
  {
    icon: ShoppingBag,
    title: 'Katalog produk',
    description:
      'Tampilkan produk beserta foto, harga, dan informasi ketersediaannya agar pelanggan lebih mudah memilih.',
  },
  {
    icon: MessageCircle,
    title: 'Pesanan melalui WhatsApp',
    description:
      'Hubungkan website dengan WhatsApp agar pelanggan dapat bertanya dan melakukan pemesanan langsung.',
  },
  {
    icon: ImageIcon,
    title: 'Galeri foto usaha',
    description:
      'Tampilkan foto produk, tempat usaha, atau aktivitas bisnis untuk memberikan gambaran kepada pelanggan.',
  },
  {
    icon: Star,
    title: 'Testimoni pelanggan',
    description:
      'Tampilkan ulasan pelanggan untuk membantu calon pembeli mengenal pengalaman pelanggan lainnya.',
  },
  {
    icon: Palette,
    title: 'Atur tampilan website',
    description:
      'Pilih preset desain, warna tema, dan atur bagian website melalui editor yang mudah digunakan.',
  },
  {
    icon: MapPin,
    title: 'Informasi lokasi usaha',
    description:
      'Cantumkan alamat dan tautan Google Maps agar pelanggan dapat menemukan lokasi usahamu.',
  },
  {
    icon: Instagram,
    title: 'Tautan media sosial',
    description:
      'Hubungkan website dengan media sosial dan kanal penjualan online yang digunakan oleh usahamu.',
  },
  {
    icon: Smartphone,
    title: 'Responsif di berbagai perangkat',
    description:
      'Website dirancang agar nyaman dibuka melalui smartphone, tablet, maupun komputer.',
  },
];

const steps = [
  {
    number: '01',
    icon: MousePointerClick,
    title: 'Buat akun',
    description:
      'Daftar dan isi informasi dasar tentang usaha yang ingin kamu tampilkan secara online.',
  },
  {
    number: '02',
    icon: LayoutTemplate,
    title: 'Atur website',
    description:
      'Pilih desain, tambahkan informasi usaha, produk, foto galeri, dan konten lainnya.',
  },
  {
    number: '03',
    icon: Rocket,
    title: 'Aktifkan dan publikasikan',
    description:
      'Aktifkan langganan, publikasikan website, lalu bagikan link usaha kepada pelanggan.',
  },
];

const faqs = [
  {
    question: 'Apakah saya harus bisa coding untuk membuat website?',
    answer:
      'Tidak. Kamu cukup mengisi informasi usaha, menambahkan produk, memilih desain, dan mengatur konten melalui dashboard LinkUsaha. Tidak perlu membuat website dari nol atau menulis kode program.',
  },
  {
    question: 'Berapa biaya menggunakan LinkUsaha?',
    answer:
      'Biaya berlangganan LinkUsaha adalah Rp10.000 per 30 hari. Dengan berlangganan, website usaha dapat dipublikasikan selama masa langganan aktif.',
  },
  {
    question: 'Bagaimana pelanggan memesan produk?',
    answer:
      'Pelanggan dapat memilih produk dan menghubungi pemilik usaha melalui WhatsApp. Pemilik usaha juga dapat mengaktifkan fitur keranjang agar pelanggan bisa mengirim beberapa produk dalam satu pesan.',
  },
  {
    question: 'Apakah fitur keranjang wajib digunakan?',
    answer:
      'Tidak. Fitur keranjang bersifat opsional. Jika tidak diaktifkan, pelanggan tetap dapat menghubungi pemilik usaha melalui WhatsApp dari produk yang dipilih.',
  },
  {
    question: 'Apakah saya bisa mengubah desain website?',
    answer:
      'Ya. Kamu dapat memilih preset desain, mengatur warna tema, serta mengelola bagian website seperti profil usaha, produk, galeri, testimoni, lokasi, dan informasi kontak.',
  },
  {
    question: 'Apakah saya bisa menampilkan galeri dan testimoni?',
    answer:
      'Ya. Kamu dapat menambahkan foto galeri dan testimoni pelanggan melalui menu pengelolaan masing-masing. Bagian tersebut dapat diatur untuk ditampilkan atau disembunyikan melalui pengaturan website.',
  },
  {
    question: 'Apakah website bisa dibuka melalui HP?',
    answer:
      'Ya. Website LinkUsaha dirancang responsif sehingga dapat dibuka melalui smartphone, tablet, maupun komputer.',
  },
  {
    question: 'Apakah LinkUsaha cocok untuk berbagai jenis UMKM?',
    answer:
      'LinkUsaha dapat digunakan untuk berbagai jenis usaha, seperti kuliner, fashion, toko produk, jasa, dan bisnis kecil lainnya.',
  },
];

function formatBlogDate(date) {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsedDate);
}

function getBlogExcerpt(article) {
  if (article.excerpt?.trim()) {
    return article.excerpt.trim();
  }

  const plainText = (article.content || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plainText) {
    return 'Baca artikel terbaru dari LinkUsaha untuk mendapatkan informasi dan inspirasi seputar pengembangan usaha.';
  }

  return plainText.length > 145
    ? `${plainText.slice(0, 145).trim()}...`
    : plainText;
}

async function getLatestBlogPosts() {
  try {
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
        published_at,
        blog_categories (
          name,
          slug
        )
      `)
      .eq('status', 'published')
      .not('published_at', 'is', null)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(3);

    if (error) {
      console.error(
        'Gagal mengambil artikel terbaru:',
        error.message
      );

      return [];
    }

    return data || [];
  } catch (error) {
    console.error(
      'Terjadi kesalahan saat mengambil artikel:',
      error
    );

    return [];
  }
}

// =====================================================
// HOMEPAGE BANNERS
// =====================================================

async function getHomepageBanners() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('site_banners')
      .select(
        'id, title, placement, image_path, target_url, alt_text, sort_order, design_variant'
      )
      .eq('page_type', 'homepage')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Gagal mengambil banner homepage:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      return [];
    }

    return (data || []).map((banner) => {
      const { data: imageData } = supabase.storage
        .from('site-banners')
        .getPublicUrl(banner.image_path);

      return {
        ...banner,
        design_variant: banner.design_variant || 'auto',
        image_url: imageData.publicUrl,
      };
    });
  } catch (error) {
    console.error('Kesalahan mengambil banner homepage:', {
      message: error?.message,
      cause: error?.cause?.message,
      stack: error?.stack,
    });

    return [];
  }
}

function HomepageBannerPlacement({ banners, placement }) {
  const placementBanners = banners.filter(
    (banner) => banner.placement === placement
  );

  if (placementBanners.length === 0) {
    return null;
  }

  return (
    <section
      className={`lu-home-banner-section lu-home-banner-${placement}`}
      aria-label="Banner promosi"
    >
      <div className="container lu-home-banner-container">
        {placementBanners.map((banner) => {
          const image = (
            <img
              src={banner.image_url}
              alt={
                banner.alt_text ||
                banner.title ||
                'Banner promosi LinkUsaha'
              }
              loading="lazy"
              decoding="async"
            />
          );

          return (
            <div
              className={`lu-home-banner-item lu-home-banner-design-${banner.design_variant || 'auto'}`}
              key={banner.id}
            >
              {banner.target_url ? (
                <a
                  href={banner.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    banner.alt_text ||
                    banner.title ||
                    'Kunjungi tautan banner'
                  }
                >
                  {image}
                </a>
              ) : (
                image
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function createLatestBlogSchema(articles) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Artikel Terbaru LinkUsaha',
    description:
      'Artikel, tips, dan informasi seputar website serta pengembangan UMKM.',
    url: `${siteUrl}/#artikel`,
    numberOfItems: articles.length,
    itemListElement: articles.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'BlogPosting',
        headline: article.title,
        url: `${siteUrl}/blog/${article.slug}`,
        ...(article.cover_image
          ? { image: article.cover_image }
          : {}),
        ...(article.published_at
          ? { datePublished: article.published_at }
          : {}),
        inLanguage: 'id-ID',
        publisher: {
          '@type': 'Organization',
          name: 'LinkUsaha',
          url: siteUrl,
        },
      },
    })),
  };
}

function LatestBlogSection({ articles }) {
  return (
    <section className="section lu-blog-section" id="artikel">
      <div className="container">
        <div className="lu-blog-heading">
          <SectionHeading
            eyebrow="Blog LinkUsaha"
            title="Informasi dan inspirasi untuk mengembangkan usahamu."
            description="Temukan tips, panduan, dan informasi seputar website, pemasaran digital, serta pengembangan UMKM."
          />

          <Link href="/blog" className="lu-blog-all-link">
            Lihat semua artikel <ArrowRight size={17} />
          </Link>
        </div>

        {articles.length > 0 ? (
          <div className="lu-blog-grid">
            {articles.map((article) => {
              const category = Array.isArray(article.blog_categories)
                ? article.blog_categories[0]
                : article.blog_categories;

              return (
                <article className="lu-blog-card" key={article.id}>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="lu-blog-image-link"
                    aria-label={`Baca artikel ${article.title}`}
                  >
                    <img
                      src={article.cover_image || DEFAULT_BLOG_COVER}
                      alt={article.title}
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>

                  <div className="lu-blog-card-content">
                    <div className="lu-blog-meta">
                      {category?.name && (
                        <Link
                          href={
                            category.slug
                              ? `/blog/kategori/${category.slug}`
                              : '/blog'
                          }
                          className="lu-blog-category"
                        >
                          {category.name}
                        </Link>
                      )}

                      {article.published_at && (
                        <span className="lu-blog-date">
                          <CalendarDays size={14} />
                          {formatBlogDate(article.published_at)}
                        </span>
                      )}
                    </div>

                    <h3>
                      <Link href={`/blog/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>

                    <p>{getBlogExcerpt(article)}</p>

                    <Link
                      href={`/blog/${article.slug}`}
                      className="lu-blog-read-link"
                    >
                      Baca selengkapnya <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="lu-blog-empty">
            <span className="lu-blog-empty-icon">
              <BookOpen size={25} />
            </span>
            <h3>Artikel terbaru segera hadir.</h3>
            <p>
              Nantikan informasi, tips, dan inspirasi menarik seputar
              pengembangan usaha bersama LinkUsaha.
            </p>
          </div>
        )}

        <div className="lu-blog-bottom-link">
          <Link href="/blog" className="lu-blog-all-button">
            Jelajahi Blog LinkUsaha <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function WebsiteShowcase() {
  return (
    <div
      className="website-showcase"
      aria-label="Ilustrasi contoh tampilan website usaha"
    >
      <div className="showcase-decoration showcase-decoration-one" />
      <div className="showcase-decoration showcase-decoration-two" />

      <div className="showcase-floating-label">
        <Sparkles size={15} />
        <span>Contoh tampilan website usaha</span>
      </div>

      {showcases.map((item) => (
        <div
          key={item.name}
          className={`showcase-card ${item.className}`}
          style={{ '--showcase-theme': item.theme }}
        >
          <div className="showcase-browser">
            <div className="showcase-browser-dots">
              <i />
              <i />
              <i />
            </div>
            <span>Contoh website usaha</span>
          </div>

          <div className="showcase-image">
            <img
              src={item.image}
              alt={`Contoh desain website usaha ${item.label}`}
              loading={
                item.className === 'showcase-main' ? 'eager' : 'lazy'
              }
              decoding="async"
            />
            <div className="showcase-image-overlay" />
            <div className="showcase-content">
              <span>{item.category}</span>
              <strong>{item.name}</strong>
              <small>Temukan yang kamu suka.</small>
            </div>
          </div>

          <div className="showcase-card-footer">
            <div>
              <strong>{item.name}</strong>
              <span>{item.label}</span>
            </div>
            <span className="showcase-shop-icon">
              <ShoppingBag size={16} />
            </span>
          </div>
        </div>
      ))}

      <div className="showcase-note">
        <span className="showcase-note-icon">
          <Globe size={17} />
        </span>
        <div>
          <strong>Satu link untuk usahamu</strong>
          <span>Profil, produk, dan WhatsApp</span>
        </div>
        <Check size={18} className="showcase-note-check" />
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="lu-section-heading">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default async function HomePage() {
  const [latestArticles, homepageBanners] = await Promise.all([
    getLatestBlogPosts(),
    getHomepageBanners(),
  ]);

  const latestBlogSchema = createLatestBlogSchema(latestArticles);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema).replace(
            /</g,
            '\\u003c'
          ),
        }}
      />

      {latestArticles.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(latestBlogSchema).replace(
              /</g,
              '\\u003c'
            ),
          }}
        />
      )}

      <header className="site-header lu-header">
        <Link
          href="/"
          className="brand lu-header-brand"
          aria-label="LinkUsaha - Beranda"
        >
          link<span>usaha</span>
          <small>WEBSITE USAHA SENDIRI</small>
        </Link>

        <nav className="lu-nav lu-header-nav" aria-label="Navigasi utama">
          <Link href="#fitur" className="lu-nav-link">
            Fitur
          </Link>
          <Link href="#cara-kerja" className="lu-nav-link">
            Cara kerja
          </Link>
          <Link href="#harga" className="lu-nav-link">
            Harga
          </Link>
          <Link href="/blog" className="lu-nav-link">
            Blog
          </Link>
          <Link href="#faq" className="lu-nav-link">
            FAQ
          </Link>
        </nav>

        <div className="lu-header-actions">
          <Link href="/login" className="lu-login-link">
            Masuk
          </Link>

          <Link href="/register" className="lu-header-cta">
            Buat website
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* BANNER: BELOW HEADER */}
      <HomepageBannerPlacement
        banners={homepageBanners}
        placement="below_header"
      />

      <main>
        {/* HERO */}
        <section className="container hero hero-showcase">
          <div className="hero-copy">
            <div className="eyebrow">
              Website usaha sendiri, tanpa harus ribet.
            </div>

            <h1>
              Buat website UMKM{' '}
              <span style={{ color: 'var(--green)' }}>
                tanpa perlu coding.
              </span>
            </h1>

            <p>
              Tampilkan profil usaha, katalog produk, galeri, dan informasi
              bisnismu dalam satu website. Terima pesanan langsung lewat
              WhatsApp dan kelola semuanya sendiri dengan mudah.
            </p>

            <div className="hero-actions">
              <ActionButton asChild>
                <Link href="/register" className="btn">
                  Mulai buat website <ArrowRight size={17} />
                </Link>
              </ActionButton>

              <Link href="#harga" className="btn secondary">
                Lihat harga
              </Link>
            </div>

            <div className="hero-benefits">
              <span>
                <Check size={15} /> Mudah dikelola
              </span>
              <span>
                <Check size={15} /> Pesanan via WhatsApp
              </span>
              <span>
                <Check size={15} /> Tampilan responsif
              </span>
            </div>
          </div>

          <WebsiteShowcase />
        </section>

        {/* BANNER: BELOW HERO */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="below_hero"
        />

        {/* TRUST STRIP */}
        <section className="lu-trust-strip">
          <div className="container lu-trust-inner">
            <span>
              <ShieldCheck size={18} /> Dibuat untuk usaha kecil
            </span>
            <span>
              <Smartphone size={18} /> Nyaman dibuka di HP
            </span>
            <span>
              <MessageCircle size={18} /> Terhubung ke WhatsApp
            </span>
          </div>
        </section>

        {/* FEATURES */}
        <section className="section lu-section" id="fitur">
          <div className="container">
            <SectionHeading
              eyebrow="Fitur LinkUsaha"
              title="Semua kebutuhan dasar website usahamu dalam satu tempat."
              description="Mulai dari profil bisnis hingga katalog produk. LinkUsaha membantu UMKM memiliki website sendiri tanpa perlu membuat semuanya dari nol."
            />

            <div className="lu-feature-grid">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article className="lu-feature-card" key={feature.title}>
                    <div className="lu-feature-icon">
                      <Icon size={23} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* BANNER: BETWEEN FEATURES */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="between_features"
        />

        {/* HOW IT WORKS */}
        <section className="section lu-how-section" id="cara-kerja">
          <div className="container">
            <SectionHeading
              eyebrow="Cara kerja"
              title="Buat website usaha dengan langkah sederhana."
              description="Mulai dari membuat akun hingga membagikan website kepada pelanggan. Pengelolaannya bisa dilakukan sendiri."
            />

            <div className="lu-steps-grid">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <article className="lu-step-card" key={step.number}>
                    <div className="lu-step-top">
                      <span>{step.number}</span>
                      <Icon size={23} />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SHOWCASE CATEGORIES */}
        <section className="section lu-category-section">
          <div className="container">
            <SectionHeading
              eyebrow="Untuk berbagai jenis usaha"
              title="Website untuk kuliner, fashion, jasa, dan lainnya."
              description="Apa pun jenis bisnismu, tampilkan informasi usaha dan produk dengan halaman website yang lebih profesional."
            />

            <div className="lu-category-grid">
              <article className="lu-category-card">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=85"
                  alt="Contoh website usaha kuliner dan makanan"
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span>KULINER</span>
                  <h3>Makanan & minuman</h3>
                </div>
              </article>

              <article className="lu-category-card">
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=85"
                  alt="Contoh website toko fashion dan produk"
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span>RETAIL</span>
                  <h3>Fashion & produk</h3>
                </div>
              </article>

              <article className="lu-category-card">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=700&q=85"
                  alt="Contoh website usaha jasa dan layanan profesional"
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span>JASA</span>
                  <h3>Jasa & profesional</h3>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* BANNER: BETWEEN SHOWCASE */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="between_showcase"
        />

        {/* LATEST BLOG */}
        <LatestBlogSection articles={latestArticles} />

        {/* BANNER: ABOVE PRICING */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="above_pricing"
        />

        {/* PRICING */}
        <section className="section lu-pricing-section" id="harga">
          <div className="container">
            <SectionHeading
              eyebrow="Harga sederhana"
              title="Punya website usaha sendiri dengan biaya terjangkau."
              description="Satu paket berlangganan yang mudah dipahami untuk membantu usahamu tampil online."
            />

            <div className="lu-pricing-wrap">
              <article className="lu-pricing-card">
                <div className="lu-pricing-label">LINKUSAHA</div>
                <h3>Website Usaha</h3>
                <p className="lu-pricing-description">
                  Kebutuhan utama untuk menampilkan usaha dan produkmu
                  secara online.
                </p>

                <div className="lu-price">
                  <strong>Rp10.000</strong>
                  <span>/ 30 hari</span>
                </div>

                <div className="lu-pricing-divider" />

                <div className="lu-pricing-includes">
                  <span>
                    <Check size={17} /> Website usaha dengan link publik
                  </span>
                  <span>
                    <Check size={17} /> Profil dan informasi bisnis
                  </span>
                  <span>
                    <Check size={17} /> Katalog dan kategori produk
                  </span>
                  <span>
                    <Check size={17} /> Galeri foto usaha
                  </span>
                  <span>
                    <Check size={17} /> Testimoni pelanggan
                  </span>
                  <span>
                    <Check size={17} /> Pilihan desain dan warna tema
                  </span>
                  <span>
                    <Check size={17} /> Pemesanan melalui WhatsApp
                  </span>
                  <span>
                    <Check size={17} /> Informasi lokasi dan media sosial
                  </span>
                  <span>
                    <Check size={17} /> Dashboard pengelolaan
                  </span>
                  <span>
                    <Check size={17} /> Tampilan responsif di berbagai perangkat
                  </span>
                </div>

                <ActionButton asChild>
                  <Link href="/register" className="btn lu-pricing-button">
                    Mulai berlangganan <ArrowRight size={17} />
                  </Link>
                </ActionButton>

                <p className="lu-pricing-footnote">
                  Rp10.000 untuk setiap periode 30 hari.
                </p>
              </article>

              <div className="lu-pricing-aside">
                <div className="lu-pricing-aside-icon">
                  <Sparkles size={24} />
                </div>
                <h3>Satu website untuk memperkenalkan usahamu.</h3>
                <p>
                  Bagikan alamat website di bio media sosial, katalog
                  WhatsApp, atau materi promosi. Pelanggan dapat melihat
                  informasi usaha dan menghubungimu dari satu tempat.
                </p>
                <div className="lu-pricing-aside-note">
                  <Check size={17} />
                  <span>Keranjang belanja tersedia sebagai fitur opsional.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BANNER: BETWEEN PRICING & FAQ */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="between_pricing_faq"
        />

        {/* BANNER: ABOVE FAQ */}
        <HomepageBannerPlacement
          banners={homepageBanners}
          placement="above_faq"
        />

        {/* FAQ */}
        <section className="section lu-faq-section" id="faq">
          <div className="container lu-faq-layout">
            <div className="lu-faq-intro">
              <div className="eyebrow">Pertanyaan umum</div>
              <h2>Pertanyaan tentang website LinkUsaha.</h2>
              <p>
                Temukan jawaban seputar cara membuat website UMKM, biaya
                berlangganan, pengelolaan konten, dan cara menerima pesanan
                melalui LinkUsaha.
              </p>
              <Link href="/register" className="lu-faq-link">
                Mulai buat website <ArrowRight size={16} />
              </Link>
            </div>

            <div className="lu-faq-list">
              {faqs.map((faq) => (
                <details className="lu-faq-item" key={faq.question}>
                  <summary>
                    <span>{faq.question}</span>
                    <ChevronDown size={18} />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="section lu-final-section">
          <div className="container">
            <div className="lu-final-card">
              <div className="lu-final-decoration" />
              <div className="lu-final-content">
                <div className="eyebrow">
                  Saatnya usahamu tampil online
                </div>
                <h2>Mulai bangun website usahamu hari ini.</h2>
                <p>
                  Tampilkan produk, galeri, dan informasi usaha. Bagikan
                  link website dan terima pesanan pelanggan melalui WhatsApp.
                </p>
                <ActionButton asChild>
                  <Link href="/register" className="btn lu-final-button">
                    Buat website sekarang <ArrowRight size={17} />
                  </Link>
                </ActionButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* BANNER: ABOVE FOOTER */}
      <HomepageBannerPlacement
        banners={homepageBanners}
        placement="above_footer"
      />

      <footer className="footer lu-footer">
        <div className="container lu-footer-inner">
          <div>
            <Link href="/" className="brand">
              link<span>usaha</span>
            </Link>
            <p>Website usaha sendiri, tanpa harus ribet.</p>
          </div>

          <div className="lu-footer-links">
            <Link href="#fitur">Fitur</Link>
            <Link href="#cara-kerja">Cara kerja</Link>
            <Link href="#harga">Harga</Link>
            <Link href="/blog">Blog</Link>
            <Link href="#faq">FAQ</Link>
            <Link href="/login">Masuk</Link>
          </div>

          <div className="lu-footer-copy">
            © {new Date().getFullYear()} LinkUsaha.
          </div>
        </div>
      </footer>
    </>
  );
}
