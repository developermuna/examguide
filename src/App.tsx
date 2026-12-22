import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdMobInterstitialModal, AdMobRewardedModal } from './components/AdMobSlot';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchModal } from './components/SearchModal';
import { Shell } from './components/Shell';
import { SpaceBlankCanvas } from './components/SpaceBlankCanvas';
import { createInitialWorkspace } from './data/seed';
import { useThemeEffect } from './hooks/useTheme';
import {
  syncOfflineStudySnapshot,
  warmAllOfflineStudyContent,
} from './lib/offlineCache';
import {
  clearWorkspaceStorage,
  loadWorkspace,
  saveWorkspace,
  STORAGE_KEY,
} from './lib/storage';
import type {
  AIConversation,
  ChatMessage,
  Conversation,
  MessageAttachment,
  PeerStudent,
  PlanTier,
  RouteView,
  SpaceNoteEntry,
  SpacePYQItem,
  SpaceResource,
  StudentProfile,
  StudyNote,
  StudySpace,
  SyllabusRecord,
  ThemeMode,
  WorkspaceState,
} from './types/studyorbit';
import { DashboardView } from './views/DashboardView';

// Route-level code splitting for fast startup and large-scale bundle efficiency
const AdminView = lazy(() => import('./views/AdminView').then((m) => ({ default: m.AdminView })));
const AITutorView = lazy(() => import('./views/AITutorView').then((m) => ({ default: m.AITutorView })));
const MessagesView = lazy(() => import('./views/MessagesView').then((m) => ({ default: m.MessagesView })));
const NotesView = lazy(() => import('./views/NotesView').then((m) => ({ default: m.NotesView })));
const PlannerView = lazy(() => import('./views/PlannerView').then((m) => ({ default: m.PlannerView })));
const PlansView = lazy(() => import('./views/PlansView').then((m) => ({ default: m.PlansView })));
const PracticeView = lazy(() => import('./views/PracticeView').then((m) => ({ default: m.PracticeView })));
const PyqView = lazy(() => import('./views/PyqView').then((m) => ({ default: m.PyqView })));
const SettingsView = lazy(() => import('./views/SettingsView').then((m) => ({ default: m.SettingsView })));
const SpacesView = lazy(() => import('./views/SpacesView').then((m) => ({ default: m.SpacesView })));
const SyllabusView = lazy(() => import('./views/SyllabusView').then((m) => ({ default: m.SyllabusView })));

function RouteFallback() {
  return (
    <div className="flex h-64 items-center justify-center p-6">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border-hairline)] border-t-[var(--accent)]" aria-label="Loading view" />
    </div>
  );
}

