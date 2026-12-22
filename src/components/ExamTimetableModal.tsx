import { useState } from 'react';
import { CalendarDays, Plus, Trash2, X } from 'lucide-react';
import type { ExamTimetableEntry } from '../types/studyorbit';

interface ExamTimetableModalProps {
  initialTitle: string;
  initialEntries: ExamTimetableEntry[];
  onSave: (title: string, entries: ExamTimetableEntry[]) => void;
  onClose: () => void;
}

function createEmptyRow(): ExamTimetableEntry {
  return {
    id: `tt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    subject: '',
    date: '',
    time: '09:30',
  };
}

export function ExamTimetableModal({
  initialTitle,
  initialEntries,
  onSave,
  onClose,
}: ExamTimetableModalProps) {
  const [title, setTitle] = useState(initialTitle || 'Exam Timetable');
  const [rows, setRows] = useState<ExamTimetableEntry[]>(
    initialEntries.length > 0 ? initialEntries.map((r) => ({ ...r })) : [createEmptyRow()]
  );
  const [error, setError] = useState<string | null>(null);

  const updateRow = (id: string, field: 'subject' | 'date' | 'time', value: string) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
    if (error) setError(null);
  };

  const addRow = () => {
    setRows((prev) => [...prev, createEmptyRow()]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((row) => row.id !== id)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = rows
      .map((r) => ({
        ...r,
        subject: r.subject.trim(),
        date: r.date.trim(),
        time: r.time.trim(),
      }))
      .filter((r) => r.subject || r.date);

    if (cleaned.length === 0) {
      setError('Add at least one exam subject, date, and time.');
      return;
    }

    const incomplete = cleaned.find((r) => !r.subject || !r.date || !r.time);
    if (incomplete) {
      setError('Please fill in subject, date, and time for every row.');
      return;
    }

    cleaned.sort((a, b) => {
      const byDate = a.date.localeCompare(b.date);
      return byDate !== 0 ? byDate : a.time.localeCompare(b.time);
    });

    onSave(title.trim() || 'Exam Timetable', cleaned);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Exam timetable setup"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[var(--text-onyx)] truncate">
                {initialEntries.length > 0 ? 'Edit exam timetable' : 'Set up exam timetable'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Enter your exam timetable name, subject, date, and time to pin it below the dashboard.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close timetable dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Exam timetable name
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. BPUT 5th Sem End-Sem 2026"
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </label>

            <div className="space-y-2.5">
              <div className="hidden sm:grid sm:grid-cols-[minmax(0,1.4fr)_150px_130px_36px] gap-2 px-1 mono-label text-[var(--text-muted)]">
                <span>Subject</span>
                <span>Date</span>
                <span>Time</span>
                <span />
              </div>

              {rows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_150px_130px_36px] gap-2 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 p-2.5 sm:p-2"
                >
                  <input
                    type="text"
                    value={row.subject}
                    onChange={(e) => updateRow(row.id, 'subject', e.target.value)}
                    placeholder="Subject name (e.g. DBMS)"
                    aria-label="Exam subject"
                    className="w-full min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => updateRow(row.id, 'date', e.target.value)}
                    aria-label="Exam date"
                    className="w-full min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="time"
                    value={row.time}
                    onChange={(e) => updateRow(row.id, 'time', e.target.value)}
                    aria-label="Exam time"
                    className="w-full min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length === 1}
                    className="flex h-9 w-9 items-center justify-center justify-self-end rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-red-600 disabled:opacity-35 cursor-pointer"
                    aria-label="Remove exam row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--border-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add another subject</span>
            </button>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {error}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/40 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
            >
              Save timetable
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
