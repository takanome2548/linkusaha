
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

const CATEGORY_IMAGE_HOSTS = {
  'google-play': ['play-lh.googleusercontent.com'],
  wikimedia: ['upload.wikimedia.org'],
};

// ============================================
// BUSINESS HELPERS
// ============================================

async function ownedBusiness(supabase, userId) {
  const { data } = await supabase
    .from('businesses')
    .select('id,slug')
    .eq('owner_id', userId)
    .single();

  return data;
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
  revalidatePath(`/${business.slug}`);
}

function productError(message) {
  redirect(`/dashboard/produk?error=${encodeURIComponent(message)}`);
}

function categoryError(message) {
  redirect(
    `/dashboard/produk?error=${encodeURIComponent(message)}`
  );
}

function parseJsonField(formData, fieldName, fallback = []) {
  const raw = String(formData.get(fieldName) || '');

  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error('Format data tidak valid.');
    }

    return parsed;
  } catch {
    throw new Error(`Data ${fieldName} tidak valid.`);
  }
}

// ============================================
// VALIDASI NOMINAL
// ============================================

function validateDenominations(items) {
  if (!Array.isArray(items) || items.length < 1) {
    throw new Error('Tambahkan minimal satu pilihan nominal.');
  }

  if (items.length > 100) {
    throw new Error('Maksimal 100 pilihan nominal.');
  }

  return items.map((item, index) => {
    const name = String(item.name || '').trim();
    const price = Number(item.price);
    const sortOrder = Number(item.sort_order ?? index);

    if (!name || name.length > 120) {
      throw new Error(
        `Nama nominal ke-${index + 1} wajib diisi, maksimal 120 karakter.`
      );
    }

    if (
      !Number.isSafeInteger(price) ||
      price < 0 ||
      price > 1000000000000
    ) {
      throw new Error(`Harga nominal "${name}" tidak valid.`);
    }

    if (
      !Number.isInteger(sortOrder) ||
      sortOrder < 0 ||
      sortOrder > 100000
    ) {
      throw new Error(`Urutan nominal "${name}" tidak valid.`);
    }

    return {
      name,
      price,
      sort_order: sortOrder,
      is_active: item.is_active !== false,
      is_available: item.is_available !== false,
    };
  });
}

// ============================================
// VALIDASI INPUT PELANGGAN
// ============================================

function validateFormFields(items) {
  if (!Array.isArray(items)) {
    throw new Error('Format input pelanggan tidak valid.');
  }

  if (items.length > 20) {
    throw new Error('Maksimal 20 input pelanggan.');
  }

  const usedNames = new Set();

  return items.map((item, index) => {
    const label = String(item.label || '').trim();
    const placeholder = String(item.placeholder || '').trim();

    let fieldName = String(item.field_name || '')
      .trim()
      .toLowerCase();

    if (!label || label.length > 100) {
      throw new Error(
        `Label input ke-${index + 1} wajib diisi, maksimal 100 karakter.`
      );
    }

    if (placeholder.length > 150) {
      throw new Error(
        `Placeholder input "${label}" maksimal 150 karakter.`
      );
    }

    fieldName = fieldName.replace(/[^a-z0-9_]/g, '_');

    if (!/^[a-z][a-z0-9_]*$/.test(fieldName)) {
      throw new Error(`Nama field "${label}" tidak valid.`);
    }

    if (usedNames.has(fieldName)) {
      throw new Error(
        `Nama field "${fieldName}" tidak boleh duplikat.`
      );
    }

    usedNames.add(fieldName);

    return {
      label,
      field_name: fieldName,
      placeholder: placeholder || null,
      is_required: item.is_required !== false,
      sort_order: index,
    };
  });
}

// ============================================
// SIMPAN DETAIL PRODUK DENOMINASI
// ============================================

