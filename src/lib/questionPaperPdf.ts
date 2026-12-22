import { jsPDF } from 'jspdf';

export interface QuestionPaperQuestion {
  no: string;
  text: string;
  marks: number;
  module: string;
}

export interface QuestionPaperPartB {
  no: string;
  module: string;
  a: string;
  aMarks: number;
  b?: string;
  bMarks?: number;
  orText?: string;
}

export interface YearQuestionPaper {
  id: string;
  year: '2024' | '2023' | '2022';
  session: string;
  subject: string;
  courseCode: string;
  semester: string;
  branch: string;
  duration: string;
  fullMarks: number;
  instructions: string[];
  partA: QuestionPaperQuestion[];
  partB: QuestionPaperPartB[];
}

function buildQuestionPaperDoc(paper: YearQuestionPaper): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 46;
  const maxTextW = pageWidth - marginX * 2;
  let y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 46;
    }
  };

  // Top Header Border & University-Style Title
  doc.setDrawColor(15, 15, 15);
  doc.setLineWidth(1.2);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('BPUT 5TH SEMESTER PRACTICE QUESTION PAPER', pageWidth / 2, y, { align: 'center' });
  y += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 70, 70);
  doc.text(`${paper.branch}  ·  ${paper.semester}  ·  ${paper.session}`, pageWidth / 2, y, { align: 'center' });
  y += 17;

  doc.setTextColor(10, 10, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(`${paper.courseCode} — ${paper.subject.toUpperCase()}`, pageWidth / 2, y, { align: 'center' });
  y += 14;

  // Metadata row
  doc.setLineWidth(0.7);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`Year: ${paper.year}`, marginX, y);
  doc.text(`Time: ${paper.duration}`, pageWidth / 2, y, { align: 'center' });
  doc.text(`Full Marks: ${paper.fullMarks}`, pageWidth - marginX, y, { align: 'right' });
  y += 8;
  doc.setLineWidth(0.7);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 16;

  // Instructions
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.8);
  doc.setTextColor(55, 55, 55);
  for (const inst of paper.instructions) {
    const lines = doc.splitTextToSize(`• ${inst}`, maxTextW);
    ensureSpace(lines.length * 11.5);
    doc.text(lines, marginX, y);
    y += lines.length * 11.5;
  }
  doc.setTextColor(10, 10, 10);
  y += 10;

  // PART A — Short Answer Questions
  ensureSpace(34);
  doc.setFillColor(242, 242, 242);
  doc.rect(marginX, y - 11, maxTextW, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PART – A  (Short Answer Questions · Answer ALL)', marginX + 6, y + 1);
  doc.text('10 × 2 = 20 Marks', pageWidth - marginX - 6, y + 1, { align: 'right' });
  y += 22;

  doc.setFontSize(9.6);
  for (const q of paper.partA) {
    const label = `${q.no}. `;
    const rightText = `[${q.marks}]`;
    const bodyW = maxTextW - 44;
    const lines = doc.splitTextToSize(`${label}${q.text}`, bodyW);
    ensureSpace(lines.length * 13 + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(lines, marginX, y);
    doc.setFont('helvetica', 'bold');
    doc.text(rightText, pageWidth - marginX, y, { align: 'right' });
    y += lines.length * 13 + 2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(115, 115, 115);
    doc.text(q.module, marginX + 16, y - 1);
    doc.setTextColor(10, 10, 10);
    doc.setFontSize(9.6);
    y += 8;
  }

  y += 8;

  // PART B — Long Answer Questions
  ensureSpace(36);
  doc.setFillColor(242, 242, 242);
  doc.rect(marginX, y - 11, maxTextW, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PART – B  (Long Answer Questions · Answer ANY FIVE)', marginX + 6, y + 1);
  doc.text('5 × 10 = 50 Marks', pageWidth - marginX - 6, y + 1, { align: 'right' });
  y += 22;

  for (const q of paper.partB) {
    const headerLines = doc.splitTextToSize(`${q.no}.  [${q.module}]`, maxTextW);
    const aLines = doc.splitTextToSize(`(a) ${q.a}`, maxTextW - 46);
    const bLines = q.b ? doc.splitTextToSize(`(b) ${q.b}`, maxTextW - 46) : [];
    const orLines = q.orText ? doc.splitTextToSize(`OR: ${q.orText}`, maxTextW - 46) : [];
    const estH = (headerLines.length + aLines.length + bLines.length + orLines.length) * 13 + 20;
    ensureSpace(estH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(50, 50, 50);
    doc.text(headerLines, marginX, y);
    y += headerLines.length * 12;

    doc.setTextColor(10, 10, 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.6);
    doc.text(aLines, marginX + 10, y);
    doc.setFont('helvetica', 'bold');
    doc.text(`[${q.aMarks}]`, pageWidth - marginX, y, { align: 'right' });
    y += aLines.length * 13 + 2;

    if (q.b && bLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.text(bLines, marginX + 10, y);
      doc.setFont('helvetica', 'bold');
      doc.text(`[${q.bMarks ?? 5}]`, pageWidth - marginX, y, { align: 'right' });
      y += bLines.length * 13 + 2;
    }

    if (q.orText && orLines.length > 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.2);
      doc.setTextColor(80, 80, 80);
      doc.text(orLines, marginX + 10, y);
      doc.setTextColor(10, 10, 10);
      doc.setFontSize(9.6);
      y += orLines.length * 12.5 + 2;
    }
    y += 9;
  }

  // Footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(210, 210, 210);
    doc.setLineWidth(0.5);
    doc.line(marginX, pageHeight - 36, pageWidth - marginX, pageHeight - 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      'Syllabus-aligned reconstructed practice paper · examguid BPUT 5th Sem',
      marginX,
      pageHeight - 23
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 23, { align: 'right' });
  }

  return doc;
}

export const PDF_OFFLINE_CACHE_NAME = 'examguid-pdfs';

export function getOfflinePaperCacheUrl(paper: Pick<YearQuestionPaper, 'id'>): string {
  return `/offline-papers/${encodeURIComponent(paper.id)}.pdf`;
}

export function createQuestionPaperPdfBlob(paper: YearQuestionPaper): Blob {
  const doc = buildQuestionPaperDoc(paper);
  return doc.output('blob');
}

export function createQuestionPaperPdfBlobUrl(paper: YearQuestionPaper): string {
  const blob = createQuestionPaperPdfBlob(paper);
  return URL.createObjectURL(blob);
}

/**
 * Persists a generated PYQ question paper PDF into the browser's dedicated offline Cache Storage
 * so it opens and downloads immediately without network access.
 */
export async function cacheQuestionPaperPdf(paper: YearQuestionPaper): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(PDF_OFFLINE_CACHE_NAME);
    const cacheUrl = getOfflinePaperCacheUrl(paper);
    const existing = await cache.match(cacheUrl);
    if (existing) return true;
    const blob = createQuestionPaperPdfBlob(paper);
    await cache.put(
      cacheUrl,
      new Response(blob, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Length': String(blob.size),
          'Accept-Ranges': 'bytes',
          'X-Paper-Year': paper.year,
          'X-Paper-Code': paper.courseCode,
        },
      })
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads a PYQ PDF from the offline PDF cache first; generates and caches it if missing.
 */
export async function getCachedQuestionPaperPdfBlobUrl(paper: YearQuestionPaper): Promise<string> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(PDF_OFFLINE_CACHE_NAME);
      const cacheUrl = getOfflinePaperCacheUrl(paper);
      const cached = await cache.match(cacheUrl);
      if (cached) {
        const blob = await cached.blob();
        return URL.createObjectURL(blob);
      }
      const blob = createQuestionPaperPdfBlob(paper);
      await cache.put(
        cacheUrl,
        new Response(blob, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Length': String(blob.size),
            'Accept-Ranges': 'bytes',
            'X-Paper-Year': paper.year,
            'X-Paper-Code': paper.courseCode,
          },
        })
      );
      return URL.createObjectURL(blob);
    } catch {
      // Fallback to direct generation if Cache API is blocked
    }
  }
  return createQuestionPaperPdfBlobUrl(paper);
}

export function downloadQuestionPaperPdf(paper: YearQuestionPaper): void {
  const safeSub = paper.courseCode.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const fileName = `bput-5th-sem-${safeSub}-${paper.year}-question-paper.pdf`;
  void getCachedQuestionPaperPdfBlobUrl(paper).then((blobUrl) => {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
  });
}
