
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

// ==========================================
// CONSTANTS
// ==========================================

const BLOG_ROUTE = '/dashboard/admin/blog';

const VALID_STATUSES = [
  'draft',
  'published',
  'archived',
];

const MAX_TITLE = 180;
const MAX_SLUG = 200;
const MAX_EXCERPT = 500;
const MAX_CONTENT = 100000;
const MAX_META_TITLE = 180;
const MAX_META_DESCRIPTION = 320;

const MAX_CREDIT_NAME = 150;

// ==========================================
// HELPERS
// ==========================================

function getText(formData, field) {
  return String(formData.get(field) || '').trim();
}

function getOptionalUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function redirectWithError(path, message) {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function redirectWithMessage(path, message) {
  redirect(`${path}?message=${encodeURIComponent(message)}`);
}

function normalizeSlug(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG)
    .replace(/-+$/g, '');
}

function getStatus(formData) {
  const status = getText(formData, 'status');

  return VALID_STATUSES.includes(status)
    ? status
    : 'draft';
}

function getBlogData(formData) {
  const title = getText(formData, 'title');

  const slug = normalizeSlug(
    getText(formData, 'slug') || title
  );

  const excerpt = getText(formData, 'excerpt');

  const content = String(
    formData.get('content') || ''
  ).trim();

  const coverImage = getText(formData, 'cover_image');

  const categoryId = getText(formData, 'category_id');

  const metaTitle =
    getText(formData, 'meta_title') || title;

  const metaDescription =
    getText(formData, 'meta_description') || excerpt;

  const coverCredit = getText(formData, 'cover_credit');

  const coverCreditUrl = getText(
    formData,
    'cover_credit_url'
  );

  const coverUnsplashUrl = getText(
    formData,
    'cover_unsplash_url'
  );

  return {
    title,
    slug,
    excerpt,
    content,

    cover_image: coverImage || null,

    cover_credit: coverCredit || null,
    cover_credit_url: coverCreditUrl || null,
    cover_unsplash_url: coverUnsplashUrl || null,

    category_id: categoryId || null,

    meta_title: metaTitle,
    meta_description: metaDescription,

    status: getStatus(formData),
  };
}

function validateBlogData(data) {
  if (!data.title) {
    return 'Judul artikel wajib diisi.';
  }

  if (data.title.length > MAX_TITLE) {
    return `Judul maksimal ${MAX_TITLE} karakter.`;
  }

  if (!data.slug) {
    return 'Slug artikel tidak valid.';
  }

  if (data.slug.length > MAX_SLUG) {
    return `Slug maksimal ${MAX_SLUG} karakter.`;
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
    return 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.';
  }

  if (data.excerpt.length > MAX_EXCERPT) {
    return `Ringkasan maksimal ${MAX_EXCERPT} karakter.`;
  }

  if (!data.content) {
    return 'Konten artikel wajib diisi.';
  }

  if (data.content.length > MAX_CONTENT) {
    return 'Konten artikel terlalu panjang.';
  }

  if (data.meta_title.length > MAX_META_TITLE) {
    return `SEO title maksimal ${MAX_META_TITLE} karakter.`;
  }

  if (
    data.meta_description.length > MAX_META_DESCRIPTION
  ) {
    return `SEO description maksimal ${MAX_META_DESCRIPTION} karakter.`;
  }

  if (data.cover_image) {
    if (!getOptionalUrl(data.cover_image)) {
      return 'URL gambar cover harus menggunakan HTTP atau HTTPS.';
    }
  }

  if (
    data.cover_credit &&
    data.cover_credit.length > MAX_CREDIT_NAME
  ) {
    return 'Nama fotografer terlalu panjang.';
  }

  if (
    data.cover_credit_url &&
    !getOptionalUrl(data.cover_credit_url)
  ) {
    return 'URL profil fotografer tidak valid.';
  }

  if (
    data.cover_unsplash_url &&
    !getOptionalUrl(data.cover_unsplash_url)
  ) {
    return 'URL foto Unsplash tidak valid.';
  }

  if (!VALID_STATUSES.includes(data.status)) {
    return 'Status artikel tidak valid.';
  }

  return null;
}

// ==========================================
// AUTHENTICATION & AUTHORIZATION
// ==========================================

async function getBlogAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (
    error ||
    !['admin', 'super_admin'].includes(profile?.role)
  ) {
    redirect('/dashboard');
  }

  return {
    supabase,
    user,
  };
}

// ==========================================
// CHECK SLUG
// ==========================================

