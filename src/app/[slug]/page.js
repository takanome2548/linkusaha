
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StorefrontClient } from '@/components/storefront/storefront-client';

export const dynamic = 'force-dynamic';

const appUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.vercel.app'
).replace(/\/+$/, '');

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business, error } = await supabase
    .from('business_storefronts')
    .select('name, description, logo_path, cover_path')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !business) {
    return {
      title: 'Website tidak ditemukan',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonical = `${appUrl}/${slug}`;

  const description = (
    business.description?.trim() ||
    `Lihat informasi, produk, dan layanan ${business.name} di website resmi LinkUsaha.`
  ).slice(0, 160);

  const imagePath = business.cover_path || business.logo_path;

  const imageUrl = imagePath
    ? supabase.storage
        .from('business-assets')
        .getPublicUrl(imagePath).data.publicUrl
    : null;

  const title = `${business.name} | LinkUsaha`;

  return {
    title: business.name,
    description,

    alternates: {
      canonical,
    },

    openGraph: {
      type: 'website',
      locale: 'id_ID',
      siteName: 'LinkUsaha',
      title,
      description,
      url: canonical,
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            alt: `Website ${business.name}`,
          },
        ],
      }),
    },

    twitter: {
      card: imageUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(imageUrl && {
        images: [imageUrl],
      }),
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BusinessStorefront({ params }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business, error: businessError } = await supabase
    .from('business_storefronts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (businessError || !business) {
    notFound();
  }

  const [
    { data: products, error: productsError },
    { data: settings },
  ] = await Promise.all([
    supabase
      .from('products')
      .select('*')
      .eq('business_id', business.id)
      .eq('is_active', true)
      .order('sort_order')
      .order('created_at'),

    supabase
      .from('business_settings')
      .select('cart_enabled')
      .eq('business_id', business.id)
      .maybeSingle(),
  ]);

  if (productsError) {
    throw new Error('Gagal memuat produk website.');
  }

  const publicUrl = (path) =>
    path
      ? supabase.storage
          .from('business-assets')
          .getPublicUrl(path).data.publicUrl
      : null;

  const safeBusiness = {
    ...business,
    cover_url: publicUrl(business.cover_path),
    logo_url: publicUrl(business.logo_path),
  };

  const safeProducts = (products || []).map((product) => ({
    ...product,
    image_url: publicUrl(product.image_path),
  }));

  return (
    <StorefrontClient
      business={safeBusiness}
      products={safeProducts}
      cartEnabled={Boolean(settings?.cart_enabled)}
    />
  );
}
