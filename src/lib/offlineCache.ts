import { createBput5thSemYearPapers } from '../data/bput5thSemYearPapers';
import { buildExpandedSpaceQuizzes } from './moduleQuizGenerator';
import { cacheQuestionPaperPdf, PDF_OFFLINE_CACHE_NAME } from './questionPaperPdf';
import type { WorkspaceState } from '../types/studyorbit';

export const STUDY_DATA_CACHE_NAME = 'examguid-study-data';
export const STUDY_SNAPSHOT_URL = '/offline-data/study-pack.json';

export interface OfflinePackStatus {
  supported: boolean;
  ready: boolean;
  cachedPdfs: number;
  totalPdfs: number;
  cachedNotes: number;
  cachedPyqs: number;
  cachedQuizQuestions: number;
  cachedAssets: number;
  snapshotBytes: number;
  cachedAt: string | null;
}

/**
 * Serializes all study notes (personal + Global Space), PYQs (with mark-wise answers),
 * quizzes (expanded 105 MCQs/module + personal), attempts, and syllabus records into
 * Cache Storage so the app remains completely usable offline.
 */
export async function syncOfflineStudySnapshot(workspace: WorkspaceState): Promise<{
  bytes: number;
  notesCount: number;
  pyqCount: number;
  quizQuestionsCount: number;
}> {
  const spaceNotes = workspace.spaces.flatMap((sp) =>
    (sp.fullNotes ?? []).map((n) => ({ ...n, spaceId: sp.id }))
  );
  const spacePyqs = workspace.spaces.flatMap((sp) =>
    (sp.pyqItems ?? []).map((p) => ({ ...p, spaceId: sp.id }))
  );
  const expandedQuizzes = workspace.spaces.flatMap((sp) =>
    buildExpandedSpaceQuizzes(sp).map((q) => ({ ...q, spaceId: sp.id }))
  );
  const quizQuestionsCount =
    workspace.quizzes.reduce((sum, q) => sum + q.questions.length, 0) +
    expandedQuizzes.reduce((sum, q) => sum + q.questions.length, 0);

  const payloadObj = {
    version: 3,
    updatedAt: new Date().toISOString(),
    notes: workspace.notes,
    spaceNotes,
    pyqs: workspace.pyqs,
    spacePyqs,
    quizzes: workspace.quizzes,
    expandedQuizzes,
    attempts: workspace.attempts,
    syllabi: workspace.syllabi,
    examTimetable: workspace.examTimetable ?? [],
  };

  const payload = JSON.stringify(payloadObj);
  const bytes = new Blob([payload]).size;

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(STUDY_DATA_CACHE_NAME);
      await cache.put(
        STUDY_SNAPSHOT_URL,
        new Response(payload, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-Offline-Cached-At': payloadObj.updatedAt,
            'X-Offline-Notes': String(workspace.notes.length + spaceNotes.length),
            'X-Offline-Pyqs': String(workspace.pyqs.length + spacePyqs.length),
            'X-Offline-Quiz-Qs': String(quizQuestionsCount),
            'X-Offline-Bytes': String(bytes),
          },
        })
      );
    } catch {
      // Ignore quota or blocked Cache API errors gracefully
    }
  }

  // Also inform active Service Worker if present
  if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
    try {
      navigator.serviceWorker.controller.postMessage({
        type: 'CACHE_STUDY_SNAPSHOT',
        payload,
      });
    } catch {
      // Ignore postMessage failures
    }
  }

  return {
    bytes,
    notesCount: workspace.notes.length + spaceNotes.length,
    pyqCount: workspace.pyqs.length + spacePyqs.length,
    quizQuestionsCount,
  };
}

/**
 * Collects any real direct PDF URLs referenced inside Global Spaces so the SW can warm them.
 */
function collectExternalPdfUrls(workspace: WorkspaceState): string[] {
  const urls = new Set<string>();
  for (const sp of workspace.spaces) {
    if (sp.syllabusPdfUrl && /^(\/|https?:\/\/)/i.test(sp.syllabusPdfUrl) && /\.pdf(\?|$)/i.test(sp.syllabusPdfUrl)) {
      urls.add(sp.syllabusPdfUrl);
    }
    for (const res of sp.resources ?? []) {
      if (res.url && /^(\/|https?:\/\/)/i.test(res.url) && /\.pdf(\?|$)/i.test(res.url)) {
        urls.add(res.url);
      }
    }
  }
  return Array.from(urls);
}

