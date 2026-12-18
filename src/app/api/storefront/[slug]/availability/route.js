
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const MAX_PRODUCT_IDS = 30;
const MAX_IDS_LENGTH = 1200;

function jsonResponse(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
      Vary: 'Cookie',
    },
  });
}

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    if (
      !slug ||
      typeof slug !== 'string' ||
      slug.length > 100 ||
      !SLUG_REGEX.test(slug)
    ) {
      return jsonResponse(
        { error: 'Website usaha tidak ditemukan.' },
        404
      );
    }

    const url = new URL(request.url);
    const rawIds = url.searchParams.get('ids') || '';
    const denominationId = url.searchParams.get('denomination_id');

    if (!rawIds || rawIds.length > MAX_IDS_LENGTH) {
      return jsonResponse(
        { error: 'Daftar produk tidak valid.' },
        400
      );
    }

    const ids = [
      ...new Set(rawIds.split(',').filter(Boolean)),
    ];

    if (
      !ids.length ||
      ids.length > MAX_PRODUCT_IDS ||
      ids.some((id) => !UUID_REGEX.test(id))
    ) {
      return jsonResponse(
        { error: 'Daftar produk tidak valid.' },
        400
      );
    }

    // Pemeriksaan nominal hanya menerima satu produk.
    if (
      denominationId &&
      (
        ids.length !== 1 ||
        !UUID_REGEX.test(denominationId)
      )
    ) {
      return jsonResponse(
        { error: 'Data nominal tidak valid.' },
        400
      );
    }

    const supabase = await createClient();

    const { data: business, error: businessError } =
      await supabase
        .from('business_storefronts')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();

    if (businessError) {
      console.error(
        'Storefront availability business error:',
        businessError
      );

      return jsonResponse(
        { error: 'Tidak dapat memeriksa website saat ini.' },
        503
      );
    }

    if (!business) {
      return jsonResponse(
        { error: 'Website usaha tidak ditemukan.' },
        404
      );
    }

    const { data: products, error: productError } =
      await supabase
        .from('products')
        .select('id,name,price,is_active,is_available,product_type')
        .eq('business_id', business.id)
        .eq('is_active', true)
        .in('id', ids);

    if (productError) {
      console.error(
        'Storefront availability products error:',
        productError
      );

      return jsonResponse(
        { error: 'Tidak dapat memeriksa produk saat ini.' },
        503
      );
    }

    // ==========================================
    // PEMERIKSAAN PRODUK REGULER
    // ==========================================

    if (!denominationId) {
      return jsonResponse({
        products: products || [],
      });
    }

    // ==========================================
    // PEMERIKSAAN PRODUK DENOMINASI
    // ==========================================

    const product = products?.find(
      (item) => item.id === ids[0]
    );

    if (
      !product ||
      product.product_type !== 'denomination'
    ) {
      return jsonResponse(
        { error: 'Produk nominal tidak ditemukan.' },
        404
      );
    }

    const { data: denomination, error: denominationError } =
      await supabase
        .from('product_denominations')
        .select('id,product_id,name,price,is_active,is_available')
        .eq('id', denominationId)
        .eq('product_id', product.id)
        .eq('is_active', true)
        .maybeSingle();

    if (denominationError) {
      console.error(
        'Storefront availability denomination error:',
        denominationError
      );

      return jsonResponse(
        { error: 'Tidak dapat memeriksa nominal saat ini.' },
        503
      );
    }

    if (!denomination) {
      return jsonResponse(
        { error: 'Nominal sudah tidak tersedia.' },
        404
      );
    }

    return jsonResponse({
      product,
      denomination,
    });
  } catch (error) {
    console.error('Storefront availability error:', error);

    return jsonResponse(
      { error: 'Terjadi kesalahan pada server.' },
      500
    );
  }
}
