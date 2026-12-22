import { useMemo, useState } from 'react';
import { BookOpen, FileText, Globe2, MessageSquare, Search, X } from 'lucide-react';
import type { RouteView, WorkspaceState } from '../types/studyorbit';

interface SearchModalProps {
  workspace: WorkspaceState;
  onClose: () => void;
  onJump: (route: RouteView, targetId?: string) => void;
}

export function SearchModal({ workspace, onClose, onJump }: SearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: Array<{ id: string; label: string; meta: string; route: RouteView; targetId?: string; icon: typeof FileText }> = [];

    workspace.notes.forEach((n) => {
      if (!q || n.title.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        items.push({ id: `n-${n.id}`, label: n.title, meta: `Note · ${n.subject}`, route: 'notes', targetId: n.id, icon: FileText });
      }
    });
    workspace.syllabi.forEach((s) => {
      if (!q || s.subjectName.toLowerCase().includes(q) || (s.courseCode || '').toLowerCase().includes(q)) {
        items.push({ id: `s-${s.id}`, label: s.subjectName, meta: `Syllabus · ${s.courseCode || s.examTrackLabel}`, route: 'syllabus', icon: BookOpen });
      }
    });
    workspace.aiConversations.forEach((c) => {
      if (!q || c.title.toLowerCase().includes(q)) {
        items.push({ id: `ai-${c.id}`, label: c.title, meta: 'AI Tutor chat', route: 'ai-tutor', targetId: c.id, icon: MessageSquare });
      }
    });
    workspace.spaces.forEach((sp) => {
      if (!q || sp.name.toLowerCase().includes(q) || sp.description.toLowerCase().includes(q)) {
        items.push({
          id: `sp-${sp.id}`,
          label: sp.name,
          meta: `Global Space · ${sp.examTrack}`,
          route: 'communities',
          targetId: sp.id,
          icon: Globe2,
        });
      }
    });

    return items.slice(0, 12);
  }, [workspace, query]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, syllabi, AI chats, or global spaces..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer" aria-label="Close search">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {results.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-muted)]">No matching items found.</div>
          ) : (
            results.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onJump(item.route, item.targetId);
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[var(--text-primary)]">{item.label}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{item.meta}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
