'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { isValidImageSignature } from '@/lib/utils/format';

const BUCKET = 'business-assets';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// ============================================
// REDIRECT HELPERS
// ============================================

function bannerError(message) {
  redirect(
    `/dashboard/banner?error=${encodeURIComponent(message)}`
  );
}

function bannerSuccess(message) {
  redirect(
    `/dashboard/banner?message=${encodeURIComponent(message)}`
  );
}

// ============================================
// BUSINESS AUTHENTICATION
// ============================================

async function getAuthenticatedBusiness() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const {
    data: business,
    error: businessError,
  } = await supabase
    .from('businesses')
    .select('id,slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (businessError) {
    console.error(
      'Gagal mengambil data bisnis:',
      businessError
    );

    bannerError(
      'Gagal memeriksa data bisnis. Silakan coba kembali.'
    );
  }

  if (!business) {
    redirect('/dashboard');
  }

  return {
    supabase,
    user,
    business,
  };
}

// ============================================
// REFRESH PATHS
// ============================================

function refreshBannerPaths(business) {
  revalidatePath('/dashboard/banner');
  revalidatePath('/dashboard');

  if (business?.slug) {
    revalidatePath(`/${business.slug}`);
  }
}

// ============================================
// INPUT HELPERS
// ============================================

function getString(formData, name) {
  return String(formData.get(name) || '').trim();
}

function isChecked(formData, name) {
  const value = formData.get(name);

  return value === 'on' || value === 'true';
}

function isValidUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

function getUploadedFile(formData, name) {
  const value = formData.get(name);

  if (
    !value ||
    typeof value.arrayBuffer !== 'function' ||
    !value.size
  ) {
    return null;
  }

  return value;
}

// ============================================
// URL VALIDATION
// ============================================

function validateTargetUrl(value) {
  const url = String(value || '').trim();

  if (!url) {
    return '';
  }

  if (url.length > 2048) {
    return null;
  }

  // Izinkan anchor internal.
  if (url.startsWith('#')) {
    return url;
  }

  // Izinkan path internal, tetapi cegah protocol-relative URL.
  if (url.startsWith('/') && !url.startsWith('//')) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

// ============================================
// DATE VALIDATION
// ============================================

function validateOptionalDate(value, label) {
  const raw = String(value || '').trim();

  if (!raw) {
    return null;
  }

  /*
   * Nilai yang dikirim ke Server Action harus memiliki
   * informasi zona waktu, misalnya:
   * 2026-12-20T10:00:00.000Z
   *
   * Input datetime-local dari browser perlu dikonversi
   * menjadi ISO string di sisi client sebelum dikirim.
   */

  const hasTimezone =
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(raw);

  if (!hasTimezone) {
    throw new Error(
      `${label} harus menyertakan informasi zona waktu.`
    );
  }

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`${label} tidak valid.`);
  }

  return date.toISOString();
}

// ============================================
// IMAGE VALIDATION
// ============================================

