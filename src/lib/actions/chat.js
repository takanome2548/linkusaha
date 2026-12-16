
'use server';

import { createClient } from '@/lib/supabase/server';

const MESSAGE_LIMIT = 100;
const MAX_MESSAGE_LENGTH = 5000;

/* =====================================================
   AUTHENTICATION & HELPER
===================================================== */

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      error: 'Sesi login tidak ditemukan. Silakan login kembali.',
    };
  }

  return { supabase, user, error: null };
}

async function getUserProfile(supabase, userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;

  return data;
}

async function requirePlatformAdmin() {
  const auth = await getAuthenticatedUser();

  if (auth.error) {
    return {
      ...auth,
      profile: null,
    };
  }

  const profile = await getUserProfile(
    auth.supabase,
    auth.user.id
  );

  if (!profile || !['admin', 'super_admin'].includes(profile.role)) {
    return {
      ...auth,
      profile: null,
      error: 'Anda tidak memiliki akses administrator.',
    };
  }

  return {
    ...auth,
    profile,
    error: null,
  };
}

/* =====================================================
   USER CHAT
===================================================== */

/**
 * Mengambil ringkasan chat tanpa membuat percakapan baru.
 */
export async function getChatWidgetSummary() {
  const { supabase, user, error } = await getAuthenticatedUser();

  if (error) return { success: false, error };

  const profile = await getUserProfile(supabase, user.id);

  if (!profile || profile.role !== 'user') {
    return {
      success: false,
      error: 'Fitur chat hanya tersedia untuk akun pengguna.',
    };
  }

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id, status, last_message, last_message_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (conversationError) {
    return {
      success: false,
      error: 'Gagal mengambil informasi percakapan.',
    };
  }

  if (!conversation) {
    return {
      success: true,
      conversation: null,
      unreadCount: 0,
    };
  }

  const { count, error: unreadError } = await supabase
    .from('chat_messages')
    .select('id', {
      count: 'exact',
      head: true,
    })
    .eq('conversation_id', conversation.id)
    .neq('sender_id', user.id)
    .eq('is_read', false);

  if (unreadError) {
    return {
      success: false,
      error: 'Gagal mengambil jumlah pesan belum dibaca.',
    };
  }

  return {
    success: true,
    conversation,
    unreadCount: count || 0,
  };
}

/**
 * Mengambil percakapan pengguna.
 * Membuat percakapan jika belum tersedia.
 */
export async function getOrCreateChatConversation() {
  const { supabase, user, error } = await getAuthenticatedUser();

  if (error) return { success: false, error };

  const profile = await getUserProfile(supabase, user.id);

  if (!profile || profile.role !== 'user') {
    return {
      success: false,
      error: 'Akun ini tidak memiliki akses ke chat pengguna.',
    };
  }

  const { data: existing, error: fetchError } = await supabase
    .from('chat_conversations')
    .select('id, user_id, status, last_message, last_message_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (fetchError) {
    return {
      success: false,
      error: 'Gagal mengambil percakapan.',
    };
  }

  if (existing) {
    return {
      success: true,
      conversation: existing,
      currentUser: {
        id: user.id,
        full_name: profile.full_name || 'Pengguna',
      },
    };
  }

  const { data: created, error: createError } = await supabase
    .from('chat_conversations')
    .insert({
      user_id: user.id,
    })
    .select('id, user_id, status, last_message, last_message_at')
    .single();

  if (createError) {
    // Menangani dua request yang membuat percakapan bersamaan.
    const { data: retryConversation } = await supabase
      .from('chat_conversations')
      .select('id, user_id, status, last_message, last_message_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!retryConversation) {
      return {
        success: false,
        error: 'Gagal membuat percakapan. Silakan coba kembali.',
      };
    }

    return {
      success: true,
      conversation: retryConversation,
      currentUser: {
        id: user.id,
        full_name: profile.full_name || 'Pengguna',
      },
    };
  }

  return {
    success: true,
    conversation: created,
    currentUser: {
      id: user.id,
      full_name: profile.full_name || 'Pengguna',
    },
  };
}

