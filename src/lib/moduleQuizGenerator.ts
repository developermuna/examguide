import type { SpaceNoteEntry, SpaceQuizSet, StudySpace } from '../types/studyorbit';

type QuizQ = SpaceQuizSet['questions'][number];

const TARGET_MIN_PER_MODULE = 105;
const CHUNK_SIZE = 20;

const PROPERTY_COL_RE =
  /^(device|term|concept|layer|protocol|algorithm|method|technique|type|feature|topic|name|item|component|metric|parameter|unit|function|meaning|description|definition|purpose|role|example|examples|use|uses|advantage|advantages|disadvantage|disadvantages|formula|complexity|property|properties|symbol|value|range|limit|standard|application|applications|cause|causes|effect|effects|symptom|symptoms|cure|cures|step|stage|phase|class|level|mode|model|category|machine|grammar|language|action|operation|format|header|port|size|speed|time|space|rate|status|condition|rule|law|act|year|policy|benefit|benefits|risk|risks|difference|key|point|focus|notes?|summary|solution|output|input|result|process|structure|system|factor|factors|source|sources|measure|measures|method|methods|control|controls|waste|pollutant|test|tool|tools|approach|strategy|characteristic|characteristics|criterion|criteria|basis|aspect|dimension|indicator|objective|outcome|reason|result|challenge|issue|problem|limitation|limitations|strength|weakness|detail|details|explanation|working|principle|area|scope|nature|form|syntax|notation|equation|expression|code|command|field|fields|flag|flags|state|states|transition|index|score|ratio|weight|cost|price|market|finance|capital|resource|resources|service|services|institution|agency|body|authority|schedule|colour|color|bin|device|medium|media|cable|network|topology|address|bits?|bytes?|length|width|height|depth|distance|efficiency|throughput|bandwidth|delay|latency|memory|storage|access|allocation|scheduling|replacement|protection|security|transparency|fault|error|recovery|prevention|avoidance|detection|check|filter|device|equipment|unit|plant|gas|chemical|disease|hazard|impact|plan|scheme|program|programme)$/i;

const SUBJECT_CODES: Record<string, string> = {
  'Computer Networks': 'CSPC2007',
  'Theory of Computation': 'CSPC3001',
  'Operating Systems': 'CSPC3002',
  'Artificial Intelligence & Machine Learning': 'CSPC3003',
  'Entrepreneurship Development': 'HSHS3002',
  'Environmental Engineering': 'MCMC3001',
};

const STOP_TERM_RE =
  /^(subject|module|total|teaching|reference|note|notes|example|examples|tip|tips|remember|answer|ans|output|result|final|possible|question|questions|step|solution|summary|conclusion|definition|key|important|priority|high|very|exam|strategy|technique|formula|given|find|calculate|problem|diagram|working|advantages?|disadvantages?|features?|characteristics?|types?|applications?|uses?|causes?|effects?|symptoms?|cures?|components?|objectives?|outcomes?|table|figure|self-test|practice|mcq|mcqs|part|section|chapter|unit|hours?|marks?|time|date|year|paper|bonus|quick|hint|why|how|what|when|where|which|who|case|scenario|explanation|meaning|purpose|role|need|main|first|second|third|fourth|fifth|other|more|also|short|long|core|basic|common|repeated|focus|study|order|revision|plan|check|prep|preparation|must|read|memorize|memorise|write|draw|compare|differentiate|explain|define|list|state|prove|design|show|verify|test|input|correct|wrong|option|true|false|yes|no|both|all|none|a|b|c|d|i|ii|iii|iv|v|\d+[.)]?)$/i;

