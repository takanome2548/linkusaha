
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import { BannerManager } from '@/components/banner/banner-manager';

import {
  saveSiteBanner,
  deleteSiteBanner,
} from '@/lib/actions/site-banners';

export const metadata = {
  title: 'Manajemen Banner',
  description: 'Kelola banner promosi LinkUsaha.',
};

export default async function AdminBannerPage({ searchParams }) {
  const params = await searchParams;

  const successMessage =
    typeof params?.success === 'string' ? params.success : '';

  const errorMessage =
    typeof params?.error === 'string' ? params.error : '';

  const supabase = await createClient();

  // =========================================
  // AUTENTIKASI
  // =========================================

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // =========================================
  // OTORISASI ADMIN
  // =========================================

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  // =========================================
  // AMBIL DATA BANNER
  // =========================================

  const { data: banners, error: bannerError } = await supabase
    .from('site_banners')
    .select('*')
    .order('page_type', { ascending: true })
    .order('placement', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (bannerError) {
    console.error('Gagal mengambil data banner:', bannerError);
  }

  // =========================================
  // URL GAMBAR STORAGE
  // =========================================

  const bannerItems = (banners || []).map((banner) => {
    const { data } = supabase.storage
      .from('site-banners')
      .getPublicUrl(banner.image_path);

    return {
      ...banner,
      image_url: data.publicUrl,
      design_variant: banner.design_variant || 'auto',
    };
  });

  // =========================================
  // RENDER
  // =========================================

  return (
    <BannerManager
      initialBanners={bannerItems}
      saveAction={saveSiteBanner}
      deleteAction={deleteSiteBanner}
      successMessage={successMessage}
      errorMessage={errorMessage}
    />
  );
}
