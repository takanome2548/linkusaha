
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { randomUUID } from 'node:crypto';

import { createClient } from '@/lib/supabase/server';
import { isValidImageSignature } from '@/lib/utils/format';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

async function ownedBusiness(supabase, userId) {
  const { data } = await supabase
    .from('businesses')
    .select('id,slug')
    .eq('owner_id', userId)
    .single();

  return data;
}

async function isGamingStore(supabase, businessId) {
  const { data } = await supabase
    .from('business_website_configs')
    .select('draft_config')
    .eq('business_id', businessId)
    .maybeSingle();

  return data?.draft_config?.design?.templateId === 'gaming-01';
}

async function getAuthenticatedBusiness() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const business = await ownedBusiness(supabase, user.id);

  if (!business) redirect('/dashboard');

  return { supabase, business };
}

function refreshProductPaths(business) {
  revalidatePath('/dashboard/produk');
  revalidatePath('/dashboard/kategori-produk');
  revalidatePath(`/${business.slug}`);
}

function productError(message) {
  redirect(`/dashboard/produk?error=${encodeURIComponent(message)}`);
}

function categoryError(message) {
  redirect(
    `/dashboard/kategori-produk?error=${encodeURIComponent(message)}`
  );
}

// ============================================
// SIMPAN PRODUK
// ============================================

