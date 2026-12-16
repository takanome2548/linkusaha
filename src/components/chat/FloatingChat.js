
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  MessageCircle,
  X,
  Minus,
  Send,
  Headset,
  LoaderCircle,
  RefreshCw,
  PanelRightOpen,
  PanelRightClose,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';

import {
  getChatWidgetSummary,
  getOrCreateChatConversation,
  getChatMessages,
  sendChatMessage,
  markChatMessagesRead,
} from '@/lib/actions/chat';

import './floating-chat.css';

function formatMessageTime(value) {
  if (!value) return '';

  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isPanelMode, setIsPanelMode] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);

  const supabaseRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const isOpenRef = useRef(false);
  const seenIncomingRef = useRef(new Set());

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    });
  }, []);

  // Sinkronisasi status jendela chat.
  useEffect(() => {
    isOpenRef.current = isOpen && !isMinimized;
  }, [isOpen, isMinimized]);

  // Ambil akun pengguna dan ringkasan chat.
  useEffect(() => {
    let mounted = true;

    async function loadSummary() {
      try {
        const supabase = createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!mounted) return;

        setCurrentUserId(user?.id || null);

        const result = await getChatWidgetSummary();

        if (!mounted || !result.success) return;

        setConversation(result.conversation || null);
        setUnreadCount(result.unreadCount || 0);
      } catch {
        // Ringkasan akan dicoba kembali saat chat dibuka.
      }
    }

    loadSummary();

    return () => {
      mounted = false;
    };
  }, []);

  // Membuka atau membuat percakapan.
  const initializeChat = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await getOrCreateChatConversation();

      if (!result.success) {
        setErrorMessage(result.error || 'Gagal membuka chat.');
        return;
      }

      setConversation(result.conversation);
    } catch {
      setErrorMessage('Terjadi kesalahan saat membuka chat.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Memuat pesan dan menandai pesan masuk sudah dibaca.
  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;

    setIsLoading(true);

    try {
      const result = await getChatMessages(conversationId);

      if (!result.success) {
        setErrorMessage(result.error || 'Gagal mengambil pesan.');
        return;
      }

      setMessages(result.messages || []);

      const unreadResult = await markChatMessagesRead(conversationId);

      if (unreadResult.success) {
        setUnreadCount(0);
        seenIncomingRef.current.clear();
      }

      scrollToBottom();
    } catch {
      setErrorMessage('Terjadi kesalahan saat mengambil pesan.');
    } finally {
      setIsLoading(false);
    }
  }, [scrollToBottom]);

  // Inisialisasi percakapan saat chat dibuka.
  useEffect(() => {
    if (!isOpen || isMinimized) return;

    if (!conversation?.id) {
      initializeChat();
      return;
    }

    loadMessages(conversation.id);
  }, [
    isOpen,
    isMinimized,
    conversation?.id,
    initializeChat,
    loadMessages,
  ]);

  // Realtime selalu aktif selama dashboard terbuka.
  useEffect(() => {
    if (!conversation?.id || !conversation?.user_id) return;

    if (!supabaseRef.current) {
      supabaseRef.current = createClient();
    }

    const supabase = supabaseRef.current;

    const channel = supabase
      .channel(`user-chat-notification-${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        async (payload) => {
          const newMessage = payload.new;

          if (seenIncomingRef.current.has(newMessage.id)) {
            return;
          }

          seenIncomingRef.current.add(newMessage.id);

          const isIncoming =
            newMessage.sender_id !== conversation.user_id;

          if (isOpenRef.current) {
            setMessages((current) => {
              if (current.some((item) => item.id === newMessage.id)) {
                return current;
              }

              return [...current, newMessage];
            });

            scrollToBottom();
          }

          if (!isIncoming) return;

          if (isOpenRef.current) {
            try {
              const result = await markChatMessagesRead(
                conversation.id
              );

              if (result.success) {
                setUnreadCount(0);
                seenIncomingRef.current.clear();
              } else {
                setUnreadCount((count) => count + 1);
              }
            } catch {
              setUnreadCount((count) => count + 1);
            }
          } else {
            setUnreadCount((count) => count + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [
    conversation?.id,
    conversation?.user_id,
    scrollToBottom,
  ]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  // Kirim pesan.
  async function handleSendMessage(event) {
    event?.preventDefault();

    const cleanMessage = messageInput.trim();

    if (!cleanMessage || isSending || !conversation?.id) return;

    setIsSending(true);
    setErrorMessage('');

    try {
      const result = await sendChatMessage(
        conversation.id,
        cleanMessage
      );

      if (!result.success) {
        setErrorMessage(result.error || 'Pesan gagal dikirim.');
        return;
      }

      setMessageInput('');

      setMessages((current) => {
        const exists = current.some(
          (item) => item.id === result.message.id
        );

        if (exists) return current;

        return [...current, result.message];
      });

      scrollToBottom();
    } catch {
      setErrorMessage('Terjadi kesalahan saat mengirim pesan.');
    } finally {
      setIsSending(false);
    }
  }

  function handleOpenChat() {
    setIsOpen(true);
    setIsMinimized(false);
  }

  function handleCloseChat() {
    setIsOpen(false);
    setIsMinimized(false);
    setIsPanelMode(false);
  }

  function handleMinimizeChat() {
    setIsMinimized(true);
    setIsPanelMode(false);
  }

  function handleRestoreChat() {
    setIsMinimized(false);
  }

  function handleTogglePanel() {
    setIsPanelMode((current) => !current);
  }

  return (
    <div
      className={`lu-chat-root ${
        isPanelMode && isOpen && !isMinimized
          ? 'is-panel-mode'
          : ''
      }`}
    >
      {!isOpen && (
        <button
          type="button"
          className="lu-chat-fab"
          onClick={handleOpenChat}
          aria-label="Buka chat bantuan"
        >
          <MessageCircle size={23} />

          <span className="lu-chat-fab-label">
            Bantuan
          </span>

          {unreadCount > 0 && (
            <span className="lu-chat-unread-badge">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      )}

      {isOpen && isMinimized && (
        <button
          type="button"
          className="lu-chat-minimized"
          onClick={handleRestoreChat}
        >
          <MessageCircle size={19} />

          <span>Chat Bantuan</span>

          {unreadCount > 0 && (
            <span className="lu-chat-unread-badge">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}

          <X
            size={17}
            onClick={(event) => {
              event.stopPropagation();
              handleCloseChat();
            }}
          />
        </button>
      )}

      {isOpen && !isMinimized && (
        <section
          className={`lu-chat-window ${
            isPanelMode ? 'lu-chat-window--panel' : ''
          }`}
          aria-label="Chat bantuan LinkUsaha"
        >
          <header className="lu-chat-header">
            <div className="lu-chat-header-info">
              <div className="lu-chat-avatar">
                <Headset size={21} />
              </div>

              <div>
                <strong>Tim LinkUsaha</strong>
                <span>
                  <i className="lu-chat-online-dot" />
                  Layanan bantuan
                </span>
              </div>
            </div>

            <div className="lu-chat-header-actions">
              <button
                type="button"
                onClick={handleTogglePanel}
                aria-label={
                  isPanelMode
                    ? 'Kembalikan chat mengambang'
                    : 'Buka chat sebagai panel kanan'
                }
                title={
                  isPanelMode
                    ? 'Mode mengambang'
                    : 'Jadikan panel kanan'
                }
                aria-pressed={isPanelMode}
              >
                {isPanelMode ? (
                  <PanelRightClose size={19} />
                ) : (
                  <PanelRightOpen size={19} />
                )}
              </button>

              <button
                type="button"
                onClick={handleMinimizeChat}
                aria-label="Minimalkan chat"
                title="Minimalkan"
              >
                <Minus size={19} />
              </button>

              <button
                type="button"
                onClick={handleCloseChat}
                aria-label="Tutup chat"
                title="Tutup"
              >
                <X size={19} />
              </button>
            </div>
          </header>

          <div className="lu-chat-welcome">
            <div className="lu-chat-welcome-icon">
              <Headset size={20} />
            </div>

            <strong>Halo! Ada yang bisa kami bantu?</strong>

            <p>
              Kirim pesan kepada tim LinkUsaha. Kami akan
              membantu menjawab pertanyaan Anda.
            </p>
          </div>

          <div className="lu-chat-messages">
            {isLoading ? (
              <div className="lu-chat-state">
                <LoaderCircle className="lu-chat-spinner" size={25} />
                <span>Membuka percakapan...</span>
              </div>
            ) : (
              <>
                {messages.length === 0 && (
                  <div className="lu-chat-empty">
                    <MessageCircle size={28} />
                    <span>
                      Belum ada pesan. Mulai percakapan dengan
                      tim kami di sini.
                    </span>
                  </div>
                )}

                {messages.map((item) => {
                  const isMine =
                    item.sender_id === currentUserId ||
                    (!currentUserId &&
                      item.sender_id === conversation?.user_id);

                  return (
                    <div
                      key={item.id}
                      className={`lu-chat-message-row ${
                        isMine ? 'mine' : 'theirs'
                      }`}
                      style={{
                        display: 'flex',
                        justifyContent: isMine
                          ? 'flex-end'
                          : 'flex-start',
                        alignSelf: 'stretch',
                        width: '100%',
                        minWidth: 0,
                      }}
                    >
                      <div
                        className={`lu-chat-bubble ${
                          isMine ? 'mine' : 'theirs'
                        }`}
                        style={{
                          marginLeft: isMine ? 'auto' : '0',
                          marginRight: isMine ? '0' : 'auto',
                          width: 'fit-content',
                          maxWidth: '78%',
                          minWidth: '45px',
                          flexShrink: 1,
                        }}
                      >
                        <p>{item.message}</p>

                        <time>
                          {formatMessageTime(item.created_at)}
                        </time>
                      </div>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {errorMessage && (
            <div className="lu-chat-error">
              <span>{errorMessage}</span>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage('');

                  if (conversation?.id) {
                    loadMessages(conversation.id);
                  } else {
                    initializeChat();
                  }
                }}
                aria-label="Coba lagi"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          )}

          {conversation?.status === 'closed' ? (
            <div className="lu-chat-closed">
              Percakapan ini telah ditutup oleh admin.
            </div>
          ) : (
            <form
              className="lu-chat-composer"
              onSubmit={handleSendMessage}
            >
              <textarea
                ref={inputRef}
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    handleSendMessage(event);
                  }
                }}
                placeholder="Tulis pesan..."
                rows={1}
                maxLength={5000}
                disabled={isLoading || isSending || !conversation}
              />

              <button
                type="submit"
                disabled={
                  !messageInput.trim() ||
                  isSending ||
                  isLoading ||
                  !conversation
                }
                aria-label="Kirim pesan"
              >
                {isSending ? (
                  <LoaderCircle className="lu-chat-spinner" size={19} />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </form>
          )}

          <footer className="lu-chat-footer">
            <span>Didukung oleh</span>
            <strong>LinkUsaha</strong>
          </footer>
        </section>
      )}
    </div>
  );
}
