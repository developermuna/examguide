import { useState } from 'react';
import { Check, Copy, Eye, Gift, Layers, Smartphone, Sparkles } from 'lucide-react';
import {
  ADMOB_TEST_UNITS,
  AdMobBanner,
  AdMobInterstitialModal,
  AdMobMREC,
  AdMobNativeCard,
  AdMobRewardedModal,
  SAMPLE_CREATIVES,
} from '../components/AdMobSlot';
import type { PlanTier } from '../types/studyorbit';

interface AdMobViewProps {
  plan: PlanTier;
  adsEnabled: boolean;
  adFreeUntil?: string;
  onToggleAds: (enabled: boolean) => void;
  onGrantRewardedAdFree: () => void;
  onOpenPlans: () => void;
}

const PLACEMENT_SPECS = [
  { format: 'Adaptive Inline Banner', size: 'Full width × 60–90dp', placement: 'Dashboard top/bottom & syllabus pack', unitId: ADMOB_TEST_UNITS.adaptiveBanner },
  { format: 'Standard Leaderboard Banner', size: '728 × 90 px', placement: 'Desktop web footer / section divider', unitId: ADMOB_TEST_UNITS.banner },
  { format: 'Mobile Anchored Banner', size: '320 × 50 px', placement: 'Above mobile bottom tab bar (Free plan)', unitId: ADMOB_TEST_UNITS.banner },
  { format: 'Medium Rectangle (MREC)', size: '300 × 250 px', placement: 'Dashboard right rail & Practice sidebar', unitId: ADMOB_TEST_UNITS.mrec },
  { format: 'Native In-Feed Card', size: 'Fluid card', placement: 'Practice quiz grid & Community feed', unitId: ADMOB_TEST_UNITS.native },
  { format: 'Interstitial Ad', size: 'Full-screen modal', placement: 'After finishing a mock exam (frequency-capped)', unitId: ADMOB_TEST_UNITS.interstitial },
  { format: 'Rewarded Video Ad', size: 'Full-screen video', placement: 'Unlock 30-min ad-free focus session', unitId: ADMOB_TEST_UNITS.rewarded },
  { format: 'App Open Ad', size: 'Full-screen splash', placement: 'Cold launch (Free plan only, previewed below)', unitId: ADMOB_TEST_UNITS.appOpen },
];

