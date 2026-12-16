
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import ChatInbox from './ChatInbox';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Inbox Chat | LinkUsaha',
};

export default async function AdminChatPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !profile || !['admin', 'super_admin'].includes(profile.role)) {
    redirect('/dashboard');
  }

  return <ChatInbox />;
}
