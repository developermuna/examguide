import { useMemo, useState } from 'react';
import { Globe2, Plus } from 'lucide-react';
import { SpaceWorkspace } from '../components/SpaceWorkspace';
import type {
  ChatMessage,
  Conversation,
  MessageAttachment,
  SpaceResource,
  StudentProfile,
  StudyNote,
  StudySpace,
} from '../types/studyorbit';

interface SpacesViewProps {
  profile: StudentProfile;
  spaces: StudySpace[];
  notes: StudyNote[];
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  typingByConv: Record<string, string>;
  selectedSpaceId: string | null;
  onSelectSpace: (id: string | null) => void;
  onToggleJoin: (spaceId: string) => void;
  onOpenCreateSpace: () => void;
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

export function SpacesView({
  profile,
  spaces,
  notes,
  conversations,
  messages,
  typingByConv,
  selectedSpaceId,
  onSelectSpace,
  onToggleJoin,
  onOpenCreateSpace,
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
}: SpacesViewProps) {
  const [filterJoined, setFilterJoined] = useState<'all' | 'joined'>('all');

  const list = useMemo(
    () => spaces.filter((s) => (filterJoined === 'joined' ? s.joined : true)),
    [spaces, filterJoined]
  );

  const activeSpace = spaces.find((s) => s.id === selectedSpaceId) ?? null;

  if (activeSpace) {
    return (
      <SpaceWorkspace
        space={activeSpace}
        profile={profile}
        notes={notes}
        conversations={conversations}
        messages={messages}
        typingByConv={typingByConv}
        onBack={() => onSelectSpace(null)}
        onToggleJoin={onToggleJoin}
        onAddResource={onAddResource}
        onDeleteResource={onDeleteResource}
        onShareNoteCopy={onShareNoteCopy}
        onSendMessage={onSendMessage}
        onEditMessage={onEditMessage}
        onDeleteMessage={onDeleteMessage}
        onReactMessage={onReactMessage}
        onStarMessage={onStarMessage}
        onForwardMessage={onForwardMessage}
        onReportTarget={onReportTarget}
        onTyping={onTyping}
        onUpdateSpace={onUpdateSpace}
        onRegisterBackHandler={onRegisterBackHandler}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--text-onyx)]">
            Global World · All India
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click Join on a space to enter its full dashboard, syllabus, notes, PYQs, quizzes, chat, resources &amp; videos.
          </p>
        </div>

        {spaces.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-1">
              {(['all', 'joined'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterJoined(k)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                    filterJoined === k
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onOpenCreateSpace}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--navy)] px-4 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Create space</span>
            </button>
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 sm:p-14 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
            <Globe2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-[var(--text-onyx)]">
              {spaces.length === 0 ? 'Global Space is empty' : 'No joined spaces yet'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {spaces.length === 0
                ? 'Start with a blank space to add products, notes, and video content.'
                : 'Switch back to All to join a global space.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateSpace}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-5 py-2.5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create space</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((space) => {
            const subjectCount = space.syllabusModules?.length ?? 0;
            const noteCount = space.fullNotes?.length ?? 0;
            const pyqCount = space.pyqItems?.length ?? 0;
            const quizCount = space.quizzes?.length ?? 0;
            const videoCount = space.resources.filter((r) => r.kind === 'video').length;

            return (
              <article
                key={space.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent)] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: space.accentColor }}
                    >
                      <Globe2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-[15px] font-bold text-[var(--text-onyx)]">
                        {space.name}
                      </h3>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {space.examTrack} · {space.memberCount} members
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {space.description}
                  </p>
                  {(subjectCount > 0 || noteCount > 0 || pyqCount > 0 || quizCount > 0 || videoCount > 0) && (
                    <div className="flex flex-wrap gap-1.5 text-[10.5px] font-semibold">
                      {subjectCount > 0 && (
                        <span className="rounded-full bg-[var(--brand-violet-soft)] px-2.5 py-0.5 text-[var(--brand-violet)]">
                          {subjectCount} subjects
                        </span>
                      )}
                      {noteCount > 0 && (
                        <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                          {noteCount} notes
                        </span>
                      )}
                      {pyqCount > 0 && (
                        <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                          {pyqCount} PYQs
                        </span>
                      )}
                      {quizCount > 0 && (
                        <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                          {quizCount} quizzes
                        </span>
                      )}
                      {videoCount > 0 && (
                        <span className="rounded-full bg-[#16c0a4]/12 px-2.5 py-0.5 text-[#0d9488] dark:text-[#5eead4]">
                          {videoCount} videos
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {space.joined ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectSpace(space.id)}
                        className="flex-1 rounded-full bg-[var(--navy)] py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                      >
                        Open space
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleJoin(space.id)}
                        className="rounded-full border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                      >
                        Leave
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleJoin(space.id)}
                      className="flex-1 rounded-full bg-gradient-to-r from-[#6647f0] to-[#0091ff] py-2.5 text-xs font-bold text-white shadow-xs hover:opacity-95 cursor-pointer"
                    >
                      Join &amp; Open Space
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