/**
 * Mengambil riwayat pesan pengguna.
 */
export async function getChatMessages(conversationId) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const { supabase, user, error } = await getAuthenticatedUser();

  if (error) return { success: false, error };

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id, user_id, status')
    .eq('id', conversationId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan atau tidak memiliki akses.',
    };
  }

  const { data: messages, error: messagesError } = await supabase
    .from('chat_messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      message,
      is_read,
      read_at,
      created_at
    `)
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(MESSAGE_LIMIT);

  if (messagesError) {
    return {
      success: false,
      error: 'Gagal mengambil riwayat pesan.',
    };
  }

  return {
    success: true,
    messages: messages || [],
    conversation,
  };
}

/**
 * Mengirim pesan dari pengguna.
 */
export async function sendChatMessage(conversationId, message) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const cleanMessage =
    typeof message === 'string' ? message.trim() : '';

  if (!cleanMessage) {
    return {
      success: false,
      error: 'Pesan tidak boleh kosong.',
    };
  }

  if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      success: false,
      error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.`,
    };
  }

  const { supabase, user, error } = await getAuthenticatedUser();

  if (error) return { success: false, error };

  const profile = await getUserProfile(supabase, user.id);

  if (!profile || profile.role !== 'user') {
    return {
      success: false,
      error: 'Akun ini tidak memiliki akses mengirim pesan.',
    };
  }

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id, user_id, status')
    .eq('id', conversationId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan.',
    };
  }

  if (conversation.status !== 'open') {
    return {
      success: false,
      error: 'Percakapan sudah ditutup oleh admin.',
    };
  }

  const { data: insertedMessage, error: insertError } = await supabase
    .from('chat_messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message: cleanMessage,
    })
    .select(`
      id,
      conversation_id,
      sender_id,
      message,
      is_read,
      created_at
    `)
    .single();

  if (insertError) {
    return {
      success: false,
      error: 'Pesan gagal dikirim. Silakan coba kembali.',
    };
  }

  return {
    success: true,
    message: insertedMessage,
  };
}

/**
 * Menandai pesan admin sebagai sudah dibaca oleh pengguna.
 */
export async function markChatMessagesRead(conversationId) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const { supabase, user, error } = await getAuthenticatedUser();

  if (error) return { success: false, error };

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id')
    .eq('id', conversationId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan.',
    };
  }

  const { error: updateError } = await supabase
    .from('chat_messages')
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq('conversation_id', conversationId)
    .neq('sender_id', user.id)
    .eq('is_read', false);

  if (updateError) {
    return {
      success: false,
      error: 'Gagal memperbarui status pesan.',
    };
  }

  return { success: true };
}

/* =====================================================
   ADMIN CHAT
===================================================== */

/**
 * Mengambil semua percakapan untuk inbox admin.
 */
export async function getAdminChatConversations() {
  const { supabase, error } = await requirePlatformAdmin();

  if (error) return { success: false, error };

  const { data: conversations, error: conversationError } = await supabase
    .from('chat_conversations')
    .select(`
      id,
      user_id,
      status,
      last_message,
      last_message_at,
      created_at
    `)
    .order('last_message_at', {
      ascending: false,
      nullsFirst: false,
    });

  if (conversationError) {
    return {
      success: false,
      error: 'Gagal mengambil daftar percakapan.',
    };
  }

  const userIds = [
    ...new Set(
      (conversations || []).map((item) => item.user_id)
    ),
  ];

  let profiles = [];

  if (userIds.length > 0) {
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', userIds);

    if (!profileError) {
      profiles = data || [];
    }
  }

  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile])
  );

  const conversationIds = (conversations || []).map(
    (item) => item.id
  );

  let unreadCounts = {};

  if (conversationIds.length > 0) {
    const { data: unreadMessages, error: unreadError } =
      await supabase
        .from('chat_messages')
        .select('conversation_id, sender_id')
        .in('conversation_id', conversationIds)
        .eq('is_read', false);

    if (!unreadError) {
      const conversationUserMap = new Map(
        (conversations || []).map((item) => [
          item.id,
          item.user_id,
        ])
      );

      unreadCounts = (unreadMessages || []).reduce(
        (result, message) => {
          const ownerId = conversationUserMap.get(
            message.conversation_id
          );

          // Hanya menghitung pesan yang dikirim pengguna.
          if (message.sender_id === ownerId) {
            result[message.conversation_id] =
              (result[message.conversation_id] || 0) + 1;
          }

          return result;
        },
        {}
      );
    }
  }

  const result = (conversations || []).map((conversation) => ({
    ...conversation,
    user: profileMap.get(conversation.user_id) || {
      id: conversation.user_id,
      full_name: 'Pengguna',
    },
    unread_count: unreadCounts[conversation.id] || 0,
  }));

  return {
    success: true,
    conversations: result,
  };
}