const BAD_DEF_RE =
  /^(see |refer |open |click |remember|memorize|memorise|for a \d|you can|our prep|in this module|below are|the following|try these|don't skip|very high|high priority|both papers|related repeat)/i;

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function cleanText(raw: string): string {
  return raw
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\*/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function normKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isGoodTerm(term: string): boolean {
  const t = cleanText(term).replace(/[:–—-]+$/, '').trim();
  if (t.length < 3 || t.length > 52) return false;
  if (/^\d+$/.test(t)) return false;
  if (t.split(/\s+/).length > 6) return false;
  if (STOP_TERM_RE.test(t)) return false;
  if (/^(step|part|type|case|point|q|fig)\s*\d+/i.test(t)) return false;
  if (/^[\W_]+$/.test(t)) return false;
  if (/[.?]$/.test(t)) return false;
  if (/(high priority|both papers|very important|exam tip|remember|possible question|memory trick|mnemonic|shortcut|quick trick|one-line|in one line)/i.test(t)) return false;
  return true;
}

function isGoodDef(def: string): boolean {
  const d = cleanText(def);
  if (d.length < 14 || d.length > 175) return false;
  if (BAD_DEF_RE.test(d)) return false;
  if (d.includes('||') || d.includes('{') || d.includes('}')) return false;
  return true;
}

function truncate(s: string, max = 145): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function buildOptions(
  correct: string,
  pool: string[],
  seed: number
): { options: [string, string, string, string]; correctIndex: number } | null {
  const cNorm = normKey(correct);
  if (!cNorm) return null;
  const distractors: string[] = [];
  const used = new Set<string>([cNorm]);

  // Deterministic stride selection across pool
  const n = pool.length;
  if (n > 0) {
    const start = seed % n;
    for (let step = 0; step < n && distractors.length < 3; step += 1) {
      const idx = (start + step * 7 + (step > 4 ? 3 : 0)) % n;
      const cand = pool[idx].trim();
      const cn = normKey(cand);
      if (!cn || used.has(cn)) continue;
      // Avoid near-substring duplicates
      if (cn.length > 12 && (cNorm.includes(cn) || cn.includes(cNorm))) continue;
      used.add(cn);
      distractors.push(cand);
    }
  }

  if (distractors.length < 3) return null;

  const targetIdx = seed % 4;
  const arr: string[] = [...distractors];
  arr.splice(targetIdx, 0, correct);
  return {
    options: [arr[0], arr[1], arr[2], arr[3]],
    correctIndex: targetIdx,
  };
}

interface ParsedTable {
  headers: string[];
  rows: string[][];
}

function parseTables(markdown: string): ParsedTable[] {
  const lines = markdown.split('\n');
  const tables: ParsedTable[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|') && i + 1 < lines.length) {
      const sep = lines[i + 1].trim();
      if (/^\|[\s:|-]+\|$/.test(sep) && sep.includes('-')) {
        const splitRow = (r: string) =>
          r
            .slice(1, -1)
            .split('|')
            .map((cell) => cleanText(cell));
        const headers = splitRow(line);
        const rows: string[][] = [];
        i += 2;
        while (i < lines.length) {
          const rLine = lines[i].trim();
          if (!rLine.startsWith('|') || !rLine.endsWith('|')) break;
          const cells = splitRow(rLine);
          if (cells.length >= 2 && cells.some((c) => c.length > 0)) {
            rows.push(cells);
          }
          i += 1;
        }
        if (headers.length >= 2 && rows.length >= 2) {
          tables.push({ headers, rows });
        }
        continue;
      }
    }
    i += 1;
  }
  return tables;
}

function parseInlineMcqs(markdown: string, topicTag: string): QuizQ[] {
  const out: QuizQ[] = [];
  const blockRe =
    /\*\*\d+\.\s*([^*\n]{8,220})\*\*\s*\n-\s*A\)\s*([^\n]+)\n-\s*B\)\s*([^\n]+)\n-\s*C\)\s*([^\n]+)\n-\s*D\)\s*([^\n]+)\n-\s*\*\*Answer:\*\*\s*([ABCD])\)?\s*([^\n]*)/g;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(markdown)) !== null) {
    const question = cleanText(m[1]);
    const options: [string, string, string, string] = [
      truncate(cleanText(m[2]), 110),
      truncate(cleanText(m[3]), 110),
      truncate(cleanText(m[4]), 110),
      truncate(cleanText(m[5]), 110),
    ];
    const correctIndex = 'ABCD'.indexOf(m[6]);
    const rawExp = cleanText(m[7] || '').replace(/^[A-D]\)\s*/, '');
    const explanation = rawExp.includes('—')
      ? rawExp.split('—').slice(1).join('—').trim()
      : rawExp || `Correct option: ${options[correctIndex]}.`;
    if (correctIndex >= 0 && question.length >= 8 && options.every((o) => o.length > 0)) {
      out.push({ topic: topicTag, question, options, correctIndex, explanation });
    }
  }
  return out;
}

interface FactPair {
  term: string;
  def: string;
}

