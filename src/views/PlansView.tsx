import { Check, Megaphone, Sparkles } from 'lucide-react';
import type { PlanTier } from '../types/studyorbit';

interface PlansViewProps {
  currentPlan: PlanTier;
  onSelectPlanPreview: (plan: PlanTier) => void;
}

const INCLUDED_FEATURES = [
  'Unlimited syllabus tracking & module checklists',
  'Full notes & high-priority revision sheets',
  'AI Tutor chat history and save-to-notes',
  'Practice quizzes, grand mocks & labeled PYQs',
  'Global Spaces with embedded YouTube video lectures',
  'Direct messaging & shared study planner',
  'Zero subscriptions, zero paywalls, forever free',
];

export function PlansView({ onSelectPlanPreview }: PlansViewProps) {
  return (
    <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-2xl">
        <span className="status-pill bg-[#6ee7b7]/25 text-[#047857] dark:text-[#6ee7b7]">
          100% Free Forever
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[var(--text-onyx)]">
          Every feature is free — no subscriptions
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          examguid is completely free for all students with no Plus or Pro plans. Lightweight AdMob advertising keeps every study tool open to everyone.
        </p>
      </div>

      <section className="rounded-2xl border border-[var(--accent)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--brand-violet)]" />
              <h3 className="font-display text-xl font-extrabold text-[var(--text-onyx)]">
                Open Student Access
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Supported by AdMob banner, native, interstitial &amp; optional rewarded ads
            </p>
          </div>
          <div className="font-display text-4xl font-extrabold tracking-[-0.04em] text-[var(--text-onyx)] tabular-nums">
            ₹0
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[var(--border-hairline)] pt-5">
          {INCLUDED_FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-xs font-medium text-[var(--text-primary)]">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00c07a]" strokeWidth={2.5} />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>No credit card, no trials, no hidden upgrades. Supported purely by AdMob ads.</span>
          </div>
          <button
            type="button"
            onClick={() => onSelectPlanPreview('free')}
            className="rounded-full bg-[var(--navy)] px-4 py-1.5 text-xs font-bold text-[var(--navy-ink)] hover:opacity-90 cursor-pointer"
          >
            All unlocked
          </button>
        </div>
      </section>
    </div>
  );
}
