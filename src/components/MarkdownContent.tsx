import { memo } from 'react';
import { ArrowDown, ArrowRight, GitBranch, Layers, RefreshCw, Columns2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

interface DiagramStep {
  label: string;
  detail: string;
}

interface DiagramData {
  title: string;
  style?: 'flow' | 'layers' | 'cycle' | 'comparison' | string;
  steps: DiagramStep[];
}

function parseDiagramBlock(raw: string): DiagramData | null {
  try {
    const parsed = JSON.parse(raw.trim()) as Partial<DiagramData>;
    if (!parsed || !Array.isArray(parsed.steps) || parsed.steps.length === 0) return null;
    const steps = parsed.steps
      .filter((s): s is DiagramStep => Boolean(s && typeof s.label === 'string'))
      .map((s) => ({
        label: s.label.trim(),
        detail: typeof s.detail === 'string' ? s.detail.trim() : '',
      }));
    if (steps.length === 0) return null;
    return {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : 'Concept Diagram',
      style: typeof parsed.style === 'string' ? parsed.style.toLowerCase() : 'flow',
      steps,
    };
  } catch {
    return null;
  }
}

function StructuredDiagramCard({ data }: { data: DiagramData }) {
  const style = data.style || 'flow';
  const styleMeta =
    style === 'layers'
      ? { label: 'Layer Stack', icon: Layers }
      : style === 'cycle'
        ? { label: 'Process Cycle', icon: RefreshCw }
        : style === 'comparison'
          ? { label: 'Comparison', icon: Columns2 }
          : { label: 'Flow Diagram', icon: GitBranch };
  const Icon = styleMeta.icon;

  return (
    <div className="my-2 overflow-hidden rounded-2xl border border-[var(--brand-violet)]/30 bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--brand-violet-soft)]/60 px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-violet)]" />
          <span className="truncate font-display text-xs font-bold text-[var(--text-onyx)]">
            {data.title}
          </span>
        </div>
        <span className="status-pill !text-[10px] bg-[var(--bg-surface)] text-[var(--brand-violet)] border border-[var(--brand-violet)]/25">
          {styleMeta.label}
        </span>
      </div>

      <div className="p-3.5">
        {style === 'layers' ? (
          <div className="space-y-2">
            {data.steps.map((step, i) => (
              <div
                key={`${step.label}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-violet)] text-[11px] font-bold text-white tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--text-onyx)]">{step.label}</div>
                  {step.detail && (
                    <div className="text-[11px] leading-snug text-[var(--text-secondary)]">
                      {step.detail}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : style === 'comparison' ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {data.steps.map((step, i) => (
              <div
                key={`${step.label}-${i}`}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 space-y-1"
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--brand-violet)]" />
                  <span className="text-xs font-bold text-[var(--text-onyx)]">{step.label}</span>
                </div>
                {step.detail && (
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {step.detail}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              {data.steps.map((step, i) => (
                <div
                  key={`${step.label}-${i}`}
                  className="flex flex-col sm:flex-row items-center gap-2 flex-1 sm:min-w-[140px]"
                >
                  <div className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-violet)] text-[10px] font-bold text-white tabular-nums">
                        {i + 1}
                      </span>
                      <span className="text-xs font-bold text-[var(--text-onyx)] leading-tight">
                        {step.label}
                      </span>
                    </div>
                    {step.detail && (
                      <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                        {step.detail}
                      </p>
                    )}
                  </div>
                  {i < data.steps.length - 1 && (
                    <div className="shrink-0 text-[var(--brand-violet)]">
                      <ArrowRight className="hidden sm:block h-4 w-4" />
                      <ArrowDown className="sm:hidden h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {style === 'cycle' && (
              <div className="flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-[var(--brand-violet)]">
                <RefreshCw className="h-3 w-3" />
                <span>Repeats back to Step 1 ({data.steps[0]?.label})</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const REMARK_PLUGINS = [remarkGfm];

const MARKDOWN_COMPONENTS: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  h1: ({ children }) => (
    <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] pt-2">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)] pt-2 border-b border-[var(--border-hairline)] pb-1">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-bold text-[var(--text-primary)] pt-1">{children}</h3>
  ),
  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[var(--accent)] underline underline-offset-2 hover:text-[var(--accent-hover)]"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-4 py-2.5 text-[var(--text-secondary)]">
      {children}
    </blockquote>
  ),
  code: ({ className: codeClass, children }) => {
    if (codeClass?.includes('language-diagram')) {
      const raw = String(children ?? '').replace(/\n$/, '');
      const parsed = parseDiagramBlock(raw);
      if (parsed) {
        return <StructuredDiagramCard data={parsed} />;
      }
    }
    const isBlock = Boolean(codeClass?.includes('language-'));
    if (isBlock) {
      return (
        <code className="block font-mono text-xs leading-relaxed text-[var(--text-primary)]">
          {children}
        </code>
      );
    }
    return (
      <code className="font-mono text-[12.5px] rounded bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[var(--accent-ink)]">
        {children}
      </code>
    );
  },
  pre: ({ children }) => {
    const childProps = (children as React.ReactElement<{ className?: string }>)?.props;
    if (childProps?.className?.includes('language-diagram')) {
      return <>{children}</>;
    }
    return (
      <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-3.5 text-xs">
        {children}
      </pre>
    );
  },
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
      <table className="w-full text-left text-xs border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] font-semibold">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 border-b border-[var(--border-hairline)]">{children}</th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 border-b border-[var(--border-hairline)] align-top">
      {children}
    </td>
  ),
  hr: () => <hr className="border-[var(--border-hairline)] my-4" />,
};

export const MarkdownContent = memo(function MarkdownContent({
  content,
  className = '',
}: MarkdownContentProps) {
  return (
    <div
      className={`text-[14.5px] leading-relaxed text-[var(--text-primary)] space-y-3 break-words ${className}`}
    >
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={MARKDOWN_COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
});