async function validateImageFile(file) {
  if (
    !file ||
    typeof file.arrayBuffer !== 'function' ||
    file.size <= 0
  ) {
    throw new Error('File gambar tidak valid.');
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  if (!Object.hasOwn(MIME_EXT, file.type)) {
    throw new Error(
      'Format gambar harus JPG, PNG, atau WebP.'
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  if (!isValidImageSignature(bytes, file.type)) {
    throw new Error(
      'Isi file tidak sesuai dengan format gambar.'
    );
  }

  return {
    bytes,
    extension: MIME_EXT[file.type],
    contentType: file.type,
  };
}

// ============================================
// STORAGE UPLOAD
// ============================================

async function uploadBannerImage({
  supabase,
  businessId,
  file,
  imageType,
}) {
  const validation = await validateImageFile(file);

  const imagePath =
    `${businessId}/banners/${imageType}/${randomUUID()}.${validation.extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(imagePath, validation.bytes, {
      contentType: validation.contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(
      `Gagal mengunggah gambar: ${error.message}`
    );
  }

  return imagePath;
}

// ============================================
// STORAGE CLEANUP
// ============================================

async function removeBannerImages(supabase, paths) {
  const validPaths = [
    ...new Set(
      (paths || []).filter(
        (path) =>
          typeof path === 'string' &&
          path.length > 0
      )
    ),
  ];

  if (!validPaths.length) {
    return;
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove(validPaths);

  if (error) {
    console.error(
      'Gagal menghapus gambar banner:',
      error
    );
  }
}

// ============================================
// SAVE BUSINESS BANNER
// ============================================

export async function saveBusinessBanner(formData) {
  const { supabase, user, business } =
    await getAuthenticatedBusiness();

  // ==========================================
  // BASIC INPUT
  // ==========================================

  const id = getString(formData, 'id');

  const title = getString(formData, 'title');

  const altText = getString(formData, 'alt_text');

  const targetUrlInput = getString(
    formData,
    'target_url'
  );

  const sortOrderInput = getString(
    formData,
    'sort_order'
  );

  const isActive = isChecked(
    formData,
    'is_active'
  );

  const removeMobileImage = isChecked(
    formData,
    'remove_mobile_image'
  );

  const desktopFile = getUploadedFile(
    formData,
    'image'
  );

  const mobileFile = getUploadedFile(
    formData,
    'mobile_image'
  );

  // ==========================================
  // VALIDATE ID
  // ==========================================

  if (id && !isValidUuid(id)) {
    bannerError('ID banner tidak valid.');
  }

  // ==========================================
  // VALIDATE TITLE
  // ==========================================

  if (!title || title.length > 150) {
    bannerError(
      'Nama banner wajib diisi, maksimal 150 karakter.'
    );
  }

  // ==========================================
  // VALIDATE ALT TEXT
  // ==========================================

  if (altText.length > 250) {
    bannerError(
      'Teks alternatif maksimal 250 karakter.'
    );
  }

  // ==========================================
  // VALIDATE TARGET URL
  // ==========================================

  const targetUrl = validateTargetUrl(
    targetUrlInput
  );

  if (targetUrl === null) {
    bannerError(
      'URL tujuan tidak valid. Gunakan HTTP, HTTPS, atau link internal.'
    );
  }

  // ==========================================
  // VALIDATE SORT ORDER
  // ==========================================

  const sortOrder = Number(
    sortOrderInput || 0
  );

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 100000
  ) {
    bannerError('Urutan banner tidak valid.');
  }

  // ==========================================
  // VALIDATE SCHEDULE
  // ==========================================

  let startsAt = null;
  let endsAt = null;

  try {
    startsAt = validateOptionalDate(
      formData.get('starts_at'),
      'Tanggal mulai'
    );

    endsAt = validateOptionalDate(
      formData.get('ends_at'),
      'Tanggal berakhir'
    );

    if (
      startsAt &&
      endsAt &&
      new Date(endsAt) <= new Date(startsAt)
    ) {
      throw new Error(
        'Tanggal berakhir harus setelah tanggal mulai.'
      );
    }
  } catch (error) {
    bannerError(
      error.message || 'Jadwal banner tidak valid.'
    );
  }

  // ==========================================
  // GET EXISTING BANNER
  // ==========================================

  let existingBanner = null;

  if (id) {
    const {
      data,
      error,
    } = await supabase
      .from('business_banners')
      .select(
        'id, business_id, image_path, mobile_image_path'
      )
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

    if (error) {
      console.error(
        'Gagal memeriksa banner:',
        error
      );

      bannerError(
        'Gagal memeriksa data banner.'
      );
    }

    if (!data) {
      bannerError(
        'Banner tidak ditemukan atau bukan milik bisnis ini.'
      );
    }

    existingBanner = data;
  }

  // ==========================================
  // REQUIRE DESKTOP IMAGE FOR NEW BANNER
  // ==========================================

  if (!existingBanner && !desktopFile) {
    bannerError(
      'Gambar desktop wajib diunggah.'
    );
  }

  // ==========================================
  // UPLOAD IMAGES
  // ==========================================

  const uploadedPaths = [];

  let newDesktopPath = null;
  let newMobilePath = null;

  try {
    if (desktopFile) {
      newDesktopPath = await uploadBannerImage({
        supabase,
        businessId: business.id,
        file: desktopFile,
        imageType: 'desktop',
      });

      uploadedPaths.push(newDesktopPath);
    }

    if (mobileFile) {
      newMobilePath = await uploadBannerImage({
        supabase,
        businessId: business.id,
        file: mobileFile,
        imageType: 'mobile',
      });

      uploadedPaths.push(newMobilePath);
    }
  } catch (error) {
    await removeBannerImages(
      supabase,
      uploadedPaths
    );

    console.error(
      'Gagal upload banner:',
      error
    );

    bannerError(
      error.message || 'Gagal mengunggah gambar banner.'
    );
  }

  // ==========================================
  // BUILD IMAGE PATHS
  // ==========================================

  const imagePath =
    newDesktopPath ||
    existingBanner?.image_path ||
    null;

  let mobileImagePath =
    newMobilePath ||
    existingBanner?.mobile_image_path ||
    null;

  if (removeMobileImage && !newMobilePath) {
    mobileImagePath = null;
  }

  // ==========================================
  // BUILD DATABASE PAYLOAD
  // ==========================================

  const payload = {
    business_id: business.id,

    title,

    image_path: imagePath,

    mobile_image_path: mobileImagePath,

    target_url: targetUrl || null,

    alt_text: altText || null,

    sort_order: sortOrder,

    is_active: isActive,

    starts_at: startsAt,

    ends_at: endsAt,

    updated_at: new Date().toISOString(),
  };

  // ==========================================
  // INSERT / UPDATE
  // ==========================================

  let savedBanner = null;
  let databaseError = null;

  try {
    if (existingBanner) {
      const result = await supabase
        .from('business_banners')
        .update(payload)
        .eq('id', existingBanner.id)
        .eq('business_id', business.id)
        .select('id')
        .maybeSingle();

      savedBanner = result.data;
      databaseError = result.error;
    } else {
      const result = await supabase
        .from('business_banners')
        .insert({
          ...payload,
          created_by: user.id,
        })
        .select('id')
        .single();

      savedBanner = result.data;
      databaseError = result.error;
    }
  } catch (error) {
    databaseError = error;
  }

  if (databaseError || !savedBanner) {
    await removeBannerImages(
      supabase,
      uploadedPaths
    );

    console.error(
      'Gagal menyimpan banner:',
      databaseError
    );

    bannerError(
      databaseError?.message ||
        'Gagal menyimpan banner.'
    );
  }

  // ==========================================
  // REMOVE OLD IMAGES AFTER DATABASE SUCCESS
  // ==========================================

  if (existingBanner) {
    const oldPaths = [];

    if (
      newDesktopPath &&
      existingBanner.image_path &&
      existingBanner.image_path !== newDesktopPath
    ) {
      oldPaths.push(existingBanner.image_path);
    }

    if (
      (newMobilePath || removeMobileImage) &&
      existingBanner.mobile_image_path &&
      existingBanner.mobile_image_path !== mobileImagePath
    ) {
      oldPaths.push(
        existingBanner.mobile_image_path
      );
    }

    await removeBannerImages(
      supabase,
      oldPaths
    );
  }

  // ==========================================
  // REFRESH
  // ==========================================

  refreshBannerPaths(business);

  bannerSuccess(
    existingBanner
      ? 'Banner berhasil diperbarui.'
      : 'Banner berhasil ditambahkan.'
  );
}

// ============================================
// DELETE BUSINESS BANNER
// ============================================

export async function deleteBusinessBanner(formData) {
  const { supabase, business } =
    await getAuthenticatedBusiness();

  const id = getString(formData, 'id');

  if (!isValidUuid(id)) {
    bannerError('ID banner tidak valid.');
  }

  // ==========================================
  // GET BANNER
  // ==========================================

  const {
    data: banner,
    error: lookupError,
  } = await supabase
    .from('business_banners')
    .select(
      'id, image_path, mobile_image_path'
    )
    .eq('id', id)
    .eq('business_id', business.id)
    .maybeSingle();

  if (lookupError) {
    console.error(
      'Gagal mengambil banner:',
      lookupError
    );

    bannerError(
      'Gagal memeriksa data banner.'
    );
  }

  if (!banner) {
    bannerError(
      'Banner tidak ditemukan atau bukan milik bisnis ini.'
    );
  }

  // ==========================================
  // DELETE DATABASE RECORD
  // ==========================================

  const { error: deleteError } = await supabase
    .from('business_banners')
    .delete()
    .eq('id', id)
    .eq('business_id', business.id);

  if (deleteError) {
    console.error(
      'Gagal menghapus banner:',
      deleteError
    );

    bannerError(
      'Gagal menghapus data banner: ' +
        deleteError.message
    );
  }

  // ==========================================
  // REMOVE STORAGE FILES
  // ==========================================

  await removeBannerImages(supabase, [
    banner.image_path,
    banner.mobile_image_path,
  ]);

  // ==========================================
  // REFRESH
  // ==========================================

  refreshBannerPaths(business);

  bannerSuccess('Banner berhasil dihapus.');
}