/**
 * Mengambil pesan dari percakapan untuk admin.
 */
export async function getAdminChatMessages(conversationId) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const { supabase, error } = await requirePlatformAdmin();

  if (error) return { success: false, error };

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select(`
      id,
      user_id,
      status,
      last_message,
      last_message_at
    `)
    .eq('id', conversationId)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan atau tidak memiliki akses.',
    };
  }

  const { data: messages, error: messagesError } = await supabase
    .from('chat_messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      message,
      is_read,
      read_at,
      created_at
    `)
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(MESSAGE_LIMIT);

  if (messagesError) {
    return {
      success: false,
      error: 'Gagal mengambil riwayat pesan.',
    };
  }

  const userProfile = await getUserProfile(
    supabase,
    conversation.user_id
  );

  return {
    success: true,
    conversation: {
      ...conversation,
      user: userProfile || {
        id: conversation.user_id,
        full_name: 'Pengguna',
      },
    },
    messages: messages || [],
  };
}

/**
 * Mengirim balasan admin.
 */
export async function sendAdminChatMessage(
  conversationId,
  message
) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const cleanMessage =
    typeof message === 'string' ? message.trim() : '';

  if (!cleanMessage) {
    return {
      success: false,
      error: 'Pesan tidak boleh kosong.',
    };
  }

  if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      success: false,
      error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.`,
    };
  }

  const { supabase, user, error } = await requirePlatformAdmin();

  if (error) return { success: false, error };

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id, status')
    .eq('id', conversationId)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan.',
    };
  }

  if (conversation.status !== 'open') {
    return {
      success: false,
      error: 'Percakapan sudah ditutup.',
    };
  }

  const { data: insertedMessage, error: insertError } = await supabase
    .from('chat_messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message: cleanMessage,
    })
    .select(`
      id,
      conversation_id,
      sender_id,
      message,
      is_read,
      created_at
    `)
    .single();

  if (insertError) {
    return {
      success: false,
      error: 'Balasan gagal dikirim. Periksa izin database chat.',
    };
  }

  return {
    success: true,
    message: insertedMessage,
  };
}

/**
 * Menandai pesan pengguna sebagai sudah dibaca admin.
 */
export async function markAdminChatMessagesRead(conversationId) {
  if (!conversationId) {
    return {
      success: false,
      error: 'ID percakapan tidak valid.',
    };
  }

  const { supabase, user, error } = await requirePlatformAdmin();

  if (error) return { success: false, error };

  const { data: conversation, error: conversationError } = await supabase
    .from('chat_conversations')
    .select('id')
    .eq('id', conversationId)
    .maybeSingle();

  if (conversationError || !conversation) {
    return {
      success: false,
      error: 'Percakapan tidak ditemukan.',
    };
  }

  const { error: updateError } = await supabase
    .from('chat_messages')
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq('conversation_id', conversationId)
    .neq('sender_id', user.id)
    .eq('is_read', false);

  if (updateError) {
    return {
      success: false,
      error: 'Gagal memperbarui status pesan.',
    };
  }

  return { success: true };
}
