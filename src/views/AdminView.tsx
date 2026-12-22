import { useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Flag,
  Globe2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Megaphone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  getAdminPasswordUpdatedAt,
  isAdminUnlocked,
  setAdminUnlocked,
  updateAdminPassword,
  verifyAdminPassword,
} from '../lib/adminAuth';
import { exportWorkspaceJson, formatRelativeTime } from '../lib/storage';
import type { PlanTier, WorkspaceState } from '../types/studyorbit';
import { AdMobView } from './AdMobView';

interface AdminViewProps {
  workspace: WorkspaceState;
  onToggleAds: (enabled: boolean) => void;
  onGrantRewardedAdFree: () => void;
  onSelectPlanPreview: (plan: PlanTier) => void;
  onOpenPlans: () => void;
  onDismissReport: (id: string) => void;
  onClearReports: () => void;
  onDeleteSpace: (spaceId: string) => void;
  onClearExamTimetable: () => void;
}

type AdminTab = 'overview' | 'admob' | 'moderation' | 'spaces' | 'security';

export function AdminView({
  workspace,
  onToggleAds,
  onGrantRewardedAdFree,
  onSelectPlanPreview,
  onOpenPlans,
  onDismissReport,
  onClearReports,
  onDeleteSpace,
  onClearExamTimetable,
}: AdminViewProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminUnlocked());
  const [passwordInput, setPasswordInput] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');

  // Password update form state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwStatus, setPwStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [updatingPw, setUpdatingPw] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(() => getAdminPasswordUpdatedAt());

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim() || checking) return;
    setChecking(true);
    setAuthError(null);
    const ok = await verifyAdminPassword(passwordInput);
    setChecking(false);
    if (ok) {
      setAdminUnlocked(true);
      setUnlocked(true);
      setPasswordInput('');
    } else {
      setAuthError('Incorrect admin password. Please try again.');
    }
  };

  const handleLock = () => {
    setAdminUnlocked(false);
    setUnlocked(false);
    setTab('overview');
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    if (newPw !== confirmPw) {
      setPwStatus({ kind: 'err', text: 'New passwords do not match.' });
      return;
    }
    setUpdatingPw(true);
    const res = await updateAdminPassword(currentPw, newPw);
    setUpdatingPw(false);
    if (res.ok) {
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setLastUpdated(getAdminPasswordUpdatedAt());
      setPwStatus({ kind: 'ok', text: 'Admin password updated and saved locally.' });
    } else {
      setPwStatus({ kind: 'err', text: res.error || 'Could not update password.' });
    }
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-[calc(100dvh-140px)] items-center justify-center px-4 py-12">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-lg space-y-5"
        >
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[var(--text-onyx)]">
              Admin Dashboard
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Enter your admin password to manage AdMob placements, moderation, and workspace settings.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError(null);
                }}
                autoFocus
                placeholder="Enter admin password"
                className="w-full min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-3.5 pr-11 text-sm text-[var(--text-primary)] focus:border-[var(--brand-violet)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {authError && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {authError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!passwordInput.trim() || checking}
            className="w-full min-h-[44px] rounded-full bg-[var(--navy)] text-sm font-bold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {checking ? 'Verifying…' : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  const totalMessages = Object.values(workspace.messages).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
  const globalSpaces = workspace.spaces;
  const adsEnabled = workspace.adsEnabled ?? true;
  const rewardActive = Boolean(
    workspace.adFreeUntil && new Date(workspace.adFreeUntil).getTime() > Date.now()
  );

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'admob', label: 'AdMob', icon: Megaphone },
    {
      id: 'moderation',
      label: 'Moderation',
      icon: Flag,
      badge: workspace.reports.length || undefined,
    },
    { id: 'spaces', label: 'Spaces', icon: Globe2 },
    { id: 'security', label: 'Security', icon: KeyRound },
  ];

  return (
    <div className="w-full">
      {/* Sub-navigation bar */}
      <div className="sticky top-[54px] z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2.5">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-[var(--bg-surface-muted)] p-1">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-onyx)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[var(--brand-violet)]' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLock}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            title="Lock Admin Dashboard"
          >
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lock</span>
          </button>
        </div>
      </div>

      {/* Tab content */}
      {tab === 'admob' ? (
        <AdMobView
          plan={workspace.profile.plan}
          adsEnabled={adsEnabled}
          adFreeUntil={workspace.adFreeUntil}
          onToggleAds={onToggleAds}
          onGrantRewardedAdFree={onGrantRewardedAdFree}
          onOpenPlans={onOpenPlans}
        />
      ) : (
        <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="mono-label text-[var(--brand-violet)]">Admin control panel</span>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-onyx)]">
                    Workspace overview
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('admob')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                >
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>Open AdMob Studio</span>
                </button>
              </div>

              {/* Metrics Grid */}
              <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: 'Notes', value: workspace.notes.length },
                  { label: 'Syllabi', value: workspace.syllabi.length },
                  { label: 'AI Tutor Chats', value: workspace.aiConversations.length },
                  { label: 'Chat Messages', value: totalMessages },
                  { label: 'Global Spaces', value: globalSpaces.length },
                  { label: 'Open Reports', value: workspace.reports.length },
                  { label: 'Quiz Attempts', value: workspace.attempts.length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="mono-label text-[var(--text-muted)]">{stat.label}</div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-onyx)] tabular-nums">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </section>

              {/* AdMob Quick Controls + Plan Preview */}
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--text-onyx)]">
                        AdMob quick control
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        All banner, native, interstitial &amp; rewarded ad tools now live here.
                      </p>
                    </div>
                    <span
                      className={`status-pill ${
                        adsEnabled && !rewardActive
                          ? 'bg-[#6ee7b7] text-[#090c1d]'
                          : 'bg-[var(--bg-band)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {adsEnabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleAds(!adsEnabled)}
                      className="rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                    >
                      {adsEnabled ? 'Disable AdMob ads' : 'Enable AdMob ads'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('admob')}
                      className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      Manage placements
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--text-onyx)]">
                        Monetization model
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        No subscriptions or paywalls. Every student gets full access supported by AdMob.
                      </p>
                    </div>
                    <span className="status-pill bg-[#6ee7b7]/25 text-[#047857] dark:text-[#6ee7b7]">
                      100% Free
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Banners, native cards, interstitial breaks, and optional rewarded focus passes are active whenever AdMob ads are toggled on.
                  </p>
                </div>
              </section>
            </>
          )}

          {tab === 'moderation' && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-onyx)]">
                    Moderation reports ({workspace.reports.length})
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Review flagged messages and spaces submitted inside examguid.
                  </p>
                </div>
                {workspace.reports.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearReports}
                    className="rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {workspace.reports.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                  No open moderation reports.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {workspace.reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="status-pill bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            {rep.targetType}
                          </span>
                          <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {rep.targetLabel}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {rep.reason} · {formatRelativeTime(rep.createdAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismissReport(rep.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-[var(--emerald)]" />
                        <span>Resolve</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === 'spaces' && (
            <div className="space-y-5">
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
                <div className="border-b border-[var(--border-hairline)] px-5 py-4">
                  <h2 className="font-display text-base font-bold text-[var(--text-onyx)]">
                    Global spaces ({workspace.spaces.length})
                  </h2>
                </div>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {workspace.spaces.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                      No spaces available.
                    </div>
                  ) : (
                    workspace.spaces.map((space) => (
                      <div
                        key={space.id}
                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: space.accentColor }}
                          >
                            <Globe2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {space.name}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">
                              Global Space · {space.memberCount} members · {space.resources.length} items
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteSpace(space.id)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-600 cursor-pointer"
                          aria-label={`Delete ${space.name}`}
                          title={`Delete ${space.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <div>
                  <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
                    Exam timetable entries ({workspace.examTimetable?.length ?? 0})
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Clear all saved exam timetable rows from the dashboard.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={(workspace.examTimetable?.length ?? 0) === 0}
                  onClick={onClearExamTimetable}
                  className="rounded-full border border-[var(--border-hairline)] px-4 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 disabled:opacity-40 cursor-pointer"
                >
                  Clear timetable
                </button>
              </section>
            </div>
          )}

          {tab === 'security' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <form
                onSubmit={handlePasswordUpdate}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
              >
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-onyx)]">
                    Change admin password
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Stored as a salted hash inside this browser&apos;s localStorage.
                    {lastUpdated ? ` Last updated ${formatRelativeTime(lastUpdated)}.` : ''}
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Current password
                  </span>
                  <input
                    type="password"
                    required
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    New password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Confirm new password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>

                {pwStatus && (
                  <p
                    role="status"
                    className={`text-xs font-medium ${
                      pwStatus.kind === 'ok'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {pwStatus.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={updatingPw}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--navy)] px-5 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>{updatingPw ? 'Updating…' : 'Update password'}</span>
                </button>
              </form>

              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 h-fit">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-onyx)]">
                    Session &amp; backup
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Export a full workspace backup or lock the admin session immediately.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => exportWorkspaceJson(workspace)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[var(--accent)]" />
                    <span>Export workspace JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLock}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[var(--navy)] px-4 text-xs font-semibold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Lock Admin Dashboard</span>
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
