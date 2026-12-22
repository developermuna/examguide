import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Bell,
  BellOff,
  MessageSquarePlus,
  MoreVertical,
  Pin,
  Search,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { MessageThread } from '../components/MessageThread';
import type {
  ChatMessage,
  Conversation,
  MessageAttachment,
  PeerStudent,
  StudentProfile,
} from '../types/studyorbit';

interface MessagesViewProps {
  profile: StudentProfile;
  peers: PeerStudent[];
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  typingByConv: Record<string, string>;
  blockedUserIds: string[];
  onStartDirectChat: (peer: PeerStudent) => string;
  onMarkRead: (conversationId: string) => void;
  onToggleConvPref: (conversationId: string, pref: 'pinned' | 'archived' | 'muted') => void;
  onSendMessage: (
    conversationId: string,
    payload: { content: string; replyTo?: { id: string; senderName: string; snippet: string }; attachment?: MessageAttachment }
  ) => void;
  onEditMessage: (conversationId: string, messageId: string, content: string) => void;
  onDeleteMessage: (conversationId: string, messageId: string) => void;
  onReactMessage: (conversationId: string, messageId: string, emoji: string) => void;
  onStarMessage: (conversationId: string, messageId: string) => void;
  onForwardMessage: (msg: ChatMessage, targetConversationId: string) => void;
  onReportMessage: (msg: ChatMessage) => void;
  onTyping: (conversationId: string) => void;
}

type ChatFilter = 'all' | 'unread' | 'pinned' | 'archived';

function formatListTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  if (d.toDateString() === yest.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' });
}

