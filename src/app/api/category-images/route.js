
import { NextResponse } from 'next/server';
import { createRequire } from 'node:module';

import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const require = createRequire(import.meta.url);
const gplay = require('google-play-scraper');

const MAX_QUERY_LENGTH = 80;

function cleanText(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function searchGooglePlay(query) {
  try {
    const apps = await gplay.search({
      term: query,
      num: 8,
      country: 'id',
      lang: 'id',
    });

    return apps
      .filter((app) => app.icon && app.url)
      .map((app) => ({
        id: `play-${app.appId}`,
        title: app.title || 'Game',
        image_url: app.icon,
        source: 'Google Play Store',
        source_type: 'google_play',
        credit: app.developer || 'Pengembang aplikasi',
        license: 'Hak penggunaan mengikuti ketentuan pemilik aplikasi.',
        source_url: app.url,
      }));
  } catch (error) {
    console.error('Google Play search error:', error);
    return [];
  }
}

async function searchWikimedia(query) {
  try {
    const searchQuery = `${query} game logo OR game icon`;

    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: searchQuery,
      gsrnamespace: '6',
      gsrlimit: '12',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata',
      iiurlwidth: '512',
      format: 'json',
    });

    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
      {
        headers: {
          'User-Agent': 'LinkUsaha/1.0 (category image search)',
        },
        signal: AbortSignal.timeout(12000),
        cache: 'no-store',
      }
    );

    if (!response.ok) return [];

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});

    return pages
      .filter((page) => {
        const info = page.imageinfo?.[0];
        const url = info?.thumburl || info?.url;

        return (
          url &&
          /^https:\/\/upload\.wikimedia\.org\//i.test(url) &&
          !/\.svg(\?|$)/i.test(url)
        );
      })
      .map((page) => {
        const info = page.imageinfo[0];
        const metadata = info.extmetadata || {};

        const artist = cleanText(
          metadata.Artist?.value ||
          metadata.Credit?.value ||
          ''
        );

        const license = cleanText(
          metadata.LicenseShortName?.value || ''
        );

        return {
          id: `commons-${page.pageid}`,
          title: cleanText(page.title.replace(/^File:/, '')),
          image_url: info.thumburl || info.url,
          source: 'Wikimedia Commons',
          source_type: 'wikimedia',
          credit: artist || 'Kredit tidak tersedia',
          license: license || 'Lisensi belum diketahui',
          source_url: info.descriptionurl || '',
        };
      });
  } catch (error) {
    console.error('Wikimedia search error:', error);
    return [];
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim();

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Masukkan minimal 2 karakter.' },
        { status: 400 }
      );
    }

    if (query.length > MAX_QUERY_LENGTH) {
      return NextResponse.json(
        { error: 'Nama kategori terlalu panjang.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('id')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (businessError || !business) {
      return NextResponse.json(
        { error: 'Data usaha tidak ditemukan.' },
        { status: 404 }
      );
    }

    const { data: websiteConfig, error: configError } = await supabase
      .from('business_website_configs')
      .select('draft_config')
      .eq('business_id', business.id)
      .maybeSingle();

    if (configError) {
      return NextResponse.json(
        { error: 'Gagal memeriksa konfigurasi website.' },
        { status: 500 }
      );
    }

    if (websiteConfig?.draft_config?.design?.templateId !== 'gaming-01') {
      return NextResponse.json(
        { error: 'Fitur ini hanya tersedia untuk template Gaming Store.' },
        { status: 403 }
      );
    }

    const [playResults, commonsResults] = await Promise.all([
      searchGooglePlay(query),
      searchWikimedia(query),
    ]);

    return NextResponse.json({
      results: [...playResults, ...commonsResults],
      total: playResults.length + commonsResults.length,
    });
  } catch (error) {
    console.error('Category image API error:', error);

    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mencari gambar.' },
      { status: 500 }
    );
  }
}
