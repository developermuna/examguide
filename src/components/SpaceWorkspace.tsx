import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Flag,
  FolderOpen,
  Globe2,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  PlayCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ChatMessage,
  Conversation,
  MessageAttachment,
  SpaceNoteEntry,
  SpacePYQItem,
  SpaceQuizSet,
  SpaceResource,
  StudentProfile,
  StudyNote,
  StudySpace,
} from '../types/studyorbit';
import { formatRelativeTime } from '../lib/storage';
import { Avatar } from './Avatar';
import { MarkdownContent } from './MarkdownContent';
import { MessageThread } from './MessageThread';
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbUrl,
  SpaceBlankCanvas,
} from './SpaceBlankCanvas';
import { SpaceToolkit } from './SpaceToolkit';
import { createBput5thSemYearPapers } from '../data/bput5thSemYearPapers';
import {
  createQuestionPaperPdfBlobUrl,
  downloadQuestionPaperPdf,
  type YearQuestionPaper,
} from '../lib/questionPaperPdf';
import { buildExpandedSpaceQuizzes } from '../lib/moduleQuizGenerator';

export type SpaceSection =
  | 'dashboard'
  | 'syllabus'
  | 'notes'
  | 'priority-notes'
  | 'pyq'
  | 'quizzes'
  | 'conversation'
  | 'resources'
  | 'videos';

const SIDE_NAV_ITEMS: Array<{
  id: SpaceSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
  { id: 'notes', label: 'Full Notes', icon: FileText },
  { id: 'priority-notes', label: 'High Priority Notes', icon: Star },
  { id: 'pyq', label: 'PYQ', icon: ClipboardCheck },
  { id: 'quizzes', label: 'Quizzes', icon: Trophy },
  { id: 'conversation', label: 'Conversation', icon: MessageSquare },
  { id: 'resources', label: 'Resources', icon: FolderOpen },
  { id: 'videos', label: 'Videos', icon: Video },
];

interface SpaceWorkspaceProps {
  space: StudySpace;
  profile: StudentProfile;
  notes: StudyNote[];
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  typingByConv: Record<string, string>;
  onBack: () => void;
  onToggleJoin: (spaceId: string) => void;
  onAddResource: (
    spaceId: string,
    resource: Omit<SpaceResource, 'id' | 'spaceId' | 'createdAt' | 'authorId' | 'authorName'>
  ) => void;
  onDeleteResource: (spaceId: string, resourceId: string) => void;
  onShareNoteCopy: (note: StudyNote, spaceId: string) => void;
  onSendMessage: (
    conversationId: string,
    payload: {
      content: string;
      replyTo?: { id: string; senderName: string; snippet: string };
      attachment?: MessageAttachment;
    }
  ) => void;
  onEditMessage: (conversationId: string, messageId: string, content: string) => void;
  onDeleteMessage: (conversationId: string, messageId: string) => void;
  onReactMessage: (conversationId: string, messageId: string, emoji: string) => void;
  onStarMessage: (conversationId: string, messageId: string) => void;
  onForwardMessage: (msg: ChatMessage, targetConversationId: string) => void;
  onReportTarget: (
    targetType: 'space' | 'message' | 'user',
    targetId: string,
    label: string,
    reason: string
  ) => void;
  onTyping: (conversationId: string) => void;
  onUpdateSpace: (spaceId: string, updater: (space: StudySpace) => StudySpace) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

export function SpaceWorkspace({
  space,
  profile,
  notes,
  conversations,
  messages,
  typingByConv,
  onBack,
  onToggleJoin,
  onAddResource,
  onDeleteResource,
  onShareNoteCopy,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReactMessage,
  onStarMessage,
  onForwardMessage,
  onReportTarget,
  onTyping,
  onUpdateSpace,
  onRegisterBackHandler,
}: SpaceWorkspaceProps) {
  const [section, setSection] = useState<SpaceSection>('dashboard');
  const [pdfPreview, setPdfPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    isBlob?: boolean;
  } | null>(null);
  const [addingContent, setAddingContent] = useState(false);

  const closePdfPreview = () => {
    setPdfPreview((prev) => {
      if (prev?.isBlob) {
        URL.revokeObjectURL(prev.url);
      }
      return null;
    });
  };

  const yearPapers = useMemo(() => createBput5thSemYearPapers(), []);

  const openYearPaperPdf = (paper: YearQuestionPaper) => {
    const url = createQuestionPaperPdfBlobUrl(paper);
    const safeSub = paper.courseCode.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setPdfPreview((prev) => {
      if (prev?.isBlob) URL.revokeObjectURL(prev.url);
      return {
        title: `${paper.courseCode} ${paper.subject} — ${paper.year} Question Paper PDF`,
        url,
        fileName: `bput-5th-sem-${safeSub}-${paper.year}-question-paper.pdf`,
        isBlob: true,
      };
    });
  };

  // Syllabus state
  const subjects = space.syllabusModules ?? [];
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id ?? 'all');

  // Full Notes & High Priority Notes state
  const [noteKindFilter, setNoteKindFilter] = useState<'full' | 'priority'>('full');
  const [noteSubjectFilter, setNoteSubjectFilter] = useState<string>('all');
  const [noteModuleFilter, setNoteModuleFilter] = useState<string>('all');
  const [noteComposerOpen, setNoteComposerOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteSubject, setNewNoteSubject] = useState(subjects[0]?.subject ?? space.examTrack);
  const [newNoteModule, setNewNoteModule] = useState('Module I');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [rawNoteDraft, setRawNoteDraft] = useState('');
  const [composerTab, setComposerTab] = useState<'write' | 'preview' | 'markdown'>('write');
  const [structuringNote, setStructuringNote] = useState(false);
  const [structureError, setStructureError] = useState<string | null>(null);
  const [structuredNotice, setStructuredNotice] = useState<string | null>(null);

  // PYQ state
  const [pyqSubjectFilter, setPyqSubjectFilter] = useState<string>('all');
  const [pyqModuleFilter, setPyqModuleFilter] = useState<string>('all');
  const [pyqYearFilter, setPyqYearFilter] = useState<'all' | '2024' | '2023' | '2022' | 'common'>('all');
  const [expandedPyqId, setExpandedPyqId] = useState<string | null>(null);
  const [pyqComposerOpen, setPyqComposerOpen] = useState(false);
  const [pyqYear, setPyqYear] = useState('2024');
  const [pyqSubject, setPyqSubject] = useState(subjects[0]?.subject ?? space.examTrack);
  const [pyqModule, setPyqModule] = useState('Module I');
  const [pyqMarks, setPyqMarks] = useState('10');
  const [pyqQuestion, setPyqQuestion] = useState('');
  const [pyqAnswer, setPyqAnswer] = useState('');

