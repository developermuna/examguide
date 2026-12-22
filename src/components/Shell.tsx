import { memo, type ReactNode, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Globe2,
  Home,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type {
  RouteView,
  StudentProfile,
  StudySpace,
} from '../types/studyorbit';
import { Avatar } from './Avatar';
import { OfflineBanner, PWAInstallButton } from './PWAInstallButton';

interface ShellProps {
  route: RouteView;
  onNavigate: (route: RouteView) => void;
  profile: StudentProfile;
  unreadDms: number;
  onOpenSearch: () => void;
  pageTitle: string;
  canGoBack?: boolean;
  onBack?: () => void;
  topAction?: ReactNode;
  spaces?: StudySpace[];
  activeSpaceId?: string | null;
  onSelectSpace?: (spaceId: string) => void;
  children: ReactNode;
}

const PRIVATE_NAV: Array<{ id: RouteView; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'syllabus', label: 'Syllabus Studio', icon: BookOpen },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'practice', label: 'Practice', icon: Trophy },
  { id: 'pyq', label: 'PYQ', icon: ClipboardCheck },
];

const GLOBAL_WORLD_NAV: Array<{ id: RouteView; label: string; icon: typeof Globe2 }> = [
  { id: 'communities', label: 'Global Spaces', icon: Globe2 },
];

const MOBILE_TABS: Array<{ id: RouteView; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'ai-tutor', label: 'Tutor', icon: Sparkles },
  { id: 'practice', label: 'Practice', icon: Trophy },
  { id: 'pyq', label: 'PYQ', icon: ClipboardCheck },
  { id: 'communities', label: 'Global', icon: Globe2 },
];

const OrbitMark = memo(function OrbitMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="8" fill="#0a0a0a" className="dark:fill-[#fafafa]" />
      <path
        d="M7.5 11.2C7.5 10.4 8.1 9.8 8.9 9.8H12.7C14.1 9.8 15.4 10.6 16 11.9V22.7C15.3 21.7 14.1 21 12.7 21H8.9C8.1 21 7.5 20.4 7.5 19.6V11.2Z"
        fill="#fafafa"
        className="dark:fill-[#0a0a0a]"
      />
      <path
        d="M24.5 11.2C24.5 10.4 23.9 9.8 23.1 9.8H19.3C17.9 9.8 16.6 10.6 16 11.9V22.7C16.7 21.7 17.9 21 19.3 21H23.1C23.9 21 24.5 20.4 24.5 19.6V11.2Z"
        fill="#fafafa"
        fillOpacity="0.72"
        className="dark:fill-[#0a0a0a] dark:fill-opacity-65"
      />
      <path d="M16 7.4L18.1 9.4H13.9L16 7.4Z" fill="#fafafa" className="dark:fill-[#0a0a0a]" />
    </svg>
  );
});

const ROUTES_WITH_INNER_PANEL = new Set<RouteView>(['ai-tutor', 'notes', 'communities']);

