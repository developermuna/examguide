export type ThemeMode = 'light' | 'dark' | 'system';

export type RouteView =
  | 'dashboard'
  | 'syllabus'
  | 'ai-tutor'
  | 'notes'
  | 'practice'
  | 'pyq'
  | 'planner'
  | 'messages'
  | 'communities'
  | 'admin'
  | 'settings'
  | 'plans';

export type PlanTier = 'free' | 'plus' | 'pro';

export type ExamTrackId =
  | 'bput-cse-5'
  | 'jee-main'
  | 'neet-ug'
  | 'upsc-prelims'
  | 'cbse-12'
  | 'cbse-10'
  | 'custom';

export interface StudentProfile {
  id: string;
  displayName: string;
  username: string;
  email: string;
  avatarUrl?: string;
  avatarColor: string;
  bio: string;
  college: string;
  course: string;
  examTrack: ExamTrackId;
  examTrackLabel: string;
  targetExamDate: string; // YYYY-MM-DD
  plan: PlanTier;
  signedIn: boolean;
}

export interface PeerStudent {
  id: string;
  displayName: string;
  username: string;
  college: string;
  course: string;
  examTrackLabel: string;
  bio: string;
  avatarColor: string;
  online: boolean;
}

export interface SyllabusTopic {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  estimatedHours: number;
  completed: boolean;
}

export interface SyllabusModule {
  id: string;
  title: string;
  summary: string;
  topics: SyllabusTopic[];
}