function parseTermDefs(markdown: string): FactPair[] {
  const out: FactPair[] = [];
  const seen = new Set<string>();
  const lines = markdown.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('|') || line.startsWith('```')) continue;

    // Pattern 1: - **Term:** Definition  OR  **Term:** Definition
    let m = line.match(/^(?:[-*•]|\d+[.)])?\s*\*\*([^*\n:–—-]{2,52}):\*\*\s+(.+)$/);
    // Pattern 2: - **Term** – Definition  OR  **Term** — Definition  OR  **Term** - Definition
    if (!m) {
      m = line.match(/^(?:[-*•]|\d+[.)])?\s*\*\*([^*\n:]{2,52})\*\*\s*[:–—-]\s+(.+)$/);
    }
    if (!m) continue;

    const term = cleanText(m[1]).replace(/[:–—-]+$/, '').trim();
    const def = truncate(cleanText(m[2]), 155);
    if (!isGoodTerm(term) || !isGoodDef(def)) continue;
    const key = normKey(term);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ term, def });
  }
  return out;
}

function parseHeadingParagraphs(markdown: string): FactPair[] {
  const out: FactPair[] = [];
  const lines = markdown.split('\n');
  for (let i = 0; i < lines.length - 1; i += 1) {
    const h = lines[i].trim().match(/^#{2,4}\s+(?:\d+(?:\.\d+)*\.?\s*)?(.+)$/);
    if (!h) continue;
    const heading = cleanText(h[1]).replace(/[:–—-]+$/, '').trim();
    if (!isGoodTerm(heading)) continue;

    // Look ahead up to 3 lines for first clean definition sentence
    for (let j = i + 1; j < Math.min(lines.length, i + 4); j += 1) {
      const next = lines[j].trim();
      if (!next) continue;
      if (next.startsWith('#') || next.startsWith('|') || next.startsWith('-') || next.startsWith('```')) break;
      const cleaned = cleanText(next).replace(/^(Definition|Meaning|Concept):\s*/i, '');
      const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0] ?? cleaned;
      if (isGoodDef(firstSentence)) {
        out.push({ term: heading, def: truncate(firstSentence, 155) });
      }
      break;
    }
  }
  return out;
}

function parseBulletStatements(markdown: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const lines = markdown.split('\n');
  for (const rawLine of lines) {
    const m = rawLine.trim().match(/^(?:[-*]|\d+[.)])\s+(.+)$/);
    if (!m) continue;
    const text = cleanText(m[1]);
    if (text.length < 28 || text.length > 135) continue;
    if (BAD_DEF_RE.test(text)) continue;
    if (/^[A-D]\)\s/.test(text) || /^Answer:/i.test(text)) continue;
    if (text.includes('?') || text.includes('→') || text.includes('http')) continue;
    if (!/[a-zA-Z]{4,}/.test(text)) continue;
    const key = normKey(text);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(truncate(text, 125));
  }
  return out;
}

function shortSubject(subject: string): string {
  if (subject === 'Computer Networks') return 'CN';
  if (subject === 'Theory of Computation') return 'TOC';
  if (subject === 'Operating Systems') return 'OS';
  if (subject === 'Artificial Intelligence & Machine Learning') return 'AI/ML';
  if (subject === 'Entrepreneurship Development') return 'ED';
  if (subject === 'Environmental Engineering') return 'ENV';
  return subject.slice(0, 8);
}

