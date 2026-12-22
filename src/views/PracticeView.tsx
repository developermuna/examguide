import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AdMobBanner } from '../components/AdMobSlot';
import { buildExpandedSpaceQuizzes } from '../lib/moduleQuizGenerator';
import { formatRelativeTime } from '../lib/storage';
import type { QuizAttempt, QuizSet, SpaceQuizSet, StudySpace } from '../types/studyorbit';

interface PracticeViewProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  spaces: StudySpace[];
  showAds?: boolean;
  onOpenPlans?: () => void;
  onOpenSpace?: (spaceId: string) => void;
  onAddQuiz: (quiz: Omit<QuizSet, 'id'>) => QuizSet;
  onLogAttempt: (attempt: QuizAttempt) => void;
}

function spaceQuizToQuizSet(sq: SpaceQuizSet, spaceName: string): QuizSet {
  return {
    id: `global-${sq.id}`,
    title: sq.title,
    subject: sq.subject,
    difficulty: sq.scope === 'combined' ? 'hard' : 'medium',
    durationMinutes: sq.durationMinutes,
    questions: sq.questions,
    source: `${spaceName} · ${sq.moduleLabel}`,
  };
}

export function PracticeView({
  quizzes,
  attempts,
  spaces,
  showAds = false,
  onOpenSpace,
  onAddQuiz,
  onLogAttempt,
}: PracticeViewProps) {
  const [tab, setTab] = useState<'global' | 'personal' | 'mocks'>('global');
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(spaces[0]?.id || '');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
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

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === selectedSpaceId) ?? spaces[0] ?? null,
    [spaces, selectedSpaceId]
  );

  // Reuse Global Space expanded quiz bank (105 unique MCQs per module across all 28 modules)
  const globalQuizSets = useMemo(() => {
    if (!activeSpace) return [];
    return buildExpandedSpaceQuizzes(activeSpace);
  }, [activeSpace]);

  const totalGlobalQuestions = useMemo(
    () => globalQuizSets.reduce((sum, q) => sum + q.questions.length, 0),
    [globalQuizSets]
  );

  const globalSubjects = useMemo(
    () => Array.from(new Set(globalQuizSets.map((q) => q.subject))),
    [globalQuizSets]
  );

  const filteredGlobalQuizzes = useMemo(
    () =>
      globalQuizSets.filter((q) =>
        subjectFilter === 'all' ? true : q.subject === subjectFilter
      ),
    [globalQuizSets, subjectFilter]
  );

  useEffect(() => {
    if (!activeQuiz || activeQuiz.type !== 'mock' || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [activeQuiz, secondsLeft]);

  const startSession = (quiz: QuizSet, type: 'quiz' | 'mock', questionLimit?: number) => {
    const selectedQuestions =
      questionLimit && questionLimit < quiz.questions.length
        ? quiz.questions.slice(0, questionLimit)
        : quiz.questions;
    const preparedQuiz: QuizSet = {
      ...quiz,
      questions: selectedQuestions,
      durationMinutes:
        questionLimit && questionLimit < quiz.questions.length
          ? Math.max(5, Math.ceil(selectedQuestions.length * 0.75))
          : quiz.durationMinutes,
    };
    setActiveQuiz({ quiz: preparedQuiz, type });
    setQIdx(0);
    setAnswers(new Array(preparedQuiz.questions.length).fill(-1));
    setShowInstantExp(false);
    setReviewAttempt(null);
    setStartedAt(Date.now());
    setSecondsLeft(preparedQuiz.durationMinutes * 60);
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
        <div className="ui-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="min-w-0">
            <div className="text-xs text-[var(--text-muted)] truncate">
              {activeQuiz.type === 'mock' ? 'Timed mock' : 'Practice quiz'} · {activeQuiz.quiz.subject}
            </div>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] truncate">
              {activeQuiz.quiz.title}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {activeQuiz.type === 'mock' && (
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--text-onyx)] tabular-nums">
                <Clock className="h-4 w-4" />
                {formatTimer(secondsLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="rounded-[18px] border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        <section className="ui-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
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
                borderClass = 'border-[#0a0a0a] dark:border-[#fafafa] bg-[var(--bg-surface-muted)]';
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
                  className={`flex w-full min-h-[46px] items-center gap-3 rounded-[14px] border px-4 py-2.5 text-left text-sm text-[var(--text-primary)] transition-colors cursor-pointer ${borderClass}`}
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
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {picked === q.correctIndex ? 'Correct. ' : 'Explanation: '}
              </strong>
              {q.explanation}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              disabled={qIdx === 0}
              onClick={() => {
                setQIdx((i) => i - 1);
                setShowInstantExp(false);
              }}
              className="rounded-[18px] border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
              {answers.filter((a) => a >= 0).length} / {activeQuiz.quiz.questions.length} answered
            </div>
            <div className="flex items-center gap-2">
              {qIdx < activeQuiz.quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setQIdx((i) => i + 1);
                    setShowInstantExp(false);
                  }}
                  className="rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 py-2 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                >
                  Next
                </button>
              ) : null}
              <button
                type="button"
                onClick={finishSession}
                className="rounded-[18px] border border-[#0a0a0a] dark:border-[#fafafa] px-4 py-2 text-xs font-semibold text-[var(--text-onyx)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                Submit
              </button>
            </div>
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
        <section className="ui-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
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
            <div className="font-mono text-3xl font-bold text-[var(--text-onyx)] tabular-nums">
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
              <div key={i} className="ui-card p-4 space-y-2">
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
          className="inline-flex items-center gap-2 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Back to Practice</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-1">
          {(
            [
              ['global', `Global Space Quizzes (${totalGlobalQuestions.toLocaleString()} MCQs)`],
              ['personal', `Custom & AI (${quizzes.length})`],
              ['mocks', `Attempts (${attempts.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-[14px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === key
                  ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeSpace && onOpenSpace && tab === 'global' && (
          <button
            type="button"
            onClick={() => onOpenSpace(activeSpace.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer whitespace-nowrap"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>Open in Global Space</span>
          </button>
        )}
      </div>

      {tab === 'global' && (
        <div className="space-y-4">
          {!activeSpace ? (
            <div className="ui-card p-8 text-center text-xs text-[var(--text-muted)]">
              No Global Spaces available yet.
            </div>
          ) : (
            <>
              <section className="ui-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="mono-label text-[var(--text-muted)] !text-[10px]">
                      Powered by Global Space
                    </div>
                    <h2 className="font-display text-base font-bold text-[var(--text-onyx)]">
                      {activeSpace.name} — Module Quiz Bank
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {spaces.length > 1 && (
                      <select
                        value={activeSpace.id}
                        onChange={(e) => {
                          setSelectedSpaceId(e.target.value);
                          setSubjectFilter('all');
                        }}
                        className="min-h-[38px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                      >
                        {spaces.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <select
                      value={subjectFilter}
                      onChange={(e) => setSubjectFilter(e.target.value)}
                      className="min-h-[38px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                    >
                      <option value="all">All Subjects ({globalSubjects.length})</option>
                      {globalSubjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredGlobalQuizzes.map((sq) => {
                  const qs = spaceQuizToQuizSet(sq, activeSpace.name);
                  return (
                    <article
                      key={sq.id}
                      className="ui-card flex flex-col justify-between gap-4 p-5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[var(--text-onyx)] !text-[10px]">
                            {sq.moduleLabel}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                            {sq.questions.length} MCQs
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-[var(--text-onyx)] leading-snug">
                          {sq.title}
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)]">{sq.subject}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startSession(qs, 'quiz', 25)}
                            className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-3 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>{sq.questions.length > 25 ? 'Quick 25' : 'Practice'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => startSession(qs, 'mock', sq.questions.length > 25 ? 25 : undefined)}
                            className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            <span>Timed mock</span>
                          </button>
                        </div>
                        {sq.questions.length > 25 && (
                          <button
                            type="button"
                            onClick={() => startSession(qs, 'quiz')}
                            className="w-full min-h-[34px] rounded-[14px] border border-dashed border-[var(--border-hairline)] text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-onyx)] cursor-pointer"
                          >
                            Start Full {sq.questions.length}-MCQ Set
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'personal' && (
        <div className="space-y-6">
          {/* AI Quiz Generator */}
          <section className="ui-card p-5 space-y-4">
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Generate custom quiz
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Create a targeted 5-question quiz with explanations.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={genSubject}
                onChange={(e) => setGenSubject(e.target.value)}
                placeholder="Subject"
                className="min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                placeholder="Topic focus"
                className="lg:col-span-2 min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <select
                  value={genDifficulty}
                  onChange={(e) => setGenDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                  className="flex-1 min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void handleGenerateQuiz()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Create</span>
                </button>
              </div>
            </div>
            {genError && (
              <div role="alert" className="text-xs text-red-600 dark:text-red-400">{genError}</div>
            )}
          </section>

          {/* Quiz library */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <article key={quiz.id} className="ui-card flex flex-col p-5 justify-between gap-4">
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
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-3 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startSession(quiz, 'mock')}
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Timed mock</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'mocks' && (
        <section className="ui-card overflow-hidden">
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
                          className="font-semibold text-[var(--text-onyx)] hover:underline cursor-pointer"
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

      {showAds && <AdMobBanner variant="adaptive" />}
    </div>
  );
}
