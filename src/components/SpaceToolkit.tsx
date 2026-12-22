import { useRef, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Check,
  ClipboardCheck,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  SpaceAIMessage,
  SpacePYQItem,
  SpaceSyllabusItem,
  SpaceTaskItem,
  StudySpace,
} from '../types/studyorbit';
import { MarkdownContent } from './MarkdownContent';

interface SpaceToolkitProps {
  space: StudySpace;
  tab: 'syllabus' | 'ai-tutor' | 'pyq' | 'planner';
  authorName: string;
  onUpdateSpace: (updater: (space: StudySpace) => StudySpace) => void;
}

export function SpaceToolkit({
  space,
  tab,
  authorName,
  onUpdateSpace,
}: SpaceToolkitProps) {
  const scopeLabel = 'global space';

  // Syllabus state
  const [topicTitle, setTopicTitle] = useState('');
  const [topicSubject, setTopicSubject] = useState('');

  // Planner state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState('');
  const [taskDate, setTaskDate] = useState('');

  // PYQ state
  const [pyqYear, setPyqYear] = useState('2025');
  const [pyqSubject, setPyqSubject] = useState('');
  const [pyqQ, setPyqQ] = useState('');
  const [pyqA, setPyqA] = useState('');
  const [expandedPyq, setExpandedPyq] = useState<string | null>(null);

  // Space AI Tutor state
  const [aiInput, setAiInput] = useState('');
  const [aiStreaming, setAiStreaming] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  if (tab === 'syllabus') {
    const items: SpaceSyllabusItem[] = space.syllabusItems ?? [];
    const doneCount = items.filter((i) => i.completed).length;

    const addTopic = (e: React.FormEvent) => {
      e.preventDefault();
      if (!topicTitle.trim()) return;
      const next: SpaceSyllabusItem = {
        id: `ssyl-${Date.now()}`,
        title: topicTitle.trim(),
        subject: topicSubject.trim() || space.examTrack,
        completed: false,
        addedBy: authorName,
      };
      onUpdateSpace((s) => ({
        ...s,
        syllabusItems: [next, ...(s.syllabusItems ?? [])],
      }));
      setTopicTitle('');
    };

    return (
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
              Shared Syllabus ({doneCount}/{items.length} done)
            </h3>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Track topics together in this {scopeLabel}
          </span>
        </div>

        <form onSubmit={addTopic} className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/50 p-3">
          <input
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="Add a syllabus topic (e.g. Pumping Lemma)"
            className="flex-1 min-w-[200px] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-primary)]"
          />
          <input
            value={topicSubject}
            onChange={(e) => setTopicSubject(e.target.value)}
            placeholder="Subject"
            className="w-36 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>

        <div className="divide-y divide-[var(--border-hairline)]">
          {items.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No shared syllabus topics yet. Add the first unit above for your {scopeLabel}.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-surface-muted)]/50">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSpace((s) => ({
                      ...s,
                      syllabusItems: (s.syllabusItems ?? []).map((x) =>
                        x.id === item.id ? { ...x, completed: !x.completed } : x
                      ),
                    }))
                  }
                  className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
                    item.completed
                      ? 'border-[#00c07a] bg-[#00c07a] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {item.completed && <Check className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-semibold ${item.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {item.subject} · Added by {item.addedBy}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSpace((s) => ({
                      ...s,
                      syllabusItems: (s.syllabusItems ?? []).filter((x) => x.id !== item.id),
                    }))
                  }
                  className="p-1 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                  aria-label="Delete topic"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    );
  }

  if (tab === 'planner') {
    const items: SpaceTaskItem[] = space.sharedTasks ?? [];

    const addTask = (e: React.FormEvent) => {
      e.preventDefault();
      if (!taskTitle.trim()) return;
      const next: SpaceTaskItem = {
        id: `stask-${Date.now()}`,
        title: taskTitle.trim(),
        subject: taskSubject.trim() || space.examTrack,
        dueDate: taskDate || new Date().toISOString().slice(0, 10),
        completed: false,
        addedBy: authorName,
      };
      onUpdateSpace((s) => ({
        ...s,
        sharedTasks: [next, ...(s.sharedTasks ?? [])],
      }));
      setTaskTitle('');
    };

    return (
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
              Shared Planner ({items.filter((t) => !t.completed).length} open)
            </h3>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Daily targets for this {scopeLabel}
          </span>
        </div>

        <form onSubmit={addTask} className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/50 p-3">
          <input
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Add a shared study target..."
            className="flex-1 min-w-[190px] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-primary)]"
          />
          <input
            value={taskSubject}
            onChange={(e) => setTaskSubject(e.target.value)}
            placeholder="Subject"
            className="w-32 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          />
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>

        <div className="divide-y divide-[var(--border-hairline)]">
          {items.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No shared tasks yet. Schedule a revision goal above.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-surface-muted)]/50">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSpace((s) => ({
                      ...s,
                      sharedTasks: (s.sharedTasks ?? []).map((x) =>
                        x.id === item.id ? { ...x, completed: !x.completed } : x
                      ),
                    }))
                  }
                  className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
                    item.completed
                      ? 'border-[#00c07a] bg-[#00c07a] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {item.completed && <Check className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-semibold ${item.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {item.subject} · Due {item.dueDate} · By {item.addedBy}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSpace((s) => ({
                      ...s,
                      sharedTasks: (s.sharedTasks ?? []).filter((x) => x.id !== item.id),
                    }))
                  }
                  className="p-1 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                  aria-label="Delete task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    );
  }

  if (tab === 'pyq') {
    const items: SpacePYQItem[] = space.pyqItems ?? [];

    const addPyq = (e: React.FormEvent) => {
      e.preventDefault();
      if (!pyqQ.trim()) return;
      const next: SpacePYQItem = {
        id: `spyq-${Date.now()}`,
        year: pyqYear.trim() || '2025',
        subject: pyqSubject.trim() || space.examTrack,
        question: pyqQ.trim(),
        answer: pyqA.trim() || 'Discuss solution in the space Chat tab.',
        addedBy: authorName,
      };
      onUpdateSpace((s) => ({
        ...s,
        pyqItems: [next, ...(s.pyqItems ?? [])],
      }));
      setPyqQ('');
      setPyqA('');
    };

    return (
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
              Shared PYQ &amp; Practice ({items.length})
            </h3>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Contribute questions &amp; verified solutions for this {scopeLabel}
          </span>
        </div>

        <form onSubmit={addPyq} className="space-y-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/50 p-3">
          <div className="flex flex-wrap gap-2">
            <input
              value={pyqYear}
              onChange={(e) => setPyqYear(e.target.value)}
              placeholder="Year"
              className="w-20 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
            />
            <input
              value={pyqSubject}
              onChange={(e) => setPyqSubject(e.target.value)}
              placeholder="Subject"
              className="w-36 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              value={pyqQ}
              onChange={(e) => setPyqQ(e.target.value)}
              placeholder="Previous-year or practice question..."
              className="flex-1 min-w-[200px] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={pyqA}
              onChange={(e) => setPyqA(e.target.value)}
              placeholder="Short answer / solution hint (optional)"
              className="flex-1 min-w-[200px] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Share question</span>
            </button>
          </div>
        </form>

        <div className="divide-y divide-[var(--border-hairline)]">
          {items.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No shared PYQs yet. Post an important question above for everyone in this {scopeLabel}.
            </p>
          ) : (
            items.map((item) => {
              const open = expandedPyq === item.id;
              return (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="mono-label text-[var(--text-muted)]">
                        {item.year} · {item.subject} · By {item.addedBy}
                      </div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{item.question}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedPyq(open ? null : item.id)}
                      className="shrink-0 rounded-full border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {open ? 'Hide' : 'Answer'}
                    </button>
                  </div>
                  {open && (
                    <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    );
  }

  // Space-scoped AI Tutor tab
  const thread: SpaceAIMessage[] = space.aiThread ?? [];

  const handleAskSpaceAI = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = aiInput.trim();
    if (!text || aiStreaming) return;
    setAiInput('');

    const userMsg: SpaceAIMessage = { id: `sai-u-${Date.now()}`, role: 'user', content: text };
    const assistantId = `sai-a-${Date.now() + 1}`;
    const placeholder: SpaceAIMessage = { id: assistantId, role: 'assistant', content: '' };
    const base = [...thread, userMsg];

    onUpdateSpace((s) => ({ ...s, aiThread: [...base, placeholder] }));
    setAiStreaming(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'gemini',
          examTrack: `${space.name} (${space.examTrack})`,
          contextText: `Shared ${scopeLabel}: ${space.description}`,
          messages: base.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'AI Tutor unavailable.' }));
        onUpdateSpace((s) => ({
          ...s,
          aiThread: [...base, { ...placeholder, content: err.error || 'AI Tutor unavailable.' }],
        }));
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      let buf = '';
      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload) continue;
            try {
              const ev = JSON.parse(payload) as { delta?: string; error?: string };
              if (ev.delta) {
                acc += ev.delta;
                onUpdateSpace((s) => ({
                  ...s,
                  aiThread: [...base, { ...placeholder, content: acc }],
                }));
              }
            } catch {
              // ignore
            }
          }
        }
      }
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      onUpdateSpace((s) => ({
        ...s,
        aiThread: [...base, { ...placeholder, content: 'Connection error. Please try again.' }],
      }));
    } finally {
      setAiStreaming(false);
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden h-[500px]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--brand-violet)]" />
          <span className="font-display text-sm font-bold text-[var(--text-onyx)]">
            {space.name} AI Tutor
          </span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">
          Scoped to {space.examTrack}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {thread.length === 0 ? (
          <div className="py-10 text-center space-y-1.5">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Ask a doubt for your {scopeLabel}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Answers stay tailored to {space.examTrack} and saved right inside this space.
            </p>
          </div>
        ) : (
          thread.map((msg) => (
            <div key={msg.id} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              {msg.role === 'user' ? (
                <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[var(--navy)] px-3.5 py-2 text-xs text-[var(--navy-ink)]">
                  {msg.content}
                </div>
              ) : (
                <div className="max-w-[92%] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 p-3.5">
                  {msg.content ? (
                    <MarkdownContent content={msg.content} className="text-xs" />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Thinking…</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={(e) => void handleAskSpaceAI(e)} className="flex items-center gap-2 border-t border-[var(--border-hairline)] p-3">
        <input
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          placeholder={`Ask ${space.examTrack} doubt...`}
          className="flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-4 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <button
          type="submit"
          disabled={!aiInput.trim() || aiStreaming}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--navy)] text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          aria-label="Send question"
        >
          {aiStreaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        </button>
      </form>
    </section>
  );
}