function generateModuleQuestions(
  subject: string,
  moduleLabel: string,
  existingQs: QuizQ[],
  moduleNotes: SpaceNoteEntry[],
  subjectFallbackTerms: string[],
  subjectFallbackDefs: string[],
  subjectFallbackStatements: string[],
  syllabusTopics: string[]
): QuizQ[] {
  const code = SUBJECT_CODES[subject] || shortSubject(subject);
  const modShort = moduleLabel.replace('Module ', 'Mod ');
  const topicTag = `${code} · ${modShort}`;

  const usedQ = new Set<string>();
  for (const q of existingQs) {
    usedQ.add(normKey(q.question));
  }

  const generated: QuizQ[] = [];
  const pushUnique = (q: QuizQ) => {
    const k = normKey(q.question);
    if (!k || usedQ.has(k)) return;
    usedQ.add(k);
    generated.push(q);
  };

  const combinedMd = moduleNotes.map((n) => n.content).join('\n\n');
  const needed = Math.max(0, TARGET_MIN_PER_MODULE - existingQs.length);

  // 1. Inline practice MCQs embedded inside the notes (highest quality)
  const inlineMcqs = parseInlineMcqs(combinedMd, topicTag);
  for (const q of inlineMcqs) {
    pushUnique(q);
  }

  // 2. Parse term-definition pairs, heading definitions, and structured tables
  const rawDefs = [...parseTermDefs(combinedMd), ...parseHeadingParagraphs(combinedMd)];
  const uniqueDefs: FactPair[] = [];
  const seenDefTerm = new Set<string>();
  for (const pair of rawDefs) {
    const k = normKey(pair.term);
    if (seenDefTerm.has(k)) continue;
    seenDefTerm.add(k);
    uniqueDefs.push(pair);
  }

  const tables = parseTables(combinedMd);
  const modTermPool = Array.from(
    new Set([
      ...uniqueDefs.map((d) => d.term),
      ...tables.flatMap((t) => t.rows.map((r) => r[0]).filter(isGoodTerm)),
      ...syllabusTopics.map((t) => truncate(t, 52)).filter((t) => t.length >= 6),
      ...subjectFallbackTerms,
    ])
  );
  const modDefPool = Array.from(
    new Set([
      ...uniqueDefs.map((d) => d.def),
      ...tables.flatMap((t) => t.rows.map((r) => truncate(r[1], 145)).filter(isGoodDef)),
      ...subjectFallbackDefs,
    ])
  );

  // 3. Structured table MCQs (very high exam quality)
  for (const tbl of tables) {
    if (generated.length >= needed + 25) break;
    const h0 = tbl.headers[0] || '';
    const h1 = tbl.headers[1] || '';
    const isComparison =
      tbl.headers.length === 2 &&
      isGoodTerm(h0) &&
      isGoodTerm(h1) &&
      !PROPERTY_COL_RE.test(h0) &&
      !PROPERTY_COL_RE.test(h1) &&
      tbl.rows.length >= 3;

    if (isComparison) {
      // Comparison table: Column A vs Column B
      const col0Facts = tbl.rows.map((r) => truncate(r[0], 135)).filter((x) => x.length >= 10 && !STOP_TERM_RE.test(x));
      const col1Facts = tbl.rows.map((r) => truncate(r[1], 135)).filter((x) => x.length >= 10 && !STOP_TERM_RE.test(x));
      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx += 1) {
        if (generated.length >= needed + 25) break;
        const aVal = truncate(tbl.rows[rIdx][0], 135);
        const bVal = truncate(tbl.rows[rIdx][1], 135);
        if (isGoodDef(aVal)) {
          const built = buildOptions(aVal, [...col1Facts, ...modDefPool], hashStr(`${subject}-${moduleLabel}-${h0}-${rIdx}`));
          if (built) {
            pushUnique({
              topic: topicTag,
              question: `In comparing ${h0} vs ${h1}, which statement applies to ${h0}?`,
              options: built.options,
              correctIndex: built.correctIndex,
              explanation: `In the ${h0} vs ${h1} comparison, “${aVal}” describes ${h0}.`,
            });
          }
        }
        if (isGoodDef(bVal) && generated.length < needed + 25) {
          const built = buildOptions(bVal, [...col0Facts, ...modDefPool], hashStr(`${subject}-${moduleLabel}-${h1}-${rIdx}`));
          if (built) {
            pushUnique({
              topic: topicTag,
              question: `When contrasting ${h0} and ${h1}, which point accurately describes ${h1}?`,
              options: built.options,
              correctIndex: built.correctIndex,
              explanation: `In the ${h0} vs ${h1} comparison, “${bVal}” describes ${h1}.`,
            });
          }
        }
      }
    } else {
      // Property / Meaning / Function table
      const col0Terms = tbl.rows.map((r) => r[0]).filter(isGoodTerm);
      const col1Vals = tbl.rows.map((r) => truncate(r[1], 135)).filter((x) => x.length >= 4 && x.length <= 145);
      const col1Label = h1 && h1.length <= 30 ? h1.toLowerCase() : 'description';

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx += 1) {
        if (generated.length >= needed + 25) break;
        const term = tbl.rows[rIdx][0];
        const val = truncate(tbl.rows[rIdx][1], 135);
        if (!isGoodTerm(term) || val.length < 6 || val.length > 145) continue;

        // Forward question: Term -> Value
        const fwd = buildOptions(val, [...col1Vals, ...modDefPool], hashStr(`${topicTag}-tf-${term}-${rIdx}`));
        if (fwd) {
          pushUnique({
            topic: topicTag,
            question: `In ${shortSubject(subject)} (${modShort}), what is the ${col1Label} of “${term}”?`,
            options: fwd.options,
            correctIndex: fwd.correctIndex,
            explanation: `${term}: ${val}.`,
          });
        }

        // Reverse question: Value -> Term
        if (val.length >= 14 && generated.length < needed + 25) {
          const rev = buildOptions(term, [...col0Terms, ...modTermPool], hashStr(`${topicTag}-tr-${term}-${rIdx}`));
          if (rev) {
            pushUnique({
              topic: topicTag,
              question: `Which concept in ${modShort} matches this ${col1Label}: “${val}”?`,
              options: rev.options,
              correctIndex: rev.correctIndex,
              explanation: `“${val}” refers to ${term}.`,
            });
          }
        }

        // 3rd column (Example / Layer / Complexity / Unit) if present
        if (tbl.headers.length >= 3 && tbl.rows[rIdx][2]) {
          const col2Label = (tbl.headers[2] || 'property').toLowerCase();
          const col2Val = truncate(tbl.rows[rIdx][2], 120);
          const col2Pool = tbl.rows.map((r) => truncate(r[2] || '', 120)).filter((x) => x.length >= 2);
          if (col2Val.length >= 2 && col2Label.length <= 28 && col2Pool.length >= 4) {
            const c2 = buildOptions(col2Val, col2Pool, hashStr(`${topicTag}-t2-${term}-${rIdx}`));
            if (c2) {
              pushUnique({
                topic: topicTag,
                question: `For “${term}” (${shortSubject(subject)} ${modShort}), what is its ${col2Label}?`,
                options: c2.options,
                correctIndex: c2.correctIndex,
                explanation: `For ${term}, ${col2Label} is ${col2Val}.`,
              });
            }
          }
        }
      }
    }
  }

  // 4. Term → Definition and Definition → Term MCQs from bold/heading definitions
  for (let i = 0; i < uniqueDefs.length; i += 1) {
    if (generated.length >= needed + 25) break;
    const { term, def } = uniqueDefs[i];

    const fwd = buildOptions(def, modDefPool, hashStr(`${topicTag}-df-${term}-${i}`));
    if (fwd) {
      pushUnique({
        topic: topicTag,
        question: `Which statement accurately defines “${term}”?`,
        options: fwd.options,
        correctIndex: fwd.correctIndex,
        explanation: `${term}: ${def}`,
      });
    }

    if (generated.length < needed + 25) {
      const rev = buildOptions(term, modTermPool, hashStr(`${topicTag}-dr-${term}-${i}`));
      if (rev) {
        pushUnique({
          topic: topicTag,
          question: `Which term in ${shortSubject(subject)} (${modShort}) is described by: “${truncate(def, 120)}”?`,
          options: rev.options,
          correctIndex: rev.correctIndex,
          explanation: `This description refers to ${term}.`,
        });
      }
    }
  }

  // 5. Key-fact bullet MCQs (if any module is still below target)
  if (generated.length < needed) {
    const modBullets = parseBulletStatements(combinedMd);
    const otherBullets = subjectFallbackStatements.filter(
      (b) => !modBullets.some((mb) => normKey(mb) === normKey(b))
    );
    const distractorPool = otherBullets.length >= 12 ? otherBullets : [...otherBullets, ...modDefPool];

    for (let i = 0; i < modBullets.length && generated.length < needed; i += 1) {
      const fact = modBullets[i];
      const built = buildOptions(fact, distractorPool, hashStr(`${topicTag}-bf-${i}-${fact}`));
      if (built) {
        pushUnique({
          topic: topicTag,
          question: `Which statement is true according to ${shortSubject(subject)} — ${moduleLabel} notes?`,
          options: built.options,
          correctIndex: built.correctIndex,
          explanation: `Verified from ${shortSubject(subject)} ${moduleLabel} study notes.`,
        });
      }
    }
  }

  // 6. Cloze fill-in-the-blank MCQs from real module sentences (for shorter modules)
  if (generated.length < needed) {
    const sentences = combinedMd
      .split(/\n+/)
      .flatMap((line) => {
        const clean = cleanText(line.replace(/^(?:[-*•]|\d+[.)]|#{1,4})\s*/, ''));
        if (clean.startsWith('|') || clean.startsWith('```') || clean.length < 38 || clean.length > 165) {
          return [];
        }
        return clean.split(/(?<=[.!?])\s+/);
      })
      .map((s) => s.trim())
      .filter(
        (s) =>
          s.length >= 46 &&
          s.length <= 145 &&
          !BAD_DEF_RE.test(s) &&
          !s.includes('?') &&
          !/(memory trick|mnemonic|shortcut|quick trick|exam tip|remember\s*[:–—-])/i.test(s)
      );

    const clozeTerms = modTermPool
      .filter((t) => t.length >= 4 && t.length <= 36 && /^[a-zA-Z]/.test(t) && !STOP_TERM_RE.test(t))
      .sort((a, b) => b.length - a.length);

    for (let si = 0; si < sentences.length && generated.length < needed; si += 1) {
      const sent = sentences[si];
      const lower = sent.toLowerCase();
      for (const term of clozeTerms) {
        const idx = lower.indexOf(term.toLowerCase());
        if (idx === -1) continue;
        // Check word boundary
        const before = idx === 0 ? ' ' : sent[idx - 1];
        const after = idx + term.length >= sent.length ? ' ' : sent[idx + term.length];
        if (/[a-zA-Z0-9]/.test(before) || /[a-zA-Z0-9]/.test(after)) continue;

        const masked = `${sent.slice(0, idx)}________${sent.slice(idx + term.length)}`;
        const built = buildOptions(term, clozeTerms, hashStr(`${topicTag}-cz-${si}-${term}`));
        if (built) {
          pushUnique({
            topic: topicTag,
            question: `Fill in the blank (${shortSubject(subject)} · ${modShort}): “${masked}”`,
            options: built.options,
            correctIndex: built.correctIndex,
            explanation: sent,
          });
          break;
        }
      }
    }
  }

  // 7. Topic-alignment backup MCQs
  if (generated.length < needed) {
    const otherTopics = subjectFallbackTerms.filter(
      (t) => !syllabusTopics.some((st) => normKey(st) === normKey(t))
    );
    for (let i = 0; i < syllabusTopics.length && generated.length < needed; i += 1) {
      const topic = syllabusTopics[i];
      const built = buildOptions(topic, otherTopics, hashStr(`${topicTag}-st-${i}-${topic}`));
      if (built) {
        pushUnique({
          topic: topicTag,
          question: `Which syllabus topic belongs specifically to ${shortSubject(subject)} — ${moduleLabel}?`,
          options: built.options,
          correctIndex: built.correctIndex,
          explanation: `“${topic}” is covered in ${subject} ${moduleLabel}.`,
        });
      }
    }
  }

  // 8. Final safety fill: contrast/negative recall questions from remaining module facts
  if (generated.length < needed) {
    const allModFacts = [...uniqueDefs.map((d) => `${d.term}: ${d.def}`), ...parseBulletStatements(combinedMd)];
    const otherModDefs = subjectFallbackDefs.filter(
      (d) => !uniqueDefs.some((u) => normKey(u.def) === normKey(d))
    );
    for (let i = 0; i < allModFacts.length && generated.length < needed; i += 1) {
      const trueFact = truncate(allModFacts[i], 130);
      if (trueFact.length < 22) continue;
      const built = buildOptions(trueFact, otherModDefs.length >= 6 ? otherModDefs : modDefPool, hashStr(`${topicTag}-nf-${i}-${trueFact}`));
      if (built) {
        pushUnique({
          topic: topicTag,
          question: `Quick check #${i + 1} (${shortSubject(subject)} · ${modShort}): Which point belongs to this module?`,
          options: built.options,
          correctIndex: built.correctIndex,
          explanation: `Directly from ${shortSubject(subject)} ${moduleLabel} notes.`,
        });
      }
    }
  }

  return generated.slice(0, Math.max(needed, 0));
}

/**
 * Expands a StudySpace's quiz list in-memory so every single individual module
 * across all subjects has 100+ unique, note-grounded MCQs organized into clean
 * 20-question practice sets — without bloating localStorage!
 */
export function buildExpandedSpaceQuizzes(space: StudySpace): SpaceQuizSet[] {
  const baseQuizzes = space.quizzes ?? [];
  const allNotes = space.fullNotes ?? [];
  const subjects = space.syllabusModules ?? [];
  if (subjects.length === 0 || allNotes.length === 0) return baseQuizzes;

  // Pre-compute subject-wide distractor pools for clean cross-module distractors
  const subjectTerms = new Map<string, string[]>();
  const subjectDefs = new Map<string, string[]>();
  const subjectStatements = new Map<string, string[]>();

  for (const sub of subjects) {
    const subNotes = allNotes.filter((n) => n.subject === sub.subject);
    const md = subNotes.map((n) => n.content).join('\n\n');
    const defs = [...parseTermDefs(md), ...parseHeadingParagraphs(md)];
    const tbls = parseTables(md);
    subjectTerms.set(
      sub.subject,
      Array.from(
        new Set([
          ...defs.map((d) => d.term),
          ...tbls.flatMap((t) => t.rows.map((r) => r[0]).filter(isGoodTerm)),
          ...sub.modules.flatMap((m) => m.topics.map((t) => truncate(t, 52))),
        ])
      )
    );
    subjectDefs.set(
      sub.subject,
      Array.from(new Set(defs.map((d) => d.def)))
    );
    subjectStatements.set(sub.subject, parseBulletStatements(md));
  }

  const extraSets: SpaceQuizSet[] = [];

  for (const sub of subjects) {
    const fallbackTerms = subjectTerms.get(sub.subject) ?? [];
    const fallbackDefs = subjectDefs.get(sub.subject) ?? [];
    const fallbackStmts = subjectStatements.get(sub.subject) ?? [];
    const subShort = shortSubject(sub.subject);

    for (const mod of sub.modules) {
      const modLabel = mod.moduleLabel;
      const existingForMod = baseQuizzes.filter(
        (q) => q.scope !== 'combined' && q.subject === sub.subject && q.moduleLabel === modLabel
      );
      const existingQs = existingForMod.flatMap((q) => q.questions);
      if (existingQs.length >= TARGET_MIN_PER_MODULE) continue;

      const modNotes = allNotes.filter(
        (n) => n.subject === sub.subject && n.moduleLabel === modLabel
      );
      if (modNotes.length === 0) continue;

      const extraQs = generateModuleQuestions(
        sub.subject,
        modLabel,
        existingQs,
        modNotes,
        fallbackTerms,
        fallbackDefs,
        fallbackStmts,
        mod.topics
      );

      // Partition generated MCQs into clean 20-question practice sets
      const chunks: QuizQ[][] = [];
      for (let i = 0; i < extraQs.length; i += CHUNK_SIZE) {
        const slice = extraQs.slice(i, i + CHUNK_SIZE);
        // Merge tiny trailing remainder (<8) into the previous chunk
        if (slice.length < 8 && chunks.length > 0) {
          chunks[chunks.length - 1].push(...slice);
        } else {
          chunks.push(slice);
        }
      }

      const modSlug = modLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const subSlug = (SUBJECT_CODES[sub.subject] || subShort).toLowerCase().replace(/[^a-z0-9]+/g, '-');
      chunks.forEach((questions, idx) => {
        const setNo = idx + 1;
        extraSets.push({
          id: `sq-gen-${subSlug}-${modSlug}-p${setNo}`,
          title: `${subShort} · ${modLabel.replace('Module ', 'Mod ')} — Mastery Drill ${setNo} (${questions.length} Qs)`,
          subject: sub.subject,
          moduleLabel: modLabel,
          scope: 'module',
          durationMinutes: Math.max(8, Math.round(questions.length * 0.7)),
          questions,
        });
      });

      // Add a full 100+ Question Marathon Mock for this module combining curated + note-grounded MCQs
      const marathonQs = [...existingQs, ...extraQs];
      if (marathonQs.length >= TARGET_MIN_PER_MODULE) {
        extraSets.push({
          id: `sq-gen-${subSlug}-${modSlug}-full`,
          title: `${subShort} · ${modLabel.replace('Module ', 'Mod ')} — Complete ${marathonQs.length}-MCQ Marathon`,
          subject: sub.subject,
          moduleLabel: modLabel,
          scope: 'module',
          durationMinutes: Math.round(marathonQs.length * 0.6),
          questions: marathonQs,
        });
      }
    }
  }

  return [...baseQuizzes, ...extraSets];
}
