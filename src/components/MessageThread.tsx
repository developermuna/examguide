import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCheck,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Flag,
  Forward,
  Link2,
  Paperclip,
  Pencil,
  Reply,
  Search,
  Send,
  Smile,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { ChatMessage, Conversation, MessageAttachment } from '../types/studyorbit';
import { Avatar } from './Avatar';

interface MessageThreadProps {
  conversationId: string;
  messages: ChatMessage[];
  currentUserId: string;
  typingName?: string;
  allConversations: Conversation[];
  isGroup?: boolean;
  searchOpen?: boolean;
  onCloseSearch?: () => void;
  onSend: (payload: {
    content: string;
    replyTo?: { id: string; senderName: string; snippet: string };
    attachment?: MessageAttachment;
  }) => void;
  onEdit: (messageId: string, newContent: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onStar: (messageId: string) => void;
  onForward: (message: ChatMessage, targetConversationId: string) => void;
  onReport?: (message: ChatMessage) => void;
  onOpenResource?: (resourceId: string) => void;
  onTyping?: () => void;
}

const WA_REACTIONS = ['👍', '❤️', '😂', '😮', '🙏', '💡'];
const QUICK_EMOJIS = ['😊', '👍', '❤️', '🙏', '😂', '🔥', '📚', '✅', '💡', '🎯', '📝', '🚀', '👏', '🤝', '😅', '⭐'];

const SENDER_PALETTE = [
  '#6647f0',
  '#0091ff',
  '#d97706',
  '#db2777',
  '#0d9488',
  '#059669',
  '#ea580c',
  '#4f46e5',
];

function getSenderAccent(seed: string, explicit?: string): string {
  if (explicit) return explicit;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return SENDER_PALETTE[Math.abs(hash) % SENDER_PALETTE.length];
}

function formatClock(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDateChip(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yest.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function MessageThread({
  conversationId,
  messages,
  currentUserId,
  typingName,
  allConversations,
  isGroup = false,
  searchOpen: externalSearchOpen,
  onCloseSearch,
  onSend,
  onEdit,
  onDelete,
  onReact,
  onStar,
  onForward,
  onReport,
  onOpenResource,
  onTyping,
}: MessageThreadProps) {
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; senderName: string; snippet: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachTitle, setAttachTitle] = useState('');
  const [attachValue, setAttachValue] = useState('');
  const [attachKind, setAttachKind] = useState<'link' | 'file'>('link');
  const [pendingAttachment, setPendingAttachment] = useState<MessageAttachment | null>(null);
  const [forwardMsg, setForwardMsg] = useState<ChatMessage | null>(null);
  const [activeActionMsg, setActiveActionMsg] = useState<ChatMessage | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastConvRef = useRef<string>(conversationId);

  const isSearchActive = Boolean(externalSearchOpen);

  const visibleMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.content.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.attachment?.title.toLowerCase().includes(q)
    );
  }, [messages, searchQuery]);

  // Auto-scroll to bottom when switching chats or receiving/sending messages
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const switched = lastConvRef.current !== conversationId;
    lastConvRef.current = conversationId;
    if (switched || el.scrollHeight - el.scrollTop - el.clientHeight < 180) {
      el.scrollTop = el.scrollHeight;
      setShowScrollDown(false);
    }
  }, [conversationId, messages.length, typingName]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setShowScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 160);
  };

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !pendingAttachment) return;
    onSend({
      content: text.trim() || (pendingAttachment ? `Shared ${pendingAttachment.title}` : ''),
      replyTo: replyTo || undefined,
      attachment: pendingAttachment || undefined,
    });
    setText('');
    setReplyTo(null);
    setPendingAttachment(null);
    setEmojiOpen(false);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard?.writeText(content).catch(() => undefined);
    setActiveActionMsg(null);
  };

  return (
    <div className="relative flex flex-1 flex-col min-h-0 wa-wallpaper overflow-hidden">
      {/* Inline search strip (shown when header search icon is tapped) */}
      {isSearchActive && (
        <div className="z-10 flex items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 shadow-xs">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages…"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onCloseSearch?.();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Scrollable message canvas */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-5"
      >
        {visibleMessages.length === 0 ? (
          <div className="flex justify-center pt-14 px-4">
            <span className="rounded-xl bg-[var(--wa-date-pill)] px-4 py-2.5 text-center text-xs font-medium text-[var(--wa-date-ink)] wa-shadow border border-[var(--border-hairline)]">
              {searchQuery ? 'No messages match your search.' : 'Messages stay organized here. Say hello below.'}
            </span>
          </div>
        ) : (
          <div className="mx-auto flex max-w-[780px] flex-col">
            {visibleMessages.map((msg, idx) => {
              const mine = msg.senderId === currentUserId;
              const starred = msg.starredBy?.includes(currentUserId);
              const prev = idx > 0 ? visibleMessages[idx - 1] : null;
              const showDateChip = !prev || dayKey(prev.createdAt) !== dayKey(msg.createdAt);
              const sameSenderAsPrev =
                !showDateChip && prev && prev.senderId === msg.senderId && !prev.deleted && !msg.deleted;
              const isFirstInRun = !sameSenderAsPrev;
              const senderColor = getSenderAccent(msg.senderId || msg.senderName, msg.senderColor);
              const reactionEntries = Object.entries(msg.reactions || {}).filter(
                ([, users]) => users.length > 0
              );

              return (
                <div key={msg.id}>
                  {/* Date separator pill */}
                  {showDateChip && (
                    <div className="my-4 first:mt-1 flex justify-center">
                      <span className="rounded-full bg-[var(--wa-date-pill)] px-3.5 py-1 text-[11px] font-semibold tracking-[0.01em] text-[var(--wa-date-ink)] border border-[var(--border-hairline)] wa-shadow">
                        {formatDateChip(msg.createdAt)}
                      </span>
                    </div>
                  )}

                  {/* Message row */}
                  <div
                    className={`group flex items-end gap-2 ${
                      mine ? 'justify-end' : 'justify-start'
                    } ${sameSenderAsPrev ? 'mt-1' : 'mt-3.5'} ${
                      reactionEntries.length > 0 ? 'mb-3.5' : ''
                    }`}
                  >
                    {/* Small circular avatar for incoming group messages */}
                    {isGroup && !mine && (
                      <div className="w-7 shrink-0 self-start mt-0.5">
                        {isFirstInRun ? (
                          <Avatar
                            name={msg.senderName}
                            color={senderColor}
                            size="xs"
                            rounded="full"
                          />
                        ) : null}
                      </div>
                    )}

                    <div className="relative max-w-[82%] sm:max-w-[70%]">
                      {/* Bubble */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (!msg.deleted && editingId !== msg.id) {
                            setActiveActionMsg(msg);
                          }
                        }}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && !msg.deleted && editingId !== msg.id) {
                            e.preventDefault();
                            setActiveActionMsg(msg);
                          }
                        }}
                        className={`relative px-3.5 py-2.5 text-[14.2px] leading-[1.45] wa-shadow transition-transform active:scale-[0.99] cursor-pointer ${
                          msg.deleted
                            ? 'rounded-2xl bg-[var(--wa-bubble-in)] border border-[var(--border-hairline)] italic text-[var(--wa-bubble-meta)]'
                            : mine
                            ? `rounded-2xl bg-[var(--wa-bubble-out)] text-[var(--wa-bubble-out-ink)] ${
                                isFirstInRun ? 'rounded-tr-sm' : ''
                              }`
                            : `rounded-2xl bg-[var(--wa-bubble-in)] text-[var(--wa-bubble-ink)] border border-[var(--border-hairline)] ${
                                isFirstInRun ? 'rounded-tl-sm' : ''
                              }`
                        }`}
                      >
                        {/* Desktop subtle hover chevron */}
                        {!msg.deleted && editingId !== msg.id && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveActionMsg(msg);
                            }}
                            aria-label="Message options"
                            className={`hidden sm:flex absolute right-1 top-1 h-5 w-5 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer ${
                              mine ? 'bg-white/15 hover:bg-white/25' : 'bg-black/5 hover:bg-black/10'
                            }`}
                          >
                            <ChevronDown
                              className={`h-3.5 w-3.5 ${
                                mine ? 'text-[var(--wa-bubble-out-meta)]' : 'text-[var(--wa-bubble-meta)]'
                              }`}
                            />
                          </button>
                        )}

                        {/* Group chat sender name (exact WhatsApp style) */}
                        {isGroup && !mine && isFirstInRun && !msg.deleted && (
                          <div
                            className="mb-0.5 text-[12.5px] font-semibold leading-tight"
                            style={{ color: senderColor }}
                          >
                            {msg.senderName}
                          </div>
                        )}

                        {/* Forwarded tag */}
                        {msg.forwardedFrom && !msg.deleted && (
                          <div className="mb-0.5 flex items-center gap-1 text-[11px] italic text-[var(--wa-bubble-meta)]">
                            <Forward className="h-3 w-3" />
                            <span>Forwarded</span>
                          </div>
                        )}

                        {/* Quoted reply block */}
                        {msg.replyTo && !msg.deleted && (
                          <div
                            className="mb-1.5 overflow-hidden rounded-md px-2 py-1 text-[12px] border-l-[3.5px]"
                            style={{
                              backgroundColor: mine ? 'var(--wa-quote-out-bg)' : 'var(--wa-quote-bg)',
                              borderLeftColor: mine ? '#a795ff' : senderColor,
                            }}
                          >
                            <div
                              className="truncate font-semibold text-[11.5px]"
                              style={{ color: mine ? '#d5ccff' : senderColor }}
                            >
                              {msg.replyTo.senderName}
                            </div>
                            <div
                              className={`truncate ${
                                mine ? 'text-[var(--wa-bubble-out-meta)]' : 'text-[var(--wa-bubble-meta)]'
                              }`}
                            >
                              {msg.replyTo.snippet}
                            </div>
                          </div>
                        )}

                        {/* Inline edit form */}
                        {editingId === msg.id ? (
                          <div
                            className="space-y-2 min-w-[210px] py-0.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              autoFocus
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--wa-input-bg)] px-2.5 py-1.5 text-sm text-[var(--wa-bubble-ink)] focus:outline-none"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="text-xs font-medium text-[var(--wa-bubble-meta)] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (editText.trim()) onEdit(msg.id, editText.trim());
                                  setEditingId(null);
                                }}
                                className="rounded-full bg-[var(--wa-accent)] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* Attachment preview card inside bubble */}
                            {msg.attachment && !msg.deleted && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="mb-1.5 flex items-center justify-between gap-2.5 rounded-md p-2 text-xs"
                                style={{
                                  backgroundColor: mine ? 'var(--wa-quote-out-bg)' : 'var(--wa-quote-bg)',
                                }}
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--wa-accent)] text-white">
                                    {msg.attachment.kind === 'link' ? (
                                      <Link2 className="h-4 w-4" />
                                    ) : (
                                      <FileText className="h-4 w-4" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div
                                      className={`truncate font-semibold ${
                                        mine ? 'text-[var(--wa-bubble-out-ink)]' : 'text-[var(--wa-bubble-ink)]'
                                      }`}
                                    >
                                      {msg.attachment.title}
                                    </div>
                                    <div
                                      className={`truncate text-[10.5px] ${
                                        mine ? 'text-[var(--wa-bubble-out-meta)]' : 'text-[var(--wa-bubble-meta)]'
                                      }`}
                                    >
                                      {msg.attachment.urlOrMeta}
                                    </div>
                                  </div>
                                </div>
                                {msg.attachment.resourceId && onOpenResource ? (
                                  <button
                                    type="button"
                                    onClick={() => onOpenResource(msg.attachment!.resourceId!)}
                                    className="shrink-0 rounded-full bg-[var(--wa-accent)] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                                  >
                                    Open
                                  </button>
                                ) : msg.attachment.kind === 'link' ? (
                                  <a
                                    href={msg.attachment.urlOrMeta}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`shrink-0 p-1 ${mine ? 'text-white' : 'text-[var(--wa-accent)]'}`}
                                    aria-label="Open link"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                ) : null}
                              </div>
                            )}

                            {/* Message text + neatly aligned bottom-right timestamp & ticks */}
                            <div className="whitespace-pre-wrap break-words">
                              <span>{msg.deleted ? '🚫 This message was deleted' : msg.content}</span>
                              <div
                                className="mt-1 flex items-center justify-end gap-0.5 text-[10.5px] leading-none tabular-nums select-none"
                                style={{
                                  color: mine ? 'var(--wa-bubble-out-meta)' : 'var(--wa-bubble-meta)',
                                }}
                              >
                                {starred && (
                                  <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-500 mr-0.5" />
                                )}
                                {msg.editedAt && !msg.deleted && (
                                  <span className="mr-0.5 text-[9.5px] italic">edited</span>
                                )}
                                <span>{formatClock(msg.createdAt)}</span>
                                {mine && !msg.deleted && (
                                  <CheckCheck
                                    className="ml-0.5 h-[14px] w-[14px]"
                                    style={{
                                      color:
                                        msg.status === 'read'
                                          ? 'var(--wa-tick-read)'
                                          : 'var(--wa-bubble-out-meta)',
                                    }}
                                  />
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Floating bottom-edge reaction pills (exact WhatsApp feel) */}
                      {reactionEntries.length > 0 && (
                        <div
                          className={`absolute -bottom-3 z-10 flex items-center gap-1 ${
                            mine ? 'right-2' : 'left-2'
                          }`}
                        >
                          {reactionEntries.map(([emoji, users]) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReact(msg.id, emoji);
                              }}
                              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] wa-shadow cursor-pointer ${
                                users.includes(currentUserId)
                                  ? 'bg-[var(--bg-surface)] text-[var(--brand-violet)] ring-1 ring-[var(--brand-violet)]/50'
                                  : 'bg-[var(--wa-bubble-in)] text-[var(--wa-bubble-ink)] border border-[var(--border-hairline)]'
                              }`}
                            >
                              <span>{emoji}</span>
                              {users.length > 1 && (
                                <span className="text-[10px] font-semibold tabular-nums">
                                  {users.length}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {typingName && (
              <div className="mt-2.5 flex items-center gap-1.5">
                <div className="rounded-lg rounded-tl-none bg-[var(--wa-bubble-in)] px-3 py-2 wa-shadow flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--wa-bubble-meta)] animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--wa-bubble-meta)] animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--wa-bubble-meta)] animate-bounce [animation-delay:240ms]" />
                </div>
                <span className="text-[11px] text-[var(--wa-bubble-meta)]">{typingName} typing…</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scroll to bottom floating button */}
      {showScrollDown && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Scroll to latest message"
          className="absolute bottom-[82px] right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--wa-bubble-in)] text-[var(--wa-bubble-meta)] shadow-md hover:text-[var(--wa-bubble-ink)] cursor-pointer"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}

      {/* Emoji quick bar */}
      {emojiOpen && (
        <div className="z-10 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-[var(--border-hairline)] bg-[var(--wa-composer-bg)] px-4 py-2.5">
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => {
                setText((t) => `${t}${em}`);
                inputRef.current?.focus();
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl hover:bg-black/5 cursor-pointer"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {/* Pending reply / attachment preview above composer */}
      {(replyTo || pendingAttachment) && (
        <div className="z-10 flex flex-col gap-2 bg-[var(--wa-composer-bg)] px-3 sm:px-5 pt-2.5">
          <div className="mx-auto w-full max-w-[780px] flex flex-col gap-2">
            {replyTo && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--wa-input-bg)] px-3.5 py-2 border-l-[4px] border-[var(--wa-accent)] wa-shadow">
                <div className="min-w-0 text-xs">
                  <div className="font-semibold text-[var(--wa-accent)]">{replyTo.senderName}</div>
                  <div className="truncate text-[var(--wa-bubble-meta)]">{replyTo.snippet}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--wa-bubble-meta)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Cancel reply"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {pendingAttachment && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--wa-input-bg)] px-3.5 py-2 text-xs wa-shadow">
                <div className="flex min-w-0 items-center gap-2">
                  <Paperclip className="h-3.5 w-3.5 text-[var(--wa-accent)] shrink-0" />
                  <span className="truncate font-medium text-[var(--wa-bubble-ink)]">
                    {pendingAttachment.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingAttachment(null)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--wa-bubble-meta)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Remove attachment"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Clean composer pill + Send button (no unused mic icon) */}
      <form
        onSubmit={handleSend}
        className="z-10 border-t border-[var(--border-hairline)] bg-[var(--wa-composer-bg)] px-3 sm:px-5 py-2.5 sm:py-3 pb-safe"
      >
        <div className="mx-auto flex max-w-[780px] items-center gap-2 sm:gap-2.5">
          <div className="flex flex-1 min-w-0 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--wa-input-bg)] px-2 py-0.5 shadow-2xs focus-within:border-[var(--brand-violet)]/50 transition-colors">
            <button
              type="button"
              onClick={() => setEmojiOpen((o) => !o)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--wa-bubble-meta)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--wa-bubble-ink)] cursor-pointer"
              aria-label="Toggle emoji bar"
            >
              <Smile className="h-[20px] w-[20px]" />
            </button>

            <input
              ref={inputRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                onTyping?.();
              }}
              placeholder="Write a message…"
              className="flex-1 min-w-0 bg-transparent px-1 py-2 text-[14.5px] text-[var(--wa-bubble-ink)] placeholder:text-[var(--wa-bubble-meta)] focus:outline-none"
            />

            <button
              type="button"
              onClick={() => setAttachOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--wa-bubble-meta)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--wa-bubble-ink)] cursor-pointer -rotate-45"
              aria-label="Attach link or file"
            >
              <Paperclip className="h-[19px] w-[19px]" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!text.trim() && !pendingAttachment}
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[var(--wa-accent)] text-white shadow-sm hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
            aria-label="Send message"
          >
            <Send className="h-[18px] w-[18px] ml-0.5" />
          </button>
        </div>
      </form>

      {/* WhatsApp Message Action Sheet (Reaction Pill + Options) */}
      {activeActionMsg && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-[1px]"
          onClick={() => setActiveActionMsg(null)}
        >
          <div
            className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] p-4 pb-safe shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Quick emoji reaction pill */}
            <div className="flex items-center justify-between rounded-full bg-[var(--bg-surface-muted)] px-2 py-1.5">
              {WA_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onReact(activeActionMsg.id, emoji);
                    setActiveActionMsg(null);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-[var(--bg-surface)] active:scale-110 transition-transform cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => {
                  setReplyTo({
                    id: activeActionMsg.id,
                    senderName: activeActionMsg.senderName,
                    snippet: activeActionMsg.content.slice(0, 72),
                  });
                  setActiveActionMsg(null);
                  inputRef.current?.focus();
                }}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <Reply className="h-4 w-4 text-[var(--wa-accent)]" />
                <span>Reply</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setForwardMsg(activeActionMsg);
                  setActiveActionMsg(null);
                }}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <Forward className="h-4 w-4 text-[var(--text-secondary)]" />
                <span>Forward</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onStar(activeActionMsg.id);
                  setActiveActionMsg(null);
                }}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <Star className="h-4 w-4 text-amber-500" />
                <span>
                  {activeActionMsg.starredBy?.includes(currentUserId) ? 'Unstar message' : 'Star message'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(activeActionMsg.content)}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <Copy className="h-4 w-4 text-[var(--text-secondary)]" />
                <span>Copy text</span>
              </button>

              {activeActionMsg.senderId === currentUserId ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(activeActionMsg.id);
                      setEditText(activeActionMsg.content);
                      setActiveActionMsg(null);
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4 text-[var(--text-secondary)]" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(activeActionMsg.id);
                      setActiveActionMsg(null);
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                onReport && (
                  <button
                    type="button"
                    onClick={() => {
                      onReport(activeActionMsg);
                      setActiveActionMsg(null);
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-amber-600 hover:bg-amber-500/10 cursor-pointer"
                  >
                    <Flag className="h-4 w-4" />
                    <span>Report message</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Attachment bottom sheet */}
      {attachOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setAttachOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-safe shadow-xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Attach resource
              </h3>
              <button
                type="button"
                onClick={() => setAttachOpen(false)}
                aria-label="Close attachment dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-1 rounded-full bg-[var(--bg-surface-muted)] p-1">
              <button
                type="button"
                onClick={() => setAttachKind('link')}
                className={`flex-1 rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
                  attachKind === 'link' ? 'bg-[var(--bg-surface)] shadow-xs' : 'text-[var(--text-muted)]'
                }`}
              >
                Study Link
              </button>
              <button
                type="button"
                onClick={() => setAttachKind('file')}
                className={`flex-1 rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
                  attachKind === 'file' ? 'bg-[var(--bg-surface)] shadow-xs' : 'text-[var(--text-muted)]'
                }`}
              >
                File
              </button>
            </div>
            {attachKind === 'link' ? (
              <>
                <input
                  value={attachTitle}
                  onChange={(e) => setAttachTitle(e.target.value)}
                  placeholder="Title (e.g., OS Paging PDF)"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                />
                <input
                  value={attachValue}
                  onChange={(e) => setAttachValue(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!attachValue.trim()) return;
                    setPendingAttachment({
                      id: `att-${Date.now()}`,
                      kind: 'link',
                      title: attachTitle.trim() || attachValue.trim(),
                      urlOrMeta: attachValue.trim(),
                    });
                    setAttachTitle('');
                    setAttachValue('');
                    setAttachOpen(false);
                  }}
                  className="w-full rounded-full bg-[var(--wa-accent)] py-2.5 text-sm font-semibold text-white hover:brightness-105 cursor-pointer"
                >
                  Attach link
                </button>
              </>
            ) : (
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setPendingAttachment({
                      id: `att-${Date.now()}`,
                      kind: 'file',
                      title: f.name,
                      urlOrMeta: `${Math.max(1, Math.round(f.size / 1024))} KB · Local attachment`,
                    });
                    setAttachOpen(false);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full rounded-xl border border-dashed border-[var(--border-strong)] py-7 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--wa-accent)] cursor-pointer"
                >
                  Choose a study file to attach
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Forward bottom sheet */}
      {forwardMsg && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setForwardMsg(null)}
        >
          <div
            className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-safe shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Forward to…
              </h3>
              <button
                type="button"
                onClick={() => setForwardMsg(null)}
                aria-label="Close forward dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {allConversations
                .filter((c) => c.id !== conversationId)
                .map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      onForward(forwardMsg, conv.id);
                      setForwardMsg(null);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <Avatar name={conv.title} color={conv.avatarColor} size="sm" rounded="full" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {conv.title}
                      </div>
                      <div className="text-[11px] capitalize text-[var(--text-muted)]">
                        {conv.kind === 'direct' ? 'Direct chat' : 'Global space'}
                      </div>
                    </div>
                    <Send className="h-4 w-4 text-[var(--wa-accent)] shrink-0" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