export function MessagesView({
  profile,
  peers,
  conversations,
  messages,
  typingByConv,
  blockedUserIds,
  onStartDirectChat,
  onMarkRead,
  onToggleConvPref,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReactMessage,
  onStarMessage,
  onForwardMessage,
  onReportMessage,
  onTyping,
}: MessagesViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    conversations.find((c) => c.kind === 'direct' && !c.archived)?.id ?? null
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ChatFilter>('all');
  const [findStudentOpen, setFindStudentOpen] = useState(false);
  const [peerQuery, setPeerQuery] = useState('');
  const [mobilePane, setMobilePane] = useState<'list' | 'thread'>('list');
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const directList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((c) => c.kind === 'direct')
      .filter((c) => (filter === 'archived' ? c.archived : !c.archived))
      .filter((c) => (filter === 'unread' ? c.unreadCount > 0 : true))
      .filter((c) => (filter === 'pinned' ? c.pinned : true))
      .filter((c) => !c.peerId || !blockedUserIds.includes(c.peerId))
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.lastMessagePreview.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.lastMessageAt.localeCompare(a.lastMessageAt);
      });
  }, [conversations, query, filter, blockedUserIds]);

  const activeConv =
    conversations.find((c) => c.id === selectedId) ?? directList[0] ?? null;
  const activePeer = activeConv?.peerId
    ? peers.find((p) => p.id === activeConv.peerId)
    : undefined;

  const filteredPeers = useMemo(() => {
    const q = peerQuery.trim().toLowerCase();
    return peers.filter(
      (p) =>
        !blockedUserIds.includes(p.id) &&
        (!q ||
          p.displayName.toLowerCase().includes(q) ||
          p.username.toLowerCase().includes(q) ||
          p.examTrackLabel.toLowerCase().includes(q) ||
          p.college.toLowerCase().includes(q))
    );
  }, [peers, peerQuery, blockedUserIds]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setThreadSearchOpen(false);
    setMenuOpen(false);
    onMarkRead(id);
    setMobilePane('thread');
  };

  return (
    <div className="relative flex flex-col w-full h-[calc(100dvh-106px)] md:h-[calc(100dvh-54px)] bg-[var(--bg-surface)]">
      <div className="grid flex-1 min-h-0 grid-cols-1 md:grid-cols-[276px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* WhatsApp Chat List */}
        <aside
          className={`${
            mobilePane === 'list' ? 'flex' : 'hidden md:flex'
          } relative flex-col min-h-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden`}
        >
          {/* Search + Filter Chips */}
          <div className="px-4 pt-4 pb-3 space-y-3 border-b border-[var(--border-hairline)]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search chats…"
                className="w-full rounded-full bg-[var(--bg-surface-muted)] py-2 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--wa-accent)]/40"
              />
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  ['all', 'All'],
                  ['unread', 'Unread'],
                  ['pinned', 'Pinned'],
                  ['archived', 'Archived'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    filter === key
                      ? 'bg-[var(--brand-violet-soft)] text-[var(--brand-violet)] ring-1 ring-[var(--brand-violet)]/25'
                      : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFindStudentOpen(true)}
                className="hidden md:inline-flex shrink-0 ml-auto items-center gap-1 rounded-full bg-[var(--wa-accent)] px-3 py-1 text-xs font-semibold text-white hover:brightness-105 cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Chat rows */}
          <div className="flex-1 overflow-y-auto">
            {directList.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                No {filter === 'all' ? 'direct' : filter} chats yet.
              </div>
            ) : (
              directList.map((conv) => {
                const active = conv.id === activeConv?.id;
                const peer = peers.find((p) => p.id === conv.peerId);
                const typing = typingByConv[conv.id];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelect(conv.id)}
                    className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      active ? 'md:bg-[var(--wa-row-active)]' : 'hover:bg-[var(--wa-row-hover)]'
                    } active:bg-[var(--wa-row-active)]`}
                  >
                    <Avatar
                      name={conv.title}
                      color={conv.avatarColor}
                      online={peer?.online}
                      size="md"
                      rounded="full"
                    />
                    <div className="min-w-0 flex-1 border-b border-[var(--border-hairline)]/60 pb-3.5 -mb-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
                          {conv.title}
                        </span>
                        <span
                          className={`shrink-0 text-[11px] tabular-nums ${
                            conv.unreadCount > 0
                              ? 'font-semibold text-[var(--wa-accent)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {formatListTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-[13px] ${
                            typing
                              ? 'font-medium text-[var(--wa-accent)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {typing ? 'typing…' : conv.lastMessagePreview}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {conv.muted && <BellOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
                          {conv.pinned && <Pin className="h-3.5 w-3.5 text-[var(--text-muted)] rotate-45" />}
                          {conv.unreadCount > 0 && (
                            <span
                              className="flex min-w-[20px] h-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white tabular-nums"
                              style={{ backgroundColor: 'var(--wa-badge)' }}
                            >
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Mobile Floating Action Button */}
          <button
            type="button"
            onClick={() => setFindStudentOpen(true)}
            aria-label="Start new chat"
            className="flex md:hidden fixed bottom-[70px] right-4 z-30 h-14 w-14 items-center justify-center rounded-2xl bg-[var(--wa-accent)] text-white shadow-lg active:scale-95 transition-transform cursor-pointer"
          >
            <MessageSquarePlus className="h-6 w-6" />
          </button>
        </aside>

        {/* Full-screen Mobile / Split-Pane Tablet & Desktop Thread */}
        <section
          className={`${
            mobilePane === 'thread'
              ? 'fixed inset-0 z-50 flex md:static md:z-auto'
              : 'hidden md:flex'
          } flex-col min-w-0 min-h-0 wa-wallpaper overflow-hidden`}
        >
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center space-y-3">
              <div className="rounded-2xl bg-[var(--wa-date-pill)] px-6 py-5 wa-shadow space-y-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Select a chat to start messaging
                </p>
                <button
                  type="button"
                  onClick={() => setFindStudentOpen(true)}
                  className="rounded-full bg-[var(--wa-accent)] px-5 py-2 text-xs font-semibold text-white hover:brightness-105 cursor-pointer"
                >
                  Start new chat
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Theme-matched Chat Top Bar */}
              <header
                className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-3 sm:px-5 py-3 pt-safe"
                style={{
                  backgroundColor: 'var(--wa-header)',
                  color: 'var(--wa-header-ink)',
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobilePane('list');
                      setThreadSearchOpen(false);
                      setMenuOpen(false);
                    }}
                    className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    aria-label="Back to chats"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Avatar
                    name={activeConv.title}
                    color={activeConv.avatarColor}
                    online={activePeer?.online}
                    size="sm"
                    rounded="full"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[15.5px] font-bold leading-tight text-[var(--text-onyx)]">
                      {activeConv.title}
                    </h2>
                    <p
                      className="truncate text-[11.5px] leading-tight"
                      style={{ color: typingByConv[activeConv.id] ? 'var(--wa-accent)' : 'var(--wa-header-sub)' }}
                    >
                      {typingByConv[activeConv.id]
                        ? 'typing…'
                        : activePeer?.online
                        ? 'online'
                        : activeConv.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setThreadSearchOpen((o) => !o)}
                    className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    aria-label="Search in chat"
                  >
                    <Search className="h-[18px] w-[18px]" />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuOpen((o) => !o)}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                      aria-label="Chat options"
                    >
                      <MoreVertical className="h-[18px] w-[18px]" />
                    </button>

                    {menuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setMenuOpen(false)}
                        />
                        <div className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 text-[var(--text-primary)] shadow-xl">
                          <button
                            type="button"
                            onClick={() => {
                              onToggleConvPref(activeConv.id, 'pinned');
                              setMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <Pin className="h-4 w-4 text-[var(--text-muted)]" />
                            <span>{activeConv.pinned ? 'Unpin chat' : 'Pin chat'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onToggleConvPref(activeConv.id, 'muted');
                              setMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            {activeConv.muted ? (
                              <Bell className="h-4 w-4 text-[var(--text-muted)]" />
                            ) : (
                              <BellOff className="h-4 w-4 text-[var(--text-muted)]" />
                            )}
                            <span>{activeConv.muted ? 'Unmute notifications' : 'Mute notifications'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onToggleConvPref(activeConv.id, 'archived');
                              setMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <Archive className="h-4 w-4 text-[var(--text-muted)]" />
                            <span>{activeConv.archived ? 'Unarchive chat' : 'Archive chat'}</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </header>

              <MessageThread
                conversationId={activeConv.id}
                messages={messages[activeConv.id] || []}
                currentUserId={profile.id}
                typingName={typingByConv[activeConv.id]}
                allConversations={conversations}
                searchOpen={threadSearchOpen}
                onCloseSearch={() => setThreadSearchOpen(false)}
                onSend={(payload) => onSendMessage(activeConv.id, payload)}
                onEdit={(msgId, content) => onEditMessage(activeConv.id, msgId, content)}
                onDelete={(msgId) => onDeleteMessage(activeConv.id, msgId)}
                onReact={(msgId, emoji) => onReactMessage(activeConv.id, msgId, emoji)}
                onStar={(msgId) => onStarMessage(activeConv.id, msgId)}
                onForward={onForwardMessage}
                onReport={onReportMessage}
                onTyping={() => onTyping(activeConv.id)}
              />
            </>
          )}
        </section>
      </div>

      {/* Find student bottom sheet */}
      {findStudentOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setFindStudentOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-safe shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                New chat
              </h3>
              <button
                type="button"
                onClick={() => setFindStudentOpen(false)}
                aria-label="Close new chat dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              value={peerQuery}
              onChange={(e) => setPeerQuery(e.target.value)}
              placeholder="Search name, @username, college, or exam…"
              className="w-full rounded-full bg-[var(--bg-surface-muted)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--wa-accent)]/40"
            />
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {filteredPeers.map((peer) => (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => {
                    const cid = onStartDirectChat(peer);
                    setSelectedId(cid);
                    setFindStudentOpen(false);
                    setMobilePane('thread');
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <Avatar
                    name={peer.displayName}
                    color={peer.avatarColor}
                    online={peer.online}
                    size="md"
                    rounded="full"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {peer.displayName}
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">
                      @{peer.username} · {peer.college} · {peer.examTrackLabel}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
