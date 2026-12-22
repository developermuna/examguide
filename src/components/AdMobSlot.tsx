import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, CheckCircle2, Gift, Play, Sparkles, Volume2, X } from 'lucide-react';

// Official Google AdMob public TEST ad unit IDs (safe for development & layout integration)
export const ADMOB_TEST_UNITS = {
  appIdAndroid: 'ca-app-pub-3940256099942544~3347511713',
  appIdIos: 'ca-app-pub-3940256099942544~1458002511',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  adaptiveBanner: 'ca-app-pub-3940256099942544/9214589741',
  mrec: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  native: 'ca-app-pub-3940256099942544/2247696110',
  appOpen: 'ca-app-pub-3940256099942544/9257395921',
} as const;

export interface SponsorCreative {
  id: string;
  brand: string;
  monogram: string;
  accent: string;
  headline: string;
  body: string;
  cta: string;
  tag: string;
  url?: string;
}

export const SAMPLE_CREATIVES: SponsorCreative[] = [
  {
    id: 'cr-books',
    brand: 'EduStack Library',
    monogram: 'ES',
    accent: '#6647f0',
    headline: 'Handpicked BPUT, GATE & JEE reference packs',
    body: 'Save 35% on digital formula sheets, annotated lab manuals, and previous-year solution booklets.',
    cta: 'Browse deals',
    tag: 'Sponsored · Study Tools',
  },
  {
    id: 'cr-calc',
    brand: 'SciCalc Pro',
    monogram: 'SC',
    accent: '#0091ff',
    headline: 'Graph matrices & solve recurrence steps faster',
    body: 'Offline scientific calculator built for engineering mid-sems and numerical methods labs.',
    cta: 'Get free app',
    tag: 'Sponsored · Utility',
  },
  {
    id: 'cr-desk',
    brand: 'FocusLamp Studio',
    monogram: 'FL',
    accent: '#16c0a4',
    headline: 'Late-night exam desk kit under ₹999',
    body: 'Anti-glare clip lamp, dot-grid revision notebooks, and ergonomic pen grips shipped across India.',
    cta: 'Shop student offer',
    tag: 'Sponsored · Desk Gear',
  },
];

interface AdBannerProps {
  variant?: 'leaderboard' | 'mobile' | 'adaptive';
  creative?: SponsorCreative;
  unitId?: string;
  onUpgradeClick?: () => void;
  onInspectAd?: () => void;
}

