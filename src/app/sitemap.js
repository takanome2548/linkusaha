
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

export default async function sitemap() {
  const supabase = await createClient();

  const now = new Date();

  // ==========================================
  // HALAMAN UTAMA DAN BLOG
  // ==========================================

  const staticUrls = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  // ==========================================
  // WEBSITE UMKM
  // ==========================================

  const {
    data: businesses,
    error: businessError,
  } = await supabase
    .from('business_storefronts')
    .select('slug, updated_at');

  if (businessError) {
    console.error(
      'Gagal mengambil data website untuk sitemap:',
      businessError
    );
  }

  const businessUrls = (businesses || [])
    .filter((business) => business.slug)
    .map((business) => ({
      url: `${siteUrl}/${business.slug}`,
      lastModified: business.updated_at
        ? new Date(business.updated_at)
        : now,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  // ==========================================
  // ARTIKEL BLOG YANG SUDAH DIPUBLIKASIKAN
  // ==========================================

  const {
    data: articles,
    error: articleError,
  } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at')
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', now.toISOString());

  if (articleError) {
    console.error(
      'Gagal mengambil artikel blog untuk sitemap:',
      articleError
    );
  }

  const articleUrls = (articles || [])
    .filter((article) => article.slug)
    .map((article) => ({
      url: `${siteUrl}/blog/${article.slug}`,
      lastModified: new Date(
        article.updated_at || article.published_at || now
      ),
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  // ==========================================
  // KATEGORI BLOG
  // ==========================================

  const {
    data: categories,
    error: categoryError,
  } = await supabase
    .from('blog_categories')
    .select('slug, updated_at');

  if (categoryError) {
    console.error(
      'Gagal mengambil kategori blog untuk sitemap:',
      categoryError
    );
  }

  const categoryUrls = (categories || [])
    .filter((category) => category.slug)
    .map((category) => ({
      url: `${siteUrl}/blog/kategori/${category.slug}`,
      lastModified: category.updated_at
        ? new Date(category.updated_at)
        : now,
      changeFrequency: 'weekly',
      priority: 0.5,
    }));

  // ==========================================
  // GABUNGKAN SELURUH URL
  // ==========================================

  return [
    ...staticUrls,
    ...businessUrls,
    ...articleUrls,
    ...categoryUrls,
  ];
}
