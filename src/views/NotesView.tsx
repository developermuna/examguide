import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  FileText,
  PenLine,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { MarkdownContent } from '../components/MarkdownContent';
import { formatRelativeTime } from '../lib/storage';
import type { StudyNote, StudySpace } from '../types/studyorbit';

interface NotesViewProps {
  notes: StudyNote[];
  spaces: StudySpace[];
  selectedNoteId: string | null;
  onSelectNote: (id: string | null) => void;
  onCreateNote: (note: Omit<StudyNote, 'id' | 'updatedAt'>) => string;
  onUpdateNote: (note: StudyNote) => void;
  onDeleteNote: (id: string) => void;
  onShareNoteToSpace: (note: StudyNote, spaceId: string) => void;
}

export function NotesView({
  notes,
  spaces,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onShareNoteToSpace,
}: NotesViewProps) {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [previewMode, setPreviewMode] = useState<'write' | 'preview'>('preview');
  const [shareOpen, setShareOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'editor'>(selectedNoteId ? 'editor' : 'list');

  const subjects = useMemo(
    () => Array.from(new Set(notes.map((n) => n.subject))).sort(),
    [notes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((n) => (subjectFilter === 'all' ? true : n.subject === subjectFilter))
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.subject.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, query, subjectFilter]);

  const activeNote =
    notes.find((n) => n.id === selectedNoteId) ?? filtered[0] ?? null;

  const joinedSpaces = spaces.filter((s) => s.joined);

  const handleNew = () => {
    const id = onCreateNote({
      title: 'Untitled Study Note',
      subject: subjectFilter !== 'all' ? subjectFilter : 'DBMS',
      unit: 'Module 1',
      content: '## Key Points\n\n- Add concise definitions and exam reminders here.\n',
      source: 'personal',
      verified: true,
    });
    onSelectNote(id);
    setPreviewMode('write');
    setMobilePane('editor');
  };

  const notify = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  return (
    <div className="flex flex-col w-full h-[calc(100dvh-106px)] md:h-[calc(100dvh-54px)] bg-[var(--bg-canvas)]">
      {notice && (
        <div role="status" className="border-b border-[var(--accent)]/25 bg-[var(--accent-soft)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)]">
          {notice}
        </div>
      )}

      <div className="grid flex-1 min-h-0 grid-cols-1 md:grid-cols-[252px_minmax(0,1fr)] lg:grid-cols-[296px_minmax(0,1fr)]">
        {/* Left list column */}
        <aside
          className={`${
            mobilePane === 'list' ? 'flex' : 'hidden md:flex'
          } flex-col min-h-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 overflow-hidden`}
        >
          <div className="p-3 border-b border-[var(--border-hairline)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Notes ({filtered.length})
              </span>
              <button
                type="button"
                onClick={handleNew}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-3 py-1.5 text-[11px] font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New note</span>
              </button>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter notes by subject"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All subjects</option>
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
            {filtered.length === 0 ? (
              <div className="p-5 text-center text-xs text-[var(--text-muted)]">
                No notes match your filter.
              </div>
            ) : (
              filtered.map((note) => {
                const active = note.id === activeNote?.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      onSelectNote(note.id);
                      setMobilePane('editor');
                    }}
                    className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    <div className={`truncate text-sm font-semibold ${active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-primary)]'}`}>
                      {note.title || 'Untitled Note'}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {note.subject}
                      {note.unit ? ` · ${note.unit}` : ''} · {formatRelativeTime(note.updatedAt)}
                      {!note.verified ? ' · Verify' : ''}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Editor / viewer */}
        <section
          className={`${
            mobilePane === 'editor' ? 'flex' : 'hidden md:flex'
          } flex-col min-w-0 min-h-0 bg-[var(--bg-canvas)] overflow-hidden`}
        >
          {!activeNote ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center space-y-3">
              <FileText className="h-7 w-7 text-[var(--text-muted)]" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">Select or create a note</p>
              <button
                type="button"
                onClick={handleNew}
                className="rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
              >
                Create note
              </button>
            </div>
          ) : (
            <>
              <div className="border-b border-[var(--border-hairline)] p-3 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMobilePane('list')}
                      className="inline-flex md:hidden h-8 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                      aria-label="Back to notes list"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Notes</span>
                    </button>
                    <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('write')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        previewMode === 'write'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('preview')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        previewMode === 'preview'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNote({
                          ...activeNote,
                          verified: !activeNote.verified,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <Check className={`h-3.5 w-3.5 ${activeNote.verified ? 'text-[var(--accent)]' : ''}`} />
                      <span>{activeNote.verified ? 'Verified' : 'Mark verified'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNote(activeNote.id);
                        onSelectNote(null);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  value={activeNote.title}
                  onChange={(e) =>
                    onUpdateNote({ ...activeNote, title: e.target.value, updatedAt: new Date().toISOString() })
                  }
                  placeholder="Note title"
                  className="w-full bg-transparent font-display text-lg font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    value={activeNote.subject}
                    onChange={(e) =>
                      onUpdateNote({ ...activeNote, subject: e.target.value, updatedAt: new Date().toISOString() })
                    }
                    placeholder="Subject"
                    className="w-36 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  />
                  <input
                    value={activeNote.unit || ''}
                    onChange={(e) =>
                      onUpdateNote({ ...activeNote, unit: e.target.value, updatedAt: new Date().toISOString() })
                    }
                    placeholder="Unit / module"
                    className="w-32 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  />
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Source: {activeNote.source} · {activeNote.verified ? 'Student verified' : 'Pending verification'}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                {previewMode === 'write' ? (
                  <textarea
                    value={activeNote.content}
                    onChange={(e) =>
                      onUpdateNote({
                        ...activeNote,
                        content: e.target.value,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    placeholder="Write Markdown notes, formulas, tables, or revision checklists..."
                    className="h-full min-h-[340px] w-full resize-none bg-transparent font-mono text-[13px] leading-relaxed text-[var(--text-primary)] focus:outline-none"
                  />
                ) : (
                  <MarkdownContent content={activeNote.content} />
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Share copy to Group / Community modal */}
      {shareOpen && activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 pb-safe shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Share note copy to a space
              </h3>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                aria-label="Close share dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              A separate copy of <strong>{activeNote.title}</strong> will be added to the selected global space library.
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {joinedSpaces.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Join or create a global space first.</p>
              ) : (
                joinedSpaces.map((space) => (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => {
                      onShareNoteToSpace(activeNote, space.id);
                      setShareOpen(false);
                      notify(`Saved a copy to ${space.name}.`);
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-hairline)] px-3.5 py-2.5 text-left hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{space.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Global Space · {space.resources.length} items
                      </div>
                    </div>
                    <Share2 className="h-4 w-4 text-[var(--accent)]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
