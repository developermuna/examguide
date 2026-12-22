import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { EXAM_TRACK_OPTIONS } from '../data/seed';
import {
  formatBytes,
  getOfflinePackStatus,
  warmAllOfflineStudyContent,
  type OfflinePackStatus,
} from '../lib/offlineCache';
import { exportWorkspaceJson, parseImportedWorkspace } from '../lib/storage';
import type {
  ExamTrackId,
  StudentProfile,
  ThemeMode,
  WorkspaceState,
} from '../types/studyorbit';

interface SettingsViewProps {
  workspace: WorkspaceState;
  onUpdateProfile: (profile: StudentProfile) => void;
  onThemeChange: (mode: ThemeMode) => void;
  onImportWorkspace: (next: WorkspaceState) => void;
  onResetWorkspace: () => void;
}

const AVATAR_COLORS = ['#6647f0', '#0091ff', '#202020', '#059669', '#B45309', '#be185d'];

export function SettingsView({
  workspace,
  onUpdateProfile,
  onThemeChange,
  onImportWorkspace,
  onResetWorkspace,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<StudentProfile>(workspace.profile);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<OfflinePackStatus | null>(null);
  const [cachingOffline, setCachingOffline] = useState(false);
  const [offlineProgress, setOfflineProgress] = useState<{ done: number; total: number } | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    void getOfflinePackStatus(workspace).then((st) => {
      if (active) setOfflineStatus(st);
    });
    return () => {
      active = false;
    };
  }, [workspace]);

  const handleSaveAllOffline = async () => {
    setCachingOffline(true);
    try {
      const updated = await warmAllOfflineStudyContent(workspace, (done, total) => {
        setOfflineProgress({ done, total });
      });
      setOfflineStatus(updated);
      notify(`Offline pack ready: ${updated.cachedPdfs} PYQ PDFs, ${updated.cachedNotes} notes & ${updated.cachedQuizQuestions.toLocaleString()} MCQs.`);
    } finally {
      setCachingOffline(false);
      setOfflineProgress(null);
    }
  };

  const notify = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    notify('Profile and exam preferences saved.');
  };

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 400 * 1024) {
      notify('Please choose a profile photo under 400 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, avatarUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const parsed = parseImportedWorkspace(text);
    if (!parsed) {
      notify('Invalid backup file. Please select a valid examguid JSON export.');
      return;
    }
    onImportWorkspace(parsed);
    setDraft(parsed.profile);
    notify('Workspace restored from backup.');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {notice && (
        <div role="status" className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-medium text-[var(--accent-ink)]">
          {notice}
        </div>
      )}

      {/* Profile Editor */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-center gap-4">
            <Avatar name={draft.displayName} color={draft.avatarColor} url={draft.avatarUrl} size="lg" />
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Student profile
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Customize how you appear in study groups, communities, and direct chats.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer">
              <span>Upload photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
            {draft.avatarUrl && (
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, avatarUrl: undefined }))}
                className="text-xs text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">Monogram color:</span>
          {AVATAR_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => setDraft((p) => ({ ...p, avatarColor: hex }))}
              className={`h-6 w-6 rounded-full cursor-pointer ${draft.avatarColor === hex ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]' : ''}`}
              style={{ backgroundColor: hex }}
              aria-label={`Set avatar color ${hex}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Display name</span>
            <input
              value={draft.displayName}
              onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Username</span>
            <input
              value={draft.username}
              onChange={(e) => setDraft((p) => ({ ...p, username: e.target.value }))}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">College / school</span>
            <input
              value={draft.college}
              onChange={(e) => setDraft((p) => ({ ...p, college: e.target.value }))}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Course / class</span>
            <input
              value={draft.course}
              onChange={(e) => setDraft((p) => ({ ...p, course: e.target.value }))}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Exam track</span>
            <select
              value={draft.examTrack}
              onChange={(e) => {
                const id = e.target.value as ExamTrackId;
                const match = EXAM_TRACK_OPTIONS.find((opt) => opt.id === id);
                setDraft((p) => ({
                  ...p,
                  examTrack: id,
                  examTrackLabel: match?.label || p.examTrackLabel,
                }));
              }}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              {EXAM_TRACK_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({opt.category})
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Target exam date</span>
            <input
              type="date"
              value={draft.targetExamDate}
              onChange={(e) => setDraft((p) => ({ ...p, targetExamDate: e.target.value }))}
              className="w-full min-h-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Bio</span>
            <textarea
              rows={2}
              value={draft.bio}
              onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--navy)] px-5 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Save profile</span>
        </button>
      </form>

      {/* Appearance & PWA */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">Appearance & app</h3>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">Theme preference</div>
            <p className="text-xs text-[var(--text-muted)]">Marble light, midnight dark, or automatic system theme.</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface-muted)] p-1">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => {
              const Icon = m === 'light' ? Sun : m === 'dark' ? Moon : Monitor;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => onThemeChange(m)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                    workspace.theme === m ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{m}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <div className="text-xs text-[var(--text-secondary)]">
            Install examguid on your phone or desktop for offline access to saved notes and syllabus packs.
          </div>
          <PWAInstallButton />
        </div>
      </section>

      {/* Offline Study Pack */}
      <section className="ui-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              {offlineStatus?.ready ? (
                <CheckCircle2 className="h-4 w-4 text-[var(--text-onyx)]" />
              ) : (
                <WifiOff className="h-4 w-4 text-[var(--text-muted)]" />
              )}
              <span>Offline study storage</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              All study notes, PYQ question paper PDFs, and module quizzes are cached in browser storage so they open instantly without internet.
            </p>
          </div>
          <button
            type="button"
            disabled={cachingOffline || offlineStatus?.supported === false}
            onClick={() => void handleSaveAllOffline()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-4 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {cachingOffline ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>
              {cachingOffline && offlineProgress
                ? `Caching ${offlineProgress.done}/${offlineProgress.total}…`
                : offlineStatus?.ready
                ? 'Refresh offline pack'
                : 'Save all offline'}
            </span>
          </button>
        </div>

        {offlineStatus?.supported === false ? (
          <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
            Cache Storage is unavailable in this browser mode. Your notes still save to localStorage.
          </div>
        ) : offlineStatus ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div className="mono-label text-[var(--text-muted)] !text-[10px]">PYQ PDFs</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-onyx)] tabular-nums">
                {offlineStatus.cachedPdfs} / {offlineStatus.totalPdfs}
              </div>
            </div>
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div className="mono-label text-[var(--text-muted)] !text-[10px]">Study Notes</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-onyx)] tabular-nums">
                {offlineStatus.cachedNotes}
              </div>
            </div>
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div className="mono-label text-[var(--text-muted)] !text-[10px]">Quiz MCQs</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-onyx)] tabular-nums">
                {offlineStatus.cachedQuizQuestions.toLocaleString()}
              </div>
            </div>
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div className="mono-label text-[var(--text-muted)] !text-[10px]">Snapshot</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-onyx)] tabular-nums">
                {formatBytes(offlineStatus.snapshotBytes)}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Account, Backup & Data Retention */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            Workspace backup & account controls
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            All notes, syllabi, chats, tasks, exam timetables, and settings save directly to your browser&apos;s localStorage and persist offline. Export a JSON backup anytime to move your data across devices.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              exportWorkspaceJson(workspace);
              notify('Exported examguid workspace JSON.');
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[var(--accent)]" />
            <span>Export backup</span>
          </button>

          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void handleImport(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[var(--accent)]" />
            <span>Restore backup</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetWorkspace();
              notify('Reset to starter BPUT 5th-sem demo workspace.');
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset demo data</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => {
              const nextSignedIn = !workspace.profile.signedIn;
              onUpdateProfile({ ...workspace.profile, signedIn: nextSignedIn });
              setDraft((p) => ({ ...p, signedIn: nextSignedIn }));
              notify(nextSignedIn ? 'Signed back into local session.' : 'Signed out of local session.');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{workspace.profile.signedIn ? 'Sign out of local session' : 'Sign in to local session'}</span>
          </button>

          {!deleteConfirm ? (
            <button
              type="button"
              onClick={() => setDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear local data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-red-600 dark:text-red-400">Reset all local data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetWorkspace();
                  setDeleteConfirm(false);
                  notify('Local data cleared and restored to defaults.');
                }}
                className="rounded bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirm(false)}
                className="px-2 py-1 text-[var(--text-muted)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="pt-2 pb-4 text-center text-[11px] text-[var(--text-muted)]">
        examguid · Created by <span className="font-medium text-[var(--text-secondary)]">Muna Kousalya</span>
      </div>
    </div>
  );
}
