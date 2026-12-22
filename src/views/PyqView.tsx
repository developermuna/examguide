import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe2,
  Search,
  X,
} from 'lucide-react';
import { AdMobBanner } from '../components/AdMobSlot';
import { MarkdownContent } from '../components/MarkdownContent';
import { BPUT_LIBRARY_LINKS } from '../data/seed';
import { createBput5thSemYearPapers } from '../data/bput5thSemYearPapers';
import {
  downloadQuestionPaperPdf,
  getCachedQuestionPaperPdfBlobUrl,
  type YearQuestionPaper,
} from '../lib/questionPaperPdf';
import type { PYQEntry, SpacePYQItem, StudySpace } from '../types/studyorbit';

interface PyqViewProps {
  spaces: StudySpace[];
  pyqs: PYQEntry[];
  showAds?: boolean;
  onOpenSpace?: (spaceId: string) => void;
}

interface UnifiedPyqItem extends SpacePYQItem {
  spaceId: string;
  spaceName: string;
}

function getModuleNumber(label?: string): number {
  const s = (label || '').toLowerCase();
  if (s.includes('module v') || s.includes('mod v') || /\b5\b/.test(s)) return 5;
  if (s.includes('module iv') || s.includes('mod iv') || /\b4\b/.test(s)) return 4;
  if (s.includes('module iii') || s.includes('mod iii') || /\b3\b/.test(s)) return 3;
  if (s.includes('module ii') || s.includes('mod ii') || /\b2\b/.test(s)) return 2;
  if (s.includes('module i') || s.includes('mod i') || /\b1\b/.test(s)) return 1;
  return 99;
}

