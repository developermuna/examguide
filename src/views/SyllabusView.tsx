import { useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MarkdownContent } from '../components/MarkdownContent';
import { formatRelativeTime } from '../lib/storage';
import type {
  QuizSet,
  StudyNote,
  StudyPack,
  SyllabusModule,
  SyllabusRecord,
} from '../types/studyorbit';

interface SyllabusViewProps {
  syllabi: SyllabusRecord[];
  examTrackLabel: string;
  onSaveSyllabus: (record: SyllabusRecord) => void;
  onDeleteSyllabus: (id: string) => void;
  onToggleTopic: (syllabusId: string, moduleId: string, topicId: string) => void;
  onSaveNoteFromPack: (note: Omit<StudyNote, 'id' | 'updatedAt'>) => void;
  onAddQuizFromPack: (quiz: Omit<QuizSet, 'id'>) => void;
}

type PackTab = 'notes' | 'revision' | 'problems' | 'quiz' | 'mock' | 'videos';

export function SyllabusView({
  syllabi,
  examTrackLabel,
  onSaveSyllabus,
  onDeleteSyllabus,
  onToggleTopic,
  onSaveNoteFromPack,
  onAddQuizFromPack,
}: SyllabusViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(syllabi[0]?.id ?? null);
  const [mode, setMode] = useState<'view' | 'add' | 'review'>(syllabi.length ? 'view' : 'add');

  // Add / Extract form state
  const [subjectInput, setSubjectInput] = useState('');
  const [rawText, setRawText] = useState('');
  const [pdfFile, setPdfFile] = useState<{ name: string; base64: string; sizeKB: number } | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Review draft state
  const [draftSubject, setDraftSubject] = useState('');
  const [draftCode, setDraftCode] = useState('');
  const [draftSource, setDraftSource] = useState('');
  const [draftModules, setDraftModules] = useState<SyllabusModule[]>([]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [packTab, setPackTab] = useState<PackTab>('notes');
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeSyllabus = syllabi.find((s) => s.id === selectedId) ?? syllabi[0] ?? null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setExtractError(null);
    if (file.size > 10 * 1024 * 1024) {
      setExtractError('File exceeds 10 MB limit. Upload a smaller PDF or paste the syllabus text.');
      return;
    }

    if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const text = await file.text();
      setRawText(text);
      setPdfFile(null);
      if (!subjectInput.trim()) {
        setSubjectInput(file.name.replace(/\.(txt|md)$/i, ''));
      }
      return;
    }

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : '';
        if (!base64) {
          setExtractError('Could not read the selected PDF. Please retry or enter the subject name manually.');
          return;
        }
        setPdfFile({
          name: file.name,
          base64,
          sizeKB: Math.round(file.size / 1024),
        });
      };
      reader.onerror = () => {
        setExtractError('Could not read the selected PDF. Please retry or enter the subject name manually.');
      };
      reader.readAsDataURL(file);
      return;
    }

    setExtractError('Unsupported file format. Please upload a PDF, .txt, or .md syllabus file.');
  };

  const handleExtract = async () => {
    setExtractError(null);
    if (!subjectInput.trim() && !rawText.trim() && !pdfFile) {
      setExtractError('Enter a subject name, paste syllabus text, or upload a syllabus PDF.');
      return;
    }
    setExtracting(true);
    try {
      const res = await fetch('/api/ai/syllabus/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subjectInput.trim(),
          examTrack: examTrackLabel,
          rawText: rawText.trim(),
          pdfBase64: pdfFile?.base64,
          pdfName: pdfFile?.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExtractError(data.error || 'Could not extract syllabus topics. Retry or create a manual outline.');
        return;
      }
      setDraftSubject(data.detectedSubject || subjectInput.trim() || 'Untitled Subject');
      setDraftCode(data.courseCode || '');
      setDraftSource(pdfFile ? `Extracted from ${pdfFile.name}` : `Generated from subject: ${subjectInput.trim()}`);
      setDraftModules(data.modules || []);
      setMode('review');
    } catch {
      setExtractError('Network error while contacting the syllabus extractor. Retry or start a manual outline.');
    } finally {
      setExtracting(false);
    }
  };

  const startManualOutline = () => {
    const name = subjectInput.trim() || 'Operating Systems';
    setDraftSubject(name);
    setDraftCode('');
    setDraftSource('Manual subject outline');
    setDraftModules([
      {
        id: `mod-${Date.now()}-1`,
        title: 'Module 1: Core Foundations',
        summary: 'Edit or expand these topics before saving.',
        topics: [
          { id: `top-${Date.now()}-1`, title: `Key definitions & scope of ${name}`, priority: 'high', estimatedHours: 1.5, completed: false },
          { id: `top-${Date.now()}-2`, title: 'Core mechanisms and standard algorithms', priority: 'high', estimatedHours: 2, completed: false },
        ],
      },
      {
        id: `mod-${Date.now()}-2`,
        title: 'Module 2: Exam Applications & Problems',
        summary: 'Worked derivations and past-paper patterns.',
        topics: [
          { id: `top-${Date.now()}-3`, title: 'High-weightage numerical or proof questions', priority: 'medium', estimatedHours: 1.5, completed: false },
        ],
      },
    ]);
    setExtractError(null);
    setMode('review');
  };

  const saveDraftOnly = () => {
    const record: SyllabusRecord = {
      id: `syl-${Date.now()}`,
      subjectName: draftSubject.trim() || 'Untitled Subject',
      courseCode: draftCode.trim() || undefined,
      examTrackLabel,
      sourceLabel: draftSource || 'Manual syllabus',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      modules: draftModules,
    };
    onSaveSyllabus(record);
    setSelectedId(record.id);
    setMode('view');
    notify('Syllabus saved. You can edit topics or generate notes anytime.');
  };

  const generateStudyPack = async (target: SyllabusRecord | null, modules: SyllabusModule[], subjectName: string, courseCode?: string) => {
    setGenError(null);
    if (!subjectName.trim() || modules.length === 0) {
      setGenError('Add at least one module before generating study material.');
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/syllabus/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName,
          examTrack: examTrackLabel,
          modules,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data.error || 'Unable to generate study pack right now.');
        return;
      }

      const studyPack: StudyPack = {
        generatedAt: new Date().toISOString(),
        fullNotesMarkdown: data.fullNotesMarkdown,
        revisionPoints: data.revisionPoints || [],
        workedProblems: data.workedProblems || [],
        quiz: data.quiz || [],
        mockQuestions: data.mockQuestions || [],
        youtubeLessons: data.youtubeLessons || [],
      };

      const record: SyllabusRecord = {
        id: target?.id || `syl-${Date.now()}`,
        subjectName,
        courseCode: courseCode?.trim() || undefined,
        examTrackLabel,
        sourceLabel: target?.sourceLabel || draftSource || 'Imported syllabus',
        createdAt: target?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        modules,
        studyPack,
      };
      onSaveSyllabus(record);
      setSelectedId(record.id);
      setMode('view');
      setPackTab('notes');
      notify('Study pack generated and saved. Review answers against your official syllabus.');
    } catch {
      setGenError('Network error while generating study material. Please retry.');
    } finally {
      setGenerating(false);
    }
  };

  const addModule = () => {
    setDraftModules((prev) => [
      ...prev,
      {
        id: `mod-${Date.now()}`,
        title: `Module ${prev.length + 1}`,
        summary: '',
        topics: [{ id: `top-${Date.now()}`, title: 'New topic', priority: 'medium', estimatedHours: 1, completed: false }],
      },
    ]);
  };

  const openReviewForExisting = (record: SyllabusRecord) => {
    setDraftSubject(record.subjectName);
    setDraftCode(record.courseCode || '');
    setDraftSource(record.sourceLabel);
    setDraftModules(JSON.parse(JSON.stringify(record.modules)) as SyllabusModule[]);
    setSelectedId(record.id);
    setMode('review');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      {feedback && (
        <div role="status" className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-medium text-[var(--accent-ink)]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Syllabus to Study Pack
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Enter a subject or upload a syllabus PDF, edit extracted topics, then generate notes, worked problems, quizzes, and lesson links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMode('add');
            setExtractError(null);
            setGenError(null);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add syllabus</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Saved syllabi list */}
        <aside className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden h-fit">
          <div className="border-b border-[var(--border-hairline)] px-4 py-3 text-xs font-semibold text-[var(--text-muted)]">
            Saved syllabi ({syllabi.length})
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {syllabi.length === 0 ? (
              <div className="p-4 text-xs text-[var(--text-muted)]">
                No saved syllabi yet.
              </div>
            ) : (
              syllabi.map((s) => {
                const topics = s.modules.flatMap((m) => m.topics);
                const done = topics.filter((t) => t.completed).length;
                const active = s.id === activeSyllabus?.id && mode === 'view';
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(s.id);
                      setMode('view');
                      setGenError(null);
                    }}
                    className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    <span className={`truncate text-sm font-semibold ${active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-primary)]'}`}>
                      {s.subjectName}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {s.courseCode ? `${s.courseCode} · ` : ''}
                      {done}/{topics.length} topics · {s.studyPack ? 'Pack ready' : 'Outline only'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Main workspace column */}
        <div className="lg:col-span-3 space-y-5">
          {mode === 'add' && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Import a subject or syllabus PDF
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  You will review and edit every extracted topic before generating notes or quizzes.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Subject name</span>
                  <input
                    type="text"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    placeholder="e.g., Operating Systems, Organic Chemistry, Indian Polity"
                    className="w-full min-h-[42px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>

                <div className="sm:col-span-2 space-y-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Upload syllabus PDF or text file (optional)</span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain"
                    className="hidden"
                    onChange={(e) => void handleFileChange(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex w-full min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 text-center hover:border-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <FileUp className="h-5 w-5 text-[var(--accent)]" />
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {pdfFile ? `${pdfFile.name} (${pdfFile.sizeKB} KB)` : 'Tap to choose a PDF, .txt, or .md syllabus'}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Max 10 MB · Text-selectable PDFs work best
                    </span>
                  </button>
                </div>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Or paste syllabus text</span>
                  <textarea
                    rows={4}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="Paste module headings, unit names, or bullet topics here..."
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>
              </div>

              {extractError && (
                <div role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-[var(--text-primary)] space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{extractError}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-6">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      Retry with another file
                    </button>
                    <button
                      type="button"
                      onClick={startManualOutline}
                      className="rounded-md bg-[var(--navy)] px-2.5 py-1.5 font-medium text-[var(--navy-ink)] cursor-pointer"
                    >
                      Enter topics manually
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={extracting}
                  onClick={() => void handleExtract()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--navy)] px-5 py-2 text-sm font-semibold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                >
                  {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>{extracting ? 'Extracting topics…' : 'Extract topics for review'}</span>
                </button>
                <button
                  type="button"
                  onClick={startManualOutline}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <span>Build outline manually</span>
                </button>
              </div>
            </section>
          )}

          {mode === 'review' && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Review & edit extracted topics
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{draftSource}</p>
                </div>
                <button
                  type="button"
                  onClick={addModule}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add module</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  placeholder="Subject name"
                  className="sm:col-span-2 min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                />
                <input
                  value={draftCode}
                  onChange={(e) => setDraftCode(e.target.value)}
                  placeholder="Course code (optional)"
                  className="min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
                />
              </div>

              <div className="space-y-4">
                {draftModules.map((mod, mIdx) => (
                  <div key={mod.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={mod.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftModules((prev) =>
                            prev.map((m, i) => (i === mIdx ? { ...m, title: val } : m))
                          );
                        }}
                        className="flex-1 min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-sm font-semibold text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => setDraftModules((prev) => prev.filter((_, i) => i !== mIdx))}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-red-600 hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                        aria-label="Remove module"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {mod.topics.map((topic, tIdx) => (
                        <div key={topic.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                          <input
                            value={topic.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftModules((prev) =>
                                prev.map((m, i) =>
                                  i === mIdx
                                    ? {
                                        ...m,
                                        topics: m.topics.map((t, j) =>
                                          j === tIdx ? { ...t, title: val } : t
                                        ),
                                      }
                                    : m
                                )
                              );
                            }}
                            className="flex-1 min-w-[180px] min-h-[34px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                          />
                          <select
                            value={topic.priority}
                            onChange={(e) => {
                              const val = e.target.value as 'high' | 'medium' | 'low';
                              setDraftModules((prev) =>
                                prev.map((m, i) =>
                                  i === mIdx
                                    ? {
                                        ...m,
                                        topics: m.topics.map((t, j) =>
                                          j === tIdx ? { ...t, priority: val } : t
                                        ),
                                      }
                                    : m
                                )
                              );
                            }}
                            className="min-h-[34px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftModules((prev) =>
                                prev.map((m, i) =>
                                  i === mIdx
                                    ? { ...m, topics: m.topics.filter((_, j) => j !== tIdx) }
                                    : m
                                )
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                            aria-label="Remove topic"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setDraftModules((prev) =>
                            prev.map((m, i) =>
                              i === mIdx
                                ? {
                                    ...m,
                                    topics: [
                                      ...m.topics,
                                      {
                                        id: `top-${Date.now()}`,
                                        title: 'New topic',
                                        priority: 'medium',
                                        estimatedHours: 1,
                                        completed: false,
                                      },
                                    ],
                                  }
                                : m
                            )
                          )
                        }
                        className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        + Add topic
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {genError && (
                <div role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-[var(--text-primary)]">
                  {genError}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void generateStudyPack(null, draftModules, draftSubject, draftCode)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--navy)] px-5 py-2 text-sm font-semibold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>{generating ? 'Generating study pack…' : 'Generate full study pack'}</span>
                </button>
                <button
                  type="button"
                  onClick={saveDraftOnly}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>Save outline only</span>
                </button>
              </div>
            </section>
          )}

          {mode === 'view' && activeSyllabus && (
            <>
              <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {activeSyllabus.subjectName}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {activeSyllabus.courseCode ? `${activeSyllabus.courseCode} · ` : ''}
                      {activeSyllabus.examTrackLabel} · Updated {formatRelativeTime(activeSyllabus.updatedAt)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{activeSyllabus.sourceLabel}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openReviewForExisting(activeSyllabus)}
                      className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      Edit topics
                    </button>
                    <button
                      type="button"
                      disabled={generating}
                      onClick={() =>
                        void generateStudyPack(
                          activeSyllabus,
                          activeSyllabus.modules,
                          activeSyllabus.subjectName,
                          activeSyllabus.courseCode
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                    >
                      {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                      <span>{activeSyllabus.studyPack ? 'Regenerate pack' : 'Generate study pack'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSyllabus(activeSyllabus.id);
                        setSelectedId(null);
                      }}
                      className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Delete syllabus"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {genError && (
                  <div role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-[var(--text-primary)]">
                    {genError}
                  </div>
                )}

                {/* Modules & checkable topics */}
                <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                  {activeSyllabus.modules.map((mod) => (
                    <div key={mod.id} className="py-4 space-y-2.5">
                      <div>
                        <div className="text-sm font-bold text-[var(--text-primary)]">{mod.title}</div>
                        {mod.summary && <p className="text-xs text-[var(--text-muted)]">{mod.summary}</p>}
                      </div>
                      <div className="space-y-1.5">
                        {mod.topics.map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => onToggleTopic(activeSyllabus.id, mod.id, topic.id)}
                            className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                          >
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                topic.completed ? 'text-[var(--accent)]' : 'text-[var(--border-strong)]'
                              }`}
                            />
                            <span
                              className={`flex-1 text-sm ${
                                topic.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {topic.title}
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                              {topic.priority} · {topic.estimatedHours}h
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Generated Study Pack Viewer */}
              {activeSyllabus.studyPack && (
                <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3">
                    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] p-1">
                      {(
                        [
                          ['notes', 'Notes'],
                          ['revision', 'Revision'],
                          ['problems', 'Worked'],
                          ['quiz', 'Quiz'],
                          ['mock', 'Mock Qs'],
                          ['videos', 'YouTube'],
                        ] as Array<[PackTab, string]>
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setPackTab(key)}
                          className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            packTab === key
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Verify generated material against official syllabus
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {packTab === 'notes' && (
                      <div className="space-y-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onSaveNoteFromPack({
                                title: `${activeSyllabus.subjectName} — Full Notes`,
                                subject: activeSyllabus.subjectName,
                                content: activeSyllabus.studyPack!.fullNotesMarkdown,
                                source: 'syllabus',
                                verified: false,
                              });
                              notify('Saved copy to your personal Notes.');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save copy to Notes</span>
                          </button>
                        </div>
                        <MarkdownContent content={activeSyllabus.studyPack.fullNotesMarkdown} />
                      </div>
                    )}

                    {packTab === 'revision' && (
                      <ul className="space-y-2.5">
                        {activeSyllabus.studyPack.revisionPoints.map((pt, i) => (
                          <li key={i} className="flex gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]">
                            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {packTab === 'problems' && (
                      <div className="space-y-4">
                        {activeSyllabus.studyPack.workedProblems.map((prob, i) => (
                          <div key={i} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
                            <div className="text-xs font-medium text-[var(--text-muted)]">{prob.topic}</div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{prob.question}</p>
                            <ol className="list-decimal pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                              {prob.steps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>
                            <div className="pt-2 border-t border-[var(--border-hairline)] text-sm font-semibold text-[var(--accent-ink)]">
                              Answer: {prob.answer}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {packTab === 'quiz' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[var(--text-secondary)]">
                            {activeSyllabus.studyPack.quiz.length} generated practice questions
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onAddQuizFromPack({
                                title: `${activeSyllabus.subjectName} — Syllabus Quiz`,
                                subject: activeSyllabus.subjectName,
                                difficulty: 'medium',
                                durationMinutes: Math.max(5, activeSyllabus.studyPack!.quiz.length * 2),
                                questions: activeSyllabus.studyPack!.quiz,
                                source: 'Generated from syllabus pack',
                              });
                              notify('Added to Practice & PYQ quizzes.');
                            }}
                            className="rounded-full bg-[var(--navy)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                          >
                            Save to Practice Quizzes
                          </button>
                        </div>
                        {activeSyllabus.studyPack.quiz.map((q, i) => (
                          <div key={i} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
                            <div className="text-xs text-[var(--text-muted)]">Q{i + 1} · {q.topic}</div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{q.question}</p>
                            <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                              {q.options.map((opt, oi) => (
                                <li key={oi} className={oi === q.correctIndex ? 'font-semibold text-[var(--accent-ink)]' : ''}>
                                  {String.fromCharCode(65 + oi)}. {opt} {oi === q.correctIndex ? '(Answer)' : ''}
                                </li>
                              ))}
                            </ul>
                            <p className="text-xs text-[var(--text-muted)] pt-1">{q.explanation}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {packTab === 'mock' && (
                      <div className="space-y-3">
                        {activeSyllabus.studyPack.mockQuestions.map((mq, i) => (
                          <div key={i} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                              <span>Long / Short Question {i + 1}</span>
                              <span className="font-mono font-semibold tabular-nums">{mq.marks} marks</span>
                            </div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{mq.question}</p>
                            <p className="text-xs text-[var(--text-secondary)]">Marking outline: {mq.outline}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {packTab === 'videos' && (
                      <div className="space-y-2.5">
                        {activeSyllabus.studyPack.youtubeLessons.map((yt, i) => (
                          <a
                            key={i}
                            href={yt.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 hover:bg-[var(--bg-surface-muted)] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-[var(--accent)]">{yt.title}</div>
                              <div className="text-xs text-[var(--text-muted)]">{yt.topic} · Opens YouTube search</div>
                            </div>
                            <ExternalLink className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}
            </>
          )}

          {mode === 'view' && !activeSyllabus && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center space-y-3">
              <BookOpen className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">No syllabus selected</p>
              <button
                type="button"
                onClick={() => setMode('add')}
                className="rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
              >
                Import your first syllabus
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
