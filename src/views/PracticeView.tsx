import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AdMobBanner } from '../components/AdMobSlot';
import { BPUT_LIBRARY_LINKS } from '../data/seed';
import { formatRelativeTime } from '../lib/storage';
import type { PYQEntry, QuizAttempt, QuizSet } from '../types/studyorbit';

interface PracticeViewProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  pyqs: PYQEntry[];
  showAds?: boolean;
  onOpenPlans?: () => void;
  onAddQuiz: (quiz: Omit<QuizSet, 'id'>) => QuizSet;
  onLogAttempt: (attempt: QuizAttempt) => void;
}

export function PracticeView({
  quizzes,
  attempts,
  pyqs,
  showAds = false,
  onOpenPlans,
  onAddQuiz,
  onLogAttempt,
}: PracticeViewProps) {
  const [tab, setTab] = useState<'quizzes' | 'mocks' | 'pyq'>('quizzes');
  const [activeQuiz, setActiveQuiz] = useState<{ quiz: QuizSet; type: 'quiz' | 'mock' } | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showInstantExp, setShowInstantExp] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [reviewAttempt, setReviewAttempt] = useState<QuizAttempt | null>(null);

  // AI Quiz generator state
  const [genSubject, setGenSubject] = useState('DBMS');
  const [genTopic, setGenTopic] = useState('Indexing, B+ Trees & ACID');
  const [genDifficulty, setGenDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // PYQ filters
  const [pyqSubject, setPyqSubject] = useState('all');
  const [pyqYear, setPyqYear] = useState('all');

  useEffect(() => {
    if (!activeQuiz || activeQuiz.type !== 'mock' || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [activeQuiz, secondsLeft]);

  const startSession = (quiz: QuizSet, type: 'quiz' | 'mock') => {
    setActiveQuiz({ quiz, type });
    setQIdx(0);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setShowInstantExp(false);
    setReviewAttempt(null);
    setStartedAt(Date.now());
    setSecondsLeft(quiz.durationMinutes * 60);
  };

  const finishSession = () => {
    if (!activeQuiz) return;
    const score = activeQuiz.quiz.questions.reduce(
      (sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      quizId: activeQuiz.quiz.id,
      quizTitle: activeQuiz.quiz.title,
      subject: activeQuiz.quiz.subject,
      type: activeQuiz.type,
      score,
      total: activeQuiz.quiz.questions.length,
      completedAt: new Date().toISOString(),
      answers: [...answers],
      questions: activeQuiz.quiz.questions,
      timeSpentSec: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
    };
    onLogAttempt(attempt);
    setActiveQuiz(null);
    setReviewAttempt(attempt);
  };

  const handleGenerateQuiz = async () => {
    setGenError(null);
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: genSubject,
          topic: genTopic,
          difficulty: genDifficulty,
          count: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data.error || 'Could not generate quiz.');
        return;
      }
      const created = onAddQuiz({
        title: data.title || `${genSubject} — ${genTopic}`,
        subject: genSubject,
        difficulty: genDifficulty,
        durationMinutes: Math.max(5, (data.questions?.length || 5) * 2),
        questions: data.questions || [],
        source: 'AI generated · Verify answers against syllabus',
      });
      startSession(created, 'quiz');
    } catch {
      setGenError('Network error while generating quiz. Please retry.');
    } finally {
      setGenerating(false);
    }
  };

  const pyqSubjects = useMemo(() => Array.from(new Set(pyqs.map((p) => p.subject))), [pyqs]);
  const pyqYears = useMemo(
    () => Array.from(new Set(pyqs.map((p) => p.year))).sort((a, b) => b - a),
    [pyqs]
  );

  const filteredPyqs = useMemo(
    () =>
      pyqs
        .filter((p) => (pyqSubject === 'all' ? true : p.subject === pyqSubject))
        .filter((p) => (pyqYear === 'all' ? true : String(p.year) === pyqYear)),
    [pyqs, pyqSubject, pyqYear]
  );

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Active Quiz / Mock Runner
  if (activeQuiz) {
    const q = activeQuiz.quiz.questions[qIdx];
    const picked = answers[qIdx];
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3.5">
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              {activeQuiz.type === 'mock' ? 'Timed mini mock' : 'Practice quiz'} · {activeQuiz.quiz.subject}
            </div>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {activeQuiz.quiz.title}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {activeQuiz.type === 'mock' && (
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--accent)] tabular-nums">
                <Clock className="h-4 w-4" />
                {formatTimer(secondsLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
            <span>Question {qIdx + 1} of {activeQuiz.quiz.questions.length}</span>
            <span>{q.topic}</span>
          </div>

          <p className="font-display text-lg font-semibold leading-snug text-[var(--text-primary)]">
            {q.question}
          </p>

          <div className="space-y-2.5">
            {q.options.map((opt, oi) => {
              const selected = picked === oi;
              const isCorrect = oi === q.correctIndex;
              const reveal = showInstantExp && activeQuiz.type === 'quiz';
              let borderClass = 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]';
              if (reveal && isCorrect) {
                borderClass = 'border-emerald-600 bg-emerald-500/10';
              } else if (reveal && selected && !isCorrect) {
                borderClass = 'border-red-500 bg-red-500/10';
              } else if (selected) {
                borderClass = 'border-[var(--accent)] bg-[var(--accent-soft)]';
              }

              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[qIdx] = oi;
                    setAnswers(next);
                    if (activeQuiz.type === 'quiz') setShowInstantExp(true);
                  }}
                  className={`flex w-full min-h-[46px] items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm text-[var(--text-primary)] transition-colors cursor-pointer ${borderClass}`}
                >
                  <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {showInstantExp && activeQuiz.type === 'quiz' && (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {picked === q.correctIndex ? 'Correct. ' : 'Explanation: '}
              </strong>
              {q.explanation}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              disabled={qIdx === 0}
              onClick={() => {
                setQIdx((i) => i - 1);
                setShowInstantExp(false);
              }}
              className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <div className="flex gap-1.5 flex-wrap">
              {activeQuiz.quiz.questions.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setQIdx(i);
                    setShowInstantExp(false);
                  }}
                  className={`h-7 w-7 rounded-md font-mono text-[11px] font-semibold tabular-nums cursor-pointer ${
                    i === qIdx
                      ? 'bg-[var(--accent)] text-white'
                      : answers[i] >= 0
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            {qIdx < activeQuiz.quiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setQIdx((i) => i + 1);
                  setShowInstantExp(false);
                }}
                className="rounded-full bg-[var(--navy)] px-5 py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={finishSession}
                className="rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Submit & review
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // Review Attempt Screen
  if (reviewAttempt) {
    const pct = Math.round((reviewAttempt.score / Math.max(1, reviewAttempt.total)) * 100);
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 space-y-5">
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[var(--text-muted)]">
              {reviewAttempt.type === 'mock' ? 'Mock exam review' : 'Quiz review'} · {reviewAttempt.subject}
            </p>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {reviewAttempt.quizTitle}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
              Completed {formatRelativeTime(reviewAttempt.completedAt)} · Time spent {reviewAttempt.timeSpentSec}s
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-3xl font-bold text-[var(--accent)] tabular-nums">
              {reviewAttempt.score}/{reviewAttempt.total}
            </div>
            <div className="text-xs text-[var(--text-muted)] tabular-nums">{pct}% accuracy</div>
          </div>
        </section>

        <div className="space-y-3">
          {reviewAttempt.questions.map((q, i) => {
            const userAns = reviewAttempt.answers[i];
            const ok = userAns === q.correctIndex;
            return (
              <div key={i} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <div className="flex items-start gap-2.5">
                  {ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  )}
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {i + 1}. {q.question}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Your answer:{' '}
                      <strong className={ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                        {userAns >= 0 ? q.options[userAns] : 'Skipped'}
                      </strong>
                      {!ok && (
                        <>
                          {' '}· Correct: <strong>{q.options[q.correctIndex]}</strong>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{q.explanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setReviewAttempt(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Back to Practice & PYQ</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-1">
          {(
            [
              ['quizzes', 'Quizzes'],
              ['mocks', 'Mock Attempts'],
              ['pyq', 'PYQ Archive (3-yr)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === key
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'quizzes' && (
        <div className="space-y-6">
          {/* AI Quiz Generator */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Generate custom quiz
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Create a targeted 5-question quiz with explanations using Gemini.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={genSubject}
                onChange={(e) => setGenSubject(e.target.value)}
                placeholder="Subject"
                className="min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                placeholder="Topic focus"
                className="lg:col-span-2 min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <select
                  value={genDifficulty}
                  onChange={(e) => setGenDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                  className="flex-1 min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void handleGenerateQuiz()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--navy)] px-4 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Create</span>
                </button>
              </div>
            </div>
            {genError && (
              <div role="alert" className="text-xs text-amber-700 dark:text-amber-300">{genError}</div>
            )}
          </section>

          {/* Quiz library */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <article key={quiz.id} className="flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 justify-between gap-4">
                <div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {quiz.subject} · {quiz.difficulty} · {quiz.questions.length} Qs · {quiz.durationMinutes} min
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                    {quiz.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{quiz.source}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startSession(quiz, 'quiz')}
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[var(--navy)] px-3 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startSession(quiz, 'mock')}
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Timed mock</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {showAds && (
            <AdMobBanner variant="adaptive" />
          )}
        </div>
      )}

      {tab === 'mocks' && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="border-b border-[var(--border-hairline)] px-5 py-3.5">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Attempt history & review ({attempts.length})
            </h2>
          </div>
          {attempts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              No attempts logged yet. Complete a quiz or timed mock to review your answers.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Assessment</th>
                    <th className="px-4 py-3 font-semibold">Mode</th>
                    <th className="px-4 py-3 font-semibold text-right">Score</th>
                    <th className="px-4 py-3 font-semibold">Completed</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {attempts.map((a) => (
                    <tr key={a.id} className="hover:bg-[var(--bg-surface-muted)]">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-[var(--text-primary)]">{a.quizTitle}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{a.subject}</div>
                      </td>
                      <td className="px-4 py-3 capitalize text-[var(--text-secondary)]">{a.type}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                        {a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)] tabular-nums">
                        {formatRelativeTime(a.completedAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setReviewAttempt(a)}
                          className="font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'pyq' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="text-xs text-[var(--text-secondary)]">
              Target coverage: <strong>3 years (2023–2025)</strong> where rights and verified papers are available. Unverified gaps are labeled explicitly.
            </div>
            <div className="flex gap-2">
              <select
                value={pyqSubject}
                onChange={(e) => setPyqSubject(e.target.value)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="all">All subjects</option>
                {pyqSubjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={pyqYear}
                onChange={(e) => setPyqYear(e.target.value)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="all">All years</option>
                {pyqYears.map((y) => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredPyqs.map((pyq) => (
              <article key={pyq.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span className="tabular-nums font-medium">
                    {pyq.year} · {pyq.subject} ({pyq.courseCode}) · {pyq.syllabusVersion}
                  </span>
                  <span className={pyq.status === 'gap' ? 'font-semibold text-amber-700 dark:text-amber-400' : 'text-[var(--accent-ink)]'}>
                    {pyq.status === 'gap' ? 'Gap · Pending verified paper' : pyq.status === 'sample' ? 'Sample reconstructed' : 'Verified paper'}
                  </span>
                </div>

                {pyq.status === 'gap' ? (
                  <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-[var(--text-primary)]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div className="space-y-1">
                      <p>{pyq.gapNote}</p>
                      {pyq.sourceUrl && (
                        <a
                          href={pyq.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                        >
                          <span>Check external historical index</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {pyq.question}
                      {pyq.marks ? <span className="ml-2 font-mono text-xs text-[var(--text-muted)]">[{pyq.marks} marks]</span> : null}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <strong>Answer outline:</strong> {pyq.answerOutline}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">Source: {pyq.source}</p>
                  </>
                )}
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">BPUT library references</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {BPUT_LIBRARY_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--accent)]">
                    <span className="truncate">{link.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{link.note}</p>
                </a>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