  // Quizzes state
  const [quizSubjectFilter, setQuizSubjectFilter] = useState<string>('all');
  const [quizModuleFilter, setQuizModuleFilter] = useState<string>('all');
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Videos state
  const videoResources = useMemo(
    () => space.resources.filter((r) => r.kind === 'video'),
    [space.resources]
  );
  const [videoSubjectFilter, setVideoSubjectFilter] = useState<string>('all');
  const [videoModuleFilter, setVideoModuleFilter] = useState<string>('all');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(
    videoResources[0]?.id ?? null
  );
  const [videoComposerOpen, setVideoComposerOpen] = useState(false);
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidSubject, setNewVidSubject] = useState(subjects[0]?.subject ?? space.examTrack);
  const [newVidUrl, setNewVidUrl] = useState('');
  const [newVidDuration, setNewVidDuration] = useState('');

  // Resources (non-video)
  const nonVideoResources = useMemo(
    () => space.resources.filter((r) => r.kind !== 'video'),
    [space.resources]
  );

  // Report modal
  const [reportOpen, setReportOpen] = useState<{
    type: 'space' | 'message';
    id: string;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('Spam or misleading syllabus claim');
  const [reportSaved, setReportSaved] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);

  // Derived syllabus stats (subject-wise, module-wise, topic-wise)
  const getCompletedTopicSet = (mod: { completed?: boolean; completedTopics?: string[]; topics: string[] }) => {
    if (Array.isArray(mod.completedTopics)) return new Set(mod.completedTopics);
    return mod.completed ? new Set(mod.topics) : new Set<string>();
  };

  const getModuleStats = (mod: { completed?: boolean; completedTopics?: string[]; topics: string[] }) => {
    const doneSet = getCompletedTopicSet(mod);
    const total = mod.topics.length;
    const done = mod.topics.filter((t) => doneSet.has(t)).length;
    const isComplete = total > 0 ? done === total : Boolean(mod.completed);
    const pct = total > 0 ? Math.round((done / total) * 100) : isComplete ? 100 : 0;
    return { done, total, pct, isComplete, doneSet };
  };

  const getSubjectStats = (sub: (typeof subjects)[number]) => {
    let doneTopics = 0;
    let totalTopics = 0;
    let doneModules = 0;
    for (const m of sub.modules) {
      const st = getModuleStats(m);
      doneTopics += st.done;
      totalTopics += st.total;
      if (st.isComplete) doneModules += 1;
    }
    const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;
    return { doneTopics, totalTopics, doneModules, totalModules: sub.modules.length, pct };
  };

  const totalModules = subjects.reduce((sum, s) => sum + s.modules.length, 0);
  const completedModules = subjects.reduce((sum, s) => sum + getSubjectStats(s).doneModules, 0);
  const totalTopics = subjects.reduce((sum, s) => sum + getSubjectStats(s).totalTopics, 0);
  const completedTopics = subjects.reduce((sum, s) => sum + getSubjectStats(s).doneTopics, 0);
  const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const spaceNotes = space.fullNotes ?? [];
  const fullNotesCount = spaceNotes.filter((n) => n.kind === 'full').length;
  const priorityNotesCount = spaceNotes.filter((n) => n.kind === 'priority').length;
  const pyqCount = space.pyqItems?.length ?? 0;
  const quizSets = useMemo(
    () => buildExpandedSpaceQuizzes(space),
    [space.id, space.fullNotes, space.quizzes, space.syllabusModules]
  );

  const orderSubjects = (extras: string[]) => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const s of subjects) {
      if (!seen.has(s.subject)) {
        seen.add(s.subject);
        ordered.push(s.subject);
      }
    }
    for (const name of extras) {
      if (name && !seen.has(name)) {
        seen.add(name);
        ordered.push(name);
      }
    }
    return ordered;
  };

  const noteSubjects = useMemo(
    () => orderSubjects(spaceNotes.map((n) => n.subject)),
    [subjects, spaceNotes]
  );

  const pyqItemsList = space.pyqItems ?? [];
  const pyqSubjects = useMemo(
    () => orderSubjects(pyqItemsList.map((p) => p.subject)),
    [subjects, pyqItemsList]
  );

  const quizSubjects = useMemo(
    () =>
      orderSubjects(
        quizSets.filter((q) => q.scope !== 'combined').map((q) => q.subject)
      ),
    [subjects, quizSets]
  );
  const combinedQuizzes = useMemo(
    () => quizSets.filter((q) => q.scope === 'combined'),
    [quizSets]
  );

  const getVideoModuleLabel = (vid: SpaceResource) => {
    const tag = `${vid.durationLabel || ''} ${vid.title || ''}`;
    if (/\bAll Mod/i.test(tag)) return 'All Modules';
    const romanMatch = tag.match(/\bMod(?:ule)?\s*(VIII|VII|VI|IV|V|III|II|I|[1-8])\b/i);
    if (romanMatch) {
      const token = romanMatch[1].toUpperCase();
      const mapNum: Record<string, string> = {
        '1': 'I', '2': 'II', '3': 'III', '4': 'IV',
        '5': 'V', '6': 'VI', '7': 'VII', '8': 'VIII',
      };
      return `Module ${mapNum[token] || token}`;
    }
    return 'Video Lectures';
  };

  const videoSubjects = useMemo(
    () => orderSubjects(videoResources.map((v) => v.subject)),
    [subjects, videoResources]
  );

  const moduleSortRank = (label: string) => {
    const norm = label.toUpperCase();
    const romanMap: Array<[RegExp, number]> = [
      [/\bVIII\b|\b8\b/, 8],
      [/\bVII\b|\b7\b/, 7],
      [/\bVI\b|\b6\b/, 6],
      [/\bIV\b|\b4\b/, 4],
      [/\bV\b|\b5\b/, 5],
      [/\bIII\b|\b3\b/, 3],
      [/\bII\b|\b2\b/, 2],
      [/\bI\b|\b1\b/, 1],
    ];
    for (const [rx, rank] of romanMap) {
      if (rx.test(norm)) return rank;
    }
    return 99;
  };

  const sortModules = (labels: string[]) =>
    Array.from(new Set(labels)).sort((a, b) => {
      const ra = moduleSortRank(a);
      const rb = moduleSortRank(b);
      return ra !== rb ? ra - rb : a.localeCompare(b);
    });

  const activeNoteKind: 'full' | 'priority' =
    section === 'priority-notes' ? 'priority' : noteKindFilter;
  const kindNotes = spaceNotes.filter((n) => n.kind === activeNoteKind);

  const availableModulesForSelectedSubject = useMemo(() => {
    if (noteSubjectFilter === 'all') return [];
    const mods: string[] = [];
    const matchedSub = subjects.find((s) => s.subject === noteSubjectFilter);
    if (matchedSub) {
      for (const m of matchedSub.modules) mods.push(m.moduleLabel);
    }
    for (const n of kindNotes) {
      if (n.subject === noteSubjectFilter) mods.push(n.moduleLabel);
    }
    return sortModules(mods);
  }, [noteSubjectFilter, subjects, kindNotes]);

  const filteredNotes = kindNotes.filter((n) => {
    if (noteSubjectFilter !== 'all' && n.subject !== noteSubjectFilter) return false;
    if (noteModuleFilter !== 'all' && n.moduleLabel !== noteModuleFilter) return false;
    return true;
  });

  // PYQ module drill-down helpers
  const pyqModulesForSelectedSubject = useMemo(() => {
    if (pyqSubjectFilter === 'all') return [];
    return sortModules(
      pyqItemsList
        .filter((p) => p.subject === pyqSubjectFilter)
        .map((p) => p.module?.trim() || 'Common / High-Priority')
    );
  }, [pyqSubjectFilter, pyqItemsList]);

  const papersForSelectedSubject = useMemo(
    () =>
      pyqSubjectFilter === 'all'
        ? yearPapers
        : yearPapers.filter((paper) => paper.subject === pyqSubjectFilter),
    [yearPapers, pyqSubjectFilter]
  );

  const matchesPyqYear = (yearValue: string) => {
    if (pyqYearFilter === 'all') return true;
    const y = (yearValue || '').trim();
    if (pyqYearFilter === 'common') return !['2024', '2023', '2022'].includes(y);
    return y === pyqYearFilter;
  };

  const filteredPyqs = pyqItemsList.filter((p) => {
    if (pyqSubjectFilter !== 'all' && p.subject !== pyqSubjectFilter) return false;
    const mod = p.module?.trim() || 'Common / High-Priority';
    if (pyqModuleFilter !== 'all' && mod !== pyqModuleFilter) return false;
    if (!matchesPyqYear(p.year)) return false;
    return true;
  });

  // Quiz module drill-down helpers
  const quizModulesForSelectedSubject = useMemo(() => {
    if (quizSubjectFilter === 'all' || quizSubjectFilter === '__combined__') return [];
    return sortModules(
      quizSets
        .filter((q) => q.scope !== 'combined' && q.subject === quizSubjectFilter)
        .map((q) => q.moduleLabel || 'Module I')
    );
  }, [quizSubjectFilter, quizSets]);

  const filteredQuizzes = quizSets.filter((q) => {
    if (quizSubjectFilter === '__combined__') return q.scope === 'combined';
    if (quizSubjectFilter !== 'all' && (q.scope === 'combined' || q.subject !== quizSubjectFilter)) {
      return false;
    }
    if (quizModuleFilter !== 'all' && (q.moduleLabel || 'Module I') !== quizModuleFilter) {
      return false;
    }
    return true;
  });

  // Video module drill-down helpers
  const videoModulesForSelectedSubject = useMemo(() => {
    if (videoSubjectFilter === 'all') return [];
    return sortModules(
      videoResources
        .filter((v) => v.subject === videoSubjectFilter)
        .map((v) => getVideoModuleLabel(v))
    );
  }, [videoSubjectFilter, videoResources]);

  const filteredVideos = videoResources.filter((v) => {
    if (videoSubjectFilter !== 'all' && v.subject !== videoSubjectFilter) return false;
    if (videoModuleFilter !== 'all' && getVideoModuleLabel(v) !== videoModuleFilter) return false;
    return true;
  });

  const activeVideo =
    filteredVideos.find((v) => v.id === selectedVideoId) ?? filteredVideos[0] ?? null;
  const activeVideoEmbed = activeVideo ? getYouTubeEmbedUrl(activeVideo.url) : null;

  const activeQuiz: SpaceQuizSet | null =
    quizSets.find((q) => q.id === activeQuizId) ?? null;

  const activeSubject =
    subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0] ?? null;

  if (addingContent) {
    return (
      <SpaceBlankCanvas
        mode="add-resource"
        spaceName={space.name}
        defaultTrack={space.examTrack}
        notes={notes}
        onCancel={() => setAddingContent(false)}
        onAddResource={(resource) => {
          onAddResource(space.id, resource);
          setAddingContent(false);
        }}
        onShareNoteCopy={(note) => {
          onShareNoteCopy(note, space.id);
          setAddingContent(false);
        }}
      />
    );
  }

  const handleToggleModule = (subjectId: string, moduleId: string) => {
    onUpdateSpace(space.id, (s) => ({
      ...s,
      syllabusModules: (s.syllabusModules ?? []).map((sub) =>
        sub.id !== subjectId
          ? sub
          : {
              ...sub,
              modules: sub.modules.map((m) => {
                if (m.id !== moduleId) return m;
                const { isComplete } = getModuleStats(m);
                const nextDone = !isComplete;
                return {
                  ...m,
                  completed: nextDone,
                  completedTopics: nextDone ? [...m.topics] : [],
                };
              }),
            }
      ),
    }));
  };

  const handleToggleTopic = (subjectId: string, moduleId: string, topic: string) => {
    onUpdateSpace(space.id, (s) => ({
      ...s,
      syllabusModules: (s.syllabusModules ?? []).map((sub) =>
        sub.id !== subjectId
          ? sub
          : {
              ...sub,
              modules: sub.modules.map((m) => {
                if (m.id !== moduleId) return m;
                const nextSet = new Set(getCompletedTopicSet(m));
                if (nextSet.has(topic)) {
                  nextSet.delete(topic);
                } else {
                  nextSet.add(topic);
                }
                const nextTopics = m.topics.filter((t) => nextSet.has(t));
                const allDone = m.topics.length > 0 && nextTopics.length === m.topics.length;
                return {
                  ...m,
                  completed: allDone,
                  completedTopics: nextTopics,
                };
              }),
            }
      ),
    }));
  };

  const handleToggleSubject = (subjectId: string, markComplete: boolean) => {
    onUpdateSpace(space.id, (s) => ({
      ...s,
      syllabusModules: (s.syllabusModules ?? []).map((sub) =>
        sub.id !== subjectId
          ? sub
          : {
              ...sub,
              modules: sub.modules.map((m) => ({
                ...m,
                completed: markComplete,
                completedTopics: markComplete ? [...m.topics] : [],
              })),
            }
      ),
    }));
  };

  const openNoteComposerFor = (subject?: string, moduleLabel?: string) => {
    if (subject) setNewNoteSubject(subject);
    if (moduleLabel) setNewNoteModule(moduleLabel);
    setStructureError(null);
    setStructuredNotice(null);
    setComposerTab('write');
    setNoteComposerOpen(true);
  };

  const handleConvertToStructuredNote = async () => {
    const sourceText = rawNoteDraft.trim() || newNoteContent.trim();
    if (sourceText.length < 10) {
      setStructureError('Write at least a few sentences of notes before converting.');
      return;
    }
    setStructuringNote(true);
    setStructureError(null);
    setStructuredNotice(null);
    try {
      const res = await fetch('/api/ai/notes/structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawNotes: sourceText,
          title: newNoteTitle.trim(),
          subject: newNoteSubject.trim() || space.examTrack,
          moduleLabel: newNoteModule.trim() || 'Module I',
          kind: activeNoteKind,
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        markdown?: string;
        error?: string;
      };
      if (!res.ok || !data.markdown) {
        setStructureError(data.error || 'Could not structure those notes right now. Please try again.');
        return;
      }
      if (data.title) setNewNoteTitle(data.title);
      setNewNoteContent(data.markdown);
      setComposerTab('preview');
      setStructuredNotice('Converted into structured notes with title, headings, bullet points & diagram.');
    } catch {
      setStructureError('Network error while structuring notes. Check connection and try again.');
    } finally {
      setStructuringNote(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const finalContent = newNoteContent.trim() || rawNoteDraft.trim();
    if (!finalContent) return;
    const finalTitle =
      newNoteTitle.trim() ||
      finalContent.split('\n')[0].replace(/^#+\s*/, '').slice(0, 80) ||
      `${newNoteSubject} — ${newNoteModule}`;
    const matchedSub = subjects.find(
      (s) => s.subject.toLowerCase() === newNoteSubject.trim().toLowerCase()
    );
    const entry: SpaceNoteEntry = {
      id: `sn-${Date.now()}`,
      subject: newNoteSubject.trim() || space.examTrack,
      courseCode: matchedSub?.code,
      moduleLabel: newNoteModule.trim() || 'Module I',
      title: finalTitle,
      kind: activeNoteKind,
      content: finalContent,
      updatedAt: new Date().toISOString(),
      authorName: profile.displayName,
    };
    onUpdateSpace(space.id, (s) => ({
      ...s,
      fullNotes: [entry, ...(s.fullNotes ?? [])],
    }));
    setNewNoteTitle('');
    setNewNoteContent('');
    setRawNoteDraft('');
    setStructureError(null);
    setStructuredNotice(null);
    setComposerTab('write');
    setNoteComposerOpen(false);
  };

  const handleAddPyq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pyqQuestion.trim()) return;
    const entry: SpacePYQItem = {
      id: `spyq-${Date.now()}`,
      year: pyqYear.trim() || '2024',
      subject: pyqSubject.trim() || space.examTrack,
      module: pyqModule.trim() || 'Module I',
      marks: Number(pyqMarks) || 10,
      question: pyqQuestion.trim(),
      answer: pyqAnswer.trim() || 'Discuss solution in the Conversation tab.',
      addedBy: profile.displayName,
    };
    onUpdateSpace(space.id, (s) => ({
      ...s,
      pyqItems: [entry, ...(s.pyqItems ?? [])],
    }));
    setPyqQuestion('');
    setPyqAnswer('');
    setExpandedPyqId(entry.id);
    setPyqComposerOpen(false);
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVidTitle.trim() || !newVidUrl.trim()) return;
    onAddResource(space.id, {
      title: newVidTitle.trim(),
      kind: 'video',
      subject: newVidSubject.trim() || space.examTrack,
      summary: `Embedded video lecture for ${newVidSubject.trim() || space.examTrack}.`,
      url: newVidUrl.trim(),
      durationLabel: newVidDuration.trim() || 'Video Lecture',
    });
    setNewVidTitle('');
    setNewVidUrl('');
    setNewVidDuration('');
    setVideoComposerOpen(false);
  };

  const startQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const spaceBadge = (id: SpaceSection): string | null => {
    if (id === 'syllabus' && totalModules > 0) return `${subjects.length}`;
    if (id === 'notes' && fullNotesCount > 0) return `${fullNotesCount}`;
    if (id === 'priority-notes' && priorityNotesCount > 0) return `${priorityNotesCount}`;
    if (id === 'pyq' && pyqCount > 0) return `${pyqCount}`;
    if (id === 'quizzes' && quizSets.length > 0) return `${quizSets.length}`;
    if (id === 'videos' && videoResources.length > 0) return `${videoResources.length}`;
    return null;
  };

  const navigateToSection = (next: SpaceSection) => {
    setSection(next);
    setNoteComposerOpen(false);
    setPyqComposerOpen(false);
    setVideoComposerOpen(false);
    if (next === 'notes') {
      setNoteKindFilter('full');
      setNoteSubjectFilter('all');
      setNoteModuleFilter('all');
    } else if (next === 'priority-notes') {
      setNoteKindFilter('priority');
      setNoteSubjectFilter('all');
      setNoteModuleFilter('all');
    } else if (next === 'pyq') {
      setPyqSubjectFilter('all');
      setPyqModuleFilter('all');
      setPyqYearFilter('all');
      setExpandedPyqId(null);
    } else if (next === 'quizzes') {
      setQuizSubjectFilter('all');
      setQuizModuleFilter('all');
      setActiveQuizId(null);
    } else if (next === 'videos') {
      setVideoSubjectFilter('all');
      setVideoModuleFilter('all');
    }
    if (next !== 'quizzes') setActiveQuizId(null);
  };

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (pdfPreview) {
        closePdfPreview();
        return true;
      }
      if (reportOpen) {
        setReportOpen(null);
        return true;
      }
      if (membersOpen) {
        setMembersOpen(false);
        return true;
      }
      if (addingContent) {
        setAddingContent(false);
        return true;
      }
      if (noteComposerOpen) {
        setNoteComposerOpen(false);
        return true;
      }
      if (pyqComposerOpen) {
        setPyqComposerOpen(false);
        return true;
      }
      if (videoComposerOpen) {
        setVideoComposerOpen(false);
        return true;
      }
      if (activeQuizId) {
        setActiveQuizId(null);
        return true;
      }
      if (section === 'notes' || section === 'priority-notes') {
        if (noteModuleFilter !== 'all') {
          setNoteModuleFilter('all');
          return true;
        }
        if (noteSubjectFilter !== 'all') {
          setNoteSubjectFilter('all');
          return true;
        }
      }
      if (section === 'pyq') {
        if (pyqModuleFilter !== 'all') {
          setPyqModuleFilter('all');
          return true;
        }
        if (pyqSubjectFilter !== 'all') {
          setPyqSubjectFilter('all');
          return true;
        }
      }
      if (section === 'quizzes') {
        if (quizModuleFilter !== 'all') {
          setQuizModuleFilter('all');
          return true;
        }
        if (quizSubjectFilter !== 'all') {
          setQuizSubjectFilter('all');
          return true;
        }
      }
      if (section === 'videos') {
        if (videoModuleFilter !== 'all') {
          setVideoModuleFilter('all');
          return true;
        }
        if (videoSubjectFilter !== 'all') {
          setVideoSubjectFilter('all');
          return true;
        }
      }
      if (section !== 'dashboard') {
        navigateToSection('dashboard');
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [
    onRegisterBackHandler,
    pdfPreview,
    reportOpen,
    membersOpen,
    addingContent,
    noteComposerOpen,
    pyqComposerOpen,
    videoComposerOpen,
    activeQuizId,
    section,
    noteModuleFilter,
    noteSubjectFilter,
    pyqModuleFilter,
    pyqSubjectFilter,
    quizModuleFilter,
    quizSubjectFilter,
    videoModuleFilter,
    videoSubjectFilter,
  ]);

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100dvh-54px)]">
      {/* Inside-Space Side Panel (Desktop / Tablet) */}
      <aside className="hidden md:flex w-[228px] shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] sticky top-[54px] h-[calc(100dvh-54px)] overflow-y-auto">
        <div className="border-b border-[var(--border-hairline)] p-3.5 space-y-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Global Spaces</span>
          </button>

          <div className="flex items-start gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: space.accentColor }}
            >
              <Globe2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-display font-extrabold leading-snug text-[var(--text-onyx)] line-clamp-2">
                {space.name}
              </div>
              <div className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                {space.memberCount} members
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2.5 space-y-1" aria-label="Space navigation">
          {SIDE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            const badge = spaceBadge(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToSection(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate text-left">{item.label}</span>
                {badge && (
                  <span className="rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)] tabular-nums border border-[var(--border-hairline)]">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-hairline)] p-2.5 space-y-1.5">
          <button
            type="button"
            onClick={() => setMembersOpen(true)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Members ({space.members.length})</span>
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleJoin(space.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-[11.5px] font-semibold cursor-pointer ${
                space.joined
                  ? 'border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                  : 'bg-[var(--navy)] text-[var(--navy-ink)] hover:opacity-90'
              }`}
            >
              {space.joined && <LogOut className="h-3 w-3" />}
              <span>{space.joined ? 'Leave' : 'Join'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReportOpen({ type: 'space', id: space.id, label: space.name })}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-amber-600 cursor-pointer"
              aria-label="Report space"
              title="Report space"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Inside-Space Content */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Mobile header + sticky horizontal section strip */}
        <div className="md:hidden sticky top-[54px] z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-topbar)] backdrop-blur-md px-3 pt-2 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[18px] px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Spaces</span>
            </button>
            <span className="truncate font-display text-xs font-semibold text-[var(--text-onyx)]">
              {space.name}
            </span>
            <button
              type="button"
              onClick={() => onToggleJoin(space.id)}
              className={`shrink-0 min-h-[32px] rounded-[18px] px-3 text-[11px] font-semibold cursor-pointer ${
                space.joined
                  ? 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  : 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
              }`}
            >
              {space.joined ? 'Joined' : 'Join'}
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {SIDE_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id)}
                  className={`inline-flex shrink-0 min-h-[38px] items-center gap-1.5 rounded-[18px] px-3.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section body */}
        <div className="mx-auto w-full max-w-[1000px] px-3.5 py-4 sm:px-6 sm:py-5 lg:px-8 space-y-5 flex-1">
          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-5">
              <section className="ui-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] inline-flex items-center gap-1.5">
                      <Globe2 className="h-3 w-3" strokeWidth={1.75} />
                      Global Space · {space.examTrack}
                    </span>
                    <h2 className="font-display text-2xl sm:text-[32px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)] leading-[1.12]">
                      {space.name}
                    </h2>
                    <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                      {space.description}
                    </p>
                  </div>

                  {space.syllabusPdfUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPdfPreview({
                          title: `${space.name} — Syllabus PDF`,
                          url: space.syllabusPdfUrl!,
                        })
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Open Syllabus PDF</span>
                    </button>
                  )}
                </div>

                {totalModules > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
                      <span>Overall Syllabus Completion</span>
                      <span className="font-mono text-[11.5px] text-[var(--text-onyx)] tabular-nums">
                        {completedTopics}/{totalTopics} topics · {completedModules}/{totalModules} modules ({progressPct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#f5f5f5] dark:bg-[#262626] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0a0a0a] dark:bg-[#fafafa] transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Quick Stat Tiles */}
              <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  { label: 'Subjects', val: subjects.length, target: 'syllabus' as SpaceSection },
                  { label: 'Full Notes', val: fullNotesCount, target: 'notes' as SpaceSection },
                  { label: 'High Priority', val: priorityNotesCount, target: 'priority-notes' as SpaceSection },
                  { label: 'PYQ Papers', val: pyqCount, target: 'pyq' as SpaceSection },
                  { label: 'Quizzes', val: quizSets.length, target: 'quizzes' as SpaceSection },
                  { label: 'Videos', val: videoResources.length, target: 'videos' as SpaceSection },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => navigateToSection(stat.target)}
                    className="ui-card p-4 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                  >
                    <div className="mono-label text-[var(--text-muted)] !text-[10px]">{stat.label}</div>
                    <div className="mt-1 font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--text-onyx)] tabular-nums">
                      {stat.val}
                    </div>
                  </button>
                ))}
              </section>

              {/* Subjects Grid */}
              {subjects.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[var(--text-onyx)]">
                      All {subjects.length} Subjects (Extracted from Syllabus PDF)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSection('syllabus')}
                      className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      View full syllabus
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {subjects.map((sub) => {
                      const st = getSubjectStats(sub);
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubjectId(sub.id);
                            setSection('syllabus');
                          }}
                          className="ui-card flex flex-col justify-between gap-3 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                                {sub.code}
                              </span>
                              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                                {st.doneTopics}/{st.totalTopics} topics
                              </span>
                            </div>
                            <h4 className="font-display text-[14px] font-semibold text-[var(--text-onyx)] leading-snug">
                              {sub.subject}
                            </h4>
                          </div>
                          <div className="space-y-1.5">
                            <div className="h-1.5 w-full rounded-full bg-[#f5f5f5] dark:bg-[#262626] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0a0a0a] dark:bg-[#fafafa] transition-all"
                                style={{ width: `${st.pct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                              <span>{st.doneModules}/{st.totalModules} modules</span>
                              <span className="font-mono font-medium text-[var(--text-onyx)] tabular-nums">{st.pct}%</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Quick Jump Row */}
              <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Take a Quiz', icon: Trophy, target: 'quizzes' as SpaceSection },
                  { label: 'Read High-Priority', icon: Star, target: 'notes' as SpaceSection, extra: () => setNoteKindFilter('priority') },
                  { label: 'Watch Video Lectures', icon: Video, target: 'videos' as SpaceSection },
                  { label: 'Join Conversation', icon: MessageSquare, target: 'conversation' as SpaceSection },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        act.extra?.();
                        setSection(act.target);
                      }}
                      className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-violet)] hover:text-[var(--brand-violet)] cursor-pointer transition-colors"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[var(--brand-violet)]" />
                      <span className="truncate">{act.label}</span>
                    </button>
                  );
                })}
              </section>
            </div>
          )}

          {/* 2. SYLLABUS (Module-wise from PDF) */}
          {section === 'syllabus' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[var(--text-onyx)]">
                    Syllabus — Module Wise
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {subjects.length > 0
                      ? 'Extracted completely from the attached official BPUT 5th Semester syllabus PDF.'
                      : 'Track shared syllabus topics inside this space.'}
                  </p>
                </div>

                {space.syllabusPdfUrl && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPdfPreview({
                          title: `${space.name} — Syllabus PDF`,
                          url: space.syllabusPdfUrl!,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-3.5 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Preview PDF</span>
                    </button>
                    <a
                      href={space.syllabusPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                )}
              </div>

              {subjects.length > 0 ? (
                <>
                  {/* Overall Syllabus Progress Summary */}
                  <div className="ui-card p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[var(--text-onyx)]">
                        Total Progress Across All {subjects.length} Subjects
                      </span>
                      <span className="font-mono text-[11.5px] font-medium text-[var(--text-onyx)] tabular-nums">
                        {completedTopics}/{totalTopics} topics · {completedModules}/{totalModules} modules ({progressPct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#f5f5f5] dark:bg-[#262626] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0a0a0a] dark:bg-[#fafafa] transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Subject-wise selector cards with checkmarks */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {subjects.map((sub) => {
                      const active = activeSubject?.id === sub.id;
                      const st = getSubjectStats(sub);
                      const allDone = st.totalTopics > 0 && st.doneTopics === st.totalTopics;

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSelectedSubjectId(sub.id)}
                          className={`flex flex-col gap-2.5 rounded-[20px] border p-4 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#0a0a0a] bg-[var(--bg-surface)] dark:border-[#fafafa] shadow-[var(--shadow-subtle)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-alt)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`status-pill font-mono !text-[10px] ${
                                active || allDone
                                  ? 'bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                  : 'bg-[#f5f5f5] text-[#171717] dark:bg-[#262626] dark:text-[#fafafa]'
                              }`}
                            >
                              {sub.code}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                              {allDone && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--text-onyx)]" strokeWidth={2} />}
                              {st.doneTopics}/{st.totalTopics}
                            </span>
                          </div>
                          <div className="truncate font-display text-[13.5px] font-semibold text-[var(--text-onyx)]">
                            {sub.subject}
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#f5f5f5] dark:bg-[#262626] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0a0a0a] dark:bg-[#fafafa] transition-all"
                              style={{ width: `${st.pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeSubject && (() => {
                    const subStats = getSubjectStats(activeSubject);
                    const subAllDone =
                      subStats.totalTopics > 0 && subStats.doneTopics === subStats.totalTopics;

                    return (
                      <div className="space-y-4">
                        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-0.5">
                              <span className="mono-label text-[var(--brand-violet)]">
                                {activeSubject.code} · Credits ({activeSubject.credits || '3-0-0'})
                              </span>
                              <h3 className="font-display text-lg font-extrabold text-[var(--text-onyx)]">
                                {activeSubject.subject}
                              </h3>
                              <p className="text-[11.5px] text-[var(--text-muted)] tabular-nums">
                                {subStats.doneTopics}/{subStats.totalTopics} topics completed ·{' '}
                                {subStats.doneModules}/{subStats.totalModules} modules completed ({subStats.pct}%)
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleSubject(activeSubject.id, !subAllDone)}
                              className={`inline-flex h-9 items-center gap-1.5 rounded-[18px] px-4 text-[12.5px] font-medium transition-colors cursor-pointer ${
                                subAllDone
                                  ? 'border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] text-[var(--text-onyx)]'
                                  : 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                              <span>{subAllDone ? 'Subject completed' : 'Mark subject done'}</span>
                            </button>
                          </div>

                          <div className="h-2 w-full rounded-full bg-[#f5f5f5] dark:bg-[#262626] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0a0a0a] dark:bg-[#fafafa] transition-all"
                              style={{ width: `${subStats.pct}%` }}
                            />
                          </div>

                          {activeSubject.outcomes && activeSubject.outcomes.length > 0 && (
                            <div className="pt-2 border-t border-[var(--border-hairline)]">
                              <div className="mono-label text-[var(--text-muted)] mb-1">
                                Course Outcomes
                              </div>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[12px] text-[var(--text-secondary)]">
                                {activeSubject.outcomes.map((o) => (
                                  <li key={o}>• {o}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Module-wise & Topic-wise Checklists */}
                        <div className="space-y-3">
                          {activeSubject.modules.map((mod) => {
                            const modStats = getModuleStats(mod);
                            return (
                              <div
                                key={mod.id}
                                className="ui-card overflow-hidden transition-colors"
                              >
                                {/* Module header with check-all toggle */}
                                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-5 py-3.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleModule(activeSubject.id, mod.id)}
                                    className="flex flex-1 min-w-0 items-start gap-2.5 text-left cursor-pointer"
                                    title={modStats.isComplete ? 'Unmark entire module' : 'Mark all topics in module complete'}
                                  >
                                    <span
                                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                        modStats.isComplete
                                          ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafafa] dark:border-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                          : modStats.done > 0
                                          ? 'border-[#171717] bg-[#f5f5f5] dark:border-[#fafafa] dark:bg-[#262626]'
                                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                                      }`}
                                    >
                                      {modStats.isComplete ? (
                                        <Check className="h-3 w-3" strokeWidth={2.75} />
                                      ) : modStats.done > 0 ? (
                                        <span className="h-2 w-2 rounded-full bg-[#171717] dark:bg-[#fafafa]" />
                                      ) : null}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="status-pill bg-[#f5f5f5] text-[#171717] dark:bg-[#262626] dark:text-[#fafafa] !text-[10px]">
                                          {mod.moduleLabel}
                                        </span>
                                        {mod.hours && (
                                          <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                                            {mod.hours}
                                          </span>
                                        )}
                                      </div>
                                      <h4
                                        className={`mt-1 font-display text-[14px] font-semibold ${
                                          modStats.isComplete
                                            ? 'line-through text-[var(--text-muted)]'
                                            : 'text-[var(--text-onyx)]'
                                        }`}
                                      >
                                        {mod.title}
                                      </h4>
                                    </div>
                                  </button>

                                  <div className="flex shrink-0 items-center gap-2">
                                    <span
                                      className={`status-pill tabular-nums !text-[10.5px] ${
                                        modStats.isComplete
                                          ? 'bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                          : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                                      }`}
                                    >
                                      {modStats.done}/{modStats.total} topics
                                    </span>
                                  </div>
                                </div>

                                {/* Topic-wise checkmarks */}
                                <div className="divide-y divide-[var(--border-hairline)]">
                                  {mod.topics.map((topic) => {
                                    const checked = modStats.doneSet.has(topic);
                                    return (
                                      <button
                                        key={topic}
                                        type="button"
                                        onClick={() =>
                                          handleToggleTopic(activeSubject.id, mod.id, topic)
                                        }
                                        aria-pressed={checked}
                                        className="flex w-full items-start gap-3 px-5 py-2.5 text-left transition-colors hover:bg-[var(--bg-surface-muted)]/60 cursor-pointer"
                                      >
                                        <span
                                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                                            checked
                                              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafafa] dark:border-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                                          }`}
                                        >
                                          {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                                        </span>
                                        <span
                                          className={`text-xs leading-relaxed ${
                                            checked
                                              ? 'line-through text-[var(--text-muted)]'
                                              : 'text-[var(--text-primary)]'
                                          }`}
                                        >
                                          {topic}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <SpaceToolkit
                  space={space}
                  tab="syllabus"
                  authorName={profile.displayName}
                  onUpdateSpace={(updater) => onUpdateSpace(space.id, updater)}
                />
              )}
            </div>
          )}

          {/* 4. FULL NOTES & HIGH PRIORITY NOTES (Separate Sections, Subject → Module → Notes) */}
          {(section === 'notes' || section === 'priority-notes') && (
            <div className="space-y-5">
              {/* Typographic Breadcrumb Trail + Actions */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <nav aria-label="Notes breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => {
                        setNoteSubjectFilter('all');
                        setNoteModuleFilter('all');
                        setNoteComposerOpen(false);
                      }}
                      className={`cursor-pointer transition-colors ${
                        noteSubjectFilter === 'all'
                          ? 'font-medium text-[var(--text-onyx)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                      }`}
                    >
                      {activeNoteKind === 'priority' ? 'High Priority Notes' : 'Full Notes'}
                    </button>
                    {noteSubjectFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <button
                          type="button"
                          onClick={() => {
                            setNoteModuleFilter('all');
                            setNoteComposerOpen(false);
                          }}
                          className={`cursor-pointer transition-colors ${
                            noteModuleFilter === 'all'
                              ? 'font-medium text-[var(--text-onyx)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                          }`}
                        >
                          {noteSubjectFilter}
                        </button>
                      </>
                    )}
                    {noteSubjectFilter !== 'all' && noteModuleFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <span className="font-medium text-[var(--text-onyx)]">
                          {noteModuleFilter}
                        </span>
                      </>
                    )}
                  </nav>
                  <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)]">
                    {noteSubjectFilter === 'all'
                      ? activeNoteKind === 'priority'
                        ? 'High Priority Notes — Subjects'
                        : 'Full Notes — Subjects'
                      : noteModuleFilter === 'all'
                        ? noteSubjectFilter
                        : `${noteModuleFilter} — ${activeNoteKind === 'priority' ? 'High Priority' : 'Full Notes'}`}
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    {noteSubjectFilter === 'all'
                      ? activeNoteKind === 'priority'
                        ? 'Choose a subject to browse exam-ready high-priority revision notes module by module.'
                        : 'Choose a subject to browse complete module-wise study notes.'
                      : noteModuleFilter === 'all'
                        ? `Select a module to open its ${activeNoteKind === 'priority' ? 'high-priority revision sheets' : 'full notes'}.`
                        : 'Read this module’s notes or write rough notes and convert them into structured notes with headings, points & diagrams.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      noteComposerOpen
                        ? setNoteComposerOpen(false)
                        : openNoteComposerFor(
                            noteSubjectFilter !== 'all' ? noteSubjectFilter : undefined,
                            noteModuleFilter !== 'all' ? noteModuleFilter : undefined
                          )
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>
                      {activeNoteKind === 'priority' ? 'Add Priority Note' : 'Add & Structure Note'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Write & Convert to Structured Note Composer */}
              {noteComposerOpen && (() => {
                const matchedComposerSub = subjects.find(
                  (s) => s.subject.toLowerCase() === newNoteSubject.trim().toLowerCase()
                );
                const composerModules = matchedComposerSub?.modules.map((m) => m.moduleLabel) ?? [
                  'Module I',
                  'Module II',
                  'Module III',
                  'Module IV',
                  'Module V',
                ];
                return (
                  <form
                    onSubmit={handleAddNote}
                    className="rounded-2xl border border-[var(--brand-violet)]/35 bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-extrabold text-[var(--text-onyx)] flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-[var(--brand-violet)]" />
                          <span>Write &amp; Convert to Structured Note</span>
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Write rough notes in plain text, then convert into a clean note with Title, Headings, Points &amp; Visual Diagram.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNoteComposerOpen(false)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                        aria-label="Close note composer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div className="space-y-1">
                        <label className="mono-label text-[10px] text-[var(--text-muted)]">Title (optional before convert)</label>
                        <input
                          value={newNoteTitle}
                          onChange={(e) => setNewNoteTitle(e.target.value)}
                          placeholder="Auto-generated if blank"
                          className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="mono-label text-[10px] text-[var(--text-muted)]">Subject</label>
                        <input
                          list="space-notes-subjects"
                          value={newNoteSubject}
                          onChange={(e) => {
                            const nextSub = e.target.value;
                            setNewNoteSubject(nextSub);
                            const found = subjects.find(
                              (s) => s.subject.toLowerCase() === nextSub.trim().toLowerCase()
                            );
                            if (found?.modules[0]) setNewNoteModule(found.modules[0].moduleLabel);
                          }}
                          placeholder="Subject"
                          className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                        />
                        <datalist id="space-notes-subjects">
                          {noteSubjects.map((s) => (
                            <option key={s} value={s} />
                          ))}
                        </datalist>
                      </div>
                      <div className="space-y-1">
                        <label className="mono-label text-[10px] text-[var(--text-muted)]">Module</label>
                        <input
                          list="space-notes-modules"
                          value={newNoteModule}
                          onChange={(e) => setNewNoteModule(e.target.value)}
                          placeholder="e.g. Module I"
                          className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                        />
                        <datalist id="space-notes-modules">
                          {composerModules.map((mod) => (
                            <option key={mod} value={mod} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    {/* Composer Mode Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                      <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface-muted)] p-0.5">
                        <button
                          type="button"
                          onClick={() => setComposerTab('write')}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                            composerTab === 'write'
                              ? 'bg-[var(--bg-surface)] text-[var(--text-onyx)] shadow-xs'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Write Raw Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setComposerTab('preview')}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                            composerTab === 'preview'
                              ? 'bg-[var(--bg-surface)] text-[var(--brand-violet)] shadow-xs'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <Eye className="h-3 w-3" />
                          <span>Structured Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setComposerTab('markdown')}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                            composerTab === 'markdown'
                              ? 'bg-[var(--bg-surface)] text-[var(--text-onyx)] shadow-xs'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <FileText className="h-3 w-3" />
                          <span>Edit Structured</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleConvertToStructuredNote()}
                        disabled={structuringNote || (!rawNoteDraft.trim() && !newNoteContent.trim())}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-violet)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer transition-opacity"
                      >
                        {structuringNote ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Structuring…</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Convert to Structured Note</span>
                          </>
                        )}
                      </button>
                    </div>

                    {structureError && (
                      <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/[0.08] px-3 py-2 text-xs text-red-600 dark:text-red-300">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{structureError}</span>
                      </div>
                    )}

                    {structuredNotice && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{structuredNotice}</span>
                      </div>
                    )}

                    {composerTab === 'write' && (
                      <textarea
                        value={rawNoteDraft}
                        onChange={(e) => setRawNoteDraft(e.target.value)}
                        rows={6}
                        placeholder="Write or paste rough class notes here... Example: TCP congestion control has slow start where cwnd doubles each RTT until ssthresh, then congestion avoidance increases cwnd linearly by 1 MSS per RTT. On timeout ssthresh becomes cwnd/2 and cwnd resets to 1 MSS. On 3 duplicate ACKs fast retransmit and fast recovery halve cwnd."
                        className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed"
                      />
                    )}

                    {composerTab === 'markdown' && (
                      <textarea
                        value={newNoteContent}
                        onChange={(e) => setNewNoteContent(e.target.value)}
                        rows={8}
                        placeholder="Structured Markdown with # Title, ## Headings, - points, and ```diagram JSON block..."
                        className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-[11.5px] leading-relaxed"
                      />
                    )}

                    {composerTab === 'preview' && (
                      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 min-h-[140px]">
                        {(newNoteContent.trim() || rawNoteDraft.trim()) ? (
                          <MarkdownContent
                            content={newNoteContent.trim() || rawNoteDraft.trim()}
                            className="text-xs sm:text-[13px]"
                          />
                        ) : (
                          <p className="text-xs text-[var(--text-muted)] text-center py-8">
                            Write rough notes and click &ldquo;Convert to Structured Note&rdquo; to preview title, headings, bullet points &amp; diagram here.
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Saves to <strong>{newNoteSubject || space.examTrack}</strong> · <strong>{newNoteModule || 'Module I'}</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNoteComposerOpen(false)}
                          className="rounded-full border border-[var(--border-hairline)] px-4 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!newNoteContent.trim() && !rawNoteDraft.trim()}
                          className="rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] disabled:opacity-40 cursor-pointer"
                        >
                          Save to {activeNoteKind === 'full' ? 'Full Notes' : 'High Priority Notes'}
                        </button>
                      </div>
                    </div>
                  </form>
                );
              })()}

              {/* STEP 1: SUBJECTS PAGE */}
              {noteSubjectFilter === 'all' && (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {noteSubjects.map((subj) => {
                    const subMeta = subjects.find((s) => s.subject === subj);
                    const subCount = kindNotes.filter((n) => n.subject === subj).length;
                    const modSet = new Set<string>();
                    subMeta?.modules.forEach((m) => modSet.add(m.moduleLabel));
                    kindNotes
                      .filter((n) => n.subject === subj)
                      .forEach((n) => modSet.add(n.moduleLabel));

                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => {
                          setNoteSubjectFilter(subj);
                          setNoteModuleFilter('all');
                          setNoteComposerOpen(false);
                        }}
                        className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                              {subMeta?.code || 'SUBJECT'}
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                              {modSet.size} {modSet.size === 1 ? 'module' : 'modules'}
                            </span>
                          </div>
                          <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-onyx)] leading-snug">
                            {subj}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                          <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                            {subCount} {activeNoteKind === 'priority' ? 'Priority' : 'Full'} {subCount === 1 ? 'Note' : 'Notes'}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 2: MODULES PAGE (for selected subject) */}
              {noteSubjectFilter !== 'all' && noteModuleFilter === 'all' && (() => {
                const subMeta = subjects.find((s) => s.subject === noteSubjectFilter);
                return (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => {
                        setNoteSubjectFilter('all');
                        setNoteModuleFilter('all');
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>All Subjects</span>
                    </button>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {availableModulesForSelectedSubject.map((modLabel) => {
                        const modMeta = subMeta?.modules.find(
                          (m) => m.moduleLabel.toLowerCase() === modLabel.toLowerCase()
                        );
                        const modCount = kindNotes.filter(
                          (n) =>
                            n.subject === noteSubjectFilter &&
                            n.moduleLabel === modLabel
                        ).length;

                        return (
                          <div
                            key={modLabel}
                            className="ui-card flex flex-col justify-between gap-4 p-5 hover:bg-[var(--bg-surface-alt)] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setNoteModuleFilter(modLabel);
                                setNoteComposerOpen(false);
                              }}
                              className="text-left space-y-2 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10.5px]">
                                  {modLabel}
                                </span>
                                {modMeta?.hours && (
                                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                    {modMeta.hours}
                                  </span>
                                )}
                              </div>
                              <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)] leading-snug">
                                {modMeta?.title || `${noteSubjectFilter} — ${modLabel}`}
                              </h3>
                            </button>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setNoteModuleFilter(modLabel);
                                  setNoteComposerOpen(false);
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded-[18px] bg-[#f5f5f5] dark:bg-[#262626] px-3 text-[11.5px] font-medium text-[#171717] dark:text-[#fafafa] hover:bg-[#e5e5e5] dark:hover:bg-[#333333] cursor-pointer tabular-nums"
                              >
                                {activeNoteKind === 'priority' && <Star className="h-3 w-3" strokeWidth={1.75} />}
                                <span>
                                  Open {activeNoteKind === 'priority' ? 'Priority' : 'Notes'} ({modCount})
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openNoteComposerFor(noteSubjectFilter, modLabel)}
                                className="inline-flex h-7 items-center gap-1 rounded-[18px] px-2.5 text-[11.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-onyx)] cursor-pointer"
                              >
                                <Plus className="h-3 w-3" strokeWidth={1.75} />
                                <span>Write</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* STEP 3: MODULE NOTES */}
              {noteSubjectFilter !== 'all' && noteModuleFilter !== 'all' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNoteModuleFilter('all');
                        setNoteComposerOpen(false);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Back to {noteSubjectFilter} Modules</span>
                    </button>
                  </div>

                  {filteredNotes.length === 0 ? (
                    <div className="ui-card border-dashed p-10 text-center space-y-3">
                      <p className="text-[13px] text-[var(--text-muted)]">
                        No {activeNoteKind === 'full' ? 'full notes' : 'high-priority notes'} in{' '}
                        <strong className="text-[var(--text-onyx)]">{noteSubjectFilter} · {noteModuleFilter}</strong> yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => openNoteComposerFor(noteSubjectFilter, noteModuleFilter)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Write &amp; Structure Note</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredNotes.map((note) => (
                        <article
                          key={note.id}
                          className="ui-card p-5 sm:p-6 space-y-3.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`status-pill !text-[10px] ${
                                    note.kind === 'priority'
                                      ? 'bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                      : 'bg-[#f5f5f5] text-[#171717] dark:bg-[#262626] dark:text-[#fafafa]'
                                  }`}
                                >
                                  {note.kind === 'priority' ? 'HIGH PRIORITY' : 'FULL NOTE'}
                                </span>
                                <span className="mono-label text-[10px] text-[var(--text-muted)]">
                                  {note.subject} · {note.moduleLabel}
                                </span>
                              </div>
                              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--text-onyx)]">
                                {note.title}
                              </h3>
                            </div>
                            <span className="text-[11.5px] text-[var(--text-muted)]">
                              By {note.authorName} · {formatRelativeTime(note.updatedAt)}
                            </span>
                          </div>
                          <MarkdownContent content={note.content} className="text-[13.5px]" />
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 5. PYQ & ANSWERS (Subject → Module → PYQs) */}
          {section === 'pyq' && (
            <div className="space-y-5">
              {/* Breadcrumb + Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <nav aria-label="PYQ breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => {
                        setPyqSubjectFilter('all');
                        setPyqModuleFilter('all');
                        setPyqComposerOpen(false);
                        setExpandedPyqId(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        pyqSubjectFilter === 'all'
                          ? 'font-medium text-[var(--text-onyx)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                      }`}
                    >
                      PYQ
                    </button>
                    {pyqSubjectFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <button
                          type="button"
                          onClick={() => {
                            setPyqModuleFilter('all');
                            setExpandedPyqId(null);
                          }}
                          className={`cursor-pointer transition-colors ${
                            pyqModuleFilter === 'all'
                              ? 'font-medium text-[var(--text-onyx)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                          }`}
                        >
                          {pyqSubjectFilter}
                        </button>
                      </>
                    )}
                    {pyqSubjectFilter !== 'all' && pyqModuleFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <span className="font-medium text-[var(--text-onyx)]">
                          {pyqModuleFilter}
                        </span>
                      </>
                    )}
                  </nav>
                  <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)]">
                    {pyqSubjectFilter === 'all'
                      ? 'PYQ & Model Answers — Subjects'
                      : pyqModuleFilter === 'all'
                        ? pyqSubjectFilter
                        : `${pyqModuleFilter} — PYQ Answers`}
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    {pyqSubjectFilter === 'all'
                      ? 'Open a subject to browse solved previous-year and last-year common questions.'
                      : pyqModuleFilter === 'all'
                        ? 'Select a module or common question set to view solved answers.'
                        : 'Expand any question to read its model answer and check the official question paper archive.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (pyqSubjectFilter !== 'all') setPyqSubject(pyqSubjectFilter);
                    if (pyqModuleFilter !== 'all') setPyqModule(pyqModuleFilter);
                    setPyqComposerOpen((o) => !o);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Add PYQ</span>
                </button>
              </div>

              {/* Year-Based Paper PDF Banner */}
              <div className="ui-card flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]">
                    <FileText className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-[14px] font-semibold text-[var(--text-onyx)]">
                      {pyqSubjectFilter === 'all'
                        ? `${yearPapers.length} Year-Based Question Paper PDFs (2024 · 2023 · 2022)`
                        : `${pyqSubjectFilter} — Question Paper PDFs (2024 · 2023 · 2022)`}
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)]">
                      View or download full 70-mark syllabus-aligned practice question paper PDFs by year and subject.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {space.syllabusPdfUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPdfPreview({
                          title: `${space.name} — Syllabus PDF`,
                          url: space.syllabusPdfUrl!,
                          fileName: 'bput-5th-sem-syllabus.pdf',
                        })
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-[12.5px] font-medium text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-surface-muted)]"
                    >
                      <span>Syllabus PDF</span>
                    </button>
                  )}
                  <a
                    href="https://www.bputonline.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[12.5px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90"
                  >
                    <span>Archive Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                </div>
              </div>

              {pyqComposerOpen && (
                <form
                  onSubmit={handleAddPyq}
                  className="ui-card p-5 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <input
                      value={pyqYear}
                      onChange={(e) => setPyqYear(e.target.value)}
                      placeholder="Year"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-mono"
                    />
                    <input
                      value={pyqSubject}
                      onChange={(e) => setPyqSubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                    />
                    <input
                      value={pyqModule}
                      onChange={(e) => setPyqModule(e.target.value)}
                      placeholder="Module"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                    />
                    <input
                      value={pyqMarks}
                      onChange={(e) => setPyqMarks(e.target.value)}
                      placeholder="Marks"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-mono"
                    />
                  </div>
                  <input
                    value={pyqQuestion}
                    onChange={(e) => setPyqQuestion(e.target.value)}
                    placeholder="Enter question text..."
                    className="w-full rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
                    required
                  />
                  <textarea
                    value={pyqAnswer}
                    onChange={(e) => setPyqAnswer(e.target.value)}
                    rows={3}
                    placeholder="Model answer / solution outline..."
                    className="w-full rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPyqComposerOpen(false)}
                      className="h-9 rounded-[18px] border border-[var(--border-hairline)] px-4 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-9 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 text-xs font-medium text-[#fafafa] dark:text-[#0a0a0a] cursor-pointer"
                    >
                      Save PYQ
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 1: PYQ SUBJECTS */}
              {pyqSubjectFilter === 'all' && (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {pyqSubjects.map((subj) => {
                    const subMeta = subjects.find((s) => s.subject === subj);
                    const subPyqs = pyqItemsList.filter((p) => p.subject === subj);
                    const modCount = new Set(
                      subPyqs.map((p) => p.module?.trim() || 'Common / High-Priority')
                    ).size;
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => {
                          setPyqSubjectFilter(subj);
                          setPyqModuleFilter('all');
                          setExpandedPyqId(null);
                        }}
                        className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                              {subMeta?.code || 'PYQ'}
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                              {modCount} {modCount === 1 ? 'set' : 'sets'}
                            </span>
                          </div>
                          <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-onyx)] leading-snug">
                            {subj}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                          <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                            {subPyqs.length} {subPyqs.length === 1 ? 'Question' : 'Questions'}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 2: PYQ MODULES + YEAR-BASED QUESTION PAPER PDFs */}
              {pyqSubjectFilter !== 'all' && pyqModuleFilter === 'all' && (
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => {
                      setPyqSubjectFilter('all');
                      setPyqModuleFilter('all');
                      setPyqYearFilter('all');
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>All Subjects</span>
                  </button>

                  {papersForSelectedSubject.length > 0 && (
                    <section className="space-y-2.5">
                      <div className="mono-label text-[10.5px] text-[var(--text-muted)]">
                        Year-Based Question Paper PDFs
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {papersForSelectedSubject.map((paper) => (
                          <div
                            key={paper.id}
                            className="ui-card flex flex-col justify-between gap-3 p-4"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="status-pill bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10.5px]">
                                  {paper.year}
                                </span>
                                <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                                  {paper.fullMarks}M · {paper.duration}
                                </span>
                              </div>
                              <div className="font-display text-[14px] font-semibold text-[var(--text-onyx)] leading-snug">
                                {paper.courseCode} · {paper.session}
                              </div>
                              <div className="text-[11.5px] text-[var(--text-muted)]">
                                Part-A ({paper.partA.length} Qs) + Part-B ({paper.partB.length} Qs) · PDF
                              </div>
                            </div>
                            <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] pt-2.5">
                              <button
                                type="button"
                                onClick={() => openYearPaperPdf(paper)}
                                className="flex-1 inline-flex h-8 items-center justify-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[11.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>View PDF</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadQuestionPaperPdf(paper)}
                                className="flex-1 inline-flex h-8 items-center justify-center gap-1.5 rounded-[18px] bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] px-3 text-[11.5px] font-medium hover:opacity-90 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>Download</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {pyqModulesForSelectedSubject.length === 0 ? (
                    <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                      No PYQs added for {pyqSubjectFilter} yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {pyqModulesForSelectedSubject.map((modLabel) => {
                        const modCount = pyqItemsList.filter(
                          (p) =>
                            p.subject === pyqSubjectFilter &&
                            (p.module?.trim() || 'Common / High-Priority') === modLabel
                        ).length;
                        return (
                          <button
                            key={modLabel}
                            type="button"
                            onClick={() => {
                              setPyqModuleFilter(modLabel);
                              setExpandedPyqId(null);
                            }}
                            className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                          >
                            <div className="space-y-2">
                              <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10.5px]">
                                {modLabel}
                              </span>
                              <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)] leading-snug">
                                {pyqSubjectFilter} — {modLabel}
                              </h3>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                              <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                                {modCount} {modCount === 1 ? 'PYQ' : 'PYQs'}
                              </span>
                              <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: MODULE PYQs */}
              {pyqSubjectFilter !== 'all' && pyqModuleFilter !== 'all' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPyqModuleFilter('all');
                        setExpandedPyqId(null);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Back to {pyqSubjectFilter} Modules</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
                      {(
                        [
                          { id: 'all', label: 'All Years' },
                          { id: '2024', label: '2024' },
                          { id: '2023', label: '2023' },
                          { id: '2022', label: '2022' },
                          { id: 'common', label: 'Common' },
                        ] as const
                      ).map((yr) => (
                        <button
                          key={yr.id}
                          type="button"
                          onClick={() => setPyqYearFilter(yr.id)}
                          className={`rounded-[14px] px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                            pyqYearFilter === yr.id
                              ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {yr.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredPyqs.length === 0 ? (
                    <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                      No PYQs found for {pyqSubjectFilter} · {pyqModuleFilter}
                      {pyqYearFilter !== 'all' ? ` (${pyqYearFilter})` : ''}.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredPyqs.map((item) => {
                        const open = expandedPyqId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="ui-card p-5 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="status-pill bg-[#f5f5f5] text-[#171717] dark:bg-[#262626] dark:text-[#fafafa] !text-[10px]">
                                    {item.year}
                                  </span>
                                  <span className="mono-label text-[10px] text-[var(--text-muted)]">
                                    {item.subject}
                                    {item.module ? ` · ${item.module}` : ''}
                                    {item.marks ? ` · ${item.marks} marks` : ''}
                                  </span>
                                </div>
                                <p className="text-[13.5px] font-semibold text-[var(--text-onyx)] leading-relaxed">
                                  {item.question}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setExpandedPyqId(open ? null : item.id)}
                                className={`shrink-0 h-8 rounded-[18px] px-3.5 text-[11.5px] font-medium cursor-pointer transition-colors ${
                                  open
                                    ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                                    : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
                                }`}
                              >
                                {open ? 'Hide' : 'Answer'}
                              </button>
                            </div>

                            {open && (
                              <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
                                <div className="mono-label text-[10px] text-[var(--text-muted)]">
                                  Model Answer
                                </div>
                                <MarkdownContent content={item.answer} className="text-[13px]" />
                                {item.paperPdfUrl && item.paperPdfUrl.startsWith('#paper:') ? (
                                  (() => {
                                    const paperId = item.paperPdfUrl.slice('#paper:'.length);
                                    const matchedPaper = yearPapers.find((paper) => paper.id === paperId);
                                    if (!matchedPaper) return null;
                                    return (
                                      <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <button
                                          type="button"
                                          onClick={() => openYearPaperPdf(matchedPaper)}
                                          className="inline-flex h-8 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[11.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                                        >
                                          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                                          <span>View {matchedPaper.year} Question Paper PDF</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => downloadQuestionPaperPdf(matchedPaper)}
                                          className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] px-3 text-[11.5px] font-medium hover:opacity-90 cursor-pointer"
                                        >
                                          <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                                          <span>Download PDF</span>
                                        </button>
                                      </div>
                                    );
                                  })()
                                ) : item.paperPdfUrl ? (
                                  <a
                                    href={item.paperPdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-onyx)] underline underline-offset-2"
                                  >
                                    <span>Open question paper PDF archive</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                ) : null}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 6. QUIZZES (Subject → Module → Quizzes, plus Combined Mocks) */}
          {section === 'quizzes' && (
            <div className="space-y-5">
              {activeQuiz ? (
                <section className="ui-card p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => setActiveQuizId(null)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-onyx)] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to quizzes</span>
                      </button>
                      <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-[var(--text-onyx)]">
                        {activeQuiz.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {activeQuiz.subject} · {activeQuiz.moduleLabel} · {activeQuiz.questions.length} questions
                      </p>
                    </div>

                    {quizSubmitted && (
                      <div className="rounded-[14px] bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] px-4 py-2 text-right">
                        <div className="mono-label opacity-70 !text-[10px]">Score</div>
                        <div className="font-display text-xl font-semibold tabular-nums">
                          {activeQuiz.questions.reduce(
                            (sum, q, i) => sum + (quizAnswers[i] === q.correctIndex ? 1 : 0),
                            0
                          )}
                          /{activeQuiz.questions.length}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {activeQuiz.questions.map((q, qi) => {
                      const picked = quizAnswers[qi];
                      return (
                        <div
                          key={qi}
                          className="rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2.5"
                        >
                          <div className="mono-label text-[10px] text-[var(--text-muted)]">
                            Q{qi + 1} · {q.topic}
                          </div>
                          <p className="text-[13px] font-semibold text-[var(--text-onyx)]">
                            {q.question}
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {q.options.map((opt, oi) => {
                              const isPicked = picked === oi;
                              const isCorrect = q.correctIndex === oi;
                              let cls =
                                'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#0a0a0a] dark:hover:border-[#fafafa]';
                              if (quizSubmitted) {
                                if (isCorrect) {
                                  cls = 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafafa] dark:border-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]';
                                } else if (isPicked && !isCorrect) {
                                  cls = 'border-[#e7000b] bg-[#e7000b]/10 text-[#e7000b]';
                                }
                              } else if (isPicked) {
                                cls = 'border-[#0a0a0a] bg-[#f5f5f5] text-[#0a0a0a] dark:border-[#fafafa] dark:bg-[#262626] dark:text-[#fafafa]';
                              }
                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  disabled={quizSubmitted}
                                  onClick={() =>
                                    setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))
                                  }
                                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[14px] border px-3.5 py-2.5 text-left text-[12.5px] font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                                >
                                  <span>{opt}</span>
                                  {quizSubmitted && isCorrect && (
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                  )}
                                  {quizSubmitted && isPicked && !isCorrect && (
                                    <XCircle className="h-4 w-4 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {quizSubmitted && (
                            <p className="text-[11.5px] text-[var(--text-secondary)] pt-1">
                              <strong>Explanation:</strong> {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
                    {quizSubmitted ? (
                      <button
                        type="button"
                        onClick={() => startQuiz(activeQuiz.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 text-xs font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Retake quiz</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={Object.keys(quizAnswers).length === 0}
                        onClick={() => setQuizSubmitted(true)}
                        className="h-9 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 text-xs font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 disabled:opacity-40 cursor-pointer"
                      >
                        Submit &amp; Check Answers
                      </button>
                    )}
                  </div>
                </section>
              ) : (
                <>
                  {/* Breadcrumb + Header */}
                  <div className="space-y-1.5">
                    <nav aria-label="Quizzes breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px]">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubjectFilter('all');
                          setQuizModuleFilter('all');
                        }}
                        className={`cursor-pointer transition-colors ${
                          quizSubjectFilter === 'all'
                            ? 'font-medium text-[var(--text-onyx)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                        }`}
                      >
                        Quizzes
                      </button>
                      {quizSubjectFilter !== 'all' && (
                        <>
                          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          <button
                            type="button"
                            onClick={() => setQuizModuleFilter('all')}
                            className={`cursor-pointer transition-colors ${
                              quizModuleFilter === 'all'
                                ? 'font-medium text-[var(--text-onyx)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                            }`}
                          >
                            {quizSubjectFilter === '__combined__' ? 'Combined Mocks' : quizSubjectFilter}
                          </button>
                        </>
                      )}
                      {quizSubjectFilter !== 'all' && quizSubjectFilter !== '__combined__' && quizModuleFilter !== 'all' && (
                        <>
                          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          <span className="font-medium text-[var(--text-onyx)]">
                            {quizModuleFilter}
                          </span>
                        </>
                      )}
                    </nav>
                    <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)]">
                      {quizSubjectFilter === 'all'
                        ? 'Quizzes — Subjects'
                        : quizSubjectFilter === '__combined__'
                          ? 'Combined Mock Exams'
                          : quizModuleFilter === 'all'
                            ? quizSubjectFilter
                            : `${quizModuleFilter} — Quizzes`}
                    </h2>
                    <p className="text-[13px] text-[var(--text-secondary)]">
                      {quizSubjectFilter === 'all'
                        ? 'Choose a subject to practice module-wise MCQs, or open Combined Mocks for full-syllabus tests.'
                        : quizSubjectFilter === '__combined__'
                          ? 'Full-syllabus mock exams spanning multiple subjects.'
                          : quizModuleFilter === 'all'
                            ? 'Select a module to start its MCQ quiz.'
                            : 'Click Start Quiz to practice with instant explanations.'}
                    </p>
                  </div>

                  {/* STEP 1: QUIZ SUBJECTS (+ Combined Mocks) */}
                  {quizSubjectFilter === 'all' && (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                      {combinedQuizzes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubjectFilter('__combined__');
                            setQuizModuleFilter('__combined__');
                          }}
                          className="group ui-card flex flex-col justify-between gap-4 p-5 text-left bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] hover:opacity-95 transition-opacity cursor-pointer"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="status-pill bg-[#fafafa]/15 text-[#fafafa] dark:bg-[#0a0a0a]/10 dark:text-[#0a0a0a] font-mono !text-[10px]">
                                ALL SUBJECTS
                              </span>
                              <Trophy className="h-4 w-4 opacity-80" strokeWidth={1.75} />
                            </div>
                            <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] leading-snug">
                              Combined Mock Exams
                            </h3>
                          </div>
                          <div className="flex items-center justify-between gap-2 border-t border-white/15 dark:border-black/15 pt-3">
                            <span className="text-[11.5px] font-medium tabular-nums opacity-85">
                              {combinedQuizzes.length} mocks ·{' '}
                              {combinedQuizzes.reduce((sum, q) => sum + q.questions.length, 0)} MCQs
                            </span>
                            <ChevronRight className="h-4 w-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>
                      )}

                      {quizSubjects.map((subj) => {
                        const subMeta = subjects.find((s) => s.subject === subj);
                        const subQuizzes = quizSets.filter(
                          (q) => q.scope !== 'combined' && q.subject === subj
                        );
                        const totalQs = subQuizzes
                          .filter((q) => !q.id.endsWith('-full'))
                          .reduce((sum, q) => sum + q.questions.length, 0);
                        return (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => {
                              setQuizSubjectFilter(subj);
                              setQuizModuleFilter('all');
                            }}
                            className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                                  {subMeta?.code || 'QUIZ'}
                                </span>
                                <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                                  {subQuizzes.length} {subQuizzes.length === 1 ? 'quiz' : 'quizzes'}
                                </span>
                              </div>
                              <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-onyx)] leading-snug">
                                {subj}
                              </h3>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                              <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                                {totalQs} MCQs
                              </span>
                              <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* STEP 2: QUIZ MODULES */}
                  {quizSubjectFilter !== 'all' && quizSubjectFilter !== '__combined__' && quizModuleFilter === 'all' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubjectFilter('all');
                          setQuizModuleFilter('all');
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>All Subjects</span>
                      </button>

                      {quizModulesForSelectedSubject.length === 0 ? (
                        <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                          No quizzes for {quizSubjectFilter} yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {quizModulesForSelectedSubject.map((modLabel) => {
                            const modQuizzes = quizSets.filter(
                              (q) =>
                                q.scope !== 'combined' &&
                                q.subject === quizSubjectFilter &&
                                (q.moduleLabel || 'Module I') === modLabel
                            );
                            const modQs = modQuizzes
                              .filter((q) => !q.id.endsWith('-full'))
                              .reduce((sum, q) => sum + q.questions.length, 0);
                            return (
                              <button
                                key={modLabel}
                                type="button"
                                onClick={() => setQuizModuleFilter(modLabel)}
                                className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                              >
                                <div className="space-y-2">
                                  <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10.5px]">
                                    {modLabel}
                                  </span>
                                  <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)] leading-snug">
                                    {quizSubjectFilter} — {modLabel}
                                  </h3>
                                </div>
                                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                                  <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                                    {modQuizzes.length} {modQuizzes.length === 1 ? 'Set' : 'Sets'} · {modQs} MCQs
                                  </span>
                                  <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 3: QUIZ CARDS */}
                  {quizSubjectFilter !== 'all' && quizModuleFilter !== 'all' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (quizSubjectFilter === '__combined__') {
                            setQuizSubjectFilter('all');
                            setQuizModuleFilter('all');
                          } else {
                            setQuizModuleFilter('all');
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>
                          {quizSubjectFilter === '__combined__'
                            ? 'All Subjects'
                            : `Back to ${quizSubjectFilter} Modules`}
                        </span>
                      </button>

                      {filteredQuizzes.length === 0 ? (
                        <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                          No quizzes inside this module yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {filteredQuizzes.map((q) => (
                            <article
                              key={q.id}
                              className="ui-card flex flex-col justify-between gap-4 p-5"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10px]">
                                    {q.scope === 'combined' ? 'COMBINED MOCK' : q.moduleLabel}
                                  </span>
                                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                    {q.questions.length} Qs · {q.durationMinutes} min
                                  </span>
                                </div>
                                <h3 className="font-display text-[15.5px] font-semibold text-[var(--text-onyx)] leading-snug">
                                  {q.title}
                                </h3>
                                <p className="text-xs text-[var(--text-muted)]">{q.subject}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => startQuiz(q.id)}
                                className="h-9 w-full rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                              >
                                Start quiz
                              </button>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 7. CONVERSATION */}
          {section === 'conversation' && (
            <section className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] wa-wallpaper h-[calc(100dvh-165px)] min-h-[460px] shadow-sm">
              <header
                className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3"
                style={{ backgroundColor: 'var(--wa-header)', color: 'var(--wa-header-ink)' }}
              >
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-bold text-[var(--text-onyx)]">
                    {space.name} — Conversation
                  </h2>
                  <p className="truncate text-[11px]" style={{ color: 'var(--wa-header-sub)' }}>
                    {typingByConv[space.conversationId]
                      ? `${typingByConv[space.conversationId]} is typing…`
                      : `${space.memberCount} students in this space`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChatSearchOpen((o) => !o)}
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold cursor-pointer"
                >
                  {chatSearchOpen ? 'Close search' : 'Search'}
                </button>
              </header>

              <MessageThread
                conversationId={space.conversationId}
                messages={messages[space.conversationId] || []}
                currentUserId={profile.id}
                typingName={typingByConv[space.conversationId]}
                allConversations={conversations}
                isGroup
                searchOpen={chatSearchOpen}
                onCloseSearch={() => setChatSearchOpen(false)}
                onSend={(payload) => onSendMessage(space.conversationId, payload)}
                onEdit={(msgId, content) => onEditMessage(space.conversationId, msgId, content)}
                onDelete={(msgId) => onDeleteMessage(space.conversationId, msgId)}
                onReact={(msgId, emoji) => onReactMessage(space.conversationId, msgId, emoji)}
                onStar={(msgId) => onStarMessage(space.conversationId, msgId)}
                onForward={onForwardMessage}
                onReport={(msg) =>
                  setReportOpen({
                    type: 'message',
                    id: msg.id,
                    label: `Message by ${msg.senderName}`,
                  })
                }
                onTyping={() => onTyping(space.conversationId)}
              />
            </section>
          )}

          {/* 8. RESOURCES (BPUT link, PYQ PDF, Syllabus PDF, custom files) */}
          {section === 'resources' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[var(--text-onyx)]">
                    Resources &amp; PDFs
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Official BPUT links, previous year question paper PDFs, and the syllabus PDF.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddingContent(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add resource</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {nonVideoResources.length === 0 ? (
                  <div className="sm:col-span-2 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-muted)]">
                    No resources added yet.
                  </div>
                ) : (
                  nonVideoResources.map((res) => {
                    const isLocalPdf = Boolean(res.url && res.url.endsWith('.pdf'));
                    return (
                      <article
                        key={res.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                              {res.kind === 'product' ? (
                                <Package className="h-4 w-4 text-[var(--brand-violet)]" />
                              ) : res.kind === 'link' ? (
                                <Link2 className="h-4 w-4 text-[var(--accent)]" />
                              ) : (
                                <FileText className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.75} />
                              )}
                              <span className="capitalize">
                                {res.kind} · {res.subject}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteResource(space.id, res.id)}
                              className="p-1 text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                              aria-label="Delete resource"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
                            {res.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                            {res.summary}
                          </p>
                          {res.fileMeta && (
                            <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                              {res.fileMeta}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
                          {isLocalPdf && res.url && (
                            <button
                              type="button"
                              onClick={() => setPdfPreview({ title: res.title, url: res.url! })}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-violet)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Preview PDF</span>
                            </button>
                          )}
                          {res.url && (
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)]"
                            >
                              <span>{isLocalPdf ? 'Open / Download' : 'Open link'}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 9. VIDEOS (Subject → Module → Embedded YouTube Lectures) */}
          {section === 'videos' && (
            <div className="space-y-5">
              {/* Breadcrumb + Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <nav aria-label="Videos breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => {
                        setVideoSubjectFilter('all');
                        setVideoModuleFilter('all');
                        setVideoComposerOpen(false);
                      }}
                      className={`cursor-pointer transition-colors ${
                        videoSubjectFilter === 'all'
                          ? 'font-medium text-[var(--text-onyx)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                      }`}
                    >
                      Videos
                    </button>
                    {videoSubjectFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <button
                          type="button"
                          onClick={() => setVideoModuleFilter('all')}
                          className={`cursor-pointer transition-colors ${
                            videoModuleFilter === 'all'
                              ? 'font-medium text-[var(--text-onyx)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                          }`}
                        >
                          {videoSubjectFilter}
                        </button>
                      </>
                    )}
                    {videoSubjectFilter !== 'all' && videoModuleFilter !== 'all' && (
                      <>
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        <span className="font-medium text-[var(--text-onyx)]">
                          {videoModuleFilter}
                        </span>
                      </>
                    )}
                  </nav>
                  <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] text-[var(--text-onyx)]">
                    {videoSubjectFilter === 'all'
                      ? 'Video Lectures — Subjects'
                      : videoModuleFilter === 'all'
                        ? videoSubjectFilter
                        : `${videoModuleFilter} — Videos`}
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    {videoSubjectFilter === 'all'
                      ? 'Choose a subject to browse embedded YouTube lectures module by module.'
                      : videoModuleFilter === 'all'
                        ? 'Select a module or lecture group to watch embedded videos.'
                        : 'Play any lecture directly inside the space or open it on YouTube.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (videoSubjectFilter !== 'all') setNewVidSubject(videoSubjectFilter);
                    if (videoModuleFilter !== 'all') setNewVidDuration(videoModuleFilter);
                    setVideoComposerOpen((o) => !o);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-[13px] font-medium text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Add YouTube video</span>
                </button>
              </div>

              {videoComposerOpen && (
                <form
                  onSubmit={handleAddVideo}
                  className="ui-card p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      value={newVidTitle}
                      onChange={(e) => setNewVidTitle(e.target.value)}
                      placeholder="Video title"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                      required
                    />
                    <input
                      value={newVidUrl}
                      onChange={(e) => setNewVidUrl(e.target.value)}
                      placeholder="YouTube URL (https://www.youtube.com/watch?v=...)"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                      required
                    />
                    <input
                      value={newVidSubject}
                      onChange={(e) => setNewVidSubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                    />
                    <input
                      value={newVidDuration}
                      onChange={(e) => setNewVidDuration(e.target.value)}
                      placeholder="Module tag (e.g. CSPC2007 · Mod II)"
                      className="rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoComposerOpen(false)}
                      className="h-9 rounded-[18px] border border-[var(--border-hairline)] px-4 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-9 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 text-xs font-medium text-[#fafafa] dark:text-[#0a0a0a] cursor-pointer"
                    >
                      Embed video
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 1: VIDEO SUBJECTS */}
              {videoSubjectFilter === 'all' && (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {videoSubjects.map((subj) => {
                    const subMeta = subjects.find((s) => s.subject === subj);
                    const subVids = videoResources.filter((v) => v.subject === subj);
                    const modCount = new Set(subVids.map((v) => getVideoModuleLabel(v))).size;
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => {
                          setVideoSubjectFilter(subj);
                          setVideoModuleFilter('all');
                        }}
                        className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                              {subMeta?.code || 'VIDEO'}
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                              {modCount} {modCount === 1 ? 'group' : 'groups'}
                            </span>
                          </div>
                          <h3 className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-onyx)] leading-snug">
                            {subj}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                          <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                            {subVids.length} {subVids.length === 1 ? 'Video' : 'Videos'}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 2: VIDEO MODULES */}
              {videoSubjectFilter !== 'all' && videoModuleFilter === 'all' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      setVideoSubjectFilter('all');
                      setVideoModuleFilter('all');
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>All Subjects</span>
                  </button>

                  {videoModulesForSelectedSubject.length === 0 ? (
                    <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                      No videos for {videoSubjectFilter} yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {videoModulesForSelectedSubject.map((modLabel) => {
                        const modVids = videoResources.filter(
                          (v) =>
                            v.subject === videoSubjectFilter &&
                            getVideoModuleLabel(v) === modLabel
                        );
                        return (
                          <button
                            key={modLabel}
                            type="button"
                            onClick={() => {
                              setVideoModuleFilter(modLabel);
                              setSelectedVideoId(modVids[0]?.id ?? null);
                            }}
                            className="group ui-card flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                          >
                            <div className="space-y-2">
                              <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10.5px]">
                                {modLabel}
                              </span>
                              <h3 className="font-display text-[15px] font-semibold text-[var(--text-onyx)] leading-snug">
                                {videoSubjectFilter} — {modLabel}
                              </h3>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                              <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[#171717] dark:text-[#fafafa] tabular-nums !text-[10.5px]">
                                {modVids.length} {modVids.length === 1 ? 'Video' : 'Videos'}
                              </span>
                              <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: EMBEDDED PLAYER & QUEUE */}
              {videoSubjectFilter !== 'all' && videoModuleFilter !== 'all' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setVideoModuleFilter('all')}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Back to {videoSubjectFilter} Modules</span>
                  </button>

                  {activeVideo ? (
                    <div className="space-y-4">
                      {/* Featured Embedded Player */}
                      <section className="ui-card overflow-hidden">
                        {activeVideoEmbed ? (
                          <div className="aspect-video w-full bg-black">
                            <iframe
                              src={activeVideoEmbed}
                              title={activeVideo.title}
                              className="h-full w-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[var(--bg-surface-muted)] p-6 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-onyx)]">
                              <PlayCircle className="h-6 w-6" />
                            </div>
                            <div className="space-y-1 max-w-md">
                              <div className="font-display text-sm font-semibold text-[var(--text-onyx)]">
                                Open this topic directly on YouTube
                              </div>
                              <p className="text-xs text-[var(--text-secondary)]">
                                Browse curated lectures for {activeVideo.title} in a new tab.
                              </p>
                            </div>
                            {activeVideo.url && (
                              <a
                                href={activeVideo.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-10 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-5 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90"
                              >
                                <span>Open Topic on YouTube</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {activeVideo.durationLabel && (
                                <span className="status-pill bg-[#f5f5f5] text-[#171717] dark:bg-[#262626] dark:text-[#fafafa] !text-[10px]">
                                  {activeVideo.durationLabel}
                                </span>
                              )}
                              <span className="mono-label text-[10px] text-[var(--text-muted)]">
                                {activeVideo.subject}
                              </span>
                            </div>
                            <h3 className="font-display text-base font-semibold text-[var(--text-onyx)]">
                              {activeVideo.title}
                            </h3>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {activeVideo.summary}
                            </p>
                          </div>
                          {activeVideo.url && (
                            <a
                              href={activeVideo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-onyx)] hover:bg-[var(--bg-surface-muted)]"
                            >
                              <span>Watch on YouTube</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </section>

                      {/* Queue Grid */}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredVideos.map((vid) => {
                          const thumb = getYouTubeThumbUrl(vid.url);
                          const isActive = activeVideo.id === vid.id;
                          return (
                            <button
                              key={vid.id}
                              type="button"
                              onClick={() => setSelectedVideoId(vid.id)}
                              className={`group ui-card flex flex-col overflow-hidden text-left transition-all cursor-pointer ${
                                isActive
                                  ? 'ring-2 ring-[#0a0a0a] dark:ring-[#fafafa]'
                                  : 'hover:bg-[var(--bg-surface-alt)]'
                              }`}
                            >
                              <div className="relative aspect-video w-full bg-black overflow-hidden">
                                {thumb ? (
                                  <img
                                    src={thumb}
                                    alt={vid.title}
                                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-white">
                                    <Video className="h-7 w-7" />
                                  </div>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#0a0a0a] shadow">
                                    <PlayCircle className="h-5 w-5" />
                                  </div>
                                </div>
                              </div>
                              <div className="p-3.5 space-y-1">
                                <div className="mono-label text-[var(--text-muted)] !text-[10px]">
                                  {vid.durationLabel || vid.subject}
                                </div>
                                <div className="line-clamp-2 font-display text-[12.5px] font-semibold text-[var(--text-onyx)] leading-snug">
                                  {vid.title}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
                      No YouTube videos in {videoSubjectFilter} · {videoModuleFilter} yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Inline PDF Preview Modal */}
      {pdfPreview && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-2 sm:p-6 backdrop-blur-xs">
          <div className="flex h-[92dvh] sm:h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
              <h3 className="truncate font-display text-sm font-bold text-[var(--text-onyx)]">
                {pdfPreview.title}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={pdfPreview.url}
                  download={pdfPreview.fileName}
                  target={pdfPreview.isBlob ? undefined : '_blank'}
                  rel={pdfPreview.isBlob ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{pdfPreview.fileName ? 'Download PDF' : 'Open / Save'}</span>
                </a>
                <button
                  type="button"
                  onClick={closePdfPreview}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Close PDF preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={pdfPreview.url}
              title={pdfPreview.title}
              className="w-full flex-1 bg-white"
            />
          </div>
        </div>
      )}

      {/* Members modal */}
      {membersOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
                Members ({space.members.length}) · Rules
              </h3>
              <button
                type="button"
                onClick={() => setMembersOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                aria-label="Close members"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-[var(--border-hairline)] max-h-60 overflow-y-auto">
              {space.members.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={m.displayName} color={m.avatarColor} size="sm" />
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">
                        {m.displayName}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        @{m.username} · {m.course}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10.5px] capitalize text-[var(--text-muted)]">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
            {space.rules.length > 0 && (
              <div className="border-t border-[var(--border-hairline)] pt-3">
                <div className="mono-label text-[var(--text-muted)] mb-1">Space rules</div>
                <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-[var(--text-secondary)]">
                  {space.rules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
                Report for moderation
              </h3>
              <button
                type="button"
                aria-label="Close report dialog"
                onClick={() => {
                  setReportOpen(null);
                  setReportSaved(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {reportSaved ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Report logged locally for moderator review.
              </p>
            ) : (
              <>
                <p className="text-xs text-[var(--text-secondary)]">
                  Reporting: <strong>{reportOpen.label}</strong>
                </p>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <option>Spam or misleading syllabus claim</option>
                  <option>Harassment or disrespectful conduct</option>
                  <option>Unauthorized copyrighted material</option>
                  <option>Off-topic content</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onReportTarget(
                      reportOpen.type,
                      reportOpen.id,
                      reportOpen.label,
                      reportReason
                    );
                    setReportSaved(true);
                  }}
                  className="w-full rounded-full bg-[var(--navy)] py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                >
                  Submit report
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