export function Shell({
  route,
  onNavigate,
  profile,
  unreadDms: _unreadDms,
  onOpenSearch,
  pageTitle,
  canGoBack = false,
  onBack,
  topAction,
  spaces = [],
  activeSpaceId = null,
  onSelectSpace,
  children,
}: ShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isTablet, setIsTablet] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px) and (max-width: 1023px)').matches
      : false
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [privateOpen, setPrivateOpen] = useState(true);
  const [globalOpen, setGlobalOpen] = useState(true);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
    const sync = () => setIsTablet(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setSidebarCollapsed(ROUTES_WITH_INNER_PANEL.has(route));
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [route, activeSpaceId]);

  const navigateAndCollapse = (next: RouteView) => {
    onNavigate(next);
    setMobileMenuOpen(false);
    // Collapse main sidebar into an icon rail when opening a view with its own inner side panel
    setSidebarCollapsed(ROUTES_WITH_INNER_PANEL.has(next));
  };

  const isMasterDetailRoute =
    route === 'ai-tutor' ||
    route === 'notes' ||
    route === 'messages' ||
    (route === 'communities' && Boolean(activeSpaceId));

  const renderNavContent = (isDrawer: boolean) => {
    const compact = (sidebarCollapsed || isTablet) && !isDrawer;
    return (
      <div className="flex h-full flex-col">
        {/* Brand header */}
        <div
          className={`flex shrink-0 border-b border-[var(--border-hairline)] ${
            compact
              ? 'flex-col items-center justify-center gap-1.5 py-2.5 px-1'
              : 'h-[54px] items-center justify-between gap-2 px-3.5'
          }`}
        >
          <button
            type="button"
            onClick={() => navigateAndCollapse('dashboard')}
            title="examguid Dashboard"
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <OrbitMark />
            {!compact && (
              <span className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-[var(--text-onyx)]">
                examguid
              </span>
            )}
          </button>

          {isDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
              title={compact ? 'Expand sidebar' : 'Collapse to icon rail'}
              aria-label={compact ? 'Expand sidebar' : 'Collapse to icon rail'}
            >
              {compact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Scrollable navigation */}
        <div className={`flex-1 overflow-y-auto py-3 space-y-4 ${compact ? 'px-1.5' : 'px-2.5'}`}>
          {/* Private World */}
          <div>
            {!compact && (
              <button
                type="button"
                onClick={() => setPrivateOpen((o) => !o)}
                className="flex w-full items-center justify-between px-2.5 py-1.5 mono-label text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>Private World</span>
                {privateOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            )}
            {(privateOpen || compact) && (
              <nav className="mt-1 space-y-1" aria-label="Private World">
                {PRIVATE_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndCollapse(item.id)}
                      title={compact ? item.label : undefined}
                      aria-label={item.label}
                      className={`relative flex w-full items-center rounded-full min-h-[40px] lg:min-h-[38px] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        compact ? 'justify-center px-0' : 'gap-2.5 px-3'
                      } ${
                        active
                          ? 'bg-[var(--bg-surface-muted)] text-[var(--accent)] border border-[var(--border-hairline)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      {!compact && (
                        <span className="truncate flex-1 text-left">{item.label}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          {/* AI Tutor */}
          <div className="pt-3 border-t border-[var(--border-hairline)]">
            <nav className="space-y-1" aria-label="AI Tutor">
              <button
                type="button"
                onClick={() => navigateAndCollapse('ai-tutor')}
                title={compact ? 'AI Tutor' : undefined}
                aria-label="AI Tutor"
                className={`flex w-full items-center rounded-[18px] min-h-[40px] lg:min-h-[36px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  compact ? 'justify-center px-0' : 'gap-2.5 px-3'
                } ${
                  route === 'ai-tutor'
                    ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="h-[17px] w-[17px] shrink-0" strokeWidth={1.75} />
                {!compact && <span className="truncate flex-1 text-left">AI Tutor</span>}
              </button>
            </nav>
          </div>

          {/* Global World (All-India Open Spaces) */}
          <div className="pt-3 border-t border-[var(--border-hairline)]">
            {!compact && (
              <button
                type="button"
                onClick={() => setGlobalOpen((o) => !o)}
                className="flex w-full items-center justify-between px-2.5 py-1.5 mono-label text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>Global World</span>
                {globalOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            )}
            {(globalOpen || compact) && (
              <nav className="mt-1 space-y-1" aria-label="Global World">
                {GLOBAL_WORLD_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id && !activeSpaceId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndCollapse(item.id)}
                      title={compact ? 'Global World (Global Spaces)' : undefined}
                      aria-label="Global Spaces"
                      className={`flex w-full items-center rounded-full min-h-[40px] lg:min-h-[38px] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        compact ? 'justify-center px-0' : 'gap-2.5 px-3'
                      } ${
                        active
                          ? 'bg-[var(--bg-surface-muted)] text-[var(--accent)] border border-[var(--border-hairline)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}

                {spaces.length > 0 && (
                  <div className={compact ? 'pt-1 space-y-1' : 'pt-1 pl-2 space-y-0.5'}>
                    {spaces.map((space) => {
                      const isActive = route === 'communities' && activeSpaceId === space.id;
                      const initials = space.name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() || '')
                        .join('') || 'S';
                      return (
                        <button
                          key={space.id}
                          type="button"
                          onClick={() => {
                            if (onSelectSpace) {
                              onSelectSpace(space.id);
                            } else {
                              onNavigate('communities');
                            }
                            setMobileMenuOpen(false);
                            setSidebarCollapsed(true);
                          }}
                          title={space.name}
                          aria-label={`Open ${space.name}`}
                          className={`flex w-full items-center rounded-full min-h-[36px] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            compact ? 'justify-center px-0' : 'gap-2 px-2.5'
                          } ${
                            isActive
                              ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold uppercase ${
                              isActive
                                ? 'bg-[#fafafa]/20 text-[#fafafa] dark:bg-[#0a0a0a]/15 dark:text-[#0a0a0a]'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                            }`}
                          >
                            {initials}
                          </span>
                          {!compact && <span className="truncate flex-1 text-left">{space.name}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </nav>
            )}
          </div>

        </div>

        {/* Bottom utilities */}
        <div className={`shrink-0 border-t border-[var(--border-hairline)] space-y-2 ${compact ? 'p-1.5' : 'p-2.5'}`}>
          {!compact && <PWAInstallButton compact />}

          <div className={`flex items-center ${compact ? 'flex-col gap-1' : 'gap-1'}`}>
            {!compact && (
              <div className="flex flex-1 items-center gap-1.5 px-2.5 text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-[#171717] dark:bg-[#fafafa]" aria-hidden="true" />
                <span>Free · Ad-supported</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => navigateAndCollapse('admin')}
              title="Admin Dashboard"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[18px] transition-colors cursor-pointer ${
                route === 'admin'
                  ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Open admin dashboard"
            >
              <ShieldCheck className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateAndCollapse('settings')}
              title="Settings"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                route === 'settings'
                  ? 'bg-[var(--bg-surface-muted)] text-[var(--accent)] border border-[var(--border-hairline)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Open student settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigateAndCollapse('settings')}
            title={compact ? profile.displayName : undefined}
            className={`flex w-full items-center rounded-full p-1 hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer text-left ${
              compact ? 'justify-center' : 'gap-2.5'
            }`}
          >
            <Avatar name={profile.displayName} color={profile.avatarColor} url={profile.avatarUrl} size="sm" />
            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                  {profile.displayName}
                </div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">
                  {profile.examTrackLabel}
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Tablet & Desktop persistent fixed-in-shell sidebar / icon rail */}
      <aside
        className={`hidden md:flex flex-col shrink-0 h-full overflow-hidden border-r border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] transition-[width] duration-200 ease-out ${
          sidebarCollapsed || isTablet ? 'w-[64px]' : 'w-[252px]'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[276px] max-w-[84vw] h-dvh border-r border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] shadow-xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main content area — independently scrollable */}
      <div className="flex min-w-0 flex-1 flex-col h-full overflow-hidden">
        {/* Top bar (always pinned) */}
        <header className="relative z-30 flex h-[54px] shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-topbar)] px-3 sm:px-6 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex lg:hidden h-10 w-10 -ml-1.5 items-center justify-center rounded-[18px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            {canGoBack && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] active:scale-95 transition-all cursor-pointer"
                title="Go back"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
              </button>
            )}
            <h1 className="truncate font-display text-[15px] sm:text-base font-semibold tracking-[-0.025em] text-[var(--text-onyx)]">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex h-10 w-10 sm:h-9 sm:w-auto items-center justify-center gap-2 rounded-[18px] bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] sm:px-3.5 text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Search workspace"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Search workspace…</span>
              <kbd className="hidden sm:inline-flex items-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]">
                ⌘K
              </kbd>
            </button>

            {topAction}
          </div>
        </header>

        {/* Scrollable view body */}
        <main
          ref={mainRef}
          className={`flex-1 min-h-0 flex flex-col bg-[var(--bg-canvas)] ${
            isMasterDetailRoute
              ? 'overflow-hidden pb-[calc(52px+env(safe-area-inset-bottom,0px))] md:pb-0'
              : 'overflow-y-auto overflow-x-hidden overscroll-contain pb-24 md:pb-0'
          }`}
        >
          <div className={isMasterDetailRoute ? 'flex-1 min-h-0 flex flex-col' : 'flex-1 min-h-0'}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar (hidden on tablets & desktop which show the left rail) */}
      <nav
        aria-label="Primary mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[var(--border-hairline)] bg-[var(--bg-topbar)] backdrop-blur-md md:hidden pb-safe"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = route === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 transition-all active:scale-95 cursor-pointer ${
                active ? 'text-[var(--brand-violet)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 2} />
              <span className="text-[10.5px] font-semibold whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineBanner />
    </div>
  );
}
