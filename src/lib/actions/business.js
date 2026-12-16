
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  slugify,
  isSafeHttpUrl,
  isReservedSlug,
  isValidImageSignature,
} from '@/lib/utils/format';
import { randomUUID } from 'node:crypto';

// ======================================================
// HELPER: VALIDASI LINK SOSIAL MEDIA
// ======================================================

function safeSocial(value) {
  const text = String(value || '').trim();

  if (!text) return null;

  return isSafeHttpUrl(text) ? text : null;
}

// ======================================================
// SIMPAN INFORMASI BISNIS
// ======================================================

export async function saveBusiness(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Ambil data bisnis yang sudah ada.
  const {
    data: existing,
    error: existingError,
  } = await supabase
    .from('businesses')
    .select('id, slug, logo_path, cover_path')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (existingError) {
    redirect(
      `/dashboard/pengaturan?error=${encodeURIComponent(existingError.message)}`
    );
  }

  // ====================================================
  // VALIDASI INPUT
  // ====================================================

  const name = String(
    formData.get('name') || ''
  ).trim();

  const slug = slugify(
    formData.get('slug') || name
  );

  const whatsapp = String(
    formData.get('whatsapp_number') || ''
  ).replace(/\D/g, '');

  const maps = String(
    formData.get('google_maps_url') || ''
  ).trim();

  if (
    name.length < 2 ||
    slug.length < 3 ||
    isReservedSlug(slug)
  ) {
    redirect(
      '/dashboard/pengaturan?error=Nama usaha atau alamat website belum valid. Gunakan alamat website lain.'
    );
  }

  if (!/^(?:62|0|8)\d{8,14}$/.test(whatsapp)) {
    redirect(
      '/dashboard/pengaturan?error=Masukkan nomor WhatsApp yang valid.'
    );
  }

  if (maps && !isSafeHttpUrl(maps)) {
    redirect(
      '/dashboard/pengaturan?error=Link Google Maps harus menggunakan http atau https.'
    );
  }

  // ====================================================
  // PAYLOAD INFORMASI BISNIS
  // ====================================================

  const payload = {
    name,
    slug,

    category: String(
      formData.get('category') || 'Lainnya'
    ),

    description: String(
      formData.get('description') || ''
    ).trim(),

    whatsapp_number: whatsapp,

    address: String(
      formData.get('address') || ''
    ).trim(),

    google_maps_url: maps || null,

    instagram_url: safeSocial(
      formData.get('instagram_url')
    ),

    facebook_url: safeSocial(
      formData.get('facebook_url')
    ),

    tiktok_url: safeSocial(
      formData.get('tiktok_url')
    ),

    shopee_url: safeSocial(
      formData.get('shopee_url')
    ),

    tokopedia_url: safeSocial(
      formData.get('tokopedia_url')
    ),

    additional_contact:
      String(
        formData.get('additional_contact') || ''
      ).trim() || null,

    opening_hours: {
      display: String(
        formData.get('opening_hours') || ''
      ).trim(),
    },
  };

  // ====================================================
  // SIMPAN ATAU PERBARUI BISNIS
  // ====================================================

  let result;

  if (existing) {
    // Tidak mengubah kolom theme.
    // Tema website dikelola melalui Website Builder.
    result = await supabase
      .from('businesses')
      .update(payload)
      .eq('id', existing.id)
      .select('id')
      .single();
  } else {
    // Nilai legacy untuk kompatibilitas database lama.
    // Bukan pilihan tema yang digunakan Website Builder.
    result = await supabase
      .from('businesses')
      .insert({
        ...payload,
        owner_id: user.id,
        theme: 'ocean-blue',
      })
      .select('id')
      .single();
  }

  if (result.error) {
    const message =
      result.error.code === '23505'
        ? 'Alamat website sudah digunakan. Coba nama lain.'
        : result.error.message;

    redirect(
      `/dashboard/pengaturan?error=${encodeURIComponent(message)}`
    );
  }

  const businessId = result.data.id;

  // ====================================================
  // UPLOAD LOGO DAN COVER
  // ====================================================

  const imageFiles = [
    ['logo', 'logo_path'],
    ['cover', 'cover_path'],
  ];

  for (const [field, column] of imageFiles) {
    const file = formData.get(field);

    if (
      file &&
      typeof file.arrayBuffer === 'function' &&
      file.size > 0
    ) {
      const mime = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      }[file.type];

      if (!mime || file.size > 5 * 1024 * 1024) {
        redirect(
          '/dashboard/pengaturan?error=Logo dan sampul harus JPG, PNG, atau WebP maksimal 5 MB.'
        );
      }

      const bytes = Buffer.from(
        await file.arrayBuffer()
      );

      if (!isValidImageSignature(bytes, file.type)) {
        redirect(
          '/dashboard/pengaturan?error=Format isi gambar tidak valid.'
        );
      }

      const path =
        `${businessId}/business/${field}-${randomUUID()}.${mime}`;

      const {
        error: uploadError,
      } = await supabase.storage
        .from('business-assets')
        .upload(path, bytes, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        redirect(
          `/dashboard/pengaturan?error=${encodeURIComponent(uploadError.message)}`
        );
      }

      // Simpan lokasi gambar ke database.
      const {
        error: updateError,
      } = await supabase
        .from('businesses')
        .update({
          [column]: path,
        })
        .eq('id', businessId);

      if (updateError) {
        redirect(
          `/dashboard/pengaturan?error=${encodeURIComponent(updateError.message)}`
        );
      }

      // Hapus gambar lama setelah gambar baru berhasil disimpan.
      const oldPath = existing?.[column];

      if (oldPath && oldPath !== path) {
        await supabase.storage
          .from('business-assets')
          .remove([oldPath]);
      }
    }
  }

  // ====================================================
  // PERBARUI CACHE
  // ====================================================

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/pengaturan');

  // Perbarui URL baru.
  revalidatePath(`/${slug}`);

  // Perbarui URL lama jika slug berubah.
  if (existing?.slug && existing.slug !== slug) {
    revalidatePath(`/${existing.slug}`);
  }

  redirect(
    '/dashboard?message=Informasi usaha berhasil disimpan.'
  );
}