export function PyqView({ spaces, pyqs, showAds = false, onOpenSpace }: PyqViewProps) {
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(() => spaces[0]?.id || 'all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pdfPreview, setPdfPreview] = useState<{
    title: string;
    url: string;
    paper: YearQuestionPaper;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (pdfPreview?.url) {
        URL.revokeObjectURL(pdfPreview.url);
      }
    };
  }, [pdfPreview]);

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === selectedSpaceId) ?? null,
    [spaces, selectedSpaceId]
  );

  // Pull real PYQs directly from Global Spaces
  const globalPyqItems = useMemo<UnifiedPyqItem[]>(() => {
    const targetSpaces = selectedSpaceId === 'all' ? spaces : activeSpace ? [activeSpace] : spaces;
    const items: UnifiedPyqItem[] = [];
    for (const sp of targetSpaces) {
      for (const p of sp.pyqItems ?? []) {
        items.push({ ...p, spaceId: sp.id, spaceName: sp.name });
      }
    }
    return items;
  }, [spaces, selectedSpaceId, activeSpace]);

  // All 18 year-based question paper PDFs from Global Space data
  const yearPapers = useMemo(() => createBput5thSemYearPapers(), []);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    globalPyqItems.forEach((p) => set.add(p.subject));
    yearPapers.forEach((yp) => set.add(yp.subject));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [globalPyqItems, yearPapers]);

  const modules = useMemo(() => {
    if (subjectFilter === 'all') return [];
    const set = new Set<string>();
    globalPyqItems
      .filter((p) => p.subject === subjectFilter)
      .forEach((p) => {
        if (p.module) set.add(p.module);
      });
    return Array.from(set).sort((a, b) => getModuleNumber(a) - getModuleNumber(b));
  }, [globalPyqItems, subjectFilter]);

  const years = useMemo(() => {
    const set = new Set<string>();
    globalPyqItems.forEach((p) => set.add(p.year));
    return Array.from(set).sort((a, b) => {
      const aNum = /^\d{4}$/.test(a);
      const bNum = /^\d{4}$/.test(b);
      if (aNum && bNum) return Number(b) - Number(a);
      if (aNum) return -1;
      if (bNum) return 1;
      return a.localeCompare(b);
    });
  }, [globalPyqItems]);

  const filteredPapers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return yearPapers.filter((paper) => {
      if (subjectFilter !== 'all' && paper.subject !== subjectFilter) return false;
      if (yearFilter !== 'all' && paper.year !== yearFilter) return false;
      if (q && !`${paper.subject} ${paper.courseCode} ${paper.year} ${paper.session}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [yearPapers, subjectFilter, yearFilter, query]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return globalPyqItems.filter((item) => {
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (moduleFilter !== 'all' && (item.module || 'General') !== moduleFilter) return false;
      if (yearFilter !== 'all' && item.year !== yearFilter) return false;
      if (
        q &&
        !`${item.question} ${item.subject} ${item.module || ''} ${item.year} ${item.answer}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [globalPyqItems, subjectFilter, moduleFilter, yearFilter, query]);

  const openPaperPreview = (paper: YearQuestionPaper) => {
    void getCachedQuestionPaperPdfBlobUrl(paper).then((url) => {
      setPdfPreview((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return {
          title: `${paper.subject} (${paper.courseCode}) — ${paper.year} Question Paper`,
          url,
          paper,
        };
      });
    });
  };

  const closePaperPreview = () => {
    if (pdfPreview?.url) URL.revokeObjectURL(pdfPreview.url);
    setPdfPreview(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      {/* Header Card */}
      <section className="ui-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[var(--text-onyx)]">
              <Globe2 className="h-3 w-3" />
              <span>Synced from Global Space</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[var(--text-onyx)]">
              Previous Year Questions & Paper PDFs
            </h2>
            <p className="text-xs sm:text-[13px] text-[var(--text-secondary)]">
              {globalPyqItems.length} solved questions with mark-wise structured answers and diagrams, plus {yearPapers.length} downloadable year-based question papers.
            </p>
          </div>

          {activeSpace && onOpenSpace && (
            <button
              type="button"
              onClick={() => onOpenSpace(activeSpace.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer whitespace-nowrap"
            >
              <Globe2 className="h-3.5 w-3.5" />
              <span>Open in Global Space</span>
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions, subjects, years…"
              className="w-full min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          {spaces.length > 1 && (
            <select
              value={selectedSpaceId}
              onChange={(e) => {
                setSelectedSpaceId(e.target.value);
                setSubjectFilter('all');
                setModuleFilter('all');
              }}
              className="min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All Global Spaces</option>
              {spaces.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setModuleFilter('all');
            }}
            className="min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Subjects ({subjects.length})</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="min-h-[40px] rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Module pills when a subject is selected */}
        {subjectFilter !== 'all' && modules.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setModuleFilter('all')}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                moduleFilter === 'all'
                  ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Modules
            </button>
            {modules.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModuleFilter(mod)}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  moduleFilter === mod
                    ? 'bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a]'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Year-Based Question Paper PDFs */}
      {filteredPapers.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[var(--text-onyx)] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>Year-Based Question Paper PDFs ({filteredPapers.length})</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPapers.map((paper) => (
              <article
                key={paper.id}
                className="ui-card flex flex-col justify-between gap-3 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="status-pill bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                      {paper.year}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {paper.courseCode} · {paper.fullMarks} Marks
                    </span>
                  </div>
                  <h4 className="font-display text-[13.5px] font-semibold text-[var(--text-onyx)] leading-snug">
                    {paper.subject}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {paper.session} · {paper.partA.length + paper.partB.length} structured questions
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPaperPreview(paper)}
                    className="flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-3 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadQuestionPaperPdf(paper)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[18px] border border-[var(--border-hairline)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    aria-label={`Download ${paper.subject} ${paper.year} PDF`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Solved Questions with Mark-Wise Answers & Diagrams */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
            Solved PYQs & Structured Answers ({filteredItems.length})
          </h3>
          {(subjectFilter !== 'all' || moduleFilter !== 'all' || yearFilter !== 'all' || query) && (
            <button
              type="button"
              onClick={() => {
                setSubjectFilter('all');
                setModuleFilter('all');
                setYearFilter('all');
                setQuery('');
              }}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-onyx)] cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <div className="ui-card p-8 text-center text-xs text-[var(--text-muted)]">
            No PYQs match your current filters.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="ui-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="flex w-full items-start justify-between gap-3 p-4 sm:p-5 text-left hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="status-pill bg-[#0a0a0a] text-[#fafafa] dark:bg-[#fafafa] dark:text-[#0a0a0a] font-mono !text-[10px]">
                          {item.year}
                        </span>
                        <span className="status-pill bg-[#f5f5f5] dark:bg-[#262626] text-[var(--text-onyx)] !text-[10px]">
                          {item.subject}
                        </span>
                        {item.module && (
                          <span className="text-[11px] font-mono text-[var(--text-muted)]">
                            {item.module}
                          </span>
                        )}
                        {item.marks ? (
                          <span className="text-[11px] font-mono font-semibold text-[var(--text-onyx)]">
                            [{item.marks} Marks]
                          </span>
                        ) : null}
                      </div>
                      <h4 className="text-sm font-semibold leading-snug text-[var(--text-onyx)]">
                        {item.question}
                      </h4>
                    </div>
                    <span className="mt-1 shrink-0 text-[var(--text-muted)]">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-4 py-4 sm:px-5 space-y-2">
                      <div className="mono-label text-[var(--text-muted)] !text-[10px]">
                        Mark-Wise Structured Answer
                      </div>
                      <div className="text-[13px] leading-relaxed text-[var(--text-primary)] overflow-x-auto">
                        <MarkdownContent content={item.answer} />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Archive Fallback if any extra PYQs exist outside Global Spaces */}
      {pyqs.length > 0 && subjectFilter === 'all' && yearFilter === 'all' && !query && (
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">
            Additional Archive References ({pyqs.length})
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {pyqs.map((pyq) => (
              <article key={pyq.id} className="ui-card p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] font-mono">
                  <span>{pyq.year} · {pyq.courseCode}</span>
                  <span>{pyq.subject}</span>
                </div>
                {pyq.question ? (
                  <p className="text-xs font-semibold text-[var(--text-onyx)]">{pyq.question}</p>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">{pyq.gapNote || pyq.source}</p>
                )}
                {pyq.answerOutline && (
                  <p className="text-[11.5px] text-[var(--text-secondary)]">{pyq.answerOutline}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Official References */}
      <section className="ui-card p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-[var(--text-onyx)]">Official Syllabus & PYQ References</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {BPUT_LIBRARY_LINKS.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 hover:bg-[var(--bg-surface-muted)] transition-colors"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-onyx)]">
                <span className="truncate">{link.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">{link.note}</p>
            </a>
          ))}
        </div>
      </section>

      {showAds && <AdMobBanner variant="adaptive" />}

      {/* PDF Preview Modal */}
      {pdfPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-xs"
          onClick={closePaperPreview}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
              <h3 className="truncate font-display text-sm font-bold text-[var(--text-onyx)]">
                {pdfPreview.title}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadQuestionPaperPdf(pdfPreview.paper)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[18px] bg-[#0a0a0a] dark:bg-[#fafafa] px-3 text-xs font-semibold text-[#fafafa] dark:text-[#0a0a0a] hover:opacity-90 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={closePaperPreview}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                  aria-label="Close PDF preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={pdfPreview.url}
              title={pdfPreview.title}
              className="w-full flex-1 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
