
'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const BUCKET = 'payment-proofs';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const PAYMENT_AMOUNT = 10000;

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

async function getOwnerContext() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const admin = createAdminClient();

  const { data: business, error } = await admin
    .from('businesses')
    .select('id, name')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (error) {
    throw new Error('Gagal memeriksa data bisnis.');
  }

  if (!business) {
    throw new Error('Bisnis tidak ditemukan.');
  }

  return {
    user,
    business,
    admin,
  };
}

async function getAdminContext() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const admin = createAdminClient();

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error('Gagal memeriksa hak akses admin.');
  }

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  return {
    user,
    admin,
  };
}

function cleanText(value) {
  return String(value || '').trim();
}

async function validatePaymentMethod(admin, formData) {
  const method = cleanText(formData.get('payment_method'));

  if (method === 'qris') {
    const { data, error } = await admin
      .from('platform_payment_settings')
      .select('id')
      .eq('payment_method', 'qris')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      throw new Error('Pembayaran QRIS sedang tidak tersedia.');
    }

    return 'QRIS';
  }

  if (!['bank', 'ewallet'].includes(method)) {
    throw new Error('Metode pembayaran tidak valid.');
  }

  const accountId = cleanText(
    formData.get('payment_account_id')
  );

  if (!accountId) {
    throw new Error('Silakan pilih rekening pembayaran.');
  }

  const { data: account, error } = await admin
    .from('platform_payment_accounts')
    .select('id, payment_type, provider, is_active')
    .eq('id', accountId)
    .eq('payment_type', method)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !account) {
    throw new Error(
      'Rekening pembayaran tidak tersedia atau sudah dinonaktifkan.'
    );
  }

  return `${method === 'bank' ? 'Transfer Bank' : 'E-Wallet'} - ${account.provider}`;
}

// =====================================================
// AJUKAN PEMBAYARAN MANUAL
// =====================================================

export async function submitManualPayment(formData) {
  const { user, business, admin } = await getOwnerContext();

  const file = formData.get('payment_proof');

  if (!file || typeof file === 'string' || file.size <= 0) {
    throw new Error('Silakan unggah bukti pembayaran.');
  }

  if (!ALLOWED_TYPES[file.type]) {
    throw new Error(
      'Format bukti pembayaran harus JPG, PNG, atau WEBP.'
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran bukti pembayaran maksimal 5 MB.');
  }

  const paymentMethod = await validatePaymentMethod(
    admin,
    formData
  );

  const { data: pendingPayment, error: pendingError } = await admin
    .from('payment_transactions')
    .select('id')
    .eq('business_id', business.id)
    .eq('status', 'pending')
    .not('payment_method', 'is', null)
    .not('proof_path', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (pendingError) {
    throw new Error('Gagal memeriksa pengajuan pembayaran sebelumnya.');
  }

  if (pendingPayment) {
    throw new Error(
      'Masih ada pembayaran yang menunggu verifikasi admin.'
    );
  }

  const orderId = `LU-MANUAL-${randomUUID()}`;
  const extension = ALLOWED_TYPES[file.type];

  const proofPath =
    `manual/${business.id}/${orderId}.${extension}`;

  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(proofPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Gagal mengunggah bukti pembayaran: ${uploadError.message}`
    );
  }

  const now = new Date().toISOString();

  const { error: insertError } = await admin
    .from('payment_transactions')
    .insert({
      business_id: business.id,
      user_id: user.id,
      order_id: orderId,
      amount: PAYMENT_AMOUNT,
      currency: 'IDR',
      status: 'pending',
      payment_method: paymentMethod,
      proof_path: proofPath,
      created_at: now,
      updated_at: now,
    });

  if (insertError) {
    await admin.storage
      .from(BUCKET)
      .remove([proofPath]);

    throw new Error(
      `Gagal menyimpan pengajuan pembayaran: ${insertError.message}`
    );
  }

  revalidatePath('/dashboard/langganan');
  revalidatePath('/dashboard/admin/pembayaran');

  redirect(
    '/dashboard/langganan?message=Bukti pembayaran berhasil dikirim dan menunggu verifikasi admin.'
  );
}

// =====================================================
// VERIFIKASI + PERPANJANGAN LANGGANAN 30 HARI
// =====================================================

export async function verifyManualPayment(formData) {
  const { user, admin } = await getAdminContext();

  const transactionId = cleanText(
    formData.get('transaction_id')
  );

  const adminNote = cleanText(
    formData.get('admin_note')
  );

  if (!transactionId) {
    throw new Error('ID transaksi tidak valid.');
  }

  if (adminNote.length > 1000) {
    throw new Error('Catatan admin maksimal 1000 karakter.');
  }

  const { data: expiresAt, error } = await admin.rpc(
    'admin_verify_manual_payment',
    {
      p_transaction_id: transactionId,
      p_admin_id: user.id,
      p_admin_note: adminNote || null,
    }
  );

  if (error) {
    throw new Error(
      `Gagal memverifikasi pembayaran dan memperpanjang langganan: ${error.message}`
    );
  }

  if (!expiresAt) {
    throw new Error(
      'Pembayaran berhasil diproses, tetapi tanggal kedaluwarsa tidak diterima.'
    );
  }

  revalidatePath('/dashboard/admin/pembayaran');
  revalidatePath('/dashboard/langganan');
  revalidatePath('/dashboard');
  revalidatePath('/', 'layout');

  redirect(
    '/dashboard/admin/pembayaran?message=Pembayaran berhasil diverifikasi. Langganan diperpanjang 30 hari.'
  );
}

// =====================================================
// TOLAK PEMBAYARAN MANUAL
// =====================================================

export async function rejectManualPayment(formData) {
  const { user, admin } = await getAdminContext();

  const transactionId = cleanText(
    formData.get('transaction_id')
  );

  const adminNote = cleanText(
    formData.get('admin_note')
  );

  if (!transactionId) {
    throw new Error('ID transaksi tidak valid.');
  }

  if (!adminNote) {
    throw new Error('Alasan penolakan wajib diisi.');
  }

  if (adminNote.length > 1000) {
    throw new Error('Alasan penolakan maksimal 1000 karakter.');
  }

  const now = new Date().toISOString();

  const { data: transaction, error } = await admin
    .from('payment_transactions')
    .update({
      status: 'rejected',
      verified_by: user.id,
      admin_note: adminNote,
      updated_at: now,
    })
    .eq('id', transactionId)
    .eq('status', 'pending')
    .not('payment_method', 'is', null)
    .not('proof_path', 'is', null)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(
      `Gagal menolak pembayaran: ${error.message}`
    );
  }

  if (!transaction) {
    throw new Error(
      'Transaksi tidak ditemukan, bukan pembayaran manual, atau sudah diproses sebelumnya.'
    );
  }

  revalidatePath('/dashboard/admin/pembayaran');
  revalidatePath('/dashboard/langganan');

  redirect(
    '/dashboard/admin/pembayaran?message=Pengajuan pembayaran berhasil ditolak.'
  );
}