async function checkSlug(
  supabase,
  slug,
  excludeId = null
) {
  let query = supabase
    .from('blog_posts')
    .select('id')
    .eq('slug', slug)
    .limit(1);

  if (excludeId) {
    query = query.neq('id', excludeId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}

// ==========================================
// CHECK CATEGORY
// ==========================================

async function validateCategory(supabase, categoryId) {
  if (!categoryId) return null;

  const { data, error } = await supabase
    .from('blog_categories')
    .select('id')
    .eq('id', categoryId)
    .maybeSingle();

  if (error || !data) {
    return 'Kategori artikel tidak ditemukan.';
  }

  return null;
}

// ==========================================
// REVALIDATE
// ==========================================

function revalidateBlog(slug = null) {
  revalidatePath(BLOG_ROUTE);
  revalidatePath('/blog');

  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }

  revalidatePath('/sitemap.xml');
}

// ==========================================
// CREATE BLOG POST
// ==========================================

export async function createBlogPost(formData) {
  const { supabase, user } = await getBlogAdmin();

  const data = getBlogData(formData);

  const validationError = validateBlogData(data);

  if (validationError) {
    redirectWithError(
      `${BLOG_ROUTE}/tambah`,
      validationError
    );
  }

  let duplicate;

  try {
    duplicate = await checkSlug(supabase, data.slug);
  } catch (error) {
    redirectWithError(
      `${BLOG_ROUTE}/tambah`,
      error.message
    );
  }

  if (duplicate) {
    redirectWithError(
      `${BLOG_ROUTE}/tambah`,
      'Slug sudah digunakan. Silakan gunakan slug lain.'
    );
  }

  const categoryError = await validateCategory(
    supabase,
    data.category_id
  );

  if (categoryError) {
    redirectWithError(
      `${BLOG_ROUTE}/tambah`,
      categoryError
    );
  }

  const now = new Date().toISOString();

  const payload = {
    ...data,
    author_id: user.id,
    published_at:
      data.status === 'published' ? now : null,
  };

  const { error } = await supabase
    .from('blog_posts')
    .insert(payload);

  if (error) {
    console.error('Create blog post error:', error);

    redirectWithError(
      `${BLOG_ROUTE}/tambah`,
      'Artikel gagal disimpan. Silakan periksa kembali data artikel.'
    );
  }

  revalidateBlog(data.slug);

  redirectWithMessage(
    BLOG_ROUTE,
    'Artikel berhasil dibuat.'
  );
}

// ==========================================
// UPDATE BLOG POST
// ==========================================

export async function updateBlogPost(formData) {
  const { supabase } = await getBlogAdmin();

  const id = getText(formData, 'id');

  const editRoute = id
    ? `${BLOG_ROUTE}/${id}/edit`
    : BLOG_ROUTE;

  if (!id) {
    redirectWithError(
      BLOG_ROUTE,
      'ID artikel tidak valid.'
    );
  }

  const data = getBlogData(formData);

  const validationError = validateBlogData(data);

  if (validationError) {
    redirectWithError(editRoute, validationError);
  }

  const {
    data: existing,
    error: existingError,
  } = await supabase
    .from('blog_posts')
    .select('id, slug, status, published_at')
    .eq('id', id)
    .maybeSingle();

  if (existingError || !existing) {
    redirectWithError(
      BLOG_ROUTE,
      'Artikel tidak ditemukan.'
    );
  }

  let duplicate;

  try {
    duplicate = await checkSlug(
      supabase,
      data.slug,
      id
    );
  } catch (error) {
    redirectWithError(editRoute, error.message);
  }

  if (duplicate) {
    redirectWithError(
      editRoute,
      'Slug sudah digunakan. Silakan gunakan slug lain.'
    );
  }

  const categoryError = await validateCategory(
    supabase,
    data.category_id
  );

  if (categoryError) {
    redirectWithError(editRoute, categoryError);
  }

  let publishedAt = existing.published_at;

  if (data.status === 'published' && !publishedAt) {
    publishedAt = new Date().toISOString();
  }

  if (data.status !== 'published') {
    publishedAt = null;
  }

  const payload = {
    ...data,
    published_at: publishedAt,
  };

  const { error } = await supabase
    .from('blog_posts')
    .update(payload)
    .eq('id', id);

  if (error) {
    console.error('Update blog post error:', error);

    redirectWithError(
      editRoute,
      'Artikel gagal diperbarui.'
    );
  }

  revalidateBlog(existing.slug);
  revalidateBlog(data.slug);

  redirectWithMessage(
    BLOG_ROUTE,
    'Artikel berhasil diperbarui.'
  );
}

// ==========================================
// UPDATE BLOG STATUS
// ==========================================

export async function updateBlogPostStatus(formData) {
  const { supabase } = await getBlogAdmin();

  const id = getText(formData, 'id');
  const status = getText(formData, 'status');

  if (!id || !VALID_STATUSES.includes(status)) {
    redirectWithError(
      BLOG_ROUTE,
      'Data perubahan status tidak valid.'
    );
  }

  const {
    data: existing,
    error: existingError,
  } = await supabase
    .from('blog_posts')
    .select('id, slug, status, published_at')
    .eq('id', id)
    .maybeSingle();

  if (existingError || !existing) {
    redirectWithError(
      BLOG_ROUTE,
      'Artikel tidak ditemukan.'
    );
  }

  let publishedAt = existing.published_at;

  if (status === 'published' && !publishedAt) {
    publishedAt = new Date().toISOString();
  }

  if (status !== 'published') {
    publishedAt = null;
  }

  const { error } = await supabase
    .from('blog_posts')
    .update({
      status,
      published_at: publishedAt,
    })
    .eq('id', id);

  if (error) {
    console.error('Update blog status error:', error);

    redirectWithError(
      BLOG_ROUTE,
      'Status artikel gagal diperbarui.'
    );
  }

  revalidateBlog(existing.slug);

  redirectWithMessage(
    BLOG_ROUTE,
    'Status artikel berhasil diperbarui.'
  );
}

// ==========================================
// DELETE BLOG POST
// ==========================================

export async function deleteBlogPost(formData) {
  const { supabase } = await getBlogAdmin();

  const id = getText(formData, 'id');

  if (!id) {
    redirectWithError(
      BLOG_ROUTE,
      'ID artikel tidak valid.'
    );
  }

  const {
    data: existing,
    error: existingError,
  } = await supabase
    .from('blog_posts')
    .select('id, slug')
    .eq('id', id)
    .maybeSingle();

  if (existingError || !existing) {
    redirectWithError(
      BLOG_ROUTE,
      'Artikel tidak ditemukan.'
    );
  }

  const { error } = await supabase
    .from('blog_posts')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Delete blog post error:', error);

    redirectWithError(
      BLOG_ROUTE,
      'Artikel gagal dihapus.'
    );
  }

  revalidateBlog(existing.slug);

  redirectWithMessage(
    BLOG_ROUTE,
    'Artikel berhasil dihapus.'
  );
}
