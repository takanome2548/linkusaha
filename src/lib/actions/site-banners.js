
'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

const BUCKET = 'site-banners';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_PLACEMENTS = {
  homepage: [
    'below_header',
    'below_hero',
    'between_features',
    'between_showcase',
    'above_pricing',
    'between_pricing_faq',
    'above_faq',
    'above_footer',
  ],
  blog: [
    'below_header',
    'below_hero',
    'left_sidebar',
    'right_sidebar',
    'above_articles',
    'between_articles',
    'below_articles',
    'above_footer',
  ],
  article: [
    'below_header',
    'below_article_title',
    'left_sidebar',
    'right_sidebar',
    'between_article_sections',
    'below_article',
    'above_related',
    'between_related',
    'above_footer',
  ],
};

const ALLOWED_DESIGN_VARIANTS = [
  'auto',
  'horizontal',
  'vertical',
  'compact',
];

const MIME_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function redirectWithMessage(type, message) {
  redirect(
    `/dashboard/admin/banner?${type}=${encodeURIComponent(message)}`
  );
}

async function getAuthorizedClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  return { supabase, user };
}

function validateTargetUrl(value) {
  const url = value.trim();

  if (!url) return '';

  try {
    const parsed = new URL(url);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

async function validateImage(file) {
  if (!file || file.size === 0) {
    return {
      valid: false,
      message: 'Pilih gambar banner terlebih dahulu.',
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      message: 'Ukuran gambar maksimal 5 MB.',
    };
  }

  if (!Object.hasOwn(MIME_EXTENSIONS, file.type)) {
    return {
      valid: false,
      message: 'Format gambar harus JPG, PNG, atau WebP.',
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let validSignature = false;

  if (file.type === 'image/jpeg') {
    validSignature =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (file.type === 'image/png') {
    validSignature =
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );
  }

  if (file.type === 'image/webp') {
    validSignature =
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';
  }

  if (!validSignature) {
    return {
      valid: false,
      message: 'Isi file tidak sesuai dengan format gambar.',
    };
  }

  return {
    valid: true,
    buffer,
    extension: MIME_EXTENSIONS[file.type],
  };
}

async function uploadBannerImage(supabase, userId, file) {
  const validation = await validateImage(file);

  if (!validation.valid) {
    throw new Error(validation.message);
  }

  const imagePath = `${userId}/${randomUUID()}.${validation.extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(imagePath, validation.buffer, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  return imagePath;
}

async function removeBannerImage(supabase, imagePath) {
  if (!imagePath) return;

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([imagePath]);

  if (error) {
    console.error('Gagal menghapus gambar banner:', error);
  }
}

function revalidateBannerPages() {
  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/blog/[slug]', 'page');
  revalidatePath('/dashboard/admin/banner');
}

/**
 * Tambah atau edit banner platform.
 */
export async function saveSiteBanner(formData) {
  const { supabase, user } = await getAuthorizedClient();

  const id = String(formData.get('id') || '').trim();
  const title = String(formData.get('title') || '').trim();
  const pageType = String(formData.get('page_type') || '').trim();
  const placement = String(formData.get('placement') || '').trim();
  const designVariant = String(
    formData.get('design_variant') || 'auto'
  ).trim();

  const targetUrlInput = String(
    formData.get('target_url') || ''
  ).trim();

  const altText = String(formData.get('alt_text') || '').trim();
  const sortOrderInput = String(
    formData.get('sort_order') || '0'
  ).trim();

  const isActive = formData.get('is_active') === 'true';
  const file = formData.get('image');

  if (!title || title.length > 150) {
    redirectWithMessage(
      'error',
      'Nama banner wajib diisi, maksimal 150 karakter.'
    );
  }

  if (!Object.hasOwn(ALLOWED_PLACEMENTS, pageType)) {
    redirectWithMessage('error', 'Halaman banner tidak valid.');
  }

  if (!ALLOWED_PLACEMENTS[pageType].includes(placement)) {
    redirectWithMessage('error', 'Posisi banner tidak valid.');
  }

  if (!ALLOWED_DESIGN_VARIANTS.includes(designVariant)) {
    redirectWithMessage('error', 'Variasi desain banner tidak valid.');
  }

  if (altText.length > 250) {
    redirectWithMessage(
      'error',
      'Teks alternatif maksimal 250 karakter.'
    );
  }

  const targetUrl = validateTargetUrl(targetUrlInput);

  if (targetUrl === null) {
    redirectWithMessage(
      'error',
      'URL tujuan harus menggunakan HTTP atau HTTPS yang valid.'
    );
  }

  const sortOrder = Number(sortOrderInput);

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 100000
  ) {
    redirectWithMessage('error', 'Urutan banner tidak valid.');
  }

  let existingBanner = null;

  if (id) {
    const { data, error } = await supabase
      .from('site_banners')
      .select('id, image_path')
      .eq('id', id)
      .single();

    if (error || !data) {
      redirectWithMessage(
        'error',
        'Banner yang ingin diedit tidak ditemukan.'
      );
    }

    existingBanner = data;
  }

  const hasNewImage = file instanceof File && file.size > 0;

  if (!existingBanner && !hasNewImage) {
    redirectWithMessage(
      'error',
      'Gambar banner wajib diunggah.'
    );
  }

  let uploadedImagePath = null;

  try {
    if (hasNewImage) {
      uploadedImagePath = await uploadBannerImage(
        supabase,
        user.id,
        file
      );
    }

    const imagePath =
      uploadedImagePath || existingBanner?.image_path;

    const payload = {
      title,
      page_type: pageType,
      placement,
      design_variant: designVariant,
      image_path: imagePath,
      target_url: targetUrl || null,
      alt_text: altText || null,
      sort_order: sortOrder,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    };

    let databaseError;

    if (existingBanner) {
      const { error } = await supabase
        .from('site_banners')
        .update(payload)
        .eq('id', existingBanner.id);

      databaseError = error;
    } else {
      const { error } = await supabase
        .from('site_banners')
        .insert({
          ...payload,
          created_by: user.id,
        });

      databaseError = error;
    }

    if (databaseError) {
      throw new Error(databaseError.message);
    }

    if (
      uploadedImagePath &&
      existingBanner?.image_path &&
      existingBanner.image_path !== uploadedImagePath
    ) {
      await removeBannerImage(supabase, existingBanner.image_path);
    }
  } catch (error) {
    if (uploadedImagePath) {
      await removeBannerImage(supabase, uploadedImagePath);
    }

    console.error('Gagal menyimpan banner:', error);

    redirectWithMessage(
      'error',
      error.message || 'Terjadi kesalahan saat menyimpan banner.'
    );
  }

  revalidateBannerPages();

  redirectWithMessage(
    'success',
    existingBanner
      ? 'Banner berhasil diperbarui.'
      : 'Banner berhasil ditambahkan.'
  );
}

/**
 * Hapus banner platform.
 */
export async function deleteSiteBanner(formData) {
  const { supabase } = await getAuthorizedClient();

  const id = String(formData.get('id') || '').trim();

  if (!id) {
    redirectWithMessage('error', 'ID banner tidak valid.');
  }

  const { data: banner, error: fetchError } = await supabase
    .from('site_banners')
    .select('id, image_path')
    .eq('id', id)
    .single();

  if (fetchError || !banner) {
    redirectWithMessage('error', 'Banner tidak ditemukan.');
  }

  const { error: deleteError } = await supabase
    .from('site_banners')
    .delete()
    .eq('id', id);

  if (deleteError) {
    console.error('Gagal menghapus banner:', deleteError);

    redirectWithMessage(
      'error',
      'Gagal menghapus data banner.'
    );
  }

  await removeBannerImage(supabase, banner.image_path);

  revalidateBannerPages();

  redirectWithMessage('success', 'Banner berhasil dihapus.');
}
