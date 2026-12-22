import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Copy,
  FileText,
  Globe2,
  History,
  Image as ImageIcon,
  Lightbulb,
  PanelLeftClose,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { MarkdownContent } from '../components/MarkdownContent';
import type { AIAttachment, AIConversation, StudyNote, StudySpace } from '../types/studyorbit';

type AIMessage = AIConversation['messages'][number];

interface PendingAttachment {
  id: string;
  kind: 'image' | 'pdf';
  name: string;
  mimeType: string;
  sizeLabel: string;
  base64Data: string;
  previewDataUrl?: string;
}

const MAX_FILES_PER_MESSAGE = 3;
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
  'image/bmp',
]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function createCompressedThumbnail(dataUrl: string, maxDim = 280): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

interface ForwardPayload {
  spaceId: string;
  destination: 'full-note' | 'priority-note' | 'pyq' | 'resource' | 'video' | 'chat';
  title: string;
  subject: string;
  moduleLabel: string;
  content: string;
  year?: string;
  marks?: number;
  url?: string;
  durationLabel?: string;
}

interface AITutorViewProps {
  conversations: AIConversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onCreateConversation: () => string;
  onUpdateConversation: (conv: AIConversation) => void;
  onDeleteConversation: (id: string) => void;
  onSaveToNotes: (note: Omit<StudyNote, 'id' | 'updatedAt'>) => void;
  notes: StudyNote[];
  spaces: StudySpace[];
  onForwardToSpace: (payload: ForwardPayload) => void;
  examTrackLabel: string;
}

const STARTER_PROMPTS = [
  {
    icon: Lightbulb,
    label: 'Concept & Proof',
    prompt: 'Explain NFA to DFA subset construction with a 3-state example',
  },
  {
    icon: BookOpen,
    label: '10-Mark Summary',
    prompt: 'Summarize TCP congestion control phases for a 10-mark answer',
  },
  {
    icon: FileText,
    label: 'Worked Problems',
    prompt: 'Give me 3 worked problems on attribute closure and candidate keys',
  },
  {
    icon: ClipboardCheck,
    label: 'Quick Quiz',
    prompt: 'Quiz me on Dijkstra vs Bellman-Ford edge cases',
  },
];

function groupConversationsByDate(list: AIConversation[]) {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const startWeek = startToday - 7 * 86400000;

  const groups: Array<{ label: string; items: AIConversation[] }> = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Older', items: [] },
  ];

  const sorted = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const conv of sorted) {
    const t = new Date(conv.updatedAt).getTime();
    if (t >= startToday) groups[0].items.push(conv);
    else if (t >= startYesterday) groups[1].items.push(conv);
    else if (t >= startWeek) groups[2].items.push(conv);
    else groups[3].items.push(conv);
  }

  return groups.filter((g) => g.items.length > 0);
}

