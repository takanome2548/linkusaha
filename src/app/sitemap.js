
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

export default async function sitemap() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('business_storefronts')
    .select('slug, updated_at');

  if (error) {
    console.error('Sitemap bisnis error:', error);
  }

  const businessUrls = (data || [])
    .filter((business) => business.slug)
    .map((business) => ({
      url: `${siteUrl}/${business.slug}`,
      lastModified: business.updated_at
        ? new Date(business.updated_at)
        : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...businessUrls,
  ];
}
