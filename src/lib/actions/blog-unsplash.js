
'use server';

import { createClient } from '@/lib/supabase/server';

async function verifyBlogAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Silakan login kembali.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    throw new Error('Kamu tidak memiliki izin menggunakan fitur ini.');
  }
}

export async function searchUnsplashPhotos(query) {
  try {
    await verifyBlogAdmin();

    const accessKey = process.env.UNSPLASH_ACCESS_KEY;

    if (!accessKey) {
      return {
        success: false,
        error: 'UNSPLASH_ACCESS_KEY belum dikonfigurasi.',
      };
    }

    const normalizedQuery =
      typeof query === 'string' ? query.trim().slice(0, 150) : '';

    if (!normalizedQuery) {
      return {
        success: false,
        error: 'Masukkan kata kunci gambar.',
      };
    }

    const params = new URLSearchParams({
      query: normalizedQuery,
      page: '1',
      per_page: '8',
      orientation: 'landscape',
      content_filter: 'high',
    });

    const response = await fetch(
      `https://api.unsplash.com/search/photos?${params.toString()}`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return {
        success: false,
        error:
          response.status === 403 || response.status === 429
            ? 'Batas permintaan Unsplash tercapai. Coba lagi nanti.'
            : 'Gagal mencari gambar dari Unsplash.',
      };
    }

    const result = await response.json();

    const photos = (result.results || [])
      .filter(
        (photo) =>
          photo.id &&
          photo.urls?.regular &&
          photo.links?.download_location &&
          photo.user?.name
      )
      .map((photo) => ({
        id: photo.id,
        description:
          photo.alt_description ||
          photo.description ||
          'Foto dari Unsplash',
        imageUrl: photo.urls.regular,
        photographer: photo.user.name,
        photographerUrl: photo.user.links?.html || '',
        photoUrl: photo.links?.html || '',
        downloadLocation: photo.links.download_location,
      }));

    return {
      success: true,
      photos,
    };
  } catch (error) {
    console.error('Unsplash search error:', error);

    return {
      success: false,
      error: error.message || 'Terjadi kesalahan pencarian gambar.',
    };
  }
}

export async function trackUnsplashSelection(photoId, downloadLocation) {
  try {
    await verifyBlogAdmin();

    const accessKey = process.env.UNSPLASH_ACCESS_KEY;

    if (!accessKey) {
      return {
        success: false,
        error: 'UNSPLASH_ACCESS_KEY belum dikonfigurasi.',
      };
    }

    if (
      typeof photoId !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(photoId)
    ) {
      return {
        success: false,
        error: 'ID foto tidak valid.',
      };
    }

    let url;

    try {
      url = new URL(downloadLocation);
    } catch {
      return {
        success: false,
        error: 'Alamat tracking foto tidak valid.',
      };
    }

    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'api.unsplash.com' ||
      url.pathname !== `/photos/${photoId}/download`
    ) {
      return {
        success: false,
        error: 'Alamat tracking foto tidak diizinkan.',
      };
    }

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        success: false,
        error: 'Gagal mencatat pemilihan gambar ke Unsplash.',
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Unsplash tracking error:', error);

    return {
      success: false,
      error: error.message || 'Gagal mencatat pemilihan gambar.',
    };
  }
}