export function AdMobBanner({
  variant = 'adaptive',
  creative = SAMPLE_CREATIVES[0],
  unitId = ADMOB_TEST_UNITS.adaptiveBanner,
  onUpgradeClick,
  onInspectAd,
}: AdBannerProps) {
  if (variant === 'mobile') {
    return (
      <div
        data-admob-format="banner-320x50"
        data-admob-unit={unitId}
        className="mx-auto flex h-[54px] w-full max-w-[340px] items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3"
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
          style={{ backgroundColor: creative.accent }}
        >
          {creative.monogram}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="status-pill bg-[#e9ebf0] text-[#202020] dark:bg-[#2a2e3b] dark:text-[#f5f5f7] !px-1.5 !py-0 !text-[9px]">
              AD
            </span>
            <span className="truncate text-[11.5px] font-semibold text-[var(--text-primary)]">
              {creative.brand}
            </span>
          </div>
          <p className="truncate text-[10.5px] text-[var(--text-secondary)]">{creative.headline}</p>
        </div>
        <button
          type="button"
          onClick={onInspectAd || onUpgradeClick}
          className="shrink-0 rounded-full bg-[var(--navy)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer whitespace-nowrap"
        >
          Open
        </button>
      </div>
    );
  }

  return (
    <div
      data-admob-format={variant === 'leaderboard' ? 'banner-728x90' : 'adaptive-inline'}
      data-admob-unit={unitId}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-4 py-3"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
          style={{ backgroundColor: creative.accent }}
        >
          {creative.monogram}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="status-pill bg-[var(--bg-band)] text-[var(--text-primary)]">AD</span>
            <span className="mono-label text-[var(--text-muted)]">{creative.brand}</span>
            <span className="hidden md:inline mono-label text-[var(--text-muted)]">· {variant === 'leaderboard' ? '728×90' : 'Adaptive'}</span>
          </div>
          <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
            {creative.headline}
          </p>
          <p className="hidden sm:block truncate text-xs text-[var(--text-secondary)]">
            {creative.body}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onUpgradeClick && (
          <button
            type="button"
            onClick={onUpgradeClick}
            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
          >
            Free via ads
          </button>
        )}
        <button
          type="button"
          onClick={onInspectAd || onUpgradeClick}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-4 py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <span>{creative.cta}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function AdMobNativeCard({
  creative = SAMPLE_CREATIVES[1],
  unitId = ADMOB_TEST_UNITS.native,
  onUpgradeClick,
  onAction,
}: {
  creative?: SponsorCreative;
  unitId?: string;
  onUpgradeClick?: () => void;
  onAction?: () => void;
}) {
  return (
    <article
      data-admob-format="native-feed-card"
      data-admob-unit={unitId}
      className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 screenshot-shadow"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="status-pill bg-[#e9ebf0] text-[#202020] dark:bg-[#2a2e3b] dark:text-[#f5f5f7]">AD</span>
            <span className="mono-label text-[var(--text-muted)]">{creative.tag}</span>
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
            Keeps app free
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
            style={{ backgroundColor: creative.accent }}
          >
            {creative.monogram}
          </div>
          <div className="min-w-0">
            <h4 className="font-display text-sm font-bold text-[var(--text-onyx)] leading-snug">
              {creative.headline}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {creative.body}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <span className="text-[11px] font-medium text-[var(--text-muted)]">{creative.brand}</span>
        <button
          type="button"
          onClick={onAction || onUpgradeClick}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer whitespace-nowrap"
        >
          <span>{creative.cta}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

export function AdMobMREC({
  creative = SAMPLE_CREATIVES[2],
  unitId = ADMOB_TEST_UNITS.mrec,
  onUpgradeClick,
  onAction,
}: {
  creative?: SponsorCreative;
  unitId?: string;
  onUpgradeClick?: () => void;
  onAction?: () => void;
}) {
  return (
    <aside
      data-admob-format="mrec-300x250"
      data-admob-unit={unitId}
      className="flex min-h-[250px] w-full max-w-[320px] flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="status-pill bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
          AD · 300×250
        </span>
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          Free · AdMob
        </span>
      </div>

      <div className="my-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-center space-y-2.5">
        <div
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold text-white"
          style={{ backgroundColor: creative.accent }}
        >
          {creative.monogram}
        </div>
        <div className="font-display text-sm font-bold text-[var(--text-onyx)] leading-snug">
          {creative.headline}
        </div>
        <p className="text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
          {creative.body}
        </p>
      </div>

      <button
        type="button"
        onClick={onAction || onUpgradeClick}
        className="w-full rounded-full bg-[var(--navy)] py-2 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
      >
        {creative.cta}
      </button>
    </aside>
  );
}

export function AdMobInterstitialModal({
  open,
  onClose,
  onUpgradeClick,
}: {
  open: boolean;
  onClose: () => void;
  onUpgradeClick?: () => void;
}) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!open) return;
    setCountdown(3);
    const id = window.setInterval(() => {
      setCountdown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AdMob Interstitial Ad Preview"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl overflow-hidden dark-fade-panel border border-white/10 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="status-pill bg-white/15 text-white">Interstitial Ad</span>
            <span className="mono-label text-[#b3b3b3]">AdMob Test</span>
          </div>
          <button
            type="button"
            disabled={countdown > 0}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60 hover:bg-white/20 cursor-pointer"
          >
            {countdown > 0 ? (
              <span className="tabular-nums">Skip in {countdown}s</span>
            ) : (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Close ad</span>
              </>
            )}
          </button>
        </div>

        <div className="p-7 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6647f0] text-white">
            <BookOpen className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-bold tracking-tight text-white">
              Master exams without distractions
            </h3>
            <p className="text-sm leading-relaxed text-[#b3b3b3]">
              Sponsored break shown between mock sessions. examguid is 100% free with zero subscriptions, supported by AdMob.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onUpgradeClick?.();
              }}
              className="w-full rounded-full bg-white py-3 text-sm font-bold text-[#202020] hover:bg-[#f8f9fa] cursor-pointer"
            >
              Continue studying free
            </button>
            <span className="mono-label text-[#838383]">{ADMOB_TEST_UNITS.interstitial}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdMobRewardedModal({
  open,
  onClose,
  onClaimReward,
}: {
  open: boolean;
  onClose: () => void;
  onClaimReward: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setProgress(0);
    setDone(false);
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setDone(true);
          window.clearInterval(id);
          return 100;
        }
        return p + 5;
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AdMob Rewarded Video Ad Preview"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl overflow-hidden dark-fade-panel border border-white/10 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="status-pill bg-[#00c07a]/20 text-[#6ee7b7]">Rewarded Video</span>
            <span className="mono-label text-[#b3b3b3]">
              {done ? 'Reward ready' : 'Playing preview'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-[#b3b3b3]" />
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-[#b3b3b3] hover:text-white cursor-pointer"
              aria-label="Close rewarded ad"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Simulated progress bar */}
        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full bg-[#0091ff] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-7 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 border border-white/15">
            {done ? (
              <CheckCircle2 className="h-8 w-8 text-[#6ee7b7]" />
            ) : (
              <Play className="h-7 w-7 text-white ml-0.5" />
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold text-white">
              {done ? 'Reward unlocked!' : 'Unlock 30 minutes ad-free'}
            </h3>
            <p className="text-xs leading-relaxed text-[#b3b3b3]">
              {done
                ? 'Claim your reward to pause banners and native ads across examguid for the next 30 minutes.'
                : 'Watch this 4-second AdMob rewarded ad preview to earn an ad-free focus session on the Free plan.'}
            </p>
          </div>

          {done ? (
            <button
              type="button"
              onClick={() => {
                onClaimReward();
                onClose();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6ee7b7] py-3 text-sm font-bold text-[#090c1d] hover:opacity-95 cursor-pointer"
            >
              <Gift className="h-4 w-4" />
              <span>Claim 30 min ad-free</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#b3b3b3] tabular-nums">
              <Sparkles className="h-3.5 w-3.5 text-[#40ddff]" />
              <span>Reward unlocks at 100% ({progress}%)</span>
            </div>
          )}

          <div className="mono-label text-[#838383]">{ADMOB_TEST_UNITS.rewarded}</div>
        </div>
      </div>
    </div>
  );
}
