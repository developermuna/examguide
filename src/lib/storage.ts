import type { WorkspaceState } from '../types/studyorbit';
import { createInitialWorkspace } from '../data/seed';
import {
  BPUT_5TH_SEM_CONV_ID,
  BPUT_5TH_SEM_SPACE_ID,
  createBput5thSemConversation,
  createBput5thSemMessages,
  createBput5thSemSpace,
} from '../data/bput5thSemSpace';

export const STORAGE_KEY = 'examguid-workspace-v1';
const LEGACY_STORAGE_KEY = 'studyorbit-workspace-v1';

function normalizeWorkspace(parsed: Partial<WorkspaceState>): WorkspaceState {
  const base = createInitialWorkspace();
  return {
    ...base,
    ...parsed,
    theme:
      parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
        ? parsed.theme
        : base.theme,
    profile: (() => {
      const merged = { ...base.profile, ...(parsed.profile || {}), plan: 'free' as const };
      if (merged.displayName === 'Ananya Mohanty') {
        return {
          ...merged,
          displayName: 'Monu Kumar',
          username: merged.username === 'ananya.cse26' ? 'monu.kumar' : merged.username,
          email: merged.email === 'ananya.mohanty@example.edu' ? 'monu.kumar@example.edu' : merged.email,
        };
      }
      return merged;
    })(),
    syllabi: Array.isArray(parsed.syllabi) ? parsed.syllabi : base.syllabi,
    notes: Array.isArray(parsed.notes)
      ? parsed.notes
          .filter((n) => n && typeof n === 'object')
          .map((n) => ({
            ...n,
            title: String(n.title || 'Untitled note'),
            subject: String(n.subject || 'General'),
            content: String(n.content || ''),
            updatedAt: String(n.updatedAt || new Date().toISOString()),
          }))
      : base.notes,
    aiConversations: Array.isArray(parsed.aiConversations)
      ? parsed.aiConversations
          .filter((c) => c && typeof c === 'object')
          .map((c) => ({
            ...c,
            title: String(c.title || 'New study chat'),
            provider: c.provider === 'openai' ? 'openai' : 'gemini',
            createdAt: String(c.createdAt || new Date().toISOString()),
            updatedAt: String(c.updatedAt || new Date().toISOString()),
            messages: Array.isArray(c.messages) ? c.messages : [],
          }))
      : base.aiConversations,
    quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : base.quizzes,
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : base.attempts,
    pyqs: Array.isArray(parsed.pyqs) ? parsed.pyqs : base.pyqs,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
    examDates: Array.isArray(parsed.examDates)
      ? parsed.examDates
          .filter((e) => e && typeof e === 'object')
          .map((e) => ({
            ...e,
            subject: String(e.subject || 'Exam'),
            date: String(e.date || ''),
          }))
      : base.examDates,
    examTimetableTitle:
      typeof parsed.examTimetableTitle === 'string' && parsed.examTimetableTitle.trim()
        ? parsed.examTimetableTitle
        : base.examTimetableTitle,
    examTimetable:
      Array.isArray(parsed.examTimetable) && parsed.examTimetable.length > 0
        ? parsed.examTimetable
            .filter((e) => e && typeof e === 'object')
            .map((e, i) => ({
              id: String(e.id || `tt-${i}`),
              subject: String(e.subject || 'Subject'),
              date: String(e.date || ''),
              time: String(e.time || ''),
            }))
        : base.examTimetable,
    peers: Array.isArray(parsed.peers) ? parsed.peers : base.peers,
    conversations: (() => {
      const filtered = Array.isArray(parsed.conversations)
        ? parsed.conversations
            .filter(
              (c) =>
                c &&
                typeof c === 'object' &&
                c.id !== 'conv-prv-dbms' &&
                c.id !== 'conv-com-bput' &&
                c.id !== 'conv-com-jee' &&
                c.id !== 'conv-com-neet' &&
                c.id !== 'conv-com-upsc'
            )
            .map((c) => {
              const rawKind = (c as { kind?: string }).kind;
              return {
                ...c,
                kind: (rawKind === 'direct' ? 'direct' : 'community') as 'direct' | 'community',
                title: String(c.title || 'Chat'),
                subtitle: String(c.subtitle || ''),
                lastMessagePreview: String(c.lastMessagePreview || ''),
                lastMessageAt: String(c.lastMessageAt || new Date().toISOString()),
              };
            })
        : base.conversations;
      if (!filtered.some((c) => c.id === BPUT_5TH_SEM_CONV_ID)) {
        return [createBput5thSemConversation(), ...filtered];
      }
      return filtered;
    })(),
    messages: (() => {
      const baseMsgs =
        parsed.messages && typeof parsed.messages === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.messages)
                .filter(
                  ([k]) =>
                    k !== 'conv-prv-dbms' &&
                    k !== 'conv-com-bput' &&
                    k !== 'conv-com-jee' &&
                    k !== 'conv-com-neet' &&
                    k !== 'conv-com-upsc'
                )
                .map(([k, v]) => [k, Array.isArray(v) ? v : []])
            )
          : base.messages;
      if (!baseMsgs[BPUT_5TH_SEM_CONV_ID] || baseMsgs[BPUT_5TH_SEM_CONV_ID].length === 0) {
        return { ...baseMsgs, [BPUT_5TH_SEM_CONV_ID]: createBput5thSemMessages() };
      }
      return baseMsgs;
    })(),
    spaces: (() => {
      const defaultSpace = createBput5thSemSpace();
      const filtered = Array.isArray(parsed.spaces)
        ? parsed.spaces
            .filter(
              (s) =>
                s &&
                typeof s === 'object' &&
                s.id !== 'prv-bput-dbms' &&
                s.id !== 'com-bput-cse' &&
                s.id !== 'com-jee' &&
                s.id !== 'com-neet' &&
                s.id !== 'com-upsc'
            )
            .map((s) => {
              if (s.id === BPUT_5TH_SEM_SPACE_ID) {
                return {
                  ...defaultSpace,
                  ...s,
                  kind: 'community' as const,
                  syllabusPdfUrl: s.syllabusPdfUrl || defaultSpace.syllabusPdfUrl,
                  syllabusModules:
                    Array.isArray(s.syllabusModules) && s.syllabusModules.length > 0
                      ? s.syllabusModules
                      : defaultSpace.syllabusModules,
                  fullNotes: (() => {
                    const defaultNotes = defaultSpace.fullNotes ?? [];
                    if (!Array.isArray(s.fullNotes) || s.fullNotes.length === 0) {
                      return defaultNotes;
                    }
                    const defaultById = new Map(defaultNotes.map((n) => [n.id, n]));
                    const existingIds = new Set<string>();
                    const merged = s.fullNotes.map((n) => {
                      existingIds.add(n.id);
                      const upgraded = defaultById.get(n.id);
                      if (upgraded && n.content.length < 3000) {
                        return upgraded;
                      }
                      return n;
                    });
                    const missing = defaultNotes.filter((n) => !existingIds.has(n.id));
                    return missing.length > 0 ? [...missing, ...merged] : merged;
                  })(),
                  quizzes: (() => {
                    const defaultQuizzes = defaultSpace.quizzes ?? [];
                    if (!Array.isArray(s.quizzes) || s.quizzes.length < defaultQuizzes.length) {
                      return defaultQuizzes;
                    }
                    const existingIds = new Set(s.quizzes.map((q) => q.id));
                    const missing = defaultQuizzes.filter((q) => !existingIds.has(q.id));
                    return missing.length > 0 ? [...defaultQuizzes, ...s.quizzes.filter((q) => !defaultQuizzes.some((d) => d.id === q.id))] : s.quizzes;
                  })(),
                  pyqItems: (() => {
                    const defaultPyqs = defaultSpace.pyqItems ?? [];
                    if (!Array.isArray(s.pyqItems) || s.pyqItems.length === 0) {
                      return defaultPyqs;
                    }
                    const defaultById = new Map(defaultPyqs.map((p) => [p.id, p]));
                    const existingIds = new Set<string>();
                    const merged = s.pyqItems.map((p) => {
                      existingIds.add(p.id);
                      const upgraded = defaultById.get(p.id);
                      if (upgraded && (upgraded.answer.length > p.answer.length + 120 || p.answer.includes('Exam Writing Blueprint:'))) {
                        return upgraded;
                      }
                      return p;
                    });
                    const missing = defaultPyqs.filter((p) => !existingIds.has(p.id));
                    return missing.length > 0 ? [...missing, ...merged] : merged;
                  })(),
                  resources: (() => {
                    const defaultRes = defaultSpace.resources ?? [];
                    if (!Array.isArray(s.resources) || s.resources.length === 0) {
                      return defaultRes;
                    }
                    const defaultById = new Map(defaultRes.map((r) => [r.id, r]));
                    const existingIds = new Set<string>();
                    const merged = s.resources.map((r) => {
                      existingIds.add(r.id);
                      const upgraded = defaultById.get(r.id);
                      if (upgraded && upgraded.kind === 'video' && (!r.durationLabel?.includes('Mod') || r.durationLabel.includes('Lecture'))) {
                        return { ...r, title: upgraded.title, durationLabel: upgraded.durationLabel, summary: upgraded.summary, url: upgraded.url };
                      }
                      return r;
                    });
                    const missing = defaultRes.filter((r) => !existingIds.has(r.id));
                    return missing.length > 0 ? [...merged, ...missing] : merged;
                  })(),
                };
              }
              return {
                ...s,
                kind: 'community' as const,
              };
            })
        : base.spaces;
      if (!filtered.some((s) => s.id === BPUT_5TH_SEM_SPACE_ID)) {
        return [defaultSpace, ...filtered];
      }
      return filtered;
    })(),
    blockedUserIds: Array.isArray(parsed.blockedUserIds) ? parsed.blockedUserIds : [],
    reports: Array.isArray(parsed.reports) ? parsed.reports : [],
    adsEnabled: typeof parsed.adsEnabled === 'boolean' ? parsed.adsEnabled : base.adsEnabled,
    adFreeUntil: typeof parsed.adFreeUntil === 'string' ? parsed.adFreeUntil : undefined,
  };
}

export function loadWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return createInitialWorkspace();
    }
    const normalized = normalizeWorkspace(parsed);
    if (!localStorage.getItem(STORAGE_KEY)) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignore storage quota issues during migration
      }
    }
    return normalized;
  } catch {
    return createInitialWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspaceStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function exportWorkspaceJson(state: WorkspaceState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateTag = new Date().toISOString().slice(0, 10);
  a.download = `examguid-backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedWorkspace(jsonText: string): WorkspaceState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<WorkspaceState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.notes)) {
      return null;
    }
    return normalizeWorkspace(parsed);
  } catch {
    return null;
  }
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'EG';
}