export function AITutorView({
  conversations,
  activeId,
  onSelectConversation,
  onCreateConversation,
  onUpdateConversation,
  onDeleteConversation,
  onSaveToNotes,
  notes,
  spaces,
  onForwardToSpace,
  examTrackLabel,
}: AITutorViewProps) {
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [contextNoteId, setContextNoteId] = useState('');
  const [providerStatus, setProviderStatus] = useState<{ geminiConfigured: boolean } | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState('');
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [notePickerOpen, setNotePickerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  const [forwardDraft, setForwardDraft] = useState<ForwardPayload | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const anyFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sessionAttachmentCacheRef = useRef<Map<string, PendingAttachment[]>>(new Map());

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0] ?? null;
  const attachedNote = notes.find((n) => n.id === contextNoteId) ?? null;

  const filteredGroups = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const filtered = q
      ? conversations.filter((c) => c.title.toLowerCase().includes(q))
      : conversations;
    return groupConversationsByDate(filtered);
  }, [conversations, historyQuery]);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((d) => setProviderStatus({ geminiConfigured: Boolean(d.geminiConfigured) }))
      .catch(() => setProviderStatus({ geminiConfigured: false }));
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      abortRef.current?.abort();
    };
  }, []);

  // Auto-grow textarea like ChatGPT
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Smooth scroll to latest message while near bottom
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceFromBottom < 200 || streaming) {
      endRef.current?.scrollIntoView({ behavior: streaming ? 'auto' : 'smooth', block: 'end' });
    }
  }, [activeConv?.messages.length, activeConv?.messages[activeConv.messages.length - 1]?.content, streaming]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setShowScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 180);
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleProviderChange = (provider: 'gemini' | 'openai') => {
    setModelMenuOpen(false);
    if (!activeConv) return;
    onUpdateConversation({ ...activeConv, provider });
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setStreaming(false);
  };

  const addFiles = async (fileList: FileList | File[] | null | undefined) => {
    if (!fileList) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadError(null);
    const remainingSlots = MAX_FILES_PER_MESSAGE - pendingAttachments.length;
    if (remainingSlots <= 0) {
      setUploadError(`You can attach up to ${MAX_FILES_PER_MESSAGE} files per message.`);
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    const nextAdded: PendingAttachment[] = [];
    const errors: string[] = [];

    if (files.length > remainingSlots) {
      errors.push(`Only the first ${remainingSlots} file(s) were added (limit ${MAX_FILES_PER_MESSAGE}).`);
    }

    for (const file of toProcess) {
      const mime = (file.type || '').toLowerCase();
      const isPdf = mime === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const isImage = ALLOWED_IMAGE_TYPES.has(mime);

      if (!isPdf && !isImage) {
        errors.push(`"${file.name}" is not a supported image or PDF.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" exceeds the 8 MB limit.`);
        continue;
      }

      try {
        const dataUrl = await readFileAsDataUrl(file);
        const commaIdx = dataUrl.indexOf(',');
        const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
        if (!base64Data) {
          errors.push(`Could not read "${file.name}".`);
          continue;
        }
        const previewDataUrl = isImage ? await createCompressedThumbnail(dataUrl) : undefined;
        nextAdded.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind: isPdf ? 'pdf' : 'image',
          name: file.name,
          mimeType: isPdf ? 'application/pdf' : mime,
          sizeLabel: formatFileSize(file.size),
          base64Data,
          previewDataUrl,
        });
      } catch {
        errors.push(`Failed to load "${file.name}".`);
      }
    }

    if (nextAdded.length > 0) {
      setPendingAttachments((prev) => [...prev, ...nextAdded]);
    }
    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
  };

  const removePendingAttachment = (id: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== id));
    setUploadError(null);
  };

  const streamReply = async (
    convBase: AIConversation,
    baseMessages: AIMessage[],
    attachmentsForTurn?: PendingAttachment[]
  ) => {
    const assistantId = `aim-a-${Date.now() + 1}`;
    const placeholderAssistant: AIMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      provider: convBase.provider,
    };

    let updatedConv: AIConversation = {
      ...convBase,
      updatedAt: new Date().toISOString(),
      messages: [...baseMessages, placeholderAssistant],
    };
    onUpdateConversation(updatedConv);

    if (convBase.provider === 'openai') {
      updatedConv = {
        ...updatedConv,
        messages: [
          ...baseMessages,
          {
            ...placeholderAssistant,
            error: true,
            content:
              'OpenAI provider is not configured in this workspace. Switch the model picker above to Gemini to stream live answers.',
          },
        ],
      };
      onUpdateConversation(updatedConv);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStreaming(true);

    try {
      const payloadAttachments =
        attachmentsForTurn && attachmentsForTurn.length > 0
          ? attachmentsForTurn.map((a) => ({
              kind: a.kind,
              mimeType: a.mimeType,
              name: a.name,
              data: a.base64Data,
            }))
          : undefined;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          provider: convBase.provider,
          examTrack: examTrackLabel,
          contextText: attachedNote
            ? `Note: ${attachedNote.title}\n${attachedNote.content}`
            : undefined,
          messages: baseMessages.map((m) => ({ role: m.role, content: m.content })),
          attachments: payloadAttachments,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({ error: 'Unable to reach AI tutor.' }));
        onUpdateConversation({
          ...updatedConv,
          messages: [
            ...baseMessages,
            {
              ...placeholderAssistant,
              error: true,
              content: errJson.error || 'Unable to reach AI tutor.',
            },
          ],
        });
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let buffer = '';
      let dirty = false;

      const flushStreamFrame = () => {
        rafRef.current = null;
        if (!dirty) return;
        dirty = false;
        updatedConv = {
          ...updatedConv,
          updatedAt: new Date().toISOString(),
          messages: [...baseMessages, { ...placeholderAssistant, content: accumulated }],
        };
        onUpdateConversation(updatedConv);
      };

      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload) continue;
            try {
              const event = JSON.parse(payload) as {
                delta?: string;
                error?: string;
                done?: boolean;
              };
              if (event.error) {
                if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
                onUpdateConversation({
                  ...updatedConv,
                  messages: [
                    ...baseMessages,
                    { ...placeholderAssistant, error: true, content: event.error },
                  ],
                });
                return;
              }
              if (event.delta) {
                accumulated += event.delta;
                dirty = true;
                if (rafRef.current === null) {
                  rafRef.current = requestAnimationFrame(flushStreamFrame);
                }
              }
            } catch {
              // Ignore malformed SSE chunk
            }
          }
        }
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        if (dirty) flushStreamFrame();
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      onUpdateConversation({
        ...updatedConv,
        messages: [
          ...baseMessages,
          {
            ...placeholderAssistant,
            error: true,
            content:
              'Connection interrupted while streaming the reply. Please check your connection and try again.',
          },
        ],
      });
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  };

  const handleSend = async (preset?: string) => {
    const rawText = (preset ?? input).trim();
    const filesToSend = preset ? [] : pendingAttachments;
    if ((!rawText && filesToSend.length === 0) || streaming) return;

    const text = rawText;
    const derivedTitle =
      text ||
      (filesToSend.length === 1
        ? filesToSend[0].name
        : `${filesToSend.length} attached files`);

    let conv = activeConv;
    if (!conv) {
      const newId = onCreateConversation();
      conv = {
        id: newId,
        title: derivedTitle.slice(0, 44),
        provider: 'gemini',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [],
      };
    }

    setInput('');
    setPendingAttachments([]);
    setUploadError(null);
    setNotePickerOpen(false);

    const savedAttachments: AIAttachment[] | undefined =
      filesToSend.length > 0
        ? filesToSend.map((f) => ({
            id: f.id,
            kind: f.kind,
            name: f.name,
            mimeType: f.mimeType,
            sizeLabel: f.sizeLabel,
            previewDataUrl: f.previewDataUrl,
          }))
        : undefined;

    const userMsgId = `aim-u-${Date.now()}`;
    if (filesToSend.length > 0) {
      sessionAttachmentCacheRef.current.set(userMsgId, filesToSend);
    }

    const userMsg: AIMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      attachments: savedAttachments,
    };

    const nextTitle = conv.messages.length === 0 ? derivedTitle.slice(0, 44) : conv.title;
    const baseMessages = [...conv.messages, userMsg];
    await streamReply({ ...conv, title: nextTitle }, baseMessages, filesToSend);
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (!activeConv || streaming) return;
    const baseMessages = activeConv.messages.slice(0, assistantIndex);
    if (baseMessages.length === 0) return;
    const lastUser = [...baseMessages].reverse().find((m) => m.role === 'user');
    const cachedFiles = lastUser
      ? sessionAttachmentCacheRef.current.get(lastUser.id)
      : undefined;
    await streamReply(activeConv, baseMessages, cachedFiles);
  };

  const handleSaveEditedPrompt = async (userIndex: number) => {
    const trimmed = editDraft.trim();
    if (!activeConv || !trimmed || streaming) return;
    const targetMsg = activeConv.messages[userIndex];
    const editedMsg: AIMessage = {
      ...targetMsg,
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const baseMessages = [...activeConv.messages.slice(0, userIndex), editedMsg];
    setEditingMsgId(null);
    setEditDraft('');
    const cachedFiles = sessionAttachmentCacheRef.current.get(targetMsg.id);
    await streamReply(activeConv, baseMessages, cachedFiles);
  };

  const renderHistoryContent = (isDrawer: boolean) => (
    <div className="flex h-full flex-col">
      {/* Top sidebar row — clean ChatGPT style */}
      <div className="flex items-center justify-between gap-1.5 px-3 py-2.5">
        <button
          type="button"
          onClick={() => {
            onCreateConversation();
            if (isDrawer) setMobileHistoryOpen(false);
          }}
          className="flex flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
        >
          <SquarePen className="h-4 w-4 text-[var(--brand-violet)]" />
          <span>New chat</span>
        </button>
        <button
          type="button"
          onClick={() => (isDrawer ? setMobileHistoryOpen(false) : setHistoryOpen(false))}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label="Hide chat history"
          title="Hide chat history"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Slim search input */}
      <div className="px-3 pb-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
            placeholder="Search chats…"
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 pl-8.5 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Date-grouped chat list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
        {filteredGroups.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-[var(--text-muted)]">
            {historyQuery ? 'No matching chats.' : 'Your study chats will appear here.'}
          </div>
        ) : (
          filteredGroups.map((group) => (
            <div key={group.label} className="space-y-0.5">
              <div className="px-2.5 pb-1 text-[10.5px] font-semibold text-[var(--text-muted)]">
                {group.label}
              </div>
              {group.items.map((conv) => {
                const active = conv.id === activeConv?.id;
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-1 rounded-xl px-2.5 py-2 transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-onyx)] shadow-xs border border-[var(--border-hairline)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/75 hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        if (isDrawer) setMobileHistoryOpen(false);
                      }}
                      className="min-w-0 flex-1 truncate text-left text-[13px] font-medium cursor-pointer"
                    >
                      {conv.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteConversation(conv.id)}
                      aria-label="Delete conversation"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-600 cursor-pointer ${
                        active ? 'opacity-80 hover:opacity-100' : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );

  const hasMessages = Boolean(activeConv && activeConv.messages.length > 0);
  const currentProvider = activeConv?.provider || 'gemini';

  return (
    <div className="relative flex w-full h-full min-h-0 bg-[var(--bg-canvas)] overflow-hidden">
      {/* Mobile / Tablet slide-over Chat History Drawer */}
      {mobileHistoryOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close chat history"
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <aside className="relative z-10 w-[82vw] max-w-[300px] h-dvh border-r border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] shadow-2xl">
            {renderHistoryContent(true)}
          </aside>
        </div>
      )}

      {/* Desktop collapsible Chat History Sidebar */}
      {historyOpen && (
        <aside className="hidden lg:flex flex-col shrink-0 w-[260px] border-r border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/70">
          {renderHistoryContent(false)}
        </aside>
      )}

      {/* Main ChatGPT-style Canvas */}
      <section className="relative flex flex-1 flex-col min-w-0 min-h-0 bg-[var(--bg-canvas)]">
        {/* Minimal ChatGPT Top Bar */}
        <header className="relative z-20 flex h-[50px] shrink-0 items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex items-center gap-1.5 min-w-0">
            {/* Mobile / Tablet History Trigger */}
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Open chat history"
              title="Chat history"
            >
              <History className="h-4.5 w-4.5" />
            </button>

            {/* Desktop History Trigger when collapsed */}
            {!historyOpen && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="hidden lg:flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                aria-label="Show chat history"
                title="Show chat history"
              >
                <History className="h-4.5 w-4.5" />
              </button>
            )}

            {/* ChatGPT-style Model Picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelMenuOpen((o) => !o)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-[15px] font-display font-bold text-[var(--text-onyx)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  examguid AI
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[var(--text-muted)]">
                  {currentProvider === 'gemini' ? 'Gemini' : 'OpenAI'}
                </span>
                <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              </button>

              {modelMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setModelMenuOpen(false)} />
                  <div className="absolute left-0 top-10 z-20 w-64 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                    <button
                      type="button"
                      onClick={() => handleProviderChange('gemini')}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--bg-surface-muted)] cursor-pointer ${
                        currentProvider === 'gemini' ? 'bg-[var(--bg-surface-muted)]' : ''
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-onyx)]">Gemini Tutor</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {providerStatus?.geminiConfigured === false
                            ? 'Setup needed in environment'
                            : 'Streaming · Best for study proofs'}
                        </div>
                      </div>
                      {currentProvider === 'gemini' && (
                        <Check className="h-4 w-4 text-[var(--brand-violet)] mt-0.5 shrink-0" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProviderChange('openai')}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--bg-surface-muted)] cursor-pointer ${
                        currentProvider === 'openai' ? 'bg-[var(--bg-surface-muted)]' : ''
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-onyx)]">OpenAI (Preview)</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          Not configured in this workspace
                        </div>
                      </div>
                      {currentProvider === 'openai' && (
                        <Check className="h-4 w-4 text-[var(--brand-violet)] mt-0.5 shrink-0" />
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onCreateConversation}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="New chat"
              title="New chat"
            >
              <SquarePen className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {/* Quiet toast notice */}
        {savedNotice && (
          <div
            role="status"
            className="mx-auto mb-1 rounded-full border border-[var(--brand-violet)]/25 bg-[var(--brand-violet-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--brand-violet)]"
          >
            {savedNotice}
          </div>
        )}

        {/* OpenAI Setup Warning */}
        {currentProvider === 'openai' && (
          <div className="mx-auto mt-1 w-full max-w-[768px] px-4">
            <div className="flex items-start gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                OpenAI is not configured yet. Switch to <strong>Gemini Tutor</strong> above for live streaming answers.
              </span>
            </div>
          </div>
        )}

        {/* Scrollable Editorial Message Stream */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 sm:px-6"
        >
          {!hasMessages ? (
            /* Classic Centered ChatGPT Empty State */
            <div className="mx-auto flex h-full max-w-[768px] flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-[30px] font-extrabold tracking-[-0.03em] text-[var(--text-onyx)]">
                What are we studying today?
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)]">
                Ask doubts, revise concepts, or forward answers to any space
              </p>

              <div className="mt-7 grid w-full max-w-[660px] grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => void handleSend(item.prompt)}
                      className="group flex flex-col gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left hover:border-[var(--brand-violet)]/40 hover:bg-[var(--bg-surface-muted)]/60 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--brand-violet)]">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      <span className="text-[13px] font-medium leading-snug text-[var(--text-primary)]">
                        {item.prompt}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[768px] py-5 sm:py-7 space-y-6">
              {activeConv!.messages.map((msg, idx) => {
                const isLast = idx === activeConv!.messages.length - 1;
                const isAssistantStreaming = streaming && isLast && msg.role === 'assistant';

                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="group flex flex-col items-end gap-1">
                      {editingMsgId === msg.id ? (
                        <div className="w-full max-w-[90%] rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-3.5 space-y-2.5">
                          <textarea
                            autoFocus
                            rows={3}
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            className="w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-[var(--text-primary)] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(null);
                                setEditDraft('');
                              }}
                              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleSaveEditedPrompt(idx)}
                              className="rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                            >
                              Send
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex max-w-[88%] sm:max-w-[78%] flex-col items-end gap-2">
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="flex flex-wrap justify-end gap-2">
                                {msg.attachments.map((att) =>
                                  att.kind === 'image' && att.previewDataUrl ? (
                                    <button
                                      key={att.id}
                                      type="button"
                                      onClick={() =>
                                        setLightboxImage({
                                          src: att.previewDataUrl!,
                                          alt: att.name,
                                        })
                                      }
                                      className="group/img relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] cursor-pointer"
                                      title={`View ${att.name}`}
                                    >
                                      <img
                                        src={att.previewDataUrl}
                                        alt={att.name}
                                        className="max-h-44 max-w-[220px] object-cover transition-transform duration-200 group-hover/img:scale-[1.03]"
                                      />
                                    </button>
                                  ) : (
                                    <div
                                      key={att.id}
                                      className="inline-flex max-w-[240px] items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                                    >
                                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
                                        {att.kind === 'pdf' ? (
                                          <FileText className="h-4 w-4" />
                                        ) : (
                                          <ImageIcon className="h-4 w-4" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="truncate font-semibold text-[var(--text-primary)]">
                                          {att.name}
                                        </div>
                                        <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
                                          {att.kind} · {att.sizeLabel}
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                            {msg.content && (
                              <div className="rounded-3xl bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] px-4.5 py-2.5 text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                                {msg.content}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5 pr-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            {msg.content && (
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                                aria-label="Copy prompt"
                                title="Copy"
                              >
                              {copiedId === msg.id ? (
                                <Check className="h-3.5 w-3.5 text-[var(--emerald)]" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditDraft(msg.content);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                              aria-label="Edit prompt"
                              title="Edit message"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                }

                /* Editorial flat ChatGPT Assistant Response */
                return (
                  <div key={msg.id} className="group flex items-start gap-3 sm:gap-4">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--brand-violet)]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      {msg.content ? (
                        <div className="text-[15px] leading-[1.68] text-[var(--text-primary)]">
                          <MarkdownContent
                            content={msg.content}
                            className={msg.error ? 'text-amber-700 dark:text-amber-300' : ''}
                          />
                          {isAssistantStreaming && (
                            <span
                              aria-hidden="true"
                              className="ml-1 inline-block h-3.5 w-1.5 rounded-sm bg-[var(--brand-violet)] align-middle animate-pulse"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 py-2">
                          <span className="h-2 w-2 rounded-full bg-[var(--brand-violet)] animate-pulse" />
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            Thinking…
                          </span>
                        </div>
                      )}

                      {/* ChatGPT-style crisp action row under assistant reply */}
                      {msg.content && !isAssistantStreaming && (
                        <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[var(--text-muted)]">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-medium hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[var(--emerald)]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {!msg.error && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setFeedbackMap((m) => {
                                    const next = { ...m };
                                    if (next[msg.id] === 'up') delete next[msg.id];
                                    else next[msg.id] = 'up';
                                    return next;
                                  })
                                }
                                className={`flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--bg-surface-muted)] cursor-pointer ${
                                  feedbackMap[msg.id] === 'up'
                                    ? 'text-[var(--brand-violet)]'
                                    : 'hover:text-[var(--text-primary)]'
                                }`}
                                aria-label="Good response"
                                title="Good response"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setFeedbackMap((m) => {
                                    const next = { ...m };
                                    if (next[msg.id] === 'down') delete next[msg.id];
                                    else next[msg.id] = 'down';
                                    return next;
                                  })
                                }
                                className={`flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--bg-surface-muted)] cursor-pointer ${
                                  feedbackMap[msg.id] === 'down'
                                    ? 'text-red-500'
                                    : 'hover:text-[var(--text-primary)]'
                                }`}
                                aria-label="Needs improvement"
                                title="Bad response"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => void handleRegenerate(idx)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            aria-label="Regenerate response"
                            title="Regenerate"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>

                          {!msg.error && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onSaveToNotes({
                                    title: activeConv!.title,
                                    subject: activeConv!.subject || examTrackLabel,
                                    content: msg.content,
                                    source: 'ai-tutor',
                                    verified: false,
                                  });
                                  showSaved('Saved to Private Notes');
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                              >
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                <span>Save to Notes</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const defaultSpace = spaces[0];
                                  const defaultSubject =
                                    defaultSpace?.syllabusModules?.[0]?.subject ||
                                    activeConv!.subject ||
                                    examTrackLabel;
                                  const defaultModule =
                                    defaultSpace?.syllabusModules?.[0]?.modules?.[0]?.moduleLabel ||
                                    'Module I';
                                  const urlMatch = msg.content.match(/https?:\/\/[^\s)>\]]+/i);
                                  setForwardDraft({
                                    spaceId: defaultSpace?.id || '',
                                    destination: 'full-note',
                                    title: activeConv!.title,
                                    subject: defaultSubject,
                                    moduleLabel: defaultModule,
                                    content: msg.content,
                                    year: String(new Date().getFullYear()),
                                    marks: 10,
                                    url: urlMatch ? urlMatch[0] : '',
                                    durationLabel: `${defaultModule} · AI Pick`,
                                  });
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-semibold text-[var(--brand-violet)] hover:bg-[var(--brand-violet-soft)] cursor-pointer"
                              >
                                <Globe2 className="h-3.5 w-3.5" />
                                <span>Forward to Space</span>
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} className="h-2" />
            </div>
          )}
        </div>

        {/* Floating Scroll-to-Bottom Button */}
        {showScrollDown && hasMessages && (
          <button
            type="button"
            onClick={scrollToBottom}
            aria-label="Scroll to bottom"
            className="absolute bottom-[122px] left-1/2 -translate-x-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] shadow-md hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        )}

        {/* Signature ChatGPT Floating Pill Composer */}
        <div className="shrink-0 px-3 sm:px-6 pt-2 pb-2.5 sm:pb-3 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)] to-transparent">
          {/* Hidden file inputs for image & PDF uploads */}
          <input
            ref={anyFileInputRef}
            type="file"
            accept="image/*,application/pdf,.pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />

          {uploadError && (
            <div
              role="alert"
              className="mx-auto mb-2 flex max-w-[768px] items-center justify-between gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300"
            >
              <span className="truncate">{uploadError}</span>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                aria-label="Dismiss error"
                className="shrink-0 rounded-full p-0.5 hover:bg-black/10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!isDraggingFiles) setIsDraggingFiles(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsDraggingFiles(false);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFiles(false);
              void addFiles(e.dataTransfer.files);
            }}
            className={`relative mx-auto max-w-[768px] rounded-[28px] border bg-[var(--bg-surface)] shadow-sm transition-colors px-3 pt-2.5 pb-2 ${
              isDraggingFiles
                ? 'border-[var(--brand-violet)] ring-2 ring-[var(--brand-violet)]/20'
                : 'border-[var(--border-hairline)] focus-within:border-[var(--border-strong)]'
            }`}
          >
            {/* Pending image / PDF previews + attached note chip */}
            {(attachedNote || pendingAttachments.length > 0) && (
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {pendingAttachments.map((att) =>
                  att.kind === 'image' && att.previewDataUrl ? (
                    <div
                      key={att.id}
                      className="relative group/chip h-16 w-16 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]"
                    >
                      <img
                        src={att.previewDataUrl}
                        alt={att.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePendingAttachment(att.id)}
                        aria-label={`Remove ${att.name}`}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div
                      key={att.id}
                      className="inline-flex max-w-[240px] items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] pl-2 pr-1.5 py-1.5 text-xs"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
                        {att.kind === 'pdf' ? (
                          <FileText className="h-3.5 w-3.5" />
                        ) : (
                          <ImageIcon className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--text-primary)]">
                          {att.name}
                        </div>
                        <div className="text-[10px] uppercase text-[var(--text-muted)]">
                          {att.kind} · {att.sizeLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePendingAttachment(att.id)}
                        aria-label={`Remove ${att.name}`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/10 hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                )}

                {attachedNote && (
                  <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--brand-violet)]/25 bg-[var(--brand-violet-soft)] px-3 py-1 text-xs font-medium text-[var(--brand-violet)]">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{attachedNote.title}</span>
                    <button
                      type="button"
                      onClick={() => setContextNoteId('')}
                      className="ml-0.5 rounded-full hover:bg-black/10 p-0.5 cursor-pointer"
                      aria-label="Remove note context"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={(e) => {
                const items = Array.from(e.clipboardData?.files || []);
                if (items.length > 0) {
                  void addFiles(items);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                isDraggingFiles
                  ? 'Drop image or PDF here…'
                  : 'Ask anything, or attach an image / PDF…'
              }
              className="w-full max-h-[180px] resize-none bg-transparent px-1.5 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {/* Attach Popover: Image, PDF, or Saved Note */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotePickerOpen((o) => !o)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                    title="Attach image, PDF, or saved note"
                    aria-label="Attach image, PDF, or saved note"
                  >
                    <Plus className="h-4 w-4" />
                  </button>

                  {notePickerOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setNotePickerOpen(false)}
                      />
                      <div className="absolute bottom-10 left-0 z-20 w-64 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                        <div className="space-y-0.5 pb-1.5 mb-1.5 border-b border-[var(--border-hairline)]">
                          <button
                            type="button"
                            onClick={() => {
                              setNotePickerOpen(false);
                              imageInputRef.current?.click();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <ImageIcon className="h-4 w-4 text-[var(--brand-violet)] shrink-0" />
                            <span>Upload image (PNG, JPG, WebP)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNotePickerOpen(false);
                              pdfInputRef.current?.click();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <FileText className="h-4 w-4 text-[var(--accent)] shrink-0" />
                            <span>Upload PDF (max 8 MB)</span>
                          </button>
                        </div>

                        <div className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                          Attach saved note
                        </div>
                        <div className="max-h-44 overflow-y-auto space-y-0.5">
                          {notes.length === 0 ? (
                            <div className="px-2.5 py-2.5 text-xs text-[var(--text-muted)]">
                              No saved notes yet.
                            </div>
                          ) : (
                            notes.map((n) => (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  setContextNoteId(n.id);
                                  setNotePickerOpen(false);
                                }}
                                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)] cursor-pointer ${
                                  contextNoteId === n.id
                                    ? 'bg-[var(--brand-violet-soft)] font-semibold text-[var(--brand-violet)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                <BookOpen className="h-3.5 w-3.5 shrink-0 opacity-70" />
                                <span className="truncate">{n.title}</span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Quick one-tap image / PDF button */}
                <button
                  type="button"
                  onClick={() => anyFileInputRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                  title="Upload image or PDF"
                  aria-label="Upload image or PDF"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Image / PDF</span>
                </button>
              </div>

              {/* Iconic Circular Send / Stop Button */}
              {streaming ? (
                <button
                  type="button"
                  onClick={handleStopStreaming}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--navy)] text-[var(--navy-ink)] hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() && pendingAttachments.length === 0}
                  aria-label="Send message"
                  title="Send"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--navy)] text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-30 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </form>

          <p className="mt-1.5 text-center text-[10.5px] text-[var(--text-muted)]">
            examguid AI can make mistakes. Verify answers against your official syllabus.
          </p>
        </div>
      </section>

      {/* Forward AI answer to Global Space modal */}
      {forwardDraft && (() => {
        const selectedSpace = spaces.find((s) => s.id === forwardDraft.spaceId) ?? spaces[0] ?? null;
        const spaceSubjects = selectedSpace?.syllabusModules ?? [];
        const matchedSub = spaceSubjects.find(
          (sub) => sub.subject.toLowerCase() === forwardDraft.subject.trim().toLowerCase()
        );
        const moduleSuggestions = matchedSub?.modules.map((m) => m.moduleLabel) ?? [
          'Module I',
          'Module II',
          'Module III',
          'Module IV',
          'Module V',
        ];
        const showModule =
          forwardDraft.destination === 'full-note' ||
          forwardDraft.destination === 'priority-note' ||
          forwardDraft.destination === 'pyq';
        const showPyqFields = forwardDraft.destination === 'pyq';
        const showLinkFields =
          forwardDraft.destination === 'video' || forwardDraft.destination === 'resource';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
            onClick={() => setForwardDraft(null)}
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedSpace || !forwardDraft.title.trim()) return;
                onForwardToSpace({
                  ...forwardDraft,
                  spaceId: selectedSpace.id,
                  title: forwardDraft.title.trim(),
                  subject: forwardDraft.subject.trim() || selectedSpace.examTrack,
                  moduleLabel: forwardDraft.moduleLabel.trim() || 'Module I',
                  year: forwardDraft.year?.trim() || String(new Date().getFullYear()),
                  marks: Number(forwardDraft.marks) > 0 ? Number(forwardDraft.marks) : 10,
                  url: forwardDraft.url?.trim() || undefined,
                  durationLabel: forwardDraft.durationLabel?.trim() || undefined,
                });
                showSaved(`Forwarded to ${selectedSpace.name}`);
                setForwardDraft(null);
              }}
              className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[var(--text-onyx)] flex items-center gap-2">
                    <Globe2 className="h-4 w-4 text-[var(--text-onyx)]" />
                    <span>Forward to Global Space</span>
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Send this answer to any Global Space section — notes, PYQ, resource, video, or chat.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForwardDraft(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Close forward modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {spaces.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-center text-xs text-[var(--text-muted)]">
                  No Global Spaces available yet. Open Global World to join a space first.
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label className="mono-label text-[var(--text-muted)]">Target Global Space</label>
                    <select
                      value={selectedSpace?.id || ''}
                      onChange={(e) => {
                        const nextSpace = spaces.find((s) => s.id === e.target.value);
                        setForwardDraft((d) =>
                          d
                            ? {
                                ...d,
                                spaceId: e.target.value,
                                subject: nextSpace?.syllabusModules?.[0]?.subject || d.subject,
                                moduleLabel:
                                  nextSpace?.syllabusModules?.[0]?.modules?.[0]?.moduleLabel || d.moduleLabel,
                              }
                            : null
                        );
                      }}
                      className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      {spaces.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.examTrack})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="mono-label text-[var(--text-muted)]">Forward As</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'full-note', label: 'Full Note', desc: 'Module note' },
                          { id: 'priority-note', label: 'High-Priority', desc: 'Revision sheet' },
                          { id: 'pyq', label: 'PYQ', desc: 'Solved question' },
                          { id: 'resource', label: 'Resource', desc: 'Resources tab' },
                          { id: 'video', label: 'Video', desc: 'Videos tab' },
                          { id: 'chat', label: 'Space Chat', desc: 'Conversation' },
                        ] as const
                      ).map((opt) => {
                        const active = forwardDraft.destination === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setForwardDraft((d) => (d ? { ...d, destination: opt.id } : null))
                            }
                            className={`rounded-[14px] border px-3 py-2 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafafa] dark:border-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-onyx)]'
                            }`}
                          >
                            <div className="text-xs font-bold">{opt.label}</div>
                            <div
                              className={`text-[10.5px] ${
                                active ? 'text-[#fafafa]/75 dark:text-[#0a0a0a]/70' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {opt.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="mono-label text-[var(--text-muted)]">
                      {showPyqFields ? 'Question' : 'Title'}
                    </label>
                    <input
                      value={forwardDraft.title}
                      onChange={(e) =>
                        setForwardDraft((d) => (d ? { ...d, title: e.target.value } : null))
                      }
                      placeholder={showPyqFields ? 'Enter exam question' : 'Note, resource, or message title'}
                      className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      required
                    />
                  </div>

                  <div className={`grid grid-cols-1 gap-2.5 ${showModule ? 'sm:grid-cols-2' : ''}`}>
                    <div className="space-y-1.5">
                      <label className="mono-label text-[var(--text-muted)]">Subject</label>
                      <input
                        list="forward-space-subjects"
                        value={forwardDraft.subject}
                        onChange={(e) =>
                          setForwardDraft((d) => (d ? { ...d, subject: e.target.value } : null))
                        }
                        placeholder="Subject name"
                        className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                      <datalist id="forward-space-subjects">
                        {spaceSubjects.map((sub) => (
                          <option key={sub.id} value={sub.subject} />
                        ))}
                      </datalist>
                    </div>

                    {showModule && (
                      <div className="space-y-1.5">
                        <label className="mono-label text-[var(--text-muted)]">Module</label>
                        <input
                          list="forward-space-modules"
                          value={forwardDraft.moduleLabel}
                          onChange={(e) =>
                            setForwardDraft((d) => (d ? { ...d, moduleLabel: e.target.value } : null))
                          }
                          placeholder="e.g. Module I"
                          className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        />
                        <datalist id="forward-space-modules">
                          {moduleSuggestions.map((mod) => (
                            <option key={mod} value={mod} />
                          ))}
                        </datalist>
                      </div>
                    )}
                  </div>

                  {showPyqFields && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1.5">
                        <label className="mono-label text-[var(--text-muted)]">Year</label>
                        <input
                          value={forwardDraft.year || ''}
                          onChange={(e) =>
                            setForwardDraft((d) => (d ? { ...d, year: e.target.value } : null))
                          }
                          placeholder="e.g. 2024"
                          className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="mono-label text-[var(--text-muted)]">Marks</label>
                        <select
                          value={forwardDraft.marks ?? 10}
                          onChange={(e) =>
                            setForwardDraft((d) =>
                              d ? { ...d, marks: Number(e.target.value) } : null
                            )
                          }
                          className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        >
                          <option value={2}>2 Marks</option>
                          <option value={5}>5 Marks</option>
                          <option value={6}>6 Marks</option>
                          <option value={8}>8 Marks</option>
                          <option value={10}>10 Marks</option>
                          <option value={15}>15 Marks</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {showLinkFields && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1.5">
                        <label className="mono-label text-[var(--text-muted)]">
                          {forwardDraft.destination === 'video' ? 'YouTube / Video URL' : 'Link URL (optional)'}
                        </label>
                        <input
                          type="url"
                          value={forwardDraft.url || ''}
                          onChange={(e) =>
                            setForwardDraft((d) => (d ? { ...d, url: e.target.value } : null))
                          }
                          placeholder="https://youtube.com/watch?v=..."
                          className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="mono-label text-[var(--text-muted)]">
                          {forwardDraft.destination === 'video' ? 'Module / Duration Label' : 'Tag (optional)'}
                        </label>
                        <input
                          value={forwardDraft.durationLabel || ''}
                          onChange={(e) =>
                            setForwardDraft((d) =>
                              d ? { ...d, durationLabel: e.target.value } : null
                            )
                          }
                          placeholder={forwardDraft.destination === 'video' ? 'e.g. Mod I · 18m' : 'e.g. Formula sheet'}
                          className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForwardDraft(null)}
                  className="rounded-full border border-[var(--border-hairline)] px-4 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedSpace || !forwardDraft.title.trim()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-violet)] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Forward</span>
                </button>
              </div>
            </form>
          </div>
        );
      })()}

      {/* Lightbox preview for attached images */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