async function saveProductDetails(
  supabase,
  productId,
  denominations,
  formFields
) {
  const { error: deleteDenominationsError } = await supabase
    .from('product_denominations')
    .delete()
    .eq('product_id', productId);

  if (deleteDenominationsError) {
    throw new Error(
      'Gagal memperbarui pilihan nominal: ' +
        deleteDenominationsError.message
    );
  }

  if (denominations.length) {
    const rows = denominations.map((item) => ({
      product_id: productId,
      ...item,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('product_denominations')
      .insert(rows);

    if (error) {
      throw new Error(
        'Gagal menyimpan pilihan nominal: ' + error.message
      );
    }
  }

  const { error: deleteFieldsError } = await supabase
    .from('product_form_fields')
    .delete()
    .eq('product_id', productId);

  if (deleteFieldsError) {
    throw new Error(
      'Gagal memperbarui input pelanggan: ' +
        deleteFieldsError.message
    );
  }

  if (formFields.length) {
    const rows = formFields.map((item) => ({
      product_id: productId,
      ...item,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('product_form_fields')
      .insert(rows);

    if (error) {
      throw new Error(
        'Gagal menyimpan input pelanggan: ' + error.message
      );
    }
  }
}

// ============================================
// SIMPAN PRODUK
// ============================================

export async function saveProduct(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim();

  const productType = String(
    formData.get('product_type') || 'regular'
  );

  if (!['regular', 'denomination'].includes(productType)) {
    productError('Jenis produk tidak valid.');
  }

  if (!name || name.length > 120) {
    productError('Nama produk wajib diisi, maksimal 120 karakter.');
  }

  if (description.length > 5000) {
    productError('Deskripsi produk maksimal 5.000 karakter.');
  }

  const active = formData.get('is_active') === 'on';
  const available = formData.get('is_available') === 'on';

  // Status produk unggulan.
  // Jika checkbox tidak dicentang, nilainya false.
  const featured = formData.get('is_featured') === 'on';

  const sortOrder = Number(formData.get('sort_order') || 0);

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 100000
  ) {
    productError('Urutan produk tidak valid.');
  }

  let denominations = [];
  let formFields = [];
  let price = 0;

  try {
    if (productType === 'denomination') {
      denominations = validateDenominations(
        parseJsonField(formData, 'denominations_json')
      );

      formFields = validateFormFields(
        parseJsonField(formData, 'form_fields_json')
      );

      // Harga dasar produk mengikuti nominal termurah.
      price = Math.min(
        ...denominations.map((item) => item.price)
      );
    } else {
      price = Number(formData.get('price'));

      if (
        !Number.isSafeInteger(price) ||
        price < 0 ||
        price > 1000000000000
      ) {
        throw new Error('Harga produk tidak valid.');
      }
    }
  } catch (error) {
    productError(error.message || 'Data produk tidak valid.');
  }

  let existingProduct = null;

  if (id) {
    const { data, error } = await supabase
      .from('products')
      .select('id,image_path,category_id,product_type')
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

    if (error || !data) {
      productError(
        'Produk tidak ditemukan atau bukan milik akun ini.'
      );
    }

    existingProduct = data;
  }

  // ==========================================
  // KATEGORI PRODUK UNIVERSAL
  // ==========================================

  /**
   * Kategori dapat digunakan oleh seluruh template
   * dan jenis usaha.
   *
   * Validasi kepemilikan tetap dilakukan agar produk
   * hanya dapat menggunakan kategori milik bisnis sendiri.
   */
  let categoryId = existingProduct?.category_id || null;

  if (formData.has('category_id')) {
    categoryId =
      String(formData.get('category_id') || '').trim() || null;

    if (categoryId) {
      const {
        data: category,
        error: categoryLookupError,
      } = await supabase
        .from('product_categories')
        .select('id')
        .eq('id', categoryId)
        .eq('business_id', business.id)
        .maybeSingle();

      if (categoryLookupError) {
        productError(
          'Gagal memeriksa kategori produk: ' +
          categoryLookupError.message
        );
      }

      if (!category) {
        productError(
          'Kategori tidak ditemukan atau bukan milik bisnis ini.'
        );
      }
    }
  }

  // ==========================================
  // UPLOAD FOTO PRODUK
  // ==========================================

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
      productError(
        'Foto harus JPG, PNG, atau WebP maksimal 5 MB.'
      );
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
    product_type: productType,
    is_active: active,
    is_available: available,
    is_featured: featured,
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

  // Simpan konfigurasi nominal dan input pelanggan.
  try {
    if (productType === 'denomination') {
      await saveProductDetails(
        supabase,
        result.data.id,
        denominations,
        formFields
      );
    } else {
      // Bersihkan konfigurasi lama jika produk diubah
      // dari denominasi menjadi produk biasa.
      await saveProductDetails(
        supabase,
        result.data.id,
        [],
        []
      );
    }
  } catch (error) {
    productError(
      error.message || 'Gagal menyimpan konfigurasi produk.'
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

  // FK ON DELETE CASCADE menghapus nominal dan input pelanggan.
  if (product.image_path) {
    await supabase.storage
      .from('business-assets')
      .remove([product.image_path]);
  }

  refreshProductPaths(business);

  redirect('/dashboard/produk?message=Produk berhasil dihapus.');
}

// ============================================
// VALIDASI DAN DOWNLOAD GAMBAR OTOMATIS
// ============================================

async function downloadCategoryImage({ imageUrl, source }) {
  if (
    !imageUrl ||
    typeof imageUrl !== 'string' ||
    imageUrl.length > 2048
  ) {
    throw new Error('URL gambar tidak valid.');
  }

  const allowedHosts = CATEGORY_IMAGE_HOSTS[source];

  if (!allowedHosts) {
    throw new Error('Sumber gambar tidak diizinkan.');
  }

  let url;

  try {
    url = new URL(imageUrl);
  } catch {
    throw new Error('URL gambar tidak valid.');
  }

  if (
    url.protocol !== 'https:' ||
    !allowedHosts.includes(url.hostname) ||
    url.username ||
    url.password ||
    url.port
  ) {
    throw new Error('Alamat sumber gambar tidak diizinkan.');
  }

  let response;

  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
      headers: {
        Accept: 'image/jpeg,image/png,image/webp',
      },
    });
  } catch {
    throw new Error('Gagal mengambil gambar dari sumber.');
  }

  if (!response.ok) {
    throw new Error('Gambar dari sumber tidak dapat diunduh.');
  }

  const contentType = (
    response.headers.get('content-type') || ''
  )
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (!MIME_EXT[contentType]) {
    throw new Error(
      'Sumber tidak mengirim gambar JPG, PNG, atau WebP.'
    );
  }

  const contentLength = Number(
    response.headers.get('content-length') || 0
  );

  if (contentLength > MAX_IMAGE_SIZE) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const arrayBuffer = await response.arrayBuffer();

  if (
    !arrayBuffer.byteLength ||
    arrayBuffer.byteLength > MAX_IMAGE_SIZE
  ) {
    throw new Error(
      'Ukuran gambar tidak valid atau melebihi 5 MB.'
    );
  }

  const bytes = Buffer.from(arrayBuffer);

  if (!isValidImageSignature(bytes, contentType)) {
    throw new Error('Isi gambar tidak sesuai dengan formatnya.');
  }

  return {
    bytes,
    contentType,
    extension: MIME_EXT[contentType],
  };
}

// ============================================
// SIMPAN KATEGORI PRODUK UNIVERSAL
// ============================================

export async function saveCategory(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  // Kategori dapat dikelola oleh seluruh template website.
  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '').trim();
  const description = String(
    formData.get('description') || ''
  ).trim();
  const sortOrder = Number(formData.get('sort_order') || 0);
  const active = formData.get('is_active') === 'on';

  if (!name || name.length > 80) {
    categoryError(
      'Nama kategori wajib diisi, maksimal 80 karakter.'
    );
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
    const { data, error } = await supabase
      .from('product_categories')
      .select('id,image_path')
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

    if (error) {
      categoryError(
        'Gagal memeriksa kategori: ' + error.message
      );
    }

    if (!data) {
      categoryError(
        'Kategori tidak ditemukan atau bukan milik bisnis ini.'
      );
    }

    existingCategory = data;
  }

  const oldImagePath = existingCategory?.image_path || null;

  let newImagePath = null;
  let imageMetadata = null;

  const file = formData.get('image');

  // ==========================================
  // UPLOAD GAMBAR MANUAL
  // ==========================================

  if (
    file &&
    typeof file.arrayBuffer === 'function' &&
    file.size > 0
  ) {
    if (
      file.size > MAX_IMAGE_SIZE ||
      !MIME_EXT[file.type]
    ) {
      categoryError(
        'Gambar kategori harus JPG, PNG, atau WebP maksimal 5 MB.'
      );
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

    imageMetadata = {
      image_source: 'manual',
      image_credit: null,
      image_license: null,
      image_source_url: null,
    };
  } else {
    // ========================================
    // GAMBAR OTOMATIS
    // ========================================

    const imageUrl = String(
      formData.get('image_url') || ''
    ).trim();

    const source = String(
      formData.get('image_source') || ''
    ).trim();

    const credit = String(
      formData.get('image_credit') || ''
    ).trim();

    const license = String(
      formData.get('image_license') || ''
    ).trim();

    const sourceUrl = String(
      formData.get('image_source_url') || ''
    ).trim();

    if (imageUrl) {
      if (!['google-play', 'wikimedia'].includes(source)) {
        categoryError('Sumber gambar otomatis tidak valid.');
      }

      if (
        credit.length > 300 ||
        license.length > 150 ||
        sourceUrl.length > 2048
      ) {
        categoryError('Informasi atribusi gambar terlalu panjang.');
      }

      let downloadedImage;

      try {
        downloadedImage = await downloadCategoryImage({
          imageUrl,
          source,
        });
      } catch (error) {
        categoryError(
          error.message || 'Gagal memproses gambar otomatis.'
        );
      }

      const path = `${business.id}/categories/${randomUUID()}.${downloadedImage.extension}`;

      const { error: uploadError } = await supabase.storage
        .from('business-assets')
        .upload(path, downloadedImage.bytes, {
          contentType: downloadedImage.contentType,
          upsert: false,
        });

      if (uploadError) {
        categoryError(uploadError.message);
      }

      newImagePath = path;

      imageMetadata = {
        image_source: source,
        image_credit: credit || null,
        image_license: license || null,
        image_source_url: sourceUrl || null,
      };
    }
  }

  // ==========================================
  // CATEGORY PAYLOAD
  // ==========================================

  const payload = {
    business_id: business.id,
    name,
    description: description || null,
    sort_order: sortOrder,
    is_active: active,
    updated_at: new Date().toISOString(),
    ...(newImagePath
      ? {
          image_path: newImagePath,
          ...imageMetadata,
        }
      : {}),
  };

  // ==========================================
  // INSERT / UPDATE CATEGORY
  // ==========================================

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

  // ==========================================
  // REMOVE OLD IMAGE
  // ==========================================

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
    '/dashboard/produk?message=Kategori berhasil disimpan.'
  );
}

// ============================================
// HAPUS KATEGORI PRODUK UNIVERSAL
// ============================================

export async function deleteCategory(formData) {
  const { supabase, business } = await getAuthenticatedBusiness();

  // Penghapusan kategori berlaku untuk seluruh template.
  const id = String(formData.get('id') || '');

  const { data: category, error: categoryLookupError } =
    await supabase
      .from('product_categories')
      .select('id,image_path')
      .eq('id', id)
      .eq('business_id', business.id)
      .maybeSingle();

  if (categoryLookupError) {
    categoryError(
      'Gagal memeriksa kategori: ' +
      categoryLookupError.message
    );
  }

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

  // Foreign key ON DELETE SET NULL melepas kategori dari produk.

  if (category.image_path) {
    await supabase.storage
      .from('business-assets')
      .remove([category.image_path]);
  }

  refreshProductPaths(business);

  redirect(
    '/dashboard/produk?message=Kategori berhasil dihapus.'
  );
}
