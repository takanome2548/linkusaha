
'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const BUCKET = 'payment-proofs';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const PAYMENT_TYPES = ['bank', 'ewallet'];

async function getAdminContext() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (error || profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  return {
    user,
    admin: createAdminClient(),
  };
}

function cleanText(value) {
  return String(value || '').trim();
}

function validatePaymentAccount(formData) {
  const paymentType = cleanText(formData.get('payment_type'));
  const provider = cleanText(formData.get('provider'));
  const accountNumber = cleanText(formData.get('account_number'));
  const accountName = cleanText(formData.get('account_name'));

  if (!PAYMENT_TYPES.includes(paymentType)) {
    throw new Error('Jenis pembayaran tidak valid.');
  }

  if (!provider || !accountNumber || !accountName) {
    throw new Error(
      'Provider, nomor rekening, dan nama pemilik wajib diisi.'
    );
  }

  if (
    provider.length > 100 ||
    accountNumber.length > 100 ||
    accountName.length > 150
  ) {
    throw new Error('Data rekening terlalu panjang.');
  }

  return {
    payment_type: paymentType,
    provider,
    account_number: accountNumber,
    account_name: accountName,
    is_active: formData.get('is_active') === 'on',
    sort_order: Number(formData.get('sort_order') || 0),
    updated_at: new Date().toISOString(),
  };
}

function refreshPaymentPages() {
  revalidatePath('/dashboard/admin/pembayaran');
  revalidatePath('/dashboard/langganan');
}

// =====================================================
// SIMPAN PENGATURAN QRIS
// =====================================================

export async function saveQrisSettings(formData) {
  const { user, admin } = await getAdminContext();

  const accountName = cleanText(formData.get('account_name'));
  const instructions = cleanText(
    formData.get('payment_instructions')
  );

  const isActive = formData.get('is_active') === 'on';
  const file = formData.get('qris_image');

  if (file && file.size > 0) {
    if (!ALLOWED_TYPES[file.type]) {
      throw new Error(
        'Format gambar QRIS harus JPG, PNG, atau WEBP.'
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error('Ukuran gambar QRIS maksimal 5 MB.');
    }
  }

  const { data: existing, error: settingsError } = await admin
    .from('platform_payment_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (settingsError) {
    throw new Error('Gagal membaca pengaturan pembayaran.');
  }

  let newImagePath = existing?.qris_image_path || null;

  if (file && file.size > 0) {
    const extension = ALLOWED_TYPES[file.type];

    newImagePath =
      `platform/qris/qris-${randomUUID()}.${extension}`;

    const { error: uploadError } = await admin.storage
      .from(BUCKET)
      .upload(newImagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        `Gagal mengunggah gambar QRIS: ${uploadError.message}`
      );
    }
  }

  // Hanya memperbarui pengaturan QRIS.
  // Kolom rekening bank dan e-wallet lama tidak disentuh.
  const payload = {
    payment_method: 'qris',
    qris_image_path: newImagePath,
    account_name: accountName || null,
    payment_instructions: instructions || null,
    is_active: isActive,
    updated_by: user.id,
    updated_at: new Date().toISOString(),
  };

  let saveError;

  if (existing?.id) {
    const { error } = await admin
      .from('platform_payment_settings')
      .update(payload)
      .eq('id', existing.id);

    saveError = error;
  } else {
    const { error } = await admin
      .from('platform_payment_settings')
      .insert({
        ...payload,
        payment_provider: 'manual',
      });

    saveError = error;
  }

  if (saveError) {
    if (
      file &&
      file.size > 0 &&
      newImagePath !== existing?.qris_image_path
    ) {
      await admin.storage.from(BUCKET).remove([newImagePath]);
    }

    throw new Error(
      `Gagal menyimpan pengaturan pembayaran: ${saveError.message}`
    );
  }

  if (
    existing?.qris_image_path &&
    newImagePath !== existing.qris_image_path
  ) {
    await admin.storage
      .from(BUCKET)
      .remove([existing.qris_image_path]);
  }

  refreshPaymentPages();

  redirect(
    '/dashboard/admin/pembayaran?message=Pengaturan pembayaran berhasil disimpan.'
  );
}

// =====================================================
// HAPUS GAMBAR QRIS
// =====================================================