export async function saveProduct(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const price = Number(formData.get('price'));

  if (
    !name ||
    name.length > 120 ||
    !Number.isSafeInteger(price) ||
    price < 0 ||
    price > 1000000000000
  ) {
    productError(
      'Nama produk dan harga harus valid (maksimal Rp1 triliun).'
    );
  }

  const active = formData.get('is_active') === 'on';
  const available = formData.get('is_available') === 'on';
  const sortOrder = Number(formData.get('sort_order') || 0);

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 100000
  ) {
    productError('Urutan produk tidak valid.');
  }

  let existingProduct = null;

  if (id) {
    const { data } = await supabase
      .from('products')
      .select('id,image_path,category_id')
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

    if (!data) {
      productError('Produk tidak ditemukan atau bukan milik akun ini.');
    }

    existingProduct = data;
  }

  // Jika field category_id tidak dikirim, pertahankan kategori lama.
  // Ini menjaga produk template non-gaming tetap aman.
  let categoryId = existingProduct?.category_id || null;

  if (formData.has('category_id')) {
    categoryId = String(formData.get('category_id') || '').trim() || null;

    if (categoryId) {
      const gamingStore = await isGamingStore(
        supabase,
        business.id
      );

      if (!gamingStore) {
        productError('Kategori hanya dapat digunakan pada Gaming Store.');
      }

      const { data: category } = await supabase
        .from('product_categories')
        .select('id')
        .eq('id', categoryId)
        .eq('business_id', business.id)
        .maybeSingle();

      if (!category) {
        productError('Kategori tidak ditemukan atau bukan milik bisnis ini.');
      }
    }
  }

  let imagePath;
  const oldImagePath = existingProduct?.image_path || null;
  const file = formData.get('image');

  if (
    file &&
    typeof file.arrayBuffer === 'function' &&
    file.size > 0
  ) {
    if (
      file.size > MAX_IMAGE_SIZE ||
      !MIME_EXT[file.type]
    ) {
      productError('Foto harus JPG, PNG, atau WebP maksimal 5 MB.');
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    if (!isValidImageSignature(bytes, file.type)) {
      productError('Format isi gambar tidak valid.');
    }

    const path = `${business.id}/products/${randomUUID()}.${MIME_EXT[file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from('business-assets')
      .upload(path, bytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      productError(uploadError.message);
    }

    imagePath = path;
  }

  const payload = {
    business_id: business.id,
    name,
    description,
    price,
    is_active: active,
    is_available: available,
    sort_order: sortOrder,
    category_id: categoryId,
    updated_at: new Date().toISOString(),
    ...(imagePath ? { image_path: imagePath } : {}),
  };

  const result = id
    ? await supabase
        .from('products')
        .update(payload)
        .eq('id', id)
        .eq('business_id', business.id)
        .select('id')
        .maybeSingle()
    : await supabase
        .from('products')
        .insert(payload)
        .select('id')
        .single();

  if (result.error || !result.data) {
    if (imagePath) {
      await supabase.storage
        .from('business-assets')
        .remove([imagePath]);
    }

    productError(
      result.error?.message ||
      'Produk tidak ditemukan atau bukan milik akun ini.'
    );
  }

  if (
    imagePath &&
    oldImagePath &&
    oldImagePath !== imagePath
  ) {
    await supabase.storage
      .from('business-assets')
      .remove([oldImagePath]);
  }

  refreshProductPaths(business);

  redirect('/dashboard/produk?message=Produk berhasil disimpan.');
}

// ============================================
// HAPUS PRODUK
// ============================================

export async function deleteProduct(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  const id = String(formData.get('id') || '');

  const { data: product } = await supabase
    .from('products')
    .select('id,image_path')
    .eq('id', id)
    .eq('business_id', business.id)
    .maybeSingle();

  if (!product) {
    productError('Produk tidak ditemukan.');
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
    .eq('business_id', business.id);

  if (error) {
    productError(error.message);
  }

  if (product.image_path) {
    await supabase.storage
      .from('business-assets')
      .remove([product.image_path]);
  }

  refreshProductPaths(business);

  redirect('/dashboard/produk?message=Produk berhasil dihapus.');
}

// ============================================
// SIMPAN KATEGORI GAMING
// ============================================

export async function saveCategory(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  const gamingStore = await isGamingStore(
    supabase,
    business.id
  );

  if (!gamingStore) {
    categoryError('Pengelolaan kategori hanya tersedia untuk Gaming Store.');
  }

  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const sortOrder = Number(formData.get('sort_order') || 0);
  const active = formData.get('is_active') === 'on';

  if (!name || name.length > 80) {
    categoryError('Nama kategori wajib diisi, maksimal 80 karakter.');
  }

  if (description.length > 500) {
    categoryError('Deskripsi kategori maksimal 500 karakter.');
  }

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 100000
  ) {
    categoryError('Urutan kategori tidak valid.');
  }

  let existingCategory = null;

  if (id) {
    const { data } = await supabase
      .from('product_categories')
      .select('id,image_path')
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

    if (!data) {
      categoryError('Kategori tidak ditemukan atau bukan milik bisnis ini.');
    }

    existingCategory = data;
  }

  const oldImagePath = existingCategory?.image_path || null;
  let newImagePath = null;

  const file = formData.get('image');

  if (
    file &&
    typeof file.arrayBuffer === 'function' &&
    file.size > 0
  ) {
    if (
      file.size > MAX_IMAGE_SIZE ||
      !MIME_EXT[file.type]
    ) {
      categoryError('Gambar kategori harus JPG, PNG, atau WebP maksimal 5 MB.');
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    if (!isValidImageSignature(bytes, file.type)) {
      categoryError('Format isi gambar kategori tidak valid.');
    }

    const path = `${business.id}/categories/${randomUUID()}.${MIME_EXT[file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from('business-assets')
      .upload(path, bytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      categoryError(uploadError.message);
    }

    newImagePath = path;
  }

  const payload = {
    business_id: business.id,
    name,
    description: description || null,
    sort_order: sortOrder,
    is_active: active,
    updated_at: new Date().toISOString(),
    ...(newImagePath ? { image_path: newImagePath } : {}),
  };

  const result = id
    ? await supabase
        .from('product_categories')
        .update(payload)
        .eq('id', id)
        .eq('business_id', business.id)
        .select('id')
        .maybeSingle()
    : await supabase
        .from('product_categories')
        .insert(payload)
        .select('id')
        .single();

  if (result.error || !result.data) {
    if (newImagePath) {
      await supabase.storage
        .from('business-assets')
        .remove([newImagePath]);
    }

    categoryError(
      result.error?.message || 'Kategori tidak ditemukan.'
    );
  }

  if (
    newImagePath &&
    oldImagePath &&
    oldImagePath !== newImagePath
  ) {
    await supabase.storage
      .from('business-assets')
      .remove([oldImagePath]);
  }

  refreshProductPaths(business);

  redirect(
    '/dashboard/kategori-produk?message=Kategori berhasil disimpan.'
  );
}

// ============================================
// HAPUS KATEGORI GAMING
// ============================================

export async function deleteCategory(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  const gamingStore = await isGamingStore(
    supabase,
    business.id
  );

  if (!gamingStore) {
    categoryError('Pengelolaan kategori hanya tersedia untuk Gaming Store.');
  }

  const id = String(formData.get('id') || '');

  const { data: category } = await supabase
    .from('product_categories')
    .select('id,image_path')
    .eq('id', id)
    .eq('business_id', business.id)
    .maybeSingle();

  if (!category) {
    categoryError('Kategori tidak ditemukan.');
  }

  const { error } = await supabase
    .from('product_categories')
    .delete()
    .eq('id', id)
    .eq('business_id', business.id);

  if (error) {
    categoryError(error.message);
  }

  // Foreign key ON DELETE SET NULL akan melepas kategori
  // dari produk terkait tanpa menghapus produknya.

  if (category.image_path) {
    await supabase.storage
      .from('business-assets')
      .remove([category.image_path]);
  }

  refreshProductPaths(business);

  redirect(
    '/dashboard/kategori-produk?message=Kategori berhasil dihapus.'
  );
}