/**
 * Warms the complete offline study pack:
 * 1) JSON snapshot of all study notes, PYQs, quizzes (105 MCQs/module), attempts & syllabus
 * 2) All 18 generated year-based PYQ Question Paper PDFs in Cache Storage
 * 3) Any direct external/static PDF URLs referenced in spaces
 */
export async function warmAllOfflineStudyContent(
  workspace: WorkspaceState,
  onProgress?: (done: number, total: number) => void
): Promise<OfflinePackStatus> {
  const papers = createBput5thSemYearPapers();
  const totalSteps = papers.length + 1;
  onProgress?.(0, totalSteps);

  await syncOfflineStudySnapshot(workspace);
  onProgress?.(1, totalSteps);

  let completed = 1;
  // Cache PDFs gently one-by-one yielding to the event loop so UI stays snappy on mobile
  for (const paper of papers) {
    await cacheQuestionPaperPdf(paper);
    completed += 1;
    onProgress?.(completed, totalSteps);
    await new Promise((r) => setTimeout(r, 15));
  }

  // Ask SW to warm any direct .pdf URLs referenced in spaces
  const extraPdfUrls = collectExternalPdfUrls(workspace);
  if (extraPdfUrls.length > 0 && typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
    try {
      navigator.serviceWorker.controller.postMessage({
        type: 'WARM_PDF_URLS',
        urls: extraPdfUrls,
      });
    } catch {
      // Ignore
    }
  }

  return getOfflinePackStatus(workspace);
}

export async function getOfflinePackStatus(workspace?: WorkspaceState): Promise<OfflinePackStatus> {
  const totalPdfs = createBput5thSemYearPapers().length;
  if (typeof caches === 'undefined') {
    return {
      supported: false,
      ready: false,
      cachedPdfs: 0,
      totalPdfs,
      cachedNotes: 0,
      cachedPyqs: 0,
      cachedQuizQuestions: 0,
      cachedAssets: 0,
      snapshotBytes: 0,
      cachedAt: null,
    };
  }

  try {
    const cacheNames = await caches.keys();
    const assetsCacheName = cacheNames.find((k) => k.startsWith('examguid-assets-'));
    const [pdfKeys, assetsKeys, snapshotRes] = await Promise.all([
      caches.open(PDF_OFFLINE_CACHE_NAME).then((c) => c.keys()),
      assetsCacheName ? caches.open(assetsCacheName).then((c) => c.keys()) : Promise.resolve([]),
      caches.open(STUDY_DATA_CACHE_NAME).then((c) => c.match(STUDY_SNAPSHOT_URL)),
    ]);

    const cachedPdfs = pdfKeys.length;
    const cachedAssets = assetsKeys.length;
    const cachedNotes = Number(snapshotRes?.headers.get('X-Offline-Notes') || 0);
    const cachedPyqs = Number(snapshotRes?.headers.get('X-Offline-Pyqs') || 0);
    const cachedQuizQuestions = Number(snapshotRes?.headers.get('X-Offline-Quiz-Qs') || 0);
    const snapshotBytes = Number(snapshotRes?.headers.get('X-Offline-Bytes') || 0);
    const cachedAt = snapshotRes?.headers.get('X-Offline-Cached-At') || null;

    // Live fallback counts if snapshot metadata missing
    const fallbackNotes = workspace
      ? workspace.notes.length + workspace.spaces.reduce((s, sp) => s + (sp.fullNotes?.length ?? 0), 0)
      : 0;

    return {
      supported: true,
      ready: Boolean(snapshotRes) && cachedPdfs >= totalPdfs,
      cachedPdfs,
      totalPdfs,
      cachedNotes: cachedNotes || fallbackNotes,
      cachedPyqs,
      cachedQuizQuestions,
      cachedAssets,
      snapshotBytes,
      cachedAt,
    };
  } catch {
    return {
      supported: true,
      ready: false,
      cachedPdfs: 0,
      totalPdfs,
      cachedNotes: 0,
      cachedPyqs: 0,
      cachedQuizQuestions: 0,
      cachedAssets: 0,
      snapshotBytes: 0,
      cachedAt: null,
    };
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
