import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileText,
  Globe2,
  Link2,
  Package,
  PlayCircle,
  Plus,
} from 'lucide-react';
import type { SpaceResource, StudyNote } from '../types/studyorbit';

export type SpaceCreatorKind = 'product' | 'note' | 'video' | 'link';

export type NewSpaceResourceInput = Omit<
  SpaceResource,
  'id' | 'spaceId' | 'createdAt' | 'authorId' | 'authorName'
>;

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let candidate = '';
    if (host === 'youtu.be') {
      candidate = parsed.pathname.slice(1).split('/')[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/live/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function getYouTubeThumbUrl(url?: string): string | null {
  if (!url) return null;
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

const PRODUCT_TYPES = [
  'Study Pack',
  'Course',
  'Formula Sheet',
  'E-Book',
  'Test Series',
] as const;

interface SpaceBlankCanvasProps {
  /** 'create-space' renders the full blank new-space creator; 'add-resource' adds into an existing space. */
  mode: 'create-space' | 'add-resource';
  /** Existing space name when mode === 'add-resource', or default title when creating. */
  spaceName?: string;
  defaultTrack: string;
  notes: StudyNote[];
  /** Optional back/cancel button handler. */
  onCancel?: () => void;
  /** Used when mode === 'create-space'. Called with space metadata and optional first resource. */
  onCreateSpaceWithResource?: (payload: {
    name: string;
    examTrack: string;
    description: string;
    firstResource?: NewSpaceResourceInput;
    noteToCopy?: StudyNote;
  }) => void;
  /** Used when mode === 'add-resource'. */
  onAddResource?: (resource: NewSpaceResourceInput) => void;
  onShareNoteCopy?: (note: StudyNote) => void;
  /** Subtle link to jump straight into the workspace tabs when space is empty. */
  onSkipToWorkspace?: () => void;
}

export function SpaceBlankCanvas({
  mode,
  spaceName: initialSpaceName = '',
  defaultTrack,
  notes,
  onCancel,
  onCreateSpaceWithResource,
  onAddResource,
  onShareNoteCopy,
  onSkipToWorkspace,
}: SpaceBlankCanvasProps) {
  const [name, setName] = useState(initialSpaceName);
  const [track, setTrack] = useState(defaultTrack);
  const [description, setDescription] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const [selectedTool, setSelectedTool] = useState<SpaceCreatorKind | null>(null);
  const [nameError, setNameError] = useState('');

  // Product fields
  const [productTitle, setProductTitle] = useState('');
  const [productType, setProductType] = useState<string>('Study Pack');
  const [productPrice, setProductPrice] = useState('Free');
  const [productSubject, setProductSubject] = useState('');
  const [productSummary, setProductSummary] = useState('');
  const [productBody, setProductBody] = useState('');

  // Note fields
  const [noteSubMode, setNoteSubMode] = useState<'write' | 'copy'>('write');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState(notes[0]?.id || '');

  // Video fields
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoSubject, setVideoSubject] = useState('');
  const [videoSummary, setVideoSummary] = useState('');

  // Link fields
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkSubject, setLinkSubject] = useState('');
  const [linkSummary, setLinkSummary] = useState('');

  const videoEmbedUrl = useMemo(() => getYouTubeEmbedUrl(videoUrl), [videoUrl]);

  const effectiveSpaceName =
    mode === 'create-space'
      ? name.trim() || 'Untitled Space'
      : initialSpaceName || 'your space';

  const resolveFinalName = () => {
    const trimmed = name.trim();
    if (trimmed) return trimmed;
    return 'New Global Space';
  };

  const finalize = (payload?: { resource?: NewSpaceResourceInput; noteToCopy?: StudyNote }) => {
    if (mode === 'create-space') {
      if (!onCreateSpaceWithResource) return;
      const finalName = name.trim() || resolveFinalName();
      setNameError('');
      onCreateSpaceWithResource({
        name: finalName,
        examTrack: track.trim() || defaultTrack,
        description:
          description.trim() ||
          'Open global space for shared products, notes, and video lessons.',
        firstResource: payload?.resource,
        noteToCopy: payload?.noteToCopy,
      });
      return;
    }

    if (payload?.noteToCopy && onShareNoteCopy) {
      onShareNoteCopy(payload.noteToCopy);
    } else if (payload?.resource && onAddResource) {
      onAddResource(payload.resource);
    }
    setSelectedTool(null);
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productTitle.trim()) return;
    finalize({
      resource: {
        title: productTitle.trim(),
        kind: 'product',
        subject: productSubject.trim() || track.trim() || 'General',
        summary:
          productSummary.trim() ||
          `${productType} · ${productPrice.trim() || 'Free'}`,
        content:
          productBody.trim() ||
          `### ${productTitle.trim()}\n\nType: **${productType}**  \nAccess: **${productPrice.trim() || 'Free'}**\n\n${productSummary.trim() || 'Add chapters, syllabus links, or study instructions here.'}`,
        productType,
        priceLabel: productPrice.trim() || 'Free',
      },
    });
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteSubMode === 'copy') {
      const target = notes.find((n) => n.id === selectedNoteId);
      if (!target) return;
      finalize({ noteToCopy: target });
      return;
    }
    if (!noteTitle.trim()) return;
    const body = noteContent.trim();
    finalize({
      resource: {
        title: noteTitle.trim(),
        kind: 'note',
        subject: noteSubject.trim() || track.trim() || 'General',
        summary:
          body.replace(/[#*`>]/g, '').slice(0, 130) +
          (body.length > 130 ? '…' : '') || 'Space note created directly in workspace.',
        content: body || `# ${noteTitle.trim()}\n\nStart writing your study notes here.`,
      },
    });
  };

  const handleSubmitVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) return;
    finalize({
      resource: {
        title: videoTitle.trim(),
        kind: 'video',
        subject: videoSubject.trim() || track.trim() || 'General',
        summary:
          videoSummary.trim() ||
          `Video lesson${videoDuration.trim() ? ` · ${videoDuration.trim()}` : ''}`,
        url: videoUrl.trim(),
        durationLabel: videoDuration.trim() || undefined,
      },
    });
  };

  const handleSubmitLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle.trim() || !linkUrl.trim()) return;
    finalize({
      resource: {
        title: linkTitle.trim(),
        kind: 'link',
        subject: linkSubject.trim() || track.trim() || 'General',
        summary: linkSummary.trim() || `Reference link (${linkSubject.trim() || 'General'}).`,
        url: linkUrl.trim(),
      },
    });
  };

  const cards: Array<{
    id: SpaceCreatorKind;
    title: string;
    description: string;
    icon: typeof Package;
    accentBg: string;
    accentText: string;
  }> = [
    {
      id: 'product',
      title: 'New Product',
      description: 'Create a study pack, course, formula sheet, e-book, or test series.',
      icon: Package,
      accentBg: 'bg-[var(--brand-violet-soft)]',
      accentText: 'text-[var(--brand-violet)]',
    },
    {
      id: 'note',
      title: 'Notes',
      description: 'Write a new Markdown note right here or attach one from your Notes.',
      icon: FileText,
      accentBg: 'bg-[var(--accent-soft)]',
      accentText: 'text-[var(--accent)]',
    },
    {
      id: 'video',
      title: 'Video Content',
      description: 'Add a YouTube lecture or video lesson with built-in preview player.',
      icon: PlayCircle,
      accentBg: 'bg-[#16c0a4]/12',
      accentText: 'text-[#0d9488] dark:text-[#24d4b7]',
    },
  ];

  return (
    <div className="min-h-[calc(100dvh-54px)] w-full bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-4xl flex-col px-4 py-6 sm:px-8 sm:py-10 space-y-8">
        {/* Top clean controls row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}
        </div>

        {/* Inline blank-canvas Space Title & subtle details */}
        {mode === 'create-space' ? (
          <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
              <Globe2 className="h-3.5 w-3.5 text-[#0d9488]" />
              <span>Global World · Open to all students</span>
            </div>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="Name your global space…"
              className="w-full bg-transparent font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--text-onyx)] placeholder:text-[var(--border-fog)] focus:outline-none"
            />
            {nameError && <p className="text-xs font-medium text-red-600">{nameError}</p>}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <input
                type="text"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                placeholder="Subject or exam track"
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowDetails((d) => !d)}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showDetails ? 'Hide description' : '+ Add short description'}
              </button>
            </div>

            {showDetails && (
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this space for?"
                className="mt-2 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            )}
          </div>
        ) : (
          <div className="space-y-1 text-center pt-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              <Globe2 className="h-3.5 w-3.5" />
              <span>Global Space</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-onyx)]">
              {effectiveSpaceName}
            </h2>
          </div>
        )}

        {/* Primary blank screen prompt OR active creator form */}
        {selectedTool === null ? (
          <div className="space-y-6">
            <div className={mode === 'add-resource' ? 'text-center space-y-1' : 'space-y-1'}>
              <h3 className="font-display text-xl font-bold text-[var(--text-onyx)]">
                What would you like to create{mode === 'create-space' ? ' first' : ''}?
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Start your blank space by creating a new product, writing notes, or adding video content.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedTool(card.id)}
                    className="group flex flex-col items-start gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-left transition-all hover:border-[var(--accent)] hover:shadow-sm active:scale-[0.99] cursor-pointer"
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accentBg} ${card.accentText}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-display text-base font-bold text-[var(--text-onyx)]">
                        {card.title}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {card.description}
                      </p>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTool('link')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Or add a web link resource</span>
              </button>

              {mode === 'create-space' ? (
                <button
                  type="button"
                  onClick={() => finalize()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  <span>Create empty space</span>
                </button>
              ) : onSkipToWorkspace ? (
                <button
                  type="button"
                  onClick={onSkipToWorkspace}
                  className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Skip to workspace tabs
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedTool(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Choose another content type"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h3 className="font-display text-lg font-bold text-[var(--text-onyx)]">
                  {selectedTool === 'product'
                    ? 'Create new product'
                    : selectedTool === 'note'
                    ? 'Add notes'
                    : selectedTool === 'video'
                    ? 'Add video content'
                    : 'Add resource link'}
                </h3>
              </div>
            </div>

            {selectedTool === 'product' && (
              <form onSubmit={handleSubmitProduct} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Product title
                  </label>
                  <input
                    autoFocus
                    required
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    placeholder="e.g., DBMS Complete Exam Crash Pack"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Product type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setProductType(t)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          productType === t
                            ? 'bg-[var(--brand-violet)] text-white'
                            : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">
                      Subject
                    </label>
                    <input
                      value={productSubject}
                      onChange={(e) => setProductSubject(e.target.value)}
                      placeholder="e.g., DBMS"
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">
                      Access / Price tag
                    </label>
                    <input
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      placeholder="Free or ₹149"
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Short summary
                  </label>
                  <input
                    value={productSummary}
                    onChange={(e) => setProductSummary(e.target.value)}
                    placeholder="What students get inside this product…"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Content / Syllabus outline (Markdown)
                  </label>
                  <textarea
                    rows={5}
                    value={productBody}
                    onChange={(e) => setProductBody(e.target.value)}
                    placeholder="## Modules Included&#10;- Unit 1: Foundations&#10;- Unit 2: Solved Examples"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTool(null)}
                    className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{mode === 'create-space' ? 'Create space & product' : 'Save product'}</span>
                  </button>
                </div>
              </form>
            )}

            {selectedTool === 'note' && (
              <form onSubmit={handleSubmitNote} className="space-y-4">
                <div className="inline-flex rounded-full bg-[var(--bg-surface-muted)] p-1">
                  <button
                    type="button"
                    onClick={() => setNoteSubMode('write')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      noteSubMode === 'write'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Write new note
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoteSubMode('copy')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      noteSubMode === 'copy'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Copy from my Notes
                  </button>
                </div>

                {noteSubMode === 'copy' ? (
                  <div className="space-y-3">
                    {notes.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        You don&apos;t have saved notes yet. Switch to &ldquo;Write new note&rdquo; above.
                      </p>
                    ) : (
                      <select
                        value={selectedNoteId}
                        onChange={(e) => setSelectedNoteId(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                      >
                        {notes.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.title} ({n.subject})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        autoFocus
                        required
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        placeholder="Note title"
                        className="sm:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <input
                        value={noteSubject}
                        onChange={(e) => setNoteSubject(e.target.value)}
                        placeholder="Subject"
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={7}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Write your notes using plain text or Markdown…"
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTool(null)}
                    className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={noteSubMode === 'copy' && notes.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{mode === 'create-space' ? 'Create space & note' : 'Save note'}</span>
                  </button>
                </div>
              </form>
            )}

            {selectedTool === 'video' && (
              <form onSubmit={handleSubmitVideo} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Video title
                  </label>
                  <input
                    autoFocus
                    required
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="e.g., BCNF Decomposition Explained in 15 Minutes"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Video URL (YouTube or direct link)
                  </label>
                  <input
                    required
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                {videoEmbedUrl && (
                  <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-black aspect-video">
                    <iframe
                      src={videoEmbedUrl}
                      title="Video preview"
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">
                      Subject
                    </label>
                    <input
                      value={videoSubject}
                      onChange={(e) => setVideoSubject(e.target.value)}
                      placeholder="e.g., DBMS"
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">
                      Duration (optional)
                    </label>
                    <input
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(e.target.value)}
                      placeholder="e.g., 18 min"
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-primary)]">
                    Key takeaways / summary (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={videoSummary}
                    onChange={(e) => setVideoSummary(e.target.value)}
                    placeholder="Timestamps or summary points to remember…"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTool(null)}
                    className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{mode === 'create-space' ? 'Create space & video' : 'Add video'}</span>
                  </button>
                </div>
              </form>
            )}

            {selectedTool === 'link' && (
              <form onSubmit={handleSubmitLink} className="space-y-4">
                <input
                  autoFocus
                  required
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="Resource title"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  required
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    value={linkSubject}
                    onChange={(e) => setLinkSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    value={linkSummary}
                    onChange={(e) => setLinkSummary(e.target.value)}
                    placeholder="Short note (optional)"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTool(null)}
                    className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{mode === 'create-space' ? 'Create space & link' : 'Add link'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
