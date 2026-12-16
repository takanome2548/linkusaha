
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  AlertCircle,
  CheckCheck,
  Clock3,
  Inbox,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  UserRound,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';

import {
  getAdminChatConversations,
  getAdminChatMessages,
  sendAdminChatMessage,
  markAdminChatMessagesRead,
} from '@/lib/actions/chat';

import './chat-inbox.css';

function getPayload(result) {
  if (!result) return null;

  if (result.success === false || result.error) {
    throw new Error(result.error || result.message || 'Terjadi kesalahan.');
  }

  return result.data ?? result;
}

function getConversationList(result) {
  const payload = getPayload(result);

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.conversations)) return payload.conversations;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

function getMessageList(result) {
  const payload = getPayload(result);

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.messages)) return payload.messages;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

function getUserName(conversation) {
  return (
    conversation?.profile?.full_name ||
    conversation?.user?.full_name ||
    conversation?.user_profile?.full_name ||
    conversation?.full_name ||
    'Pengguna'
  );
}

function formatDate(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatTime(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function ChatInbox() {
  const supabase = useMemo(() => createClient(), []);

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [messageInput, setMessageInput] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);
  const selectedConversationRef = useRef(null);
  const messageInputRef = useRef(null);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  const loadConversations = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setRefreshing(true);
    }

    try {
      const result = await getAdminChatConversations();
      const list = getConversationList(result);

      setConversations(list);
      setError('');
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar percakapan.');
    } finally {
      setLoadingConversations(false);
      setRefreshing(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;

    setLoadingMessages(true);

    try {
      const result = await getAdminChatMessages(conversationId);
      const list = getMessageList(result);

      setMessages(list);
      setError('');

      await markAdminChatMessagesRead(conversationId);

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, unread_count: 0 }
            : conversation
        )
      );
    } catch (err) {
      setError(err.message || 'Gagal memuat pesan.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const selectConversation = useCallback(
    async (conversation) => {
      setSelectedConversation(conversation);
      selectedConversationRef.current = conversation;
      setMessages([]);

      await loadMessages(conversation.id);
    },
    [loadMessages]
  );

  const refreshData = useCallback(async () => {
    await loadConversations(true);

    const current = selectedConversationRef.current;

    if (current?.id) {
      await loadMessages(current.id);
    }
  }, [loadConversations, loadMessages]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Realtime: dengarkan pesan baru dari semua percakapan.
  useEffect(() => {
    const channel = supabase
      .channel('admin-chat-inbox-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        async (payload) => {
          const newMessage = payload.new;
          const current = selectedConversationRef.current;

          await loadConversations();

          if (current?.id === newMessage.conversation_id) {
            await loadMessages(current.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, loadConversations, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const name = getUserName(conversation).toLowerCase();
      const keyword = search.trim().toLowerCase();

      const matchesSearch = !keyword || name.includes(keyword);

      const unreadCount = Number(conversation.unread_count || 0);

      let matchesFilter = true;

      if (filter === 'unread') {
        matchesFilter = unreadCount > 0;
      } else if (filter === 'open') {
        matchesFilter = conversation.status === 'open';
      } else if (filter === 'closed') {
        matchesFilter = conversation.status === 'closed';
      }

      return matchesSearch && matchesFilter;
    });
  }, [conversations, search, filter]);

  const totalUnread = conversations.reduce(
    (total, conversation) =>
      total + Number(conversation.unread_count || 0),
    0
  );

  const totalOpen = conversations.filter(
    (conversation) => conversation.status === 'open'
  ).length;

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const message = messageInput.trim();

    if (!message || !selectedConversation || sending) return;

    if (selectedConversation.status !== 'open') {
      setError('Percakapan ini sudah ditutup.');
      return;
    }

    setSending(true);
    setError('');

    try {
      const result = await sendAdminChatMessage(
        selectedConversation.id,
        message
      );

      getPayload(result);

      setMessageInput('');

      await loadMessages(selectedConversation.id);
      await loadConversations();
    } catch (err) {
      setError(err.message || 'Pesan gagal dikirim.');
    } finally {
      setSending(false);
      messageInputRef.current?.focus();
    }
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div className="chat-inbox-page">
      <div className="chat-inbox-header">
        <div>
          <div className="chat-inbox-eyebrow">
            <MessageCircle size={15} />
            LAYANAN PENGGUNA
          </div>

          <h1>Inbox Chat</h1>

          <p>
            Kelola percakapan dan bantu pengguna LinkUsaha.
          </p>
        </div>

        <button
          type="button"
          className="chat-inbox-refresh"
          onClick={refreshData}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'chat-spinning' : ''}
          />
          <span>Refresh</span>
        </button>
      </div>

      <div className="chat-inbox-stats">
        <div className="chat-inbox-stat">
          <div className="chat-inbox-stat-icon">
            <Inbox size={19} />
          </div>
          <div>
            <span>Total Percakapan</span>
            <strong>{conversations.length}</strong>
          </div>
        </div>

        <div className="chat-inbox-stat">
          <div className="chat-inbox-stat-icon unread">
            <MessageCircle size={19} />
          </div>
          <div>
            <span>Belum Dibaca</span>
            <strong>{totalUnread}</strong>
          </div>
        </div>

        <div className="chat-inbox-stat">
          <div className="chat-inbox-stat-icon open">
            <CheckCheck size={19} />
          </div>
          <div>
            <span>Percakapan Aktif</span>
            <strong>{totalOpen}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="chat-inbox-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}>
            Tutup
          </button>
        </div>
      )}

      <div className="chat-inbox-layout">
        {/* PANEL DAFTAR PERCAKAPAN */}
        <aside className="chat-inbox-sidebar">
          <div className="chat-inbox-sidebar-heading">
            <div>
              <h2>Percakapan</h2>
              <span>{conversations.length} pengguna</span>
            </div>
          </div>

          <div className="chat-inbox-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Cari nama pengguna..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="chat-inbox-filters">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'unread', label: 'Belum dibaca' },
              { id: 'open', label: 'Aktif' },
              { id: 'closed', label: 'Ditutup' },
            ].map((item) => (
              <button
                type="button"
                key={item.id}
                className={filter === item.id ? 'active' : ''}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="chat-inbox-conversation-list">
            {loadingConversations ? (
              <div className="chat-inbox-empty">
                <RefreshCw size={22} className="chat-spinning" />
                <span>Memuat percakapan...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="chat-inbox-empty">
                <Inbox size={28} />
                <strong>Belum ada percakapan</strong>
                <span>
                  Percakapan pengguna akan muncul di sini.
                </span>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const unreadCount = Number(
                  conversation.unread_count || 0
                );

                const isSelected =
                  selectedConversation?.id === conversation.id;

                return (
                  <button
                    type="button"
                    key={conversation.id}
                    className={`chat-inbox-conversation ${
                      isSelected ? 'selected' : ''
                    }`}
                    onClick={() => selectConversation(conversation)}
                  >
                    <div className="chat-inbox-avatar">
                      <UserRound size={20} />
                    </div>

                    <div className="chat-inbox-conversation-content">
                      <div className="chat-inbox-conversation-top">
                        <strong>{getUserName(conversation)}</strong>

                        <time>
                          {formatDate(conversation.last_message_at)}
                        </time>
                      </div>

                      <div className="chat-inbox-conversation-bottom">
                        <span className="chat-inbox-last-message">
                          {conversation.last_message ||
                            'Belum ada pesan'}
                        </span>

                        {unreadCount > 0 && (
                          <span className="chat-inbox-unread-badge">
                            {unreadCount > 99 ? '99+' : unreadCount}
                          </span>
                        )}
                      </div>

                      <div className="chat-inbox-conversation-status">
                        <span
                          className={
                            conversation.status === 'open'
                              ? 'status-open'
                              : 'status-closed'
                          }
                        >
                          {conversation.status === 'open'
                            ? 'Aktif'
                            : 'Ditutup'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* PANEL DETAIL CHAT */}
        <section className="chat-inbox-main">
          {!selectedConversation ? (
            <div className="chat-inbox-welcome">
              <div className="chat-inbox-welcome-icon">
                <MessageCircle size={34} />
              </div>

              <h2>Pilih percakapan</h2>

              <p>
                Pilih salah satu pengguna untuk melihat riwayat
                percakapan dan membalas pesannya.
              </p>
            </div>
          ) : (
            <>
              <div className="chat-inbox-chat-header">
                <div className="chat-inbox-avatar">
                  <UserRound size={20} />
                </div>

                <div className="chat-inbox-chat-user">
                  <strong>{getUserName(selectedConversation)}</strong>
                  <span>
                    {selectedConversation.status === 'open'
                      ? 'Percakapan aktif'
                      : 'Percakapan ditutup'}
                  </span>
                </div>

                <div className="chat-inbox-chat-status">
                  <span
                    className={
                      selectedConversation.status === 'open'
                        ? 'status-open'
                        : 'status-closed'
                    }
                  >
                    {selectedConversation.status === 'open'
                      ? 'Aktif'
                      : 'Ditutup'}
                  </span>
                </div>
              </div>

              <div className="chat-inbox-messages">
                {loadingMessages ? (
                  <div className="chat-inbox-empty">
                    <RefreshCw size={22} className="chat-spinning" />
                    <span>Memuat pesan...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="chat-inbox-empty">
                    <MessageCircle size={28} />
                    <strong>Belum ada pesan</strong>
                    <span>Mulai percakapan dengan pengguna ini.</span>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isAdminMessage =
                      message.sender_id !== selectedConversation.user_id;

                    return (
                      <div
                        key={message.id}
                        className={`chat-inbox-message-row ${
                          isAdminMessage ? 'admin' : 'user'
                        }`}
                      >
                        <div
                          className={`chat-inbox-message ${
                            isAdminMessage ? 'admin' : 'user'
                          }`}
                        >
                          <p>{message.message}</p>

                          <div className="chat-inbox-message-meta">
                            <time>
                              {formatTime(message.created_at)}
                            </time>

                            {isAdminMessage && (
                              <CheckCheck
                                size={14}
                                className={
                                  message.is_read
                                    ? 'message-read'
                                    : ''
                                }
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              <form
                className="chat-inbox-composer"
                onSubmit={handleSendMessage}
              >
                {selectedConversation.status === 'open' ? (
                  <>
                    <textarea
                      ref={messageInputRef}
                      value={messageInput}
                      onChange={(event) =>
                        setMessageInput(event.target.value)
                      }
                      onKeyDown={handleComposerKeyDown}
                      placeholder="Tulis balasan..."
                      rows={1}
                      maxLength={5000}
                      disabled={sending}
                    />

                    <button
                      type="submit"
                      disabled={!messageInput.trim() || sending}
                      aria-label="Kirim pesan"
                    >
                      {sending ? (
                        <RefreshCw
                          size={18}
                          className="chat-spinning"
                        />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </>
                ) : (
                  <div className="chat-inbox-closed-notice">
                    <Clock3 size={17} />
                    Percakapan ini sudah ditutup dan tidak dapat
                    menerima pesan baru.
                  </div>
                )}
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
