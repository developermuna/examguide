import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronRight,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { DifferenceEntry } from '../data/bput5thSemDifferences';

interface SubjectMeta {
  subject: string;
  code: string;
}

interface SpaceDifferencesSectionProps {
  items: DifferenceEntry[];
  orderedSubjects: SubjectMeta[];
  subjectFilter: string;
  moduleFilter: string;
  onSelectSubject: (subject: string) => void;
  onSelectModule: (moduleLabel: string) => void;
}

function moduleRank(label: string): number {
  const norm = label.toUpperCase();
  const pairs: Array<[RegExp, number]> = [
    [/\bVIII\b|\b8\b/, 8],
    [/\bVII\b|\b7\b/, 7],
    [/\bVI\b|\b6\b/, 6],
    [/\bIV\b|\b4\b/, 4],
    [/\bV\b|\b5\b/, 5],
    [/\bIII\b|\b3\b/, 3],
    [/\bII\b|\b2\b/, 2],
    [/\bI\b|\b1\b/, 1],
  ];
  for (const [rx, r] of pairs) {
    if (rx.test(norm)) return r;
  }
  return 99;
}

function DifferenceCard({ entry }: { entry: DifferenceEntry }) {
  return (
    <article className="ui-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-3.5 sm:px-5">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
              {entry.courseCode}
            </span>
            <span className="status-pill bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border border-[var(--border-hairline)] !text-[10px]">
              {entry.moduleLabel}
            </span>
            {entry.tag && (
              <span className="status-pill bg-[var(--bg-surface)] text-[var(--text-onyx)] border border-[var(--border-strong)] !text-[10px]">
                {entry.tag}
              </span>
            )}
          </div>
          <h3 className="font-display text-[15px] sm:text-base font-semibold tracking-[-0.02em] text-[var(--text-onyx)]">
            {entry.title}
          </h3>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-[12.5px] sm:text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60">
              <th className="w-[24%] min-w-[130px] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                Basis / Point
              </th>
              {entry.columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-2.5 font-display text-[12px] font-semibold text-[var(--text-onyx)]"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {entry.rows.map((row) => (
              <tr key={row.basis} className="hover:bg-[var(--bg-surface-alt)]/70 transition-colors">
                <td className="px-4 py-2.5 align-top font-semibold text-[var(--text-onyx)]">
                  {row.basis}
                </td>
                {row.values.map((val, idx) => (
                  <td
                    key={`${row.basis}-${idx}`}
                    className="px-4 py-2.5 align-top leading-relaxed text-[var(--text-secondary)]"
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {entry.examTip && (
        <div className="flex items-start gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2.5 sm:px-5 text-[11.5px] text-[var(--text-secondary)]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-onyx)]" />
          <span>
            <strong className="text-[var(--text-onyx)]">Exam Tip:</strong> {entry.examTip}
          </span>
        </div>
      )}
    </article>
  );
}

export function SpaceDifferencesSection({
  items,
  orderedSubjects,
  subjectFilter,
  moduleFilter,
  onSelectSubject,
  onSelectModule,
}: SpaceDifferencesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const subjectsList = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ subject: string; code: string; count: number; modules: number }> = [];
    const bySub = new Map<string, DifferenceEntry[]>();
    for (const item of items) {
      const arr = bySub.get(item.subject) ?? [];
      arr.push(item);
      bySub.set(item.subject, arr);
    }
    for (const meta of orderedSubjects) {
      const arr = bySub.get(meta.subject);
      if (arr && arr.length > 0) {
        seen.add(meta.subject);
        const modSet = new Set(arr.map((x) => x.moduleLabel));
        list.push({
          subject: meta.subject,
          code: meta.code || arr[0].courseCode,
          count: arr.length,
          modules: modSet.size,
        });
      }
    }
    for (const [sub, arr] of bySub.entries()) {
      if (!seen.has(sub)) {
        const modSet = new Set(arr.map((x) => x.moduleLabel));
        list.push({
          subject: sub,
          code: arr[0].courseCode,
          count: arr.length,
          modules: modSet.size,
        });
      }
    }
    return list;
  }, [items, orderedSubjects]);

  const modulesForSubject = useMemo(() => {
    if (subjectFilter === 'all') return [];
    const grouped = new Map<string, DifferenceEntry[]>();
    for (const item of items) {
      if (item.subject !== subjectFilter) continue;
      const arr = grouped.get(item.moduleLabel) ?? [];
      arr.push(item);
      grouped.set(item.moduleLabel, arr);
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => {
        const ra = moduleRank(a);
        const rb = moduleRank(b);
        return ra !== rb ? ra - rb : a.localeCompare(b);
      })
      .map(([moduleLabel, entries]) => ({ moduleLabel, entries }));
  }, [items, subjectFilter]);

  const activeEntries = useMemo(() => {
    if (subjectFilter === 'all' || moduleFilter === 'all') return [];
    return items.filter(
      (x) => x.subject === subjectFilter && x.moduleLabel === moduleFilter
    );
  }, [items, subjectFilter, moduleFilter]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return items.filter((item) => {
      const hay = [
        item.title,
        item.subject,
        item.courseCode,
        item.moduleLabel,
        ...item.columns,
        ...item.rows.map((r) => r.basis),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Header + Breadcrumb */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <nav aria-label="Differences breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onSelectSubject('all');
                  onSelectModule('all');
                }}
                className={`cursor-pointer transition-colors ${
                  subjectFilter === 'all' && !searchResults
                    ? 'font-semibold text-[var(--text-onyx)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                }`}
              >
                Differences
              </button>
              {subjectFilter !== 'all' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      onSelectModule('all');
                    }}
                    className={`cursor-pointer transition-colors ${
                      moduleFilter === 'all'
                        ? 'font-semibold text-[var(--text-onyx)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-onyx)]'
                    }`}
                  >
                    {subjectFilter}
                  </button>
                </>
              )}
              {moduleFilter !== 'all' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span className="font-semibold text-[var(--text-onyx)]">{moduleFilter}</span>
                </>
              )}
            </nav>
            <h2 className="mt-1 font-display text-xl sm:text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-onyx)]">
              Common Differences — Subject &amp; Module Wise
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {items.length} high-yield comparison tables (like DFA vs NFA, TCP vs UDP, Paging vs Segmentation) structured for quick revision.
            </p>
          </div>
        </div>

        {/* Instant topic search */}
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic (e.g. NFA, TCP, Paging, BOD)…"
            className="h-10 w-full rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-10 pr-9 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear difference search"
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* SEARCH RESULTS VIEW */}
      {searchResults ? (
        <div className="space-y-3">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            Showing {searchResults.length} matching comparison{searchResults.length === 1 ? '' : 's'} for “{searchQuery.trim()}”
          </div>
          {searchResults.length === 0 ? (
            <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
              No difference table matched “{searchQuery.trim()}”. Try keywords like <strong>DFA</strong>, <strong>TCP</strong>, <strong>Mutex</strong>, or <strong>BOD</strong>.
            </div>
          ) : (
            <div className="space-y-4">
              {searchResults.map((entry) => (
                <DifferenceCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      ) : subjectFilter === 'all' ? (
        /* STEP 1: SUBJECT CARDS */
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjectsList.map((sub) => (
            <button
              key={sub.subject}
              type="button"
              onClick={() => {
                onSelectSubject(sub.subject);
                onSelectModule('all');
              }}
              className="ui-card group flex flex-col justify-between gap-4 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer min-h-[126px]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                  {sub.code}
                </span>
                <ArrowLeftRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-onyx)] transition-colors" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-[15px] font-semibold leading-snug text-[var(--text-onyx)]">
                  {sub.subject}
                </h3>
                <div className="flex items-center justify-between text-[11.5px] text-[var(--text-muted)] tabular-nums">
                  <span>{sub.modules} modules</span>
                  <span className="font-semibold text-[var(--text-onyx)]">
                    {sub.count} differences
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : moduleFilter === 'all' ? (
        /* STEP 2: MODULE CARDS */
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onSelectSubject('all');
              onSelectModule('all');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Back to Subjects</span>
          </button>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {modulesForSubject.map(({ moduleLabel, entries }) => (
              <button
                key={moduleLabel}
                type="button"
                onClick={() => onSelectModule(moduleLabel)}
                className="ui-card group flex flex-col justify-between gap-3 p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="status-pill bg-[#171717] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] !text-[10.5px]">
                    {moduleLabel}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {entries.length} topic{entries.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="font-display text-[14px] font-semibold text-[var(--text-onyx)]">
                    {entries.map((e) => e.title).join(' · ')}
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text-onyx)]">
                    <span>Open comparison tables</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* STEP 3: DIFFERENCE TABLES */
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => onSelectModule('all')}
            className="inline-flex h-9 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Back to {subjectFilter} Modules</span>
          </button>

          {activeEntries.length === 0 ? (
            <div className="ui-card border-dashed p-10 text-center text-[13px] text-[var(--text-muted)]">
              No differences added for {subjectFilter} · {moduleFilter} yet.
            </div>
          ) : (
            <div className="space-y-4">
              {activeEntries.map((entry) => (
                <DifferenceCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
