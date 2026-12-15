
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

const CATEGORY_ROUTE = '/dashboard/admin/blog/kategori';
const BLOG_ROUTE = '/dashboard/admin/blog';

function getText(formData, key) {
  const value = formData.get(key);

  return typeof value === 'string' ? value.trim() : '';
}

function makeSlug(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

function redirectError(message) {
  redirect(
    `${CATEGORY_ROUTE}?error=${encodeURIComponent(message)}`
  );
}

function redirectSuccess(message) {
  redirect(
    `${CATEGORY_ROUTE}?success=${encodeURIComponent(message)}`
  );
}

async function getCategoryAdmin() {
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
    .maybeSingle();

  if (
    profileError ||
    !['admin', 'super_admin'].includes(profile?.role)
  ) {
    redirect('/dashboard');
  }

  return supabase;
}

function getCategoryInput(formData) {
  const name = getText(formData, 'name');
  const requestedSlug = getText(formData, 'slug');
  const description = getText(formData, 'description');

  const slug = makeSlug(requestedSlug || name);

  if (!name) {
    return {
      error: 'Nama kategori wajib diisi.',
    };
  }

  if (name.length > 100) {
    return {
      error: 'Nama kategori maksimal 100 karakter.',
    };
  }

  if (!slug) {
    return {
      error: 'Slug kategori tidak valid.',
    };
  }

  if (slug.length > 180) {
    return {
      error: 'Slug kategori maksimal 180 karakter.',
    };
  }

  if (description.length > 500) {
    return {
      error: 'Deskripsi kategori maksimal 500 karakter.',
    };
  }

  return {
    data: {
      name,
      slug,
      description: description || null,
    },
  };
}

function isDuplicateError(error) {
  return error?.code === '23505';
}

// ========================================
// CREATE CATEGORY
// ========================================

export async function createBlogCategory(formData) {
  const supabase = await getCategoryAdmin();

  const result = getCategoryInput(formData);

  if (result.error) {
    redirectError(result.error);
  }

  const { error } = await supabase
    .from('blog_categories')
    .insert(result.data);

  if (error) {
    if (isDuplicateError(error)) {
      redirectError('Nama atau slug kategori sudah digunakan.');
    }

    redirectError(`Gagal membuat kategori: ${error.message}`);
  }

  revalidatePath(CATEGORY_ROUTE);
  revalidatePath(BLOG_ROUTE);
  revalidatePath('/blog');

  redirectSuccess('Kategori berhasil ditambahkan.');
}

// ========================================
// UPDATE CATEGORY
// ========================================

export async function updateBlogCategory(formData) {
  const supabase = await getCategoryAdmin();

  const id = getText(formData, 'id');

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    redirectError('ID kategori tidak valid.');
  }

  const result = getCategoryInput(formData);

  if (result.error) {
    redirectError(result.error);
  }

  const { data, error } = await supabase
    .from('blog_categories')
    .update({
      ...result.data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    if (isDuplicateError(error)) {
      redirectError('Nama atau slug kategori sudah digunakan.');
    }

    redirectError(`Gagal memperbarui kategori: ${error.message}`);
  }

  if (!data) {
    redirectError('Kategori tidak ditemukan atau tidak dapat diperbarui.');
  }

  revalidatePath(CATEGORY_ROUTE);
  revalidatePath(BLOG_ROUTE);
  revalidatePath('/blog');

  redirectSuccess('Kategori berhasil diperbarui.');
}

// ========================================
// DELETE CATEGORY
// ========================================

export async function deleteBlogCategory(formData) {
  const supabase = await getCategoryAdmin();

  const id = getText(formData, 'id');

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    redirectError('ID kategori tidak valid.');
  }

  const { data, error } = await supabase
    .from('blog_categories')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    redirectError(`Gagal menghapus kategori: ${error.message}`);
  }

  if (!data) {
    redirectError('Kategori tidak ditemukan atau sudah dihapus.');
  }

  revalidatePath(CATEGORY_ROUTE);
  revalidatePath(BLOG_ROUTE);
  revalidatePath('/blog');

  redirectSuccess(
    'Kategori berhasil dihapus. Artikel terkait tetap tersimpan tanpa kategori.'
  );
}
