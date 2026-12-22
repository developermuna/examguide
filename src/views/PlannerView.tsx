import { useState } from 'react';
import { Calendar, Check, Plus, Trash2 } from 'lucide-react';
import { daysUntil } from '../lib/storage';
import type { ExamDate, StudyTask, SyllabusRecord } from '../types/studyorbit';

interface PlannerViewProps {
  tasks: StudyTask[];
  examDates: ExamDate[];
  syllabi: SyllabusRecord[];
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddExamDate: (exam: Omit<ExamDate, 'id'>) => void;
  onDeleteExamDate: (id: string) => void;
}

export function PlannerView({
  tasks,
  examDates,
  syllabi,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddExamDate,
  onDeleteExamDate,
}: PlannerViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('DBMS');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [minutes, setMinutes] = useState(30);

  const [exSubject, setExSubject] = useState('');
  const [exCode, setExCode] = useState('');
  const [exDate, setExDate] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');

  const visibleTasks = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'open' ? !t.completed : t.completed
  );

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      subject: subject.trim() || 'General',
      dueDate,
      priority,
      completed: false,
      estimatedMinutes: Math.max(5, Number(minutes) || 30),
    });
    setTitle('');
  };

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exSubject.trim() || !exDate) return;
    onAddExamDate({
      subject: exSubject.trim(),
      courseCode: exCode.trim() || undefined,
      date: exDate,
    });
    setExSubject('');
    setExCode('');
    setExDate('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Study tasks */}
        <div className="lg:col-span-2 space-y-5">
          <form
            onSubmit={handleTaskSubmit}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">Add study task</h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Solve 2025 DBMS precedence graph question"
                className="sm:col-span-2 min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                  aria-label="Estimated minutes"
                  className="w-24 min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[var(--navy)] px-4 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add task</span>
                </button>
              </div>
            </div>
          </form>

          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-3">
              <span className="text-sm font-bold text-[var(--text-primary)]">
                Tasks ({visibleTasks.length})
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] p-0.5">
                {(['all', 'open', 'done'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFilter(k)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                      filter === k ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {visibleTasks.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--text-muted)]">No tasks in this view.</div>
              ) : (
                visibleTasks.map((task) => {
                  const due = daysUntil(task.dueDate);
                  return (
                    <div key={task.id} className="flex items-center gap-3 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer ${
                          task.completed
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                        aria-label={`Toggle ${task.title}`}
                      >
                        {task.completed && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className={`text-sm font-medium ${task.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                          {task.title}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] tabular-nums">
                          {task.subject} · {due < 0 ? `${Math.abs(due)}d overdue` : due === 0 ? 'Today' : `In ${due}d`} · {task.estimatedMinutes} min · {task.priority}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        aria-label="Delete task"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right column: Exam Dates + Syllabus Progress */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">Exam dates</h2>
            </div>

            <div className="space-y-2.5">
              {[...examDates]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((ex) => {
                  const left = daysUntil(ex.date);
                  return (
                    <div key={ex.id} className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">{ex.subject}</div>
                        <div className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                          {ex.courseCode ? `${ex.courseCode} · ` : ''}{ex.date} · {left >= 0 ? `${left}d left` : 'Completed'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteExamDate(ex.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        aria-label="Delete exam date"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
            </div>

            <form onSubmit={handleExamSubmit} className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
              <input
                value={exSubject}
                onChange={(e) => setExSubject(e.target.value)}
                placeholder="Subject name"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <input
                  value={exCode}
                  onChange={(e) => setExCode(e.target.value)}
                  placeholder="Code"
                  className="w-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                />
                <input
                  type="date"
                  value={exDate}
                  onChange={(e) => setExDate(e.target.value)}
                  className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                Add exam date
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">Topic progress</h2>
            {syllabi.map((s) => {
              const all = s.modules.flatMap((m) => m.topics);
              const done = all.filter((t) => t.completed).length;
              const pct = all.length ? Math.round((done / all.length) * 100) : 0;
              return (
                <div key={s.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-[var(--text-primary)]">{s.subjectName}</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      {done}/{all.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