export async function deleteQrisSettings() {
  const { user, admin } = await getAdminContext();

  const { data: existing, error: readError } = await admin
    .from('platform_payment_settings')
    .select('id, qris_image_path')
    .limit(1)
    .maybeSingle();

  if (readError) {
    throw new Error('Gagal membaca pengaturan QRIS.');
  }

  if (!existing?.id || !existing.qris_image_path) {
    redirect(
      '/dashboard/admin/pembayaran?message=Gambar QRIS tidak ditemukan.'
    );
  }

  // Kosongkan referensi gambar dan nonaktifkan QRIS.
  // Nama pemilik dan instruksi pembayaran tetap dipertahankan.
  const { error: updateError } = await admin
    .from('platform_payment_settings')
    .update({
      qris_image_path: null,
      is_active: false,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', existing.id);

  if (updateError) {
    throw new Error(
      `Gagal menghapus pengaturan QRIS: ${updateError.message}`
    );
  }

  // Hapus file QRIS dari Supabase Storage.
  const { error: storageError } = await admin.storage
    .from(BUCKET)
    .remove([existing.qris_image_path]);

  refreshPaymentPages();

  if (storageError) {
    console.error(
      'QRIS Storage cleanup error:',
      storageError
    );

    redirect(
      '/dashboard/admin/pembayaran?message=QRIS dinonaktifkan, tetapi file lama gagal dibersihkan dari penyimpanan.'
    );
  }

  redirect(
    '/dashboard/admin/pembayaran?message=Gambar QRIS berhasil dihapus dan pembayaran QRIS dinonaktifkan.'
  );
}

// =====================================================
// TAMBAH REKENING BANK / E-WALLET
// =====================================================

export async function createPaymentAccount(formData) {
  const { admin } = await getAdminContext();

  const payload = validatePaymentAccount(formData);

  const { error } = await admin
    .from('platform_payment_accounts')
    .insert({
      ...payload,
      created_at: new Date().toISOString(),
    });

  if (error) {
    throw new Error(
      `Gagal menambahkan rekening pembayaran: ${error.message}`
    );
  }

  refreshPaymentPages();

  redirect(
    '/dashboard/admin/pembayaran?message=Akun pembayaran berhasil ditambahkan.'
  );
}

// =====================================================
// EDIT REKENING BANK / E-WALLET
// =====================================================

export async function updatePaymentAccount(id, formData) {
  const { admin } = await getAdminContext();

  if (!id) {
    throw new Error('ID rekening tidak valid.');
  }

  const payload = validatePaymentAccount(formData);

  const { data, error } = await admin
    .from('platform_payment_accounts')
    .update(payload)
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal memperbarui rekening pembayaran: ${error.message}`
    );
  }

  if (!data) {
    throw new Error('Rekening pembayaran tidak ditemukan.');
  }

  refreshPaymentPages();

  redirect(
    '/dashboard/admin/pembayaran?message=Akun pembayaran berhasil diperbarui.'
  );
}

// =====================================================
// AKTIF / NONAKTIF REKENING
// =====================================================

export async function togglePaymentAccount(id, isActive) {
  const { admin } = await getAdminContext();

  if (!id || typeof isActive !== 'boolean') {
    throw new Error('Data perubahan status tidak valid.');
  }

  const { data, error } = await admin
    .from('platform_payment_accounts')
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal mengubah status rekening: ${error.message}`
    );
  }

  if (!data) {
    throw new Error('Rekening pembayaran tidak ditemukan.');
  }

  refreshPaymentPages();

  return {
    success: true,
    message: isActive
      ? 'Rekening berhasil diaktifkan.'
      : 'Rekening berhasil dinonaktifkan.',
  };
}

// =====================================================
// HAPUS REKENING
// =====================================================

export async function deletePaymentAccount(id) {
  const { admin } = await getAdminContext();

  if (!id) {
    throw new Error('ID rekening tidak valid.');
  }

  const { data, error } = await admin
    .from('platform_payment_accounts')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal menghapus rekening pembayaran: ${error.message}`
    );
  }

  if (!data) {
    throw new Error('Rekening pembayaran tidak ditemukan.');
  }

  refreshPaymentPages();

  return {
    success: true,
    message: 'Rekening pembayaran berhasil dihapus.',
  };
}

// =====================================================
// PILIH PROVIDER PEMBAYARAN: MANUAL / MIDTRANS
// =====================================================

export async function updatePaymentProvider(formData) {
  const { user, admin } = await getAdminContext();

  const provider = cleanText(
    formData.get('payment_provider')
  );

  if (!['manual', 'midtrans'].includes(provider)) {
    throw new Error('Provider pembayaran tidak valid.');
  }

  const { data: existing, error: readError } = await admin
    .from('platform_payment_settings')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (readError) {
    throw new Error('Gagal membaca pengaturan pembayaran.');
  }

  let error;

  if (existing?.id) {
    const result = await admin
      .from('platform_payment_settings')
      .update({
        payment_provider: provider,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id);

    error = result.error;
  } else {
    const result = await admin
      .from('platform_payment_settings')
      .insert({
        payment_provider: provider,
        payment_method: 'qris',
        is_active: false,
        updated_by: user.id,
      });

    error = result.error;
  }

  if (error) {
    throw new Error(
      `Gagal mengubah provider pembayaran: ${error.message}`
    );
  }

  refreshPaymentPages();

  redirect(
    '/dashboard/admin/pembayaran?message=Provider pembayaran berhasil diperbarui.'
  );
}
