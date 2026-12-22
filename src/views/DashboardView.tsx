import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  FileText,
  Globe2,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AdMobBanner, SAMPLE_CREATIVES } from '../components/AdMobSlot';
import { ExamTimetableModal } from '../components/ExamTimetableModal';
import { daysUntil, formatRelativeTime } from '../lib/storage';
import type { ExamTimetableEntry, RouteView, WorkspaceState } from '../types/studyorbit';

interface DashboardViewProps {
  workspace: WorkspaceState;
  showAds: boolean;
  onNavigate: (route: RouteView) => void;
  onToggleTask: (taskId: string) => void;
  onOpenNote: (noteId: string) => void;
  onOpenSpace: (spaceId: string) => void;
  onSaveExamTimetable: (title: string, entries: ExamTimetableEntry[]) => void;
  onDeleteExamTimetableEntry: (id: string) => void;
  onTriggerRewardedAd: () => void;
}

function formatExamDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}

function formatExamTime(time: string): string {
  if (!time) return '—';
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return time;
  const h = Number(match[1]);
  const m = match[2];
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}

export function DashboardView({
  workspace,
  showAds,
  onNavigate,
  onToggleTask,
  onOpenNote,
  onSaveExamTimetable,
  onDeleteExamTimetableEntry,
  onTriggerRewardedAd,
}: DashboardViewProps) {
  const { profile, syllabi, notes, tasks, examDates, attempts, spaces } = workspace;
  const timetableEntries = workspace.examTimetable ?? [];
  const timetableTitle = workspace.examTimetableTitle || 'Exam Timetable';
  const [timetableModalOpen, setTimetableModalOpen] = useState(false);
  const timetableSectionRef = useRef<HTMLElement | null>(null);

  const firstName = profile.displayName.split(' ')[0] || 'Student';
  const allTopics = syllabi.flatMap((s) => s.modules.flatMap((m) => m.topics));
  const doneTopics = allTopics.filter((t) => t.completed).length;
  const topicPct = allTopics.length ? Math.round((doneTopics / allTopics.length) * 100) : 0;

  const openTasks = tasks.filter((t) => !t.completed);
  const nextExam = [...examDates].sort((a, b) => (a.date || '').localeCompare(b.date || ''))[0];
  const daysToTarget = nextExam
    ? daysUntil(nextExam.date)
    : daysUntil(profile.targetExamDate);

  const avgScore = attempts.length
    ? Math.round(
        (attempts.reduce((sum, a) => sum + (a.total > 0 ? a.score / a.total : 0), 0) /
          attempts.length) *
          100
      )
    : null;

  const globalCount = spaces.filter((s) => s.kind === 'community').length;

  const sortedTimetable = [...timetableEntries].sort((a, b) => {
    const byDate = (a.date || '').localeCompare(b.date || '');
    return byDate !== 0 ? byDate : (a.time || '').localeCompare(b.time || '');
  });

  const handleExamTimetableClick = () => {
    if (timetableEntries.length === 0) {
      setTimetableModalOpen(true);
    } else {
      timetableSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      {/* Clean minimal header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <span className="mono-label text-[var(--text-muted)]">
            {profile.examTrackLabel}
          </span>
          <h2 className="font-display text-3xl sm:text-[42px] font-semibold tracking-[-0.04em] text-[var(--text-onyx)] leading-[1.08]">
            Hi, {firstName}. Ready to study?
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Add syllabus</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-tutor')}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-4 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>AI Tutor</span>
          </button>

          <button
            type="button"
            onClick={handleExamTimetableClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface-muted)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--border-hairline)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Exam timetable</span>
          </button>
        </div>
      </section>

      {/* Compact monochrome Exam Timetable card */}
      <section
        ref={timetableSectionRef}
        id="exam-timetable"
        className="scroll-mt-20 ui-card overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--text-primary)]" strokeWidth={1.75} />
            <h3 className="truncate font-display text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-onyx)]">
              {timetableTitle}
            </h3>
            {sortedTimetable.length > 0 && (
              <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums">
                {sortedTimetable.length}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTimetableModalOpen(true)}
            className="inline-flex h-7 items-center gap-1 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {sortedTimetable.length > 0 ? (
              <>
                <Pencil className="h-3 w-3" strokeWidth={1.75} />
                <span>Edit</span>
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" strokeWidth={1.75} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>

        {sortedTimetable.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-[13px] text-[var(--text-secondary)]">
            <span>No exam dates pinned yet. Add subjects, dates, and times.</span>
            <button
              type="button"
              onClick={() => setTimetableModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-3.5 py-1.5 text-[12px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>Create timetable</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
                  <th className="px-4 py-2.5 mono-label text-[10px] font-semibold text-[var(--text-muted)] sm:px-5">
                    #
                  </th>
                  <th className="px-3 py-2.5 mono-label text-[10px] font-semibold text-[var(--text-muted)]">
                    Subject
                  </th>
                  <th className="px-3 py-2.5 mono-label text-[10px] font-semibold text-[var(--text-muted)]">
                    Date
                  </th>
                  <th className="px-3 py-2.5 mono-label text-[10px] font-semibold text-[var(--text-muted)]">
                    Time
                  </th>
                  <th className="px-3 py-2.5 mono-label text-[10px] font-semibold text-[var(--text-muted)]">
                    Status
                  </th>
                  <th className="px-4 py-2.5 text-right mono-label text-[10px] font-semibold text-[var(--text-muted)] sm:px-5">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {sortedTimetable.map((entry, idx) => {
                  const diff = daysUntil(entry.date);
                  const badge =
                    diff < 0
                      ? { label: 'Done', cls: 'bg-[#f5f5f5] dark:bg-[#262626] text-[#737373] dark:text-[#a3a3a3]' }
                      : diff === 0
                      ? { label: 'Today', cls: 'bg-[#e7000b] text-white' }
                      : diff <= 2
                      ? { label: `${diff}d left`, cls: 'bg-[#171717] dark:bg-[#fafafa] text-[#fafafa] dark:text-[#0a0a0a]' }
                      : { label: `${diff}d left`, cls: 'bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa]' };

                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-[var(--bg-surface-muted)]/60"
                    >
                      <td className="px-4 py-3 font-mono text-[11.5px] text-[var(--text-muted)] tabular-nums sm:px-5">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-display text-[13.5px] font-semibold text-[var(--text-onyx)]">
                          {entry.subject}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[12px] text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                        {formatExamDate(entry.date)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[12px] text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                        {formatExamTime(entry.time)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-[18px] px-2.5 py-0.5 text-[10.5px] font-medium leading-tight tabular-nums ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right sm:px-5">
                        <button
                          type="button"
                          onClick={() => onDeleteExamTimetableEntry(entry.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[#e7000b]/10 hover:text-[#e7000b] transition-colors cursor-pointer"
                          title={`Remove ${entry.subject}`}
                          aria-label={`Remove ${entry.subject}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Two Worlds quick entry */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('syllabus')}
          className="group ui-card flex items-start gap-3 p-5 text-left hover:bg-[var(--bg-surface-alt)] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
            <Lock className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[var(--text-onyx)]">Private World</div>
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)] sm:truncate">
              Personal syllabus, notes &amp; PYQ
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('communities')}
          className="group ui-card flex items-start gap-3 p-5 text-left hover:bg-[var(--bg-surface-alt)] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
            <Globe2 className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[var(--text-onyx)]">Global Space</div>
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)] sm:truncate">
              {globalCount === 0
                ? 'Open an empty space to create & share'
                : `${globalCount} open all-India exam ${globalCount === 1 ? 'space' : 'spaces'}`}
            </p>
          </div>
        </button>
      </section>

      {/* Slim 4-metric overview strip */}
      <section className="ui-card grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)] overflow-hidden">
        <div className="px-5 py-4">
          <div className="mono-label text-[var(--text-muted)]">Syllabus</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[30px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)] tabular-nums leading-none">
              {topicPct}%
            </span>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {doneTopics}/{allTopics.length}
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="mono-label text-[var(--text-muted)]">Next Exam</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[30px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)] tabular-nums leading-none">
              {Math.max(daysToTarget, 0)}d
            </span>
            <span className="truncate text-[12px] text-[var(--text-muted)]">
              {nextExam ? nextExam.subject : 'Target'}
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="mono-label text-[var(--text-muted)]">Open Tasks</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[30px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)] tabular-nums leading-none">
              {openTasks.length}
            </span>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {notes.length} notes
            </span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="mono-label text-[var(--text-muted)]">Accuracy</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[30px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)] tabular-nums leading-none">
              {avgScore === null ? '—' : `${avgScore}%`}
            </span>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {attempts.length} {attempts.length === 1 ? 'quiz' : 'quizzes'}
            </span>
          </div>
        </div>
      </section>

      {/* Clean 2-column workspace focus */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="ui-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
            <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)]">
              Today&apos;s tasks
            </h3>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {tasks.length === 0 ? (
              <p className="p-5 text-[13px] text-[var(--text-muted)]">
                All clear. No open tasks right now.
              </p>
            ) : (
              tasks.slice(0, 4).map((task) => {
                const due = daysUntil(task.dueDate);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-[var(--bg-surface-muted)]/60 transition-colors cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        task.completed
                          ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafafa] dark:border-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {task.completed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate text-[13px] font-medium ${
                          task.completed
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {task.subject}
                      </div>
                    </div>
                    {!task.completed && due < 0 && (
                      <span className="status-pill bg-[#e7000b]/10 text-[#e7000b] !text-[10px]">
                        Due
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="ui-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
            <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)]">
              Recent notes
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-onyx)] cursor-pointer"
            >
              <span>All notes</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {notes.length === 0 ? (
              <p className="p-5 text-[13px] text-[var(--text-muted)]">
                No notes yet. Save one from Syllabus Studio or AI Tutor.
              </p>
            ) : (
              notes.slice(0, 4).map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => onOpenNote(note.id)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-[var(--bg-surface-muted)]/60 transition-colors cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {note.title}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {note.subject} · {formatRelativeTime(note.updatedAt)}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                </button>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Quiet AdMob banner keeping examguid 100% free */}
      {showAds && (
        <AdMobBanner
          variant="adaptive"
          creative={SAMPLE_CREATIVES[0]}
          onInspectAd={onTriggerRewardedAd}
        />
      )}

      {timetableModalOpen && (
        <ExamTimetableModal
          initialTitle={timetableTitle}
          initialEntries={sortedTimetable}
          onSave={(title, entries) => {
            onSaveExamTimetable(title, entries);
            window.setTimeout(() => {
              timetableSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 80);
          }}
          onClose={() => setTimetableModalOpen(false)}
        />
      )}
    </div>
  );
}