export interface WorkedProblem {
  topic: string;
  question: string;
  steps: string[];
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface MockQuestion {
  question: string;
  marks: number;
  outline: string;
}

export interface YoutubeLesson {
  title: string;
  topic: string;
  url: string;
}

export interface StudyPack {
  generatedAt: string;
  fullNotesMarkdown: string;
  revisionPoints: string[];
  workedProblems: WorkedProblem[];
  quiz: QuizQuestion[];
  mockQuestions: MockQuestion[];
  youtubeLessons: YoutubeLesson[];
}

export interface SyllabusRecord {
  id: string;
  subjectName: string;
  courseCode?: string;
  examTrackLabel: string;
  sourceLabel: string;
  createdAt: string;
  updatedAt: string;
  modules: SyllabusModule[];
  studyPack?: StudyPack;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  unit?: string;
  content: string;
  updatedAt: string;
  source: 'personal' | 'ai-tutor' | 'syllabus' | 'shared-copy';
  verified: boolean;
  sharedTo?: string[];
}

export interface AIAttachment {
  id: string;
  kind: 'image' | 'pdf';
  name: string;
  mimeType: string;
  sizeLabel: string;
  /** Optional small compressed thumbnail data URL for images only (safe for localStorage). */
  previewDataUrl?: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  provider?: 'gemini' | 'openai';
  error?: boolean;
  attachments?: AIAttachment[];
}

export interface AIConversation {
  id: string;
  title: string;
  subject?: string;
  provider: 'gemini' | 'openai';
  createdAt: string;
  updatedAt: string;
  messages: AIChatMessage[];
}

export interface QuizSet {
  id: string;
  title: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  durationMinutes: number;
  questions: QuizQuestion[];
  source: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  subject: string;
  type: 'quiz' | 'mock';
  score: number;
  total: number;
  completedAt: string;
  answers: number[];
  questions: QuizQuestion[];
  timeSpentSec: number;
}

export interface PYQEntry {
  id: string;
  year: number;
  subject: string;
  courseCode: string;
  examTrack: string;
  syllabusVersion: string;
  source: string;
  sourceUrl?: string;
  status: 'verified' | 'sample' | 'gap';
  gapNote?: string;
  question?: string;
  marks?: number;
  answerOutline?: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  estimatedMinutes: number;
}

export interface ExamDate {
  id: string;
  subject: string;
  courseCode?: string;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface MessageAttachment {
  id: string;
  kind: 'link' | 'file' | 'note' | 'product' | 'video';
  title: string;
  urlOrMeta: string;
  resourceId?: string;
  noteContent?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  content: string;
  createdAt: string;
  editedAt?: string;
  deleted?: boolean;
  replyTo?: { id: string; senderName: string; snippet: string };
  forwardedFrom?: string;
  reactions: Record<string, string[]>; // emoji -> userIds
  starredBy: string[];
  attachment?: MessageAttachment;
  status?: 'sent' | 'read';
}

export interface Conversation {
  id: string;
  kind: 'direct' | 'community';
  title: string;
  subtitle: string;
  peerId?: string;
  spaceId?: string;
  avatarColor: string;
  unreadCount: number;
  pinned: boolean;
  archived: boolean;
  muted: boolean;
  lastMessagePreview: string;
  lastMessageAt: string;
}

export interface SpaceResource {
  id: string;
  spaceId: string;
  title: string;
  kind: 'note' | 'link' | 'file' | 'product' | 'video';
  subject: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  summary: string;
  content?: string;
  url?: string;
  fileMeta?: string;
  productType?: string;
  priceLabel?: string;
  durationLabel?: string;
  relatedMessageId?: string;
}

export interface SpaceMember {
  id: string;
  displayName: string;
  username: string;
  role: 'moderator' | 'member';
  avatarColor: string;
  course: string;
}

export interface SpaceSyllabusItem {
  id: string;
  title: string;
  subject: string;
  completed: boolean;
  addedBy: string;
}

export interface SpaceTaskItem {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  completed: boolean;
  addedBy: string;
}

export interface SpacePYQItem {
  id: string;
  year: string;
  subject: string;
  module?: string;
  marks?: number;
  question: string;
  answer: string;
  paperPdfUrl?: string;
  addedBy: string;
}

export interface SpaceAIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface SpaceSyllabusModule {
  id: string;
  moduleLabel: string; // e.g. "Module I"
  title: string;
  hours?: string;
  topics: string[];
  completed?: boolean;
  completedTopics?: string[];
}

export interface SpaceSubjectSyllabus {
  id: string;
  code: string;
  subject: string;
  credits?: string;
  objectives?: string[];
  outcomes?: string[];
  modules: SpaceSyllabusModule[];
}

export interface SpaceNoteEntry {
  id: string;
  subject: string;
  courseCode?: string;
  moduleLabel: string;
  title: string;
  kind: 'full' | 'priority';
  content: string;
  updatedAt: string;
  authorName: string;
}

export interface SpaceQuizSet {
  id: string;
  title: string;
  subject: string;
  moduleLabel: string;
  scope: 'module' | 'combined';
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface StudySpace {
  id: string;
  kind: 'community';
  name: string;
  examTrack: string;
  description: string;
  rules: string[];
  accentColor: string;
  joined: boolean;
  memberCount: number;
  members: SpaceMember[];
  resources: SpaceResource[];
  conversationId: string;
  syllabusPdfUrl?: string;
  syllabusModules?: SpaceSubjectSyllabus[];
  fullNotes?: SpaceNoteEntry[];
  quizzes?: SpaceQuizSet[];
  syllabusItems?: SpaceSyllabusItem[];
  sharedTasks?: SpaceTaskItem[];
  pyqItems?: SpacePYQItem[];
  aiThread?: SpaceAIMessage[];
}

export interface ModerationReport {
  id: string;
  targetType: 'space' | 'message' | 'user';
  targetId: string;
  targetLabel: string;
  reason: string;
  createdAt: string;
}

export interface ExamTimetableEntry {
  id: string;
  subject: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h) or readable time string
}

export interface WorkspaceState {
  version: number;
  profile: StudentProfile;
  theme: ThemeMode;
  syllabi: SyllabusRecord[];
  notes: StudyNote[];
  aiConversations: AIConversation[];
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  pyqs: PYQEntry[];
  tasks: StudyTask[];
  examDates: ExamDate[];
  examTimetableTitle?: string;
  examTimetable?: ExamTimetableEntry[];
  peers: PeerStudent[];
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  spaces: StudySpace[];
  blockedUserIds: string[];
  reports: ModerationReport[];
  adsEnabled?: boolean;
  adFreeUntil?: string;
}