export function AdMobView({
  plan,
  adsEnabled,
  adFreeUntil,
  onToggleAds,
  onGrantRewardedAdFree,
  onOpenPlans,
}: AdMobViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [interstitialOpen, setInterstitialOpen] = useState(false);
  const [rewardedOpen, setRewardedOpen] = useState(false);
  const [appOpenPreview, setAppOpenPreview] = useState(false);

  const rewardActive = Boolean(adFreeUntil && new Date(adFreeUntil).getTime() > Date.now());

  const copyText = (value: string, key: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Header band */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2">
            <span className="status-pill bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">
              AdMob Kit
            </span>
            <span className="mono-label text-[var(--text-muted)]">
              Google Test Unit IDs Ready
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--text-onyx)]">
            Advertising banners & AdMob placements
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Preview every responsive banner, native card, MREC, interstitial, and rewarded slot that keeps examguid 100% free for students with zero subscriptions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleAds(!adsEnabled)}
            className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              adsEnabled
                ? 'bg-[var(--navy)] text-[var(--navy-ink)]'
                : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {adsEnabled ? 'AdMob ads: ON' : 'AdMob ads: OFF'}
          </button>
          <span className="status-pill bg-[#6ee7b7]/25 text-[#047857] dark:text-[#6ee7b7] px-3.5 py-2">
            Free · No subscriptions
          </span>
        </div>
      </section>

      {/* Active rewarded focus pass banner */}
      {rewardActive && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00c07a]/40 bg-[#6ee7b7]/15 px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <span className="status-pill bg-[#6ee7b7] text-[#090c1d]">Focus Pass Active</span>
            <span>
              {`Rewarded ad-free session active until ${new Date(adFreeUntil!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`}
            </span>
          </div>
        </div>
      )}

      {/* Interactive Modal Format Triggers (Dark Fade Contrast Panel) */}
      <section className="dark-fade-panel rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-xl">
            <span className="mono-label text-[#b3b3b3]">Full-screen formats</span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white">
              Test <span className="primary-gradient-text">interstitial, rewarded & app open</span> flows
            </h3>
            <p className="text-sm text-[#b3b3b3]">
              Try each AdMob full-screen modal before compiling your Capacitor Android/iOS build.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="conic-border-pill">
              <button
                type="button"
                onClick={() => setRewardedOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#202020] cursor-pointer whitespace-nowrap"
              >
                <Gift className="h-4 w-4 text-[#6647f0]" />
                <span>Play rewarded ad</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setInterstitialOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
            >
              <Eye className="h-4 w-4" />
              <span>Preview interstitial</span>
            </button>
            <button
              type="button"
              onClick={() => setAppOpenPreview(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="h-4 w-4" />
              <span>App open preview</span>
            </button>
          </div>
        </div>
      </section>

      {/* Banner Previews */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--accent)]" />
          <h3 className="font-display text-lg font-bold text-[var(--text-onyx)]">
            Banner & adaptive formats
          </h3>
        </div>

        <div className="space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="space-y-2">
            <div className="mono-label text-[var(--text-muted)]">Leaderboard / Desktop Banner · 728 × 90</div>
            <AdMobBanner
              variant="leaderboard"
              creative={SAMPLE_CREATIVES[0]}
              onUpgradeClick={onOpenPlans}
              onInspectAd={() => setInterstitialOpen(true)}
            />
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
            <div className="mono-label text-[var(--text-muted)]">Adaptive Inline Banner · Fluid width</div>
            <AdMobBanner
              variant="adaptive"
              creative={SAMPLE_CREATIVES[2]}
              onUpgradeClick={onOpenPlans}
              onInspectAd={() => setRewardedOpen(true)}
            />
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
            <div className="mono-label text-[var(--text-muted)]">Mobile Anchored Banner · 320 × 50</div>
            <div className="rounded-xl bg-[var(--bg-band)] p-4">
              <AdMobBanner
                variant="mobile"
                creative={SAMPLE_CREATIVES[1]}
                onUpgradeClick={onOpenPlans}
                onInspectAd={() => setInterstitialOpen(true)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Native + MREC Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 space-y-3">
          <div className="mono-label text-[var(--text-muted)]">Native In-Feed Study Cards</div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdMobNativeCard
              creative={SAMPLE_CREATIVES[0]}
              onUpgradeClick={onOpenPlans}
              onAction={() => setRewardedOpen(true)}
            />
            <AdMobNativeCard
              creative={SAMPLE_CREATIVES[1]}
              onUpgradeClick={onOpenPlans}
              onAction={() => setInterstitialOpen(true)}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="mono-label text-[var(--text-muted)]">Medium Rectangle · 300 × 250</div>
          <AdMobMREC
            creative={SAMPLE_CREATIVES[2]}
            onUpgradeClick={onOpenPlans}
            onAction={() => setInterstitialOpen(true)}
          />
        </div>
      </section>

      {/* Placement & AdMob Test ID Matrix */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-onyx)]">
              AdMob unit ID & placement reference
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Public Google test IDs pre-wired so you can safely swap them with your production AdMob IDs on launch.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(ADMOB_TEST_UNITS.appIdAndroid, 'app-id')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            {copiedId === 'app-id' ? <Check className="h-3.5 w-3.5 text-[#00c07a]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Copy test App ID</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3 font-semibold">Format</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">Recommended placement</th>
                <th className="px-5 py-3 font-semibold">Test Ad Unit ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {PLACEMENT_SPECS.map((spec) => (
                <tr key={spec.format} className="hover:bg-[var(--bg-surface-muted)]">
                  <td className="px-5 py-3 font-semibold text-[var(--text-primary)]">{spec.format}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">{spec.size}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{spec.placement}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => copyText(spec.unitId, spec.format)}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      <span>{spec.unitId}</span>
                      {copiedId === spec.format ? <Check className="h-3 w-3 text-[#00c07a]" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-5 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-onyx)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--brand-violet)]" />
          <span>Production integration note (Capacitor / Android / Web)</span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Replace the preview slot inside <code className="font-mono text-[11px]">src/components/AdMobSlot.tsx</code> with <code className="font-mono text-[11px]">@capacitor-community/admob</code> calls on Android/iOS (and Google AdSense / GPT tags on web). Always initialize Google UMP consent before serving personalized ads to student audiences, and keep ad unit IDs in environment variables when shipping production builds.
        </p>
      </section>

      <AdMobInterstitialModal
        open={interstitialOpen}
        onClose={() => setInterstitialOpen(false)}
        onUpgradeClick={onOpenPlans}
      />
      <AdMobRewardedModal
        open={rewardedOpen}
        onClose={() => setRewardedOpen(false)}
        onClaimReward={onGrantRewardedAdFree}
      />

      {appOpenPreview && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="status-pill bg-[var(--brand-violet-soft)] text-[var(--brand-violet)]">App Open Ad</span>
              <button
                type="button"
                onClick={() => setAppOpenPreview(false)}
                className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                Continue to app
              </button>
            </div>
            <div className="py-4 space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6647f0] text-sm font-extrabold text-white">
                ES
              </div>
              <h3 className="font-display text-xl font-extrabold text-[var(--text-onyx)]">
                EduStack Exam Kit
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Welcome back to examguid. App Open ads appear only on Free-plan cold launches with strict frequency caps.
              </p>
            </div>
            <div className="mono-label text-[var(--text-muted)]">{ADMOB_TEST_UNITS.appOpen}</div>
          </div>
        </div>
      )}
    </div>
  );
}
