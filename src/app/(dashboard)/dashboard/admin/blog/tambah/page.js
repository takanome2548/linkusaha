
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { createBlogPost } from '@/lib/actions/blog';

import BlogEditorForm from './blog-editor-form';

export const metadata = {
  title: 'Tambah Artikel Blog',
};

export default async function AddBlogPage({ searchParams }) {
  const params = await searchParams;

  const errorMessage =
    typeof params?.error === 'string'
      ? params.error
      : '';

  // Authentication
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Authorization
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  // Load categories
  const { data: categories, error: categoryError } =
    await supabase
      .from('blog_categories')
      .select('id, name')
      .order('name', { ascending: true });

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ marginBottom: 25 }}>
        <div className="eyebrow">KONTEN PLATFORM</div>
      </div>

      {errorMessage && (
        <div className="notice error" style={{ marginBottom: 18 }}>
          {errorMessage}
        </div>
      )}

      {categoryError && (
        <div className="notice error" style={{ marginBottom: 18 }}>
          Kategori gagal dimuat: {categoryError.message}
        </div>
      )}

      <BlogEditorForm
        categories={categories || []}
        createAction={createBlogPost}
      />
    </div>
  );
}