// ======================================================
// PUBLIKASI WEBSITE PEMILIK BISNIS
// ======================================================

export async function updatePublication(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const status = String(
    formData.get('status') || ''
  );

  if (!['draft', 'published', 'unpublished'].includes(status)) {
    redirect(
      '/dashboard?error=Status publikasi tidak valid.'
    );
  }

  const {
    data: business,
    error: businessError,
  } = await supabase
    .from('businesses')
    .select('id, slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (businessError || !business) {
    redirect(
      '/dashboard?error=Data bisnis tidak ditemukan.'
    );
  }

  const { error } = await supabase.rpc(
    'set_business_publication_status',
    {
      target_business_id: business.id,
      new_status: status,
    }
  );

  if (error) {
    if (
      error.message?.includes(
        'ACTIVE_SUBSCRIPTION_REQUIRED'
      )
    ) {
      redirect('/dashboard/langganan');
    }

    redirect(
      `/dashboard?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath('/dashboard');
  revalidatePath(`/${business.slug}`);

  if (status === 'published') {
    redirect(
      '/dashboard?message=Website berhasil dipublikasikan.'
    );
  }

  if (status === 'unpublished') {
    redirect(
      '/dashboard?message=Website berhasil dinonaktifkan.'
    );
  }

  redirect(
    '/dashboard?message=Website berhasil diubah menjadi draft.'
  );
}

// ======================================================
// PENGATURAN BISNIS
// ======================================================

export async function saveBusinessSettings(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const {
    data: business,
    error: businessError,
  } = await supabase
    .from('businesses')
    .select('id, slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (businessError || !business) {
    redirect('/dashboard');
  }

  const cartEnabled =
    formData.get('cart_enabled') === 'on';

  const { error } = await supabase
    .from('business_settings')
    .upsert(
      {
        business_id: business.id,
        cart_enabled: cartEnabled,
      },
      {
        onConflict: 'business_id',
      }
    );

  if (error) {
    redirect(
      `/dashboard/pengaturan?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath('/dashboard/pengaturan');
  revalidatePath(`/${business.slug}`);

  redirect(
    '/dashboard/pengaturan?message=Pengaturan berhasil disimpan.'
  );
}

// ======================================================
// ADMIN: PUBLIKASI WEBSITE MILIK PENGGUNA
// ======================================================

export async function adminUpdatePublication(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Pemeriksaan role admin.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  const businessId = String(
    formData.get('business_id') || ''
  );

  const status = String(
    formData.get('status') || ''
  );

  if (
    !/^[0-9a-f-]{36}$/i.test(businessId) ||
    !['draft', 'published', 'unpublished'].includes(status)
  ) {
    redirect(
      '/dashboard/admin?error=Permintaan tidak valid.'
    );
  }

  const { data: business } = await supabase
    .from('businesses')
    .select('id, slug')
    .eq('id', businessId)
    .maybeSingle();

  if (!business) {
    redirect(
      '/dashboard/admin?error=Data bisnis tidak ditemukan.'
    );
  }

  const { error } = await supabase.rpc(
    'set_business_publication_status',
    {
      target_business_id: businessId,
      new_status: status,
    }
  );

  if (error) {
    redirect(
      `/dashboard/admin?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath('/dashboard/admin');
  revalidatePath('/dashboard/admin/bisnis');
  revalidatePath(`/${business.slug}`);

  redirect(
    '/dashboard/admin?message=Status website berhasil diperbarui.'
  );
}

// ======================================================
// ADMIN: TAMBAH MASA AKTIF LANGGANAN 30 HARI
// ======================================================

export async function adminExtendSubscription30Days(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Pastikan pengguna adalah Admin.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  const businessId = String(
    formData.get('business_id') || ''
  );

  if (!/^[0-9a-f-]{36}$/i.test(businessId)) {
    redirect(
      '/dashboard/admin/bisnis?error=ID bisnis tidak valid.'
    );
  }

  // Pastikan bisnis tersedia dan ambil slug untuk cache.
  const { data: business, error: businessError } =
    await supabase
      .from('businesses')
      .select('id, slug')
      .eq('id', businessId)
      .maybeSingle();

  if (businessError || !business) {
    redirect(
      '/dashboard/admin/bisnis?error=Data bisnis tidak ditemukan.'
    );
  }

  // Perpanjang masa aktif melalui fungsi database.
  const { error } = await supabase.rpc(
    'admin_extend_subscription_30_days',
    {
      p_business_id: businessId,
    }
  );

  if (error) {
    redirect(
      `/dashboard/admin/bisnis?error=${encodeURIComponent(error.message)}`
    );
  }

  // Perbarui cache halaman terkait.
  revalidatePath('/dashboard/admin');
  revalidatePath('/dashboard/admin/bisnis');
  revalidatePath('/dashboard/langganan');
  revalidatePath(`/${business.slug}`);

  redirect(
    '/dashboard/admin/bisnis?message=Masa aktif langganan berhasil ditambahkan 30 hari.'
  );
}