const PAGE_TITLES: Record<RouteView, string> = {
  dashboard: 'Dashboard',
  syllabus: 'Syllabus Studio',
  'ai-tutor': 'AI Tutor',
  notes: 'Notes',
  practice: 'Practice',
  pyq: 'PYQ',
  planner: 'Planner',
  messages: 'Direct Chats',
  communities: 'Global World',
  admin: 'Admin Dashboard',
  settings: 'Settings & Profile',
  plans: 'Free Access & AdMob',
};

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());
  const [route, setRoute] = useState<RouteView>('dashboard');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [activeAIConvId, setActiveAIConvId] = useState<string | null>(null);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | null>(null);
  const [createSpaceOpen, setCreateSpaceOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [rewardedOpen, setRewardedOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [interstitialOpen, setInterstitialOpen] = useState(false);
  const [typingByConv, setTypingByConv] = useState<Record<string, string>>({});
  const [navHistory, setNavHistory] = useState<
    Array<{ route: RouteView; selectedCommunityId: string | null }>
  >([]);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const spaceBackHandlerRef = useRef<(() => boolean) | null>(null);
  const latestWorkspaceRef = useRef<WorkspaceState>(workspace);
  latestWorkspaceRef.current = workspace;

  const navigateTo = useCallback(
    (
      nextRoute: RouteView,
      opts?: { communityId?: string | null; noteId?: string | null; aiConvId?: string | null }
    ) => {
      const nextCommunityId =
        opts && 'communityId' in opts ? opts.communityId ?? null : nextRoute === 'communities' ? selectedCommunityId : null;
      if (nextRoute !== route || nextCommunityId !== selectedCommunityId) {
        setNavHistory((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.route === route && last.selectedCommunityId === selectedCommunityId) {
            return prev;
          }
          return [...prev.slice(-24), { route, selectedCommunityId }];
        });
      }
      setCreateSpaceOpen(false);
      if (opts && 'noteId' in opts) setSelectedNoteId(opts.noteId ?? null);
      if (opts && 'aiConvId' in opts) setActiveAIConvId(opts.aiConvId ?? null);
      if (opts && 'communityId' in opts) {
        setSelectedCommunityId(opts.communityId ?? null);
      } else if (nextRoute !== 'communities') {
        setSelectedCommunityId(null);
      }
      setRoute(nextRoute);
    },
    [route, selectedCommunityId]
  );

  const handleRegisterSpaceBack = useCallback((handler: (() => boolean) | null) => {
    spaceBackHandlerRef.current = handler;
  }, []);

  const handleGoBack = useCallback(() => {
    if (createSpaceOpen) {
      setCreateSpaceOpen(false);
      return;
    }
    if (route === 'communities' && selectedCommunityId !== null) {
      if (spaceBackHandlerRef.current?.()) {
        return;
      }
      setSelectedCommunityId(null);
      return;
    }
    if (navHistory.length > 0) {
      const prev = navHistory[navHistory.length - 1];
      setNavHistory((h) => h.slice(0, -1));
      setRoute(prev.route);
      setSelectedCommunityId(prev.selectedCommunityId);
      return;
    }
    if (route !== 'dashboard') {
      setRoute('dashboard');
    }
  }, [createSpaceOpen, navHistory, route, selectedCommunityId]);

  useThemeEffect(workspace.theme);

  // Persist all workspace changes locally in browser localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const ok = saveWorkspace(workspace);
      setStorageWarning(!ok);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [workspace]);

  // Keep Service Worker offline study-pack snapshot synced (notes, PYQs, quizzes, syllabus)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void syncOfflineStudySnapshot(workspace);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [workspace]);

  // Gently pre-cache all 18 PYQ PDFs + study snapshot in the background on startup
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void warmAllOfflineStudyContent(latestWorkspaceRef.current);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

  // Flush pending localStorage writes when mobile tab backgrounds or closes
  useEffect(() => {
    const flush = () => {
      saveWorkspace(latestWorkspaceRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Cross-tab sync via localStorage 'storage' event + BroadcastChannel
  useEffect(() => {
    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        setWorkspace(loadWorkspace());
      }
    };
    window.addEventListener('storage', handleStorage);

    let ch: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel('examguid-collab');
      channelRef.current = ch;
      ch.onmessage = (
        ev: MessageEvent<{
          type: string;
          messages?: Record<string, ChatMessage[]>;
          conversations?: Conversation[];
          typing?: { convId: string; name: string };
        }>
      ) => {
        if (ev.data.type === 'messages' && ev.data.messages) {
          setWorkspace((prev) => ({
            ...prev,
            messages: { ...prev.messages, ...ev.data.messages },
            conversations: ev.data.conversations || prev.conversations,
          }));
        } else if (ev.data.type === 'typing' && ev.data.typing) {
          const { convId, name } = ev.data.typing;
          setTypingByConv((prev) => ({ ...prev, [convId]: name }));
          window.setTimeout(() => {
            setTypingByConv((prev) => {
              const next = { ...prev };
              delete next[convId];
              return next;
            });
          }, 2200);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      ch?.close();
    };
  }, []);

  const broadcastLocalMessages = (
    messages: Record<string, ChatMessage[]>,
    conversations: Conversation[]
  ) => {
    channelRef.current?.postMessage({ type: 'messages', messages, conversations });
  };

  const unreadDms = useMemo(
    () =>
      workspace.conversations
        .filter((c) => c.kind === 'direct' && !c.archived)
        .reduce((sum, c) => sum + c.unreadCount, 0),
    [workspace.conversations]
  );

  const isAdFreePassActive = useMemo(() => {
    if (!workspace.adFreeUntil) return false;
    return new Date(workspace.adFreeUntil).getTime() > Date.now();
  }, [workspace.adFreeUntil]);

  const showAds =
    (workspace.adsEnabled ?? true) &&
    !isAdFreePassActive;

  const handleGrantRewardedAdFree = () => {
    const until = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    setWorkspace((prev) => ({ ...prev, adFreeUntil: until }));
  };

  // Handlers: Syllabus
  const handleSaveSyllabus = (record: SyllabusRecord) => {
    setWorkspace((prev) => {
      const exists = prev.syllabi.some((s) => s.id === record.id);
      return {
        ...prev,
        syllabi: exists
          ? prev.syllabi.map((s) => (s.id === record.id ? record : s))
          : [record, ...prev.syllabi],
      };
    });
  };

  const handleToggleTopic = (syllabusId: string, moduleId: string, topicId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      syllabi: prev.syllabi.map((s) =>
        s.id !== syllabusId
          ? s
          : {
              ...s,
              updatedAt: new Date().toISOString(),
              modules: s.modules.map((m) =>
                m.id !== moduleId
                  ? m
                  : {
                      ...m,
                      topics: m.topics.map((t) =>
                        t.id === topicId ? { ...t, completed: !t.completed } : t
                      ),
                    }
              ),
            }
      ),
    }));
  };

  // Handlers: Notes
  const handleCreateNote = (note: Omit<StudyNote, 'id' | 'updatedAt'>): string => {
    const id = `note-${Date.now()}`;
    const full: StudyNote = { ...note, id, updatedAt: new Date().toISOString() };
    setWorkspace((prev) => ({ ...prev, notes: [full, ...prev.notes] }));
    return id;
  };

  const handleUpdateNote = (note: StudyNote) => {
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === note.id ? note : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    setWorkspace((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  };

  // Handlers: AI Tutor
  const handleCreateAIConv = (): string => {
    const id = `ai-${Date.now()}`;
    const conv: AIConversation = {
      id,
      title: 'New study chat',
      provider: 'gemini',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    setWorkspace((prev) => ({ ...prev, aiConversations: [conv, ...prev.aiConversations] }));
    setActiveAIConvId(id);
    setRoute('ai-tutor');
    return id;
  };

  const handleUpdateAIConv = (conv: AIConversation) => {
    setWorkspace((prev) => {
      const exists = prev.aiConversations.some((c) => c.id === conv.id);
      return {
        ...prev,
        aiConversations: exists
          ? prev.aiConversations.map((c) => (c.id === conv.id ? conv : c))
          : [conv, ...prev.aiConversations],
      };
    });
  };

  // Handlers: Messages & Conversations
  const handleSendMessage = (
    conversationId: string,
    payload: { content: string; replyTo?: { id: string; senderName: string; snippet: string }; attachment?: MessageAttachment }
  ) => {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: workspace.profile.id,
      senderName: workspace.profile.displayName,
      senderColor: workspace.profile.avatarColor,
      content: payload.content,
      createdAt: new Date().toISOString(),
      replyTo: payload.replyTo,
      attachment: payload.attachment,
      reactions: {},
      starredBy: [],
      status: 'sent',
    };

    setWorkspace((prev) => {
      const nextMessages = {
        ...prev.messages,
        [conversationId]: [...(prev.messages[conversationId] || []), msg],
      };
      const nextConversations = prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessagePreview: payload.attachment
                ? `${payload.content || `Shared ${payload.attachment.title}`}`
                : payload.content,
              lastMessageAt: msg.createdAt,
            }
          : c
      );
      broadcastLocalMessages(nextMessages, nextConversations);
      return { ...prev, messages: nextMessages, conversations: nextConversations };
    });
  };

  const handleEditMessage = (conversationId: string, messageId: string, newContent: string) => {
    setWorkspace((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [conversationId]: (prev.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, content: newContent, editedAt: new Date().toISOString() } : m
        ),
      },
    }));
  };

  const handleDeleteMessage = (conversationId: string, messageId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [conversationId]: (prev.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, deleted: true, content: 'Message deleted' } : m
        ),
      },
    }));
  };

  const handleReactMessage = (conversationId: string, messageId: string, emoji: string) => {
    const uid = workspace.profile.id;
    setWorkspace((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [conversationId]: (prev.messages[conversationId] || []).map((m) => {
          if (m.id !== messageId) return m;
          const existing = m.reactions?.[emoji] || [];
          const nextUsers = existing.includes(uid)
            ? existing.filter((x) => x !== uid)
            : [...existing, uid];
          return { ...m, reactions: { ...m.reactions, [emoji]: nextUsers } };
        }),
      },
    }));
  };

  const handleStarMessage = (conversationId: string, messageId: string) => {
    const uid = workspace.profile.id;
    setWorkspace((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [conversationId]: (prev.messages[conversationId] || []).map((m) => {
          if (m.id !== messageId) return m;
          const starred = m.starredBy?.includes(uid);
          return {
            ...m,
            starredBy: starred ? m.starredBy.filter((x) => x !== uid) : [...(m.starredBy || []), uid],
          };
        }),
      },
    }));
  };

  const handleForwardMessage = (msg: ChatMessage, targetConversationId: string) => {
    const copy: ChatMessage = {
      ...msg,
      id: `msg-fwd-${Date.now()}`,
      conversationId: targetConversationId,
      senderId: workspace.profile.id,
      senderName: workspace.profile.displayName,
      senderColor: workspace.profile.avatarColor,
      createdAt: new Date().toISOString(),
      forwardedFrom: msg.senderName,
      reactions: {},
      starredBy: [],
      status: 'sent',
    };
    setWorkspace((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [targetConversationId]: [...(prev.messages[targetConversationId] || []), copy],
      },
      conversations: prev.conversations.map((c) =>
        c.id === targetConversationId
          ? { ...c, lastMessagePreview: `Forwarded: ${msg.content}`, lastMessageAt: copy.createdAt }
          : c
      ),
    }));
  };

  const handleStartDirectChat = (peer: PeerStudent): string => {
    const existing = workspace.conversations.find((c) => c.kind === 'direct' && c.peerId === peer.id);
    if (existing) return existing.id;
    const id = `conv-dm-${peer.id}-${Date.now()}`;
    const conv: Conversation = {
      id,
      kind: 'direct',
      title: peer.displayName,
      subtitle: `@${peer.username} · ${peer.college}`,
      peerId: peer.id,
      avatarColor: peer.avatarColor,
      unreadCount: 0,
      pinned: false,
      archived: false,
      muted: false,
      lastMessagePreview: 'Say hello and share a study note.',
      lastMessageAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      conversations: [conv, ...prev.conversations],
      messages: { ...prev.messages, [id]: [] },
    }));
    return id;
  };

  const handleTyping = (conversationId: string) => {
    if (typingTimeoutRef.current) return;
    channelRef.current?.postMessage({
      type: 'typing',
      typing: { convId: conversationId, name: workspace.profile.displayName },
    });
    typingTimeoutRef.current = window.setTimeout(() => {
      typingTimeoutRef.current = null;
    }, 1500);
  };

  // Handlers: Spaces (Global Spaces)
  const handleToggleJoinSpace = (spaceId: string) => {
    let didJoin = false;
    setWorkspace((prev) => ({
      ...prev,
      spaces: prev.spaces.map((s) => {
        if (s.id !== spaceId) return s;
        const joining = !s.joined;
        if (joining) didJoin = true;
        const members = joining
          ? s.members.some((m) => m.id === prev.profile.id)
            ? s.members
            : [
                {
                  id: prev.profile.id,
                  displayName: prev.profile.displayName,
                  username: prev.profile.username,
                  role: 'member' as const,
                  avatarColor: prev.profile.avatarColor,
                  course: prev.profile.course,
                },
                ...s.members,
              ]
          : s.members.filter((m) => m.id !== prev.profile.id);
        return {
          ...s,
          joined: joining,
          memberCount: Math.max(0, s.memberCount + (joining ? 1 : -1)),
          members,
        };
      }),
    }));
    if (didJoin) {
      setSelectedCommunityId(spaceId);
    }
  };

  const handleCreateSpaceWithResource = (payload: {
    name: string;
    examTrack: string;
    description: string;
    firstResource?: Omit<SpaceResource, 'id' | 'spaceId' | 'createdAt' | 'authorId' | 'authorName'>;
    noteToCopy?: StudyNote;
  }): string => {
    const now = new Date().toISOString();
    const id = `com-${Date.now()}`;
    const convId = `conv-${id}`;

    const initialResources: SpaceResource[] = [];
    const initialMessages: ChatMessage[] = [];

    const firstResData = payload.noteToCopy
      ? {
          title: payload.noteToCopy.title,
          kind: 'note' as const,
          subject: payload.noteToCopy.subject,
          summary:
            payload.noteToCopy.content.replace(/[#*`>]/g, '').slice(0, 120) +
            (payload.noteToCopy.content.length > 120 ? '…' : ''),
          content: payload.noteToCopy.content,
        }
      : payload.firstResource;

    if (firstResData) {
      const resId = `res-${Date.now()}`;
      initialResources.push({
        ...firstResData,
        id: resId,
        spaceId: id,
        createdAt: now,
        authorId: workspace.profile.id,
        authorName: workspace.profile.displayName,
      });
      initialMessages.push({
        id: `msg-res-${Date.now()}`,
        conversationId: convId,
        senderId: workspace.profile.id,
        senderName: workspace.profile.displayName,
        senderColor: workspace.profile.avatarColor,
        content: `Added ${firstResData.title} to this space.`,
        createdAt: now,
        reactions: {},
        starredBy: [],
        status: 'sent',
        attachment: {
          id: `att-${resId}`,
          kind: firstResData.kind,
          title: firstResData.title,
          urlOrMeta:
            firstResData.url ||
            firstResData.fileMeta ||
            `Global Space · ${firstResData.subject}`,
          resourceId: resId,
        },
      });
    }

    const space: StudySpace = {
      id,
      kind: 'community',
      name: payload.name,
      examTrack: payload.examTrack,
      description: payload.description,
      rules: [
        'Cite subject code and syllabus batch when sharing material.',
        'Keep discussions focused and respectful.',
      ],
      accentColor: '#0F2436',
      joined: true,
      memberCount: 1,
      conversationId: convId,
      members: [
        {
          id: workspace.profile.id,
          displayName: workspace.profile.displayName,
          username: workspace.profile.username,
          role: 'moderator',
          avatarColor: workspace.profile.avatarColor,
          course: workspace.profile.course,
        },
      ],
      resources: initialResources,
    };
    const conv: Conversation = {
      id: convId,
      kind: 'community',
      title: payload.name,
      subtitle: '1 member · Global space',
      spaceId: id,
      avatarColor: space.accentColor,
      unreadCount: 0,
      pinned: false,
      archived: false,
      muted: false,
      lastMessagePreview: firstResData ? `Added ${firstResData.title}` : 'Space created.',
      lastMessageAt: now,
    };

    setWorkspace((prev) => ({
      ...prev,
      spaces: [space, ...prev.spaces],
      conversations: [conv, ...prev.conversations],
      messages: { ...prev.messages, [convId]: initialMessages },
      notes: payload.noteToCopy
        ? prev.notes.map((n) =>
            n.id === payload.noteToCopy!.id
              ? { ...n, sharedTo: Array.from(new Set([...(n.sharedTo || []), id])) }
              : n
          )
        : prev.notes,
    }));

    setCreateSpaceOpen(false);
    setSelectedCommunityId(id);
    setRoute('communities');
    return id;
  };

  const handleAddResource = (
    spaceId: string,
    resource: Omit<SpaceResource, 'id' | 'spaceId' | 'createdAt' | 'authorId' | 'authorName'>
  ) => {
    const resId = `res-${Date.now()}`;
    const fullRes: SpaceResource = {
      ...resource,
      id: resId,
      spaceId,
      createdAt: new Date().toISOString(),
      authorId: workspace.profile.id,
      authorName: workspace.profile.displayName,
    };
    setWorkspace((prev) => {
      const target = prev.spaces.find((s) => s.id === spaceId);
      if (!target) return prev;
      const msg: ChatMessage = {
        id: `msg-res-${Date.now()}`,
        conversationId: target.conversationId,
        senderId: prev.profile.id,
        senderName: prev.profile.displayName,
        senderColor: prev.profile.avatarColor,
        content: `Added ${resource.kind === 'note' ? 'a note' : resource.kind === 'product' ? 'a product' : resource.kind === 'video' ? 'a video' : 'a resource'}: ${resource.title}`,
        createdAt: fullRes.createdAt,
        reactions: {},
        starredBy: [],
        status: 'sent',
        attachment: {
          id: `att-${resId}`,
          kind: resource.kind,
          title: resource.title,
          urlOrMeta:
            resource.url ||
            resource.fileMeta ||
            `Global Space · ${resource.subject}`,
          resourceId: resId,
        },
      };
      return {
        ...prev,
        spaces: prev.spaces.map((s) =>
          s.id === spaceId ? { ...s, resources: [fullRes, ...s.resources] } : s
        ),
        messages: {
          ...prev.messages,
          [target.conversationId]: [...(prev.messages[target.conversationId] || []), msg],
        },
        conversations: prev.conversations.map((c) =>
          c.id === target.conversationId
            ? { ...c, lastMessagePreview: `Added: ${resource.title}`, lastMessageAt: fullRes.createdAt }
            : c
        ),
      };
    });
  };

  const handleDeleteResource = (spaceId: string, resourceId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      spaces: prev.spaces.map((s) =>
        s.id === spaceId ? { ...s, resources: s.resources.filter((r) => r.id !== resourceId) } : s
      ),
    }));
  };

  const handleDeleteSpace = (spaceId: string) => {
    setWorkspace((prev) => {
      const target = prev.spaces.find((s) => s.id === spaceId);
      const nextMessages = { ...prev.messages };
      if (target) delete nextMessages[target.conversationId];
      return {
        ...prev,
        spaces: prev.spaces.filter((s) => s.id !== spaceId),
        conversations: target
          ? prev.conversations.filter((c) => c.id !== target.conversationId)
          : prev.conversations,
        messages: nextMessages,
      };
    });
  };


  const handleShareNoteCopy = (note: StudyNote, spaceId: string) => {
    handleAddResource(spaceId, {
      title: note.title,
      kind: 'note',
      subject: note.subject,
      summary: note.content.replace(/[#*`>]/g, '').slice(0, 120) + (note.content.length > 120 ? '…' : ''),
      content: note.content,
    });
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === note.id
          ? { ...n, sharedTo: Array.from(new Set([...(n.sharedTo || []), spaceId])) }
          : n
      ),
    }));
  };

  const handleReportTarget = (
    targetType: 'space' | 'message' | 'user',
    targetId: string,
    targetLabel: string,
    reason: string
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      reports: [
        { id: `rep-${Date.now()}`, targetType, targetId, targetLabel, reason, createdAt: new Date().toISOString() },
        ...prev.reports,
      ],
    }));
  };

  const handleUpdateSpace = useCallback((spaceId: string, updater: (space: StudySpace) => StudySpace) => {
    setWorkspace((prev) => ({
      ...prev,
      spaces: prev.spaces.map((s) => (s.id === spaceId ? updater(s) : s)),
    }));
  }, []);

  const handleOpenSearch = useCallback(() => setSearchOpen(true), []);

  const canGoBack =
    createSpaceOpen || selectedCommunityId !== null || navHistory.length > 0 || route !== 'dashboard';

  return (
    <Shell
      route={route}
      onNavigate={(nextRoute) => navigateTo(nextRoute, { communityId: null })}
      profile={workspace.profile}
      unreadDms={unreadDms}
      onOpenSearch={handleOpenSearch}
      pageTitle={createSpaceOpen ? 'Create Space' : PAGE_TITLES[route]}
      canGoBack={canGoBack}
      onBack={handleGoBack}
      spaces={workspace.spaces}
      activeSpaceId={selectedCommunityId}
      onSelectSpace={(spaceId) => navigateTo('communities', { communityId: spaceId })}
    >
      {storageWarning && (
        <div
          role="alert"
          className="fixed bottom-16 md:bottom-4 right-4 left-4 md:left-auto z-50 flex items-center justify-between gap-3 rounded-[14px] border border-red-500/30 bg-[#0a0a0a] px-4 py-2.5 text-xs text-[#fafafa] shadow-xl max-w-md"
        >
          <span>Browser storage is nearly full. Export a backup in Settings to keep new edits safe.</span>
          <button
            type="button"
            onClick={() => setStorageWarning(false)}
            className="shrink-0 font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
      {createSpaceOpen ? (
        <SpaceBlankCanvas
          mode="create-space"
          defaultTrack={workspace.profile.examTrackLabel}
          notes={workspace.notes}
          onCancel={() => setCreateSpaceOpen(false)}
          onCreateSpaceWithResource={handleCreateSpaceWithResource}
        />
      ) : (
      <ErrorBoundary resetKey={`${route}-${selectedCommunityId ?? 'root'}`}>
      <Suspense fallback={<RouteFallback />}>
      {route === 'dashboard' && (
        <DashboardView
          workspace={workspace}
          showAds={showAds}
          onNavigate={(nextRoute) => navigateTo(nextRoute, { communityId: null })}
          onToggleTask={(taskId) =>
            setWorkspace((p) => ({
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
            }))
          }
          onOpenNote={(id) => navigateTo('notes', { noteId: id })}
          onOpenSpace={(id) => navigateTo('communities', { communityId: id })}
          onSaveExamTimetable={(title, entries) =>
            setWorkspace((p) => ({
              ...p,
              examTimetableTitle: title,
              examTimetable: entries,
            }))
          }
          onDeleteExamTimetableEntry={(id) =>
            setWorkspace((p) => ({
              ...p,
              examTimetable: (p.examTimetable ?? []).filter((entry) => entry.id !== id),
            }))
          }
          onTriggerRewardedAd={() => setRewardedOpen(true)}
        />
      )}

      {route === 'syllabus' && (
        <SyllabusView
          syllabi={workspace.syllabi}
          examTrackLabel={workspace.profile.examTrackLabel}
          onSaveSyllabus={handleSaveSyllabus}
          onDeleteSyllabus={(id) =>
            setWorkspace((p) => ({ ...p, syllabi: p.syllabi.filter((s) => s.id !== id) }))
          }
          onToggleTopic={handleToggleTopic}
          onSaveNoteFromPack={(note) => {
            handleCreateNote(note);
          }}
          onAddQuizFromPack={(quiz) => {
            setWorkspace((p) => ({
              ...p,
              quizzes: [{ ...quiz, id: `quiz-${Date.now()}` }, ...p.quizzes],
            }));
          }}
        />
      )}

      {route === 'ai-tutor' && (
        <AITutorView
          conversations={workspace.aiConversations}
          activeId={activeAIConvId}
          onSelectConversation={setActiveAIConvId}
          onCreateConversation={handleCreateAIConv}
          onUpdateConversation={handleUpdateAIConv}
          onDeleteConversation={(id) =>
            setWorkspace((p) => ({
              ...p,
              aiConversations: p.aiConversations.filter((c) => c.id !== id),
            }))
          }
          onSaveToNotes={(note) => {
            handleCreateNote(note);
          }}
          notes={workspace.notes}
          spaces={workspace.spaces}
          onForwardToSpace={({
            spaceId,
            destination,
            title,
            subject,
            moduleLabel,
            content,
            year,
            marks,
            url,
            durationLabel,
          }) => {
            const target = workspace.spaces.find((s) => s.id === spaceId);
            if (!target) return;
            if (destination === 'full-note' || destination === 'priority-note') {
              const matchedSub = target.syllabusModules?.find(
                (sub) => sub.subject.toLowerCase() === subject.trim().toLowerCase()
              );
              const entry: SpaceNoteEntry = {
                id: `sn-ai-${Date.now()}`,
                subject,
                courseCode: matchedSub?.code,
                moduleLabel,
                title,
                kind: destination === 'priority-note' ? 'priority' : 'full',
                content,
                updatedAt: new Date().toISOString(),
                authorName: workspace.profile.displayName,
              };
              setWorkspace((prev) => ({
                ...prev,
                spaces: prev.spaces.map((s) =>
                  s.id === spaceId
                    ? { ...s, fullNotes: [entry, ...(s.fullNotes ?? [])] }
                    : s
                ),
              }));
            } else if (destination === 'pyq') {
              const pyqItem: SpacePYQItem = {
                id: `pyq-ai-${Date.now()}`,
                year: year || String(new Date().getFullYear()),
                subject,
                module: moduleLabel,
                marks: marks || 10,
                question: title,
                answer: content,
                addedBy: workspace.profile.displayName,
              };
              setWorkspace((prev) => ({
                ...prev,
                spaces: prev.spaces.map((s) =>
                  s.id === spaceId
                    ? { ...s, pyqItems: [pyqItem, ...(s.pyqItems ?? [])] }
                    : s
                ),
              }));
            } else if (destination === 'video') {
              handleAddResource(spaceId, {
                title,
                kind: 'video',
                subject,
                url: url || undefined,
                durationLabel: durationLabel || `${moduleLabel} · Video`,
                summary: content.replace(/[#*`>]/g, '').trim().slice(0, 140),
                content,
              });
            } else if (destination === 'resource') {
              handleAddResource(spaceId, {
                title,
                kind: url ? 'link' : 'note',
                subject,
                url: url || undefined,
                durationLabel: durationLabel || undefined,
                summary: content.replace(/[#*`>]/g, '').trim().slice(0, 140),
                content,
              });
            } else {
              handleSendMessage(target.conversationId, {
                content: `**${title}**\n\n${content}`,
              });
            }
          }}
          examTrackLabel={workspace.profile.examTrackLabel}
        />
      )}

      {route === 'notes' && (
        <NotesView
          notes={workspace.notes}
          spaces={workspace.spaces}
          selectedNoteId={selectedNoteId}
          onSelectNote={setSelectedNoteId}
          onCreateNote={handleCreateNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          onShareNoteToSpace={handleShareNoteCopy}
        />
      )}

      {route === 'practice' && (
        <PracticeView
          quizzes={workspace.quizzes}
          attempts={workspace.attempts}
          spaces={workspace.spaces}
          showAds={showAds}
          onOpenPlans={() => setRoute('plans')}
          onOpenSpace={(spaceId) => navigateTo('communities', { communityId: spaceId })}
          onAddQuiz={(quiz) => {
            const full = { ...quiz, id: `quiz-${Date.now()}` };
            setWorkspace((p) => ({ ...p, quizzes: [full, ...p.quizzes] }));
            return full;
          }}
          onLogAttempt={(attempt) => {
            setWorkspace((p) => ({ ...p, attempts: [attempt, ...p.attempts] }));
            if (attempt.type === 'mock' && showAds) {
              setInterstitialOpen(true);
            }
          }}
        />
      )}

      {route === 'pyq' && (
        <PyqView
          spaces={workspace.spaces}
          pyqs={workspace.pyqs}
          showAds={showAds}
          onOpenSpace={(spaceId) => navigateTo('communities', { communityId: spaceId })}
        />
      )}

      {route === 'planner' && (
        <PlannerView
          tasks={workspace.tasks}
          examDates={workspace.examDates}
          syllabi={workspace.syllabi}
          onAddTask={(task) =>
            setWorkspace((p) => ({ ...p, tasks: [{ ...task, id: `task-${Date.now()}` }, ...p.tasks] }))
          }
          onToggleTask={(id) =>
            setWorkspace((p) => ({
              ...p,
              tasks: p.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
            }))
          }
          onDeleteTask={(id) =>
            setWorkspace((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== id) }))
          }
          onAddExamDate={(exam) =>
            setWorkspace((p) => ({
              ...p,
              examDates: [...p.examDates, { ...exam, id: `ex-${Date.now()}` }],
            }))
          }
          onDeleteExamDate={(id) =>
            setWorkspace((p) => ({ ...p, examDates: p.examDates.filter((e) => e.id !== id) }))
          }
        />
      )}

      {route === 'messages' && (
        <MessagesView
          profile={workspace.profile}
          peers={workspace.peers}
          conversations={workspace.conversations}
          messages={workspace.messages}
          typingByConv={typingByConv}
          blockedUserIds={workspace.blockedUserIds}
          onStartDirectChat={handleStartDirectChat}
          onMarkRead={(cid) =>
            setWorkspace((p) => ({
              ...p,
              conversations: p.conversations.map((c) => (c.id === cid ? { ...c, unreadCount: 0 } : c)),
            }))
          }
          onToggleConvPref={(cid, pref) =>
            setWorkspace((p) => ({
              ...p,
              conversations: p.conversations.map((c) =>
                c.id === cid ? { ...c, [pref]: !c[pref] } : c
              ),
            }))
          }
          onSendMessage={handleSendMessage}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onReactMessage={handleReactMessage}
          onStarMessage={handleStarMessage}
          onForwardMessage={handleForwardMessage}
          onReportMessage={(msg) =>
            handleReportTarget('message', msg.id, `Message by ${msg.senderName}`, 'Reported from direct chat')
          }
          onTyping={handleTyping}
        />
      )}

      {route === 'communities' && (
        <SpacesView
          profile={workspace.profile}
          spaces={workspace.spaces}
          notes={workspace.notes}
          conversations={workspace.conversations}
          messages={workspace.messages}
          typingByConv={typingByConv}
          selectedSpaceId={selectedCommunityId}
          onSelectSpace={setSelectedCommunityId}
          onToggleJoin={handleToggleJoinSpace}
          onOpenCreateSpace={() => setCreateSpaceOpen(true)}
          onAddResource={handleAddResource}
          onDeleteResource={handleDeleteResource}
          onShareNoteCopy={handleShareNoteCopy}
          onSendMessage={handleSendMessage}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onReactMessage={handleReactMessage}
          onStarMessage={handleStarMessage}
          onForwardMessage={handleForwardMessage}
          onReportTarget={handleReportTarget}
          onTyping={handleTyping}
          onUpdateSpace={handleUpdateSpace}
          onRegisterBackHandler={handleRegisterSpaceBack}
        />
      )}

      {route === 'admin' && (
        <AdminView
          workspace={workspace}
          onToggleAds={(enabled) => setWorkspace((p) => ({ ...p, adsEnabled: enabled }))}
          onGrantRewardedAdFree={handleGrantRewardedAdFree}
          onSelectPlanPreview={(plan: PlanTier) =>
            setWorkspace((p) => ({ ...p, profile: { ...p.profile, plan } }))
          }
          onOpenPlans={() => setRoute('plans')}
          onDismissReport={(id) =>
            setWorkspace((p) => ({ ...p, reports: p.reports.filter((r) => r.id !== id) }))
          }
          onClearReports={() => setWorkspace((p) => ({ ...p, reports: [] }))}
          onDeleteSpace={handleDeleteSpace}
          onClearExamTimetable={() =>
            setWorkspace((p) => ({ ...p, examTimetable: [] }))
          }
        />
      )}

      {route === 'settings' && (
        <SettingsView
          workspace={workspace}
          onUpdateProfile={(profile: StudentProfile) => setWorkspace((p) => ({ ...p, profile }))}
          onThemeChange={(theme: ThemeMode) => setWorkspace((p) => ({ ...p, theme }))}
          onImportWorkspace={(next) => {
            saveWorkspace(next);
            setWorkspace(next);
          }}
          onResetWorkspace={() => {
            clearWorkspaceStorage();
            const fresh = createInitialWorkspace();
            saveWorkspace(fresh);
            setWorkspace(fresh);
          }}
        />
      )}

      {route === 'plans' && (
        <PlansView
          currentPlan={workspace.profile.plan}
          onSelectPlanPreview={(plan: PlanTier) =>
            setWorkspace((p) => ({ ...p, profile: { ...p.profile, plan } }))
          }
        />
      )}
      </Suspense>
      </ErrorBoundary>
      )}

      {searchOpen && (
        <SearchModal
          workspace={workspace}
          onClose={() => setSearchOpen(false)}
          onJump={(nextRoute, targetId) => {
            navigateTo(nextRoute, {
              noteId: nextRoute === 'notes' && targetId ? targetId : undefined,
              aiConvId: nextRoute === 'ai-tutor' && targetId ? targetId : undefined,
              communityId: nextRoute === 'communities' ? targetId ?? null : null,
            });
          }}
        />
      )}

      {interstitialOpen && (
        <AdMobInterstitialModal
          open={interstitialOpen}
          onClose={() => setInterstitialOpen(false)}
          onUpgradeClick={() => setInterstitialOpen(false)}
        />
      )}

      {rewardedOpen && (
        <AdMobRewardedModal
          open={rewardedOpen}
          onClose={() => setRewardedOpen(false)}
          onClaimReward={handleGrantRewardedAdFree}
        />
      )}
    </Shell>
  );
}
