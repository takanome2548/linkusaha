import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StorefrontClient } from '@/components/storefront/storefront-client';

export const dynamic = 'force-dynamic';

const appUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://linkusaha.my.id'
).replace(/\/+$/, '');

// ==========================================
// SEO METADATA
// ==========================================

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

// ==========================================
// PUBLIC BUSINESS STOREFRONT
// ==========================================

export default async function BusinessStorefront({ params }) {
  const { slug } = await params;
  const supabase = await createClient();

  // ==========================================
  // AMBIL DATA BISNIS PUBLIK
  // ==========================================

  const { data: business, error: businessError } = await supabase
    .from('business_storefronts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (businessError || !business) {
    notFound();
  }

  // ==========================================
  // AMBIL KONFIGURASI WEBSITE TERPUBLIKASI
  // ==========================================

  const {
    data: publishedConfig,
    error: configError,
  } = await supabase.rpc('get_published_website_config', {
    target_business_id: business.id,
  });

  if (configError) {
    console.error('Gagal mengambil konfigurasi website:', configError);
    throw new Error('Gagal memuat konfigurasi website.');
  }

  if (
    !publishedConfig ||
    !publishedConfig.design ||
    !publishedConfig.content
  ) {
    notFound();
  }

  const designConfig = publishedConfig.design;
  const contentConfig = publishedConfig.content;

  // ==========================================
  // AMBIL PRODUK, KATEGORI, PENGATURAN,
  // DAN BANNER BISNIS
  // ==========================================

  const [
    { data: products, error: productsError },
    { data: categories, error: categoriesError },
    { data: settings },
    { data: bannerData, error: bannerError },
  ] = await Promise.all([
    // Produk aktif milik bisnis.
    supabase
      .from('products')
      .select('*')
      .eq('business_id', business.id)
      .eq('is_active', true)
      .order('sort_order')
      .order('created_at'),

    // Semua kategori aktif milik bisnis.
    // Tidak ada pemeriksaan template atau jenis usaha.
    supabase
      .from('product_categories')
      .select(
        'id, name, description, image_path, sort_order, is_active'
      )
      .eq('business_id', business.id)
      .eq('is_active', true)
      .order('sort_order')
      .order('created_at'),

    // Pengaturan keranjang belanja.
    supabase
      .from('business_settings')
      .select('cart_enabled')
      .eq('business_id', business.id)
      .maybeSingle(),

    // Banner publik milik bisnis.
    //
    // RPC ini harus memverifikasi status publikasi dan
    // langganan bisnis sebelum mengembalikan banner.
    // Jangan menggantinya dengan SELECT langsung ke tabel
    // business_banners menggunakan akses anonim.
    supabase.rpc('get_published_business_banners', {
      target_business_id: business.id,
    }),
  ]);

  if (productsError) {
    console.error('Gagal memuat produk:', productsError);
    throw new Error('Gagal memuat produk website.');
  }

  if (categoriesError) {
    console.error('Gagal memuat kategori produk:', categoriesError);
    throw new Error('Gagal memuat kategori website.');
  }

  // Kegagalan RPC banner tidak boleh membuat seluruh
  // website bisnis gagal ditampilkan.
  //
  // Banner akan kosong sampai RPC tersedia dan berhasil.
  if (bannerError) {
    console.error('Gagal memuat banner bisnis:', bannerError);
  }

  const productList = products || [];
  const categoryList = categories || [];
  const rawBusinessBanners = Array.isArray(bannerData)
    ? bannerData
    : [];

  // ==========================================
  // AMBIL DETAIL PRODUK DENOMINASI
  // ==========================================

  const denominationProductIds = productList
    .filter((product) => product.product_type === 'denomination')
    .map((product) => product.id);

  let denominations = [];
  let formFields = [];

  if (denominationProductIds.length > 0) {
    const [
      { data: denominationData, error: denominationError },
      { data: formFieldData, error: formFieldError },
    ] = await Promise.all([
      // Nominal produk.
      // is_available tidak difilter agar nominal habis
      // tetap dapat ditampilkan sebagai tidak tersedia.
      supabase
        .from('product_denominations')
        .select(`
          id,
          product_id,
          name,
          price,
          sort_order,
          is_active,
          is_available
        `)
        .in('product_id', denominationProductIds)
        .eq('is_active', true)
        .order('sort_order')
        .order('created_at'),

      // Field input pelanggan.
      supabase
        .from('product_form_fields')
        .select(`
          id,
          product_id,
          label,
          field_name,
          placeholder,
          is_required,
          sort_order
        `)
        .in('product_id', denominationProductIds)
        .order('sort_order')
        .order('created_at'),
    ]);

    if (denominationError) {
      console.error(
        'Gagal memuat nominal produk:',
        denominationError
      );

      throw new Error('Gagal memuat nominal produk.');
    }

    if (formFieldError) {
      console.error(
        'Gagal memuat field pelanggan:',
        formFieldError
      );

      throw new Error('Gagal memuat konfigurasi input pelanggan.');
    }

    denominations = denominationData || [];
    formFields = formFieldData || [];
  }

  // ==========================================
  // KELOMPOKKAN NOMINAL BERDASARKAN PRODUK
  // ==========================================

  const denominationsMap = new Map();

  for (const denomination of denominations) {
    if (!denominationsMap.has(denomination.product_id)) {
      denominationsMap.set(denomination.product_id, []);
    }

    denominationsMap.get(denomination.product_id).push({
      ...denomination,
      price: Number(denomination.price),
    });
  }

  // ==========================================
  // KELOMPOKKAN FIELD PELANGGAN BERDASARKAN PRODUK
  // ==========================================

  const formFieldsMap = new Map();

  for (const field of formFields) {
    if (!formFieldsMap.has(field.product_id)) {
      formFieldsMap.set(field.product_id, []);
    }

    formFieldsMap.get(field.product_id).push(field);
  }

  // ==========================================
  // URL PUBLIK SUPABASE STORAGE
  // ==========================================

  const publicUrl = (path) =>
    path
      ? supabase.storage
          .from('business-assets')
          .getPublicUrl(path).data.publicUrl
      : null;

  // ==========================================
  // NORMALISASI DATA BISNIS
  // ==========================================

  const safeBusiness = {
    ...business,

    cover_url: publicUrl(business.cover_path),
    logo_url: publicUrl(business.logo_path),

    whatsapp: business.whatsapp_number,
    maps: business.google_maps_url,
  };

  // ==========================================
  // NORMALISASI PRODUK
  // ==========================================

  const safeProducts = productList.map((product) => ({
    ...product,

    image_url: publicUrl(product.image_path),

    // Produk reguler tidak membutuhkan detail nominal.
    // Produk denominasi mendapatkan data dari database.
    denominations:
      product.product_type === 'denomination'
        ? denominationsMap.get(product.id) || []
        : [],

    form_fields:
      product.product_type === 'denomination'
        ? formFieldsMap.get(product.id) || []
        : [],
  }));

  // ==========================================
  // NORMALISASI KATEGORI
  // ==========================================

  const safeCategories = categoryList.map((category) => ({
    ...category,

    image_url: publicUrl(category.image_path),
  }));

  // ==========================================
  // FILTER DAN NORMALISASI BANNER BISNIS
  // ==========================================

  const now = Date.now();

  const safeBusinessBanners = rawBusinessBanners
    .filter((banner) => {
      if (!banner || banner.is_active !== true) {
        return false;
      }

      // Pemeriksaan jadwal tambahan di sisi server.
      // RPC tetap wajib melakukan pemeriksaan yang sama.
      if (banner.starts_at) {
        const startsAt = new Date(banner.starts_at).getTime();

        if (!Number.isFinite(startsAt) || now < startsAt) {
          return false;
        }
      }

      if (banner.ends_at) {
        const endsAt = new Date(banner.ends_at).getTime();

        if (!Number.isFinite(endsAt) || now >= endsAt) {
          return false;
        }
      }

      // Banner harus memiliki gambar desktop.
      if (
        typeof banner.image_path !== 'string' ||
        !banner.image_path.trim()
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const sortDifference =
        Number(a.sort_order || 0) - Number(b.sort_order || 0);

      if (sortDifference !== 0) {
        return sortDifference;
      }

      return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    })
    .map((banner) => ({
      ...banner,

      // URL desktop dibutuhkan komponen promo-banner.
      image_url: publicUrl(banner.image_path),

      // URL mobile bersifat opsional.
      mobile_image_url: publicUrl(banner.mobile_image_path),
    }));

  // ==========================================
  // STRUCTURED DATA: BUSINESS
  // ==========================================

  const localBusinessSchema = {
    '@context': 'https://schema.org',

    '@type': business.address
      ? 'LocalBusiness'
      : 'Organization',

    '@id': `${appUrl}/${slug}#business`,

    name: business.name,

    url: `${appUrl}/${slug}`,

    ...(business.description && {
      description: business.description,
    }),

    ...(business.category && {
      knowsAbout: business.category,
    }),

    ...(safeBusiness.cover_url || safeBusiness.logo_url
      ? {
          image: safeBusiness.cover_url || safeBusiness.logo_url,
        }
      : {}),

    ...(business.whatsapp_number && {
      telephone: String(business.whatsapp_number),
    }),

    ...(business.address && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: business.address,
        addressCountry: 'ID',
      },
    }),

    ...(business.google_maps_url && {
      hasMap: business.google_maps_url,
    }),
  };

  // ==========================================
  // STRUCTURED DATA: PRODUCTS
  // ==========================================

  const productListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${appUrl}/${slug}#product-list`,
    name: `Produk ${business.name}`,

    itemListElement: safeProducts.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,

      item: {
        '@type': 'Product',
        '@id': `${appUrl}/${slug}#product-${product.id}`,
        name: product.name,

        ...(product.description && {
          description: product.description,
        }),

        ...(product.image_url && {
          image: product.image_url,
        }),

        offers: {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          price: String(product.price),

          availability: product.is_available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  // ==========================================
  // RENDER STOREFRONT
  // ==========================================

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema).replace(
            /</g,
            '\\u003c'
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productListSchema).replace(
            /</g,
            '\\u003c'
          ),
        }}
      />

      <StorefrontClient
        business={safeBusiness}
        products={safeProducts}
        productCategories={safeCategories}
        businessBanners={safeBusinessBanners}
        cartEnabled={Boolean(settings?.cart_enabled)}
        designConfig={designConfig}
        contentConfig={contentConfig}
      />
    </>
  );
}