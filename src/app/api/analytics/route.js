
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'lu_visitor_id';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// Halaman milik platform LinkUsaha.
const PLATFORM_PREFIXES = [
  '/',
  '/blog',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/pricing',
];

// Halaman internal yang tidak perlu dicatat.
const EXCLUDED_PREFIXES = [
  '/api',
  '/dashboard',
  '/_next',
  '/favicon.ico',
  '/robots.txt',
  '/sitemap.xml',
];

function isExcludedPath(path) {
  return EXCLUDED_PREFIXES.some(
    (prefix) =>
      path === prefix || path.startsWith(`${prefix}/`)
  );
}

function isPlatformPath(path) {
  return PLATFORM_PREFIXES.some(
    (prefix) =>
      prefix === '/'
        ? path === '/'
        : path === prefix || path.startsWith(`${prefix}/`)
  );
}

function isValidPath(path) {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    path.length <= 2048 &&
    !path.includes('\\') &&
    !/[\u0000-\u001f]/.test(path)
  );
}

function isBot(userAgent) {
  if (!userAgent) return true;

  return /bot|crawler|spider|slurp|headless|lighthouse|pagespeed/i.test(
    userAgent
  );
}

function getVisitorId(request) {
  const existingId = request.cookies.get(COOKIE_NAME)?.value;

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (existingId && uuidPattern.test(existingId)) {
    return {
      id: existingId,
      isNew: false,
    };
  }

  return {
    id: crypto.randomUUID(),
    isNew: true,
  };
}

function getReferrerHost(request) {
  const referrer = request.headers.get('referer');

  if (!referrer) return null;

  try {
    const url = new URL(referrer);

    return url.hostname.slice(0, 255);
  } catch {
    return null;
  }
}

async function resolveBusiness(admin, pagePath) {
  const segments = pagePath.split('/').filter(Boolean);

  if (segments.length === 0) {
    return { businessId: null, valid: true };
  }

  const slug = segments[0];

  if (!/^[a-z0-9-]{1,100}$/i.test(slug)) {
    return { businessId: null, valid: false };
  }

  const { data: business, error } = await admin
    .from('businesses')
    .select('id,slug,publication_status')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    throw error;
  }

  // Jika bukan slug bisnis, hanya halaman platform
  // yang sudah dikenal yang boleh dicatat.
  if (!business) {
    return {
      businessId: null,
      valid: isPlatformPath(pagePath),
    };
  }

  // Website yang belum dipublikasikan tidak dihitung.
  if (business.publication_status !== 'published') {
    return { businessId: null, valid: false };
  }

  // Website harus mempunyai langganan aktif.
  const { data: subscription, error: subscriptionError } =
    await admin
      .from('subscriptions')
      .select('business_id')
      .eq('business_id', business.id)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .limit(1)
      .maybeSingle();

  if (subscriptionError) {
    throw subscriptionError;
  }

  if (!subscription) {
    return { businessId: null, valid: false };
  }

  return {
    businessId: business.id,
    valid: true,
  };
}

export async function POST(request) {
  try {
    // Pastikan request berasal dari origin yang sama.
    const origin = request.headers.get('origin');
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { success: false },
        { status: 403 }
      );
    }

    const userAgent = request.headers.get('user-agent');

    // Abaikan bot dan crawler umum.
    if (isBot(userAgent)) {
      return NextResponse.json({ success: true });
    }

    const body = await request.json();
    const requestedPath = body?.pagePath;

    if (!isValidPath(requestedPath)) {
      return NextResponse.json(
        { success: false, message: 'Path tidak valid.' },
        { status: 400 }
      );
    }

    // Hilangkan query string dan hash.
    const pagePath = new URL(
      requestedPath,
      requestOrigin
    ).pathname;

    if (!isValidPath(pagePath) || isExcludedPath(pagePath)) {
      return NextResponse.json({ success: true });
    }

    const admin = createAdminClient();

    const resolved = await resolveBusiness(admin, pagePath);

    if (!resolved.valid) {
      return NextResponse.json({ success: true });
    }

    const visitor = getVisitorId(request);

    const { error } = await admin
      .from('website_analytics')
      .insert({
        business_id: resolved.businessId,
        visitor_id: visitor.id,
        page_path: pagePath,
        referrer_host: getReferrerHost(request),
      });

    if (error) {
      console.error('Analytics insert error:', error);

      return NextResponse.json(
        { success: false },
        { status: 500 }
      );
    }

    const response = NextResponse.json({
      success: true,
    });

    if (visitor.isNew) {
      response.cookies.set(COOKIE_NAME, visitor.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: COOKIE_MAX_AGE,
      });
    }

    return response;
  } catch (error) {
    console.error('Analytics API error:', error);

    return NextResponse.json(
      { success: false },
      { status: 500 }
    );
  }
}
