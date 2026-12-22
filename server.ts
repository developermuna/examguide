import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getAiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 403,
      message: 'The AI tutor key is unavailable or invalid. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'AI usage limit reached right now. Please wait a moment and try again.',
    };
  }
  if (/NOT_FOUND|404/i.test(raw)) {
    return {
      status: 404,
      message: 'The selected AI model is currently unavailable. Please retry in a moment.',
    };
  }
  return {
    status: 500,
    message: raw.length > 220 ? `${raw.slice(0, 220)}…` : raw || 'Unable to reach AI tutor service.',
  };
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1].trim()) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

// Lightweight file-backed collaboration store so multi-tab / multi-session demos share live updates.
const COLLAB_DIR = path.resolve(__dirname, 'data');
const COLLAB_FILE = path.resolve(COLLAB_DIR, 'collab-store.json');

interface CollabEnvelope {
  updatedAt: number;
  spaces?: unknown[];
  conversations?: unknown[];
  messages?: Record<string, unknown[]>;
  typing?: Record<string, { name: string; at: number }>;
}

function readCollabStore(): CollabEnvelope {
  try {
    if (fs.existsSync(COLLAB_FILE)) {
      const content = fs.readFileSync(COLLAB_FILE, 'utf-8');
      const parsed = JSON.parse(content) as CollabEnvelope;
      return {
        updatedAt: parsed.updatedAt || Date.now(),
        spaces: Array.isArray(parsed.spaces) ? parsed.spaces : undefined,
        conversations: Array.isArray(parsed.conversations) ? parsed.conversations : undefined,
        messages: parsed.messages && typeof parsed.messages === 'object' ? parsed.messages : {},
        typing: parsed.typing && typeof parsed.typing === 'object' ? parsed.typing : {},
      };
    }
  } catch {
    // Fallback to clean empty envelope
  }
  return { updatedAt: Date.now(), messages: {}, typing: {} };
}

function writeCollabStore(store: CollabEnvelope): void {
  try {
    if (!fs.existsSync(COLLAB_DIR)) {
      fs.mkdirSync(COLLAB_DIR, { recursive: true });
    }
    const serialized = JSON.stringify(store);
    // Cap persisted store at 6 MB to prevent disk/memory exhaustion
    if (Buffer.byteLength(serialized, 'utf-8') > 6 * 1024 * 1024) {
      return;
    }
    const tmpFile = `${COLLAB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, serialized, 'utf-8');
    fs.renameSync(tmpFile, COLLAB_FILE);
  } catch {
    // Ignore disk errors in read-only environments
  }
}

// Lightweight in-memory sliding-window rate limiter with bounded cleanup
function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, number[]>();
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
  }, Math.max(windowMs, 60_000));
  cleanupTimer.unref?.();

  return (req: Request, res: Response, next: express.NextFunction) => {
    const rawIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;
    const list = (buckets.get(rawIp) ?? []).filter((t) => t > cutoff);
    if (list.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests in a short window. Please wait a moment and try again.',
      });
      return;
    }
    list.push(now);
    buckets.set(rawIp, list);
    next();
  };
}

const aiRateLimit = createRateLimiter(30, 60_000);
const collabRateLimit = createRateLimiter(120, 60_000);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Baseline production security headers (iframe-safe — no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.json({ limit: '16mb' }));
app.use('/api/ai', aiRateLimit);
app.use('/api/collab', collabRateLimit);

// Lightweight health check for load balancers & uptime monitors
app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    uptimeSec: Math.round(process.uptime()),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

// AI Provider status (never returns API key values)
app.get('/api/ai/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    defaultModel: 'gemini-helium',
  });
});

// Streaming AI Tutor Chat via Interactions API
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini tutor provider is not configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets to enable live replies.',
    });
    return;
  }

  const body = req.body as {
    messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
    attachments?: Array<{
      kind?: 'image' | 'pdf';
      mimeType?: string;
      name?: string;
      data?: string;
    }>;
    examTrack?: string;
    contextText?: string;
    provider?: string;
  };

  if (body.provider === 'openai') {
    res.status(501).json({
      error: 'OpenAI provider is not configured in this workspace. Switch the tutor provider back to Gemini to continue.',
    });
    return;
  }

  const ALLOWED_IMAGE_MIMES = new Set([
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif',
    'image/bmp',
  ]);
  const MAX_ATTACHMENT_COUNT = 4;
  const MAX_BASE64_CHARS = 11 * 1024 * 1024; // ~8 MB binary

  type MultimodalBlock =
    | { type: 'text'; text: string }
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'document'; mime_type: string; data: string };

  const rawAttachments = Array.isArray(body.attachments)
    ? body.attachments.slice(0, MAX_ATTACHMENT_COUNT)
    : [];
  const attachmentBlocks: MultimodalBlock[] = [];

  for (const att of rawAttachments) {
    const rawMime = String(att?.mimeType || '').trim().toLowerCase();
    const rawData = typeof att?.data === 'string' ? att.data.trim() : '';
    const cleanedData = rawData.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
    if (!cleanedData || cleanedData.length > MAX_BASE64_CHARS) {
      res.status(400).json({
        error: `Attachment "${String(att?.name || 'file').slice(0, 60)}" is empty or exceeds the 8 MB limit.`,
      });
      return;
    }
    if (rawMime === 'application/pdf') {
      attachmentBlocks.push({
        type: 'document',
        mime_type: 'application/pdf',
        data: cleanedData,
      });
    } else if (ALLOWED_IMAGE_MIMES.has(rawMime)) {
      attachmentBlocks.push({
        type: 'image',
        mime_type: rawMime,
        data: cleanedData,
      });
    } else {
      res.status(400).json({
        error: `Unsupported file type "${rawMime || 'unknown'}". Upload a PNG, JPEG, WebP, GIF image or a PDF.`,
      });
      return;
    }
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0 && attachmentBlocks.length === 0) {
    res.status(400).json({ error: 'Please enter a study question or attach an image/PDF to start.' });
    return;
  }

  const trimmedHistory = messages.slice(-16).map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 6000),
  }));

  if (trimmedHistory.length === 0) {
    trimmedHistory.push({
      role: 'user',
      content: 'Please analyze the attached file(s) and explain clearly for exam preparation.',
    });
  }

  const systemInstruction = [
    'You are examguid Tutor, a crisp, rigorous, student-friendly exam preparation tutor.',
    `Target exam track: ${String(body.examTrack || 'General Exam Preparation').slice(0, 120)}.`,
    'Structure answers clearly with short headings, bullet points, formulas, or step-by-step worked derivations.',
    'When the student attaches an image or PDF (question paper, handwritten notes, diagram, or textbook page), read it carefully, transcribe key equations or questions accurately, and explain step-by-step.',
    'Prefer accuracy and conciseness. When referencing syllabus rules, exam weightage, or historical facts, remind the student to verify exact admission-batch codes against their official syllabus.',
    'Use clean Markdown (headings, tables, fenced code blocks where useful).',
    body.contextText
      ? `\nActive study context provided by the student:\n${String(body.contextText).slice(0, 4000)}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  let lastUserIdx = -1;
  for (let i = trimmedHistory.length - 1; i >= 0; i -= 1) {
    if (trimmedHistory[i].role === 'user') {
      lastUserIdx = i;
      break;
    }
  }

  const inputBlocks: Array<{
    type: 'model_output' | 'user_input';
    content: MultimodalBlock[];
  }> = trimmedHistory.map((m, idx) => {
    if (m.role === 'assistant') {
      return {
        type: 'model_output',
        content: [{ type: 'text', text: m.content }],
      };
    }
    const content: MultimodalBlock[] = [];
    if (idx === lastUserIdx && attachmentBlocks.length > 0) {
      content.push(...attachmentBlocks);
    }
    const textValue =
      m.content.trim() ||
      (idx === lastUserIdx && attachmentBlocks.length > 0
        ? 'Please analyze the attached file(s) and explain clearly for exam preparation.'
        : '');
    if (textValue) {
      content.push({ type: 'text', text: textValue });
    }
    return {
      type: 'user_input',
      content,
    };
  });

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  try {
    const stream = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (clientClosed || res.writableEnded) break;
      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
      }
    }

    if (!clientClosed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (err) {
    if (!clientClosed && !res.writableEnded) {
      const { message } = getAiErrorMessage(err);
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

// Syllabus extraction from subject name, pasted text, or PDF
app.post('/api/ai/syllabus/extract', async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini provider is not configured. Check Settings > Secrets to extract syllabi with AI, or enter topics manually below.',
    });
    return;
  }

  const body = req.body as {
    subjectName?: string;
    examTrack?: string;
    rawText?: string;
    pdfBase64?: string;
    pdfName?: string;
  };

  const subjectName = String(body.subjectName || '').trim().slice(0, 140);
  const examTrack = String(body.examTrack || 'BPUT 5th-Sem CSE').trim().slice(0, 120);
  const rawText = String(body.rawText || '').trim().slice(0, 24000);
  const pdfBase64 = typeof body.pdfBase64 === 'string'
    ? body.pdfBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '')
    : '';

  if (pdfBase64.length > 11 * 1024 * 1024) {
    res.status(400).json({
      error: 'The uploaded PDF exceeds the 8 MB limit. Please upload a smaller PDF.',
    });
    return;
  }

  if (!subjectName && !rawText && !pdfBase64) {
    res.status(400).json({
      error: 'Provide a subject name, syllabus text, or a readable syllabus PDF.',
    });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      detectedSubject: { type: 'string' },
      courseCode: { type: 'string' },
      readable: { type: 'boolean' },
      unreadableReason: { type: 'string' },
      modules: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            topics: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  priority: { type: 'string' },
                  estimatedHours: { type: 'number' },
                },
                required: ['title', 'priority', 'estimatedHours'],
              },
            },
          },
          required: ['title', 'summary', 'topics'],
        },
      },
    },
    required: ['detectedSubject', 'readable', 'modules'],
  };

  const prompt = [
    `Extract a clean exam syllabus structure for "${subjectName || body.pdfName || 'uploaded syllabus'}" under "${examTrack}".`,
    'If the attached PDF or text is blank, corrupted, password-protected, or completely unreadable as a syllabus, set readable=false and give a concise unreadableReason.',
    'Otherwise set readable=true and organize 4 to 6 modules, each with 3 to 5 specific topics. priority must be "high", "medium", or "low". estimatedHours should be a realistic number between 0.5 and 4.',
    rawText ? `\nPasted syllabus text:\n${rawText}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const input: Array<
    | { type: 'text'; text: string }
    | { type: 'document'; mime_type: string; data: string }
  > = [];

  if (pdfBase64) {
    input.push({
      type: 'document',
      mime_type: 'application/pdf',
      data: pdfBase64,
    });
  }
  input.push({ type: 'text', text: prompt });

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input,
      system_instruction: 'Return valid JSON strictly matching the schema. Do not invent fake university circular numbers.',
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    const parsed = safeJsonParse<{
      detectedSubject?: string;
      courseCode?: string;
      readable?: boolean;
      unreadableReason?: string;
      modules?: Array<{
        title: string;
        summary: string;
        topics: Array<{ title: string; priority: string; estimatedHours: number }>;
      }>;
    }>(interaction.output_text, { readable: false, modules: [] });

    if (parsed.readable === false || !parsed.modules || parsed.modules.length === 0) {
      res.status(422).json({
        error:
          parsed.unreadableReason ||
          'This file could not be read as a syllabus. Retry with a text-selectable PDF or enter the subject name manually.',
      });
      return;
    }

    res.json({
      detectedSubject: parsed.detectedSubject || subjectName || 'Imported Subject',
      courseCode: parsed.courseCode || '',
      modules: parsed.modules.map((m, mi) => ({
        id: `mod-${Date.now()}-${mi}`,
        title: m.title || `Module ${mi + 1}`,
        summary: m.summary || '',
        topics: (m.topics || []).map((t, ti) => ({
          id: `top-${Date.now()}-${mi}-${ti}`,
          title: t.title || `Topic ${ti + 1}`,
          priority: t.priority === 'high' || t.priority === 'low' ? t.priority : 'medium',
          estimatedHours: Number(t.estimatedHours) > 0 ? Number(t.estimatedHours) : 1.5,
          completed: false,
        })),
      })),
    });
  } catch (err) {
    const { status, message } = getAiErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// Generate full study pack from reviewed & edited syllabus modules
app.post('/api/ai/syllabus/generate', async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini provider is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate AI study packs.',
    });
    return;
  }

  const body = req.body as {
    subjectName?: string;
    examTrack?: string;
    modules?: Array<{ title: string; topics: Array<{ title: string; priority?: string }> }>;
  };

  const subjectName = String(body.subjectName || '').trim().slice(0, 140);
  const examTrack = String(body.examTrack || 'BPUT 5th-Sem CSE').trim().slice(0, 120);
  const modules = Array.isArray(body.modules) ? body.modules.slice(0, 8) : [];

  if (!subjectName || modules.length === 0) {
    res.status(400).json({ error: 'Add at least one module with topics before generating study material.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      fullNotesMarkdown: { type: 'string' },
      revisionPoints: { type: 'array', items: { type: 'string' } },
      workedProblems: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            question: { type: 'string' },
            steps: { type: 'array', items: { type: 'string' } },
            answer: { type: 'string' },
          },
          required: ['topic', 'question', 'steps', 'answer'],
        },
      },
      quiz: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            explanation: { type: 'string' },
            topic: { type: 'string' },
          },
          required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
        },
      },
      mockQuestions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            marks: { type: 'integer' },
            outline: { type: 'string' },
          },
          required: ['question', 'marks', 'outline'],
        },
      },
      youtubeLessons: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            searchQuery: { type: 'string' },
            topic: { type: 'string' },
          },
          required: ['title', 'searchQuery', 'topic'],
        },
      },
    },
    required: ['fullNotesMarkdown', 'revisionPoints', 'workedProblems', 'quiz', 'mockQuestions', 'youtubeLessons'],
  };

  const outline = modules
    .map(
      (m, i) =>
        `Module ${i + 1}: ${m.title}\n` +
        (m.topics || []).map((t) => `- ${t.title} [${t.priority || 'medium'}]`).join('\n')
    )
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        `Create a thorough exam study pack for "${subjectName}" (${examTrack}).`,
        'Generate:',
        '1. fullNotesMarkdown: Well-structured Markdown notes covering every module with concise definitions, formulas, and key comparisons.',
        '2. revisionPoints: 8 to 12 crisp, high-priority exam revision points.',
        '3. workedProblems: 3 worked problems with clear step-by-step derivations and final answers.',
        '4. quiz: 5 multiple-choice questions (4 options each, correctIndex 0-3, concise explanation).',
        '5. mockQuestions: 4 short/long exam mock questions with marks (e.g. 5 or 10) and brief marking outline.',
        '6. youtubeLessons: 4 relevant lesson search topics (provide descriptive title and searchQuery so we open safe YouTube search links).',
        `\nSyllabus outline:\n${outline}`,
      ].join('\n'),
      system_instruction: 'Return valid JSON strictly matching the schema. Mark conceptual clarity over fluff.',
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    const parsed = safeJsonParse<Record<string, unknown>>(interaction.output_text, {});
    if (!parsed.fullNotesMarkdown) {
      res.status(502).json({ error: 'The AI returned an incomplete study pack. Please try generating again.' });
      return;
    }

    const yt = Array.isArray(parsed.youtubeLessons) ? parsed.youtubeLessons : [];
    const safeYoutube = yt.map((item) => {
      const rec = item as { title?: string; searchQuery?: string; topic?: string };
      const q = String(rec.searchQuery || rec.title || subjectName).trim();
      return {
        title: String(rec.title || q),
        topic: String(rec.topic || subjectName),
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
      };
    });

    res.json({
      fullNotesMarkdown: String(parsed.fullNotesMarkdown || ''),
      revisionPoints: Array.isArray(parsed.revisionPoints) ? parsed.revisionPoints.map(String) : [],
      workedProblems: Array.isArray(parsed.workedProblems) ? parsed.workedProblems : [],
      quiz: Array.isArray(parsed.quiz) ? parsed.quiz : [],
      mockQuestions: Array.isArray(parsed.mockQuestions) ? parsed.mockQuestions : [],
      youtubeLessons: safeYoutube,
    });
  } catch (err) {
    const { status, message } = getAiErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// Generate fresh practice quiz for any subject/topic
app.post('/api/ai/practice/generate', async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini provider is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate custom quizzes.',
    });
    return;
  }

  const body = req.body as {
    subject?: string;
    topic?: string;
    difficulty?: string;
    count?: number;
  };

  const subject = String(body.subject || 'DBMS').trim().slice(0, 120);
  const topic = String(body.topic || 'Core concepts').trim().slice(0, 140);
  const difficulty = String(body.difficulty || 'medium').trim();
  const count = Math.min(Math.max(Number(body.count) || 5, 3), 10);

  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            explanation: { type: 'string' },
            topic: { type: 'string' },
          },
          required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
        },
      },
    },
    required: ['title', 'questions'],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Generate ${count} ${difficulty}-difficulty multiple-choice exam practice questions for "${subject}" focusing on "${topic}". Each question needs exactly 4 distinct options, zero-based correctIndex, and a crisp teaching explanation.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    const parsed = safeJsonParse<{ title?: string; questions?: unknown[] }>(interaction.output_text, {});
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      res.status(502).json({ error: 'Unable to generate quiz questions. Please try again.' });
      return;
    }

    res.json({
      title: parsed.title || `${subject} — ${topic}`,
      questions: parsed.questions,
    });
  } catch (err) {
    const { status, message } = getAiErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// Convert raw written notes into structured Markdown notes with title, headings, bullet points, and visual diagram
app.post('/api/ai/notes/structure', async (req: Request, res: Response) => {
  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini provider is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to structure notes with AI.',
    });
    return;
  }

  const body = req.body as {
    rawNotes?: string;
    title?: string;
    subject?: string;
    moduleLabel?: string;
    kind?: 'full' | 'priority';
  };

  const rawNotes = String(body.rawNotes || '').trim().slice(0, 20000);
  const hintTitle = String(body.title || '').trim().slice(0, 140);
  const subject = String(body.subject || 'General').trim().slice(0, 120);
  const moduleLabel = String(body.moduleLabel || 'Module I').trim().slice(0, 60);
  const kind = body.kind === 'priority' ? 'priority' : 'full';

  if (rawNotes.length < 10) {
    res.status(400).json({ error: 'Write at least a few sentences of rough notes to convert into a structured note.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      overview: { type: 'string' },
      sections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            heading: { type: 'string' },
            points: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['heading', 'points'],
        },
      },
      diagram: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          style: { type: 'string' },
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['label', 'detail'],
            },
          },
        },
        required: ['title', 'style', 'steps'],
      },
      examTip: { type: 'string' },
    },
    required: ['title', 'overview', 'sections', 'diagram', 'examTip'],
  };

  const prompt = [
    `Convert the student's raw handwritten/typed notes into clean, exam-ready structured notes for "${subject}" (${moduleLabel}).`,
    hintTitle ? `Suggested title: "${hintTitle}"` : 'Generate a crisp, descriptive title.',
    kind === 'priority'
      ? 'Focus on high-priority exam-night revision points, formulas, definitions, and memory hooks.'
      : 'Keep all important technical facts, definitions, formulas, and explanations while organizing clearly.',
    'Produce:',
    '1. title: Clear concise note title.',
    '2. overview: 1–2 sentence executive summary.',
    '3. sections: 2 to 5 structured sections, each with a sharp heading and 3 to 6 concise bullet points (use **bold** for key terms).',
    '4. diagram: A clean conceptual diagram representing the main process, architecture, hierarchy, or comparison. style must be one of "flow", "layers", "cycle", or "comparison". Provide 3 to 6 steps with short label (2–5 words) and crisp detail (6–14 words).',
    '5. examTip: One crisp exam-writing tip or common pitfall to avoid.',
    `\nRaw notes:\n${rawNotes}`,
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: 'Return valid JSON strictly matching the schema. Stay faithful to the student notes without inventing contradictory facts.',
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    interface StructuredNoteResponse {
      title?: string;
      overview?: string;
      sections?: Array<{ heading?: string; points?: string[] }>;
      diagram?: {
        title?: string;
        style?: string;
        steps?: Array<{ label?: string; detail?: string }>;
      };
      examTip?: string;
    }

    const parsed = safeJsonParse<StructuredNoteResponse>(interaction.output_text, {});
    const sections = Array.isArray(parsed.sections) ? parsed.sections.filter((s) => s?.heading) : [];
    if (!parsed.title || sections.length === 0) {
      res.status(502).json({ error: 'Could not structure those notes clearly. Try adding a bit more detail and retry.' });
      return;
    }

    const validStyles = new Set(['flow', 'layers', 'cycle', 'comparison']);
    const rawStyle = String(parsed.diagram?.style || 'flow').toLowerCase();
    const diagramStyle = validStyles.has(rawStyle) ? rawStyle : 'flow';
    const diagramSteps = Array.isArray(parsed.diagram?.steps)
      ? parsed.diagram!.steps
          .filter((st) => st?.label)
          .slice(0, 6)
          .map((st) => ({
            label: String(st.label).trim(),
            detail: String(st.detail || '').trim(),
          }))
      : [];

    const mdLines: string[] = [];
    mdLines.push(`# ${parsed.title.trim()}`);
    if (parsed.overview?.trim()) {
      mdLines.push('', parsed.overview.trim());
    }
    for (const sec of sections) {
      mdLines.push('', `## ${String(sec.heading).trim()}`);
      const pts = Array.isArray(sec.points) ? sec.points : [];
      for (const pt of pts) {
        if (String(pt).trim()) mdLines.push(`- ${String(pt).trim()}`);
      }
    }
    if (diagramSteps.length > 0) {
      const diagramPayload = {
        title: String(parsed.diagram?.title || `${parsed.title} — Concept Diagram`).trim(),
        style: diagramStyle,
        steps: diagramSteps,
      };
      mdLines.push(
        '',
        '## Concept Diagram',
        '',
        '```diagram',
        JSON.stringify(diagramPayload, null, 2),
        '```'
      );
    }
    if (parsed.examTip?.trim()) {
      mdLines.push('', `> **Exam Tip:** ${parsed.examTip.trim()}`);
    }

    res.json({
      title: String(parsed.title).trim(),
      markdown: mdLines.join('\n'),
      diagram: diagramSteps.length > 0
        ? {
            title: String(parsed.diagram?.title || `${parsed.title} — Concept Diagram`).trim(),
            style: diagramStyle,
            steps: diagramSteps,
          }
        : null,
    });
  } catch (err) {
    const { status, message } = getAiErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// Collaborative state sync endpoints (supports two browser tabs / sessions exchanging messages live)
app.get('/api/collab/state', (_req: Request, res: Response) => {
  res.json(readCollabStore());
});

app.post('/api/collab/sync', (req: Request, res: Response) => {
  const incoming = req.body as Partial<CollabEnvelope>;
  const current = readCollabStore();
  const merged: CollabEnvelope = {
    updatedAt: Date.now(),
    spaces: Array.isArray(incoming.spaces) ? incoming.spaces : current.spaces,
    conversations: Array.isArray(incoming.conversations) ? incoming.conversations : current.conversations,
    messages:
      incoming.messages && typeof incoming.messages === 'object'
        ? { ...current.messages, ...incoming.messages }
        : current.messages,
    typing:
      incoming.typing && typeof incoming.typing === 'object'
        ? { ...current.typing, ...incoming.typing }
        : current.typing,
  };
  writeCollabStore(merged);
  res.json({ ok: true, updatedAt: merged.updatedAt });
});

app.post('/api/collab/typing', (req: Request, res: Response) => {
  const { conversationId, name } = req.body as { conversationId?: string; name?: string };
  if (!conversationId) {
    res.status(400).json({ error: 'Missing conversationId' });
    return;
  }
  const current = readCollabStore();
  const typing = { ...(current.typing || {}) };
  if (name) {
    typing[conversationId] = { name: String(name).slice(0, 60), at: Date.now() };
  } else {
    delete typing[conversationId];
  }
  current.typing = typing;
  current.updatedAt = Date.now();
  writeCollabStore(current);
  res.json({ ok: true });
});

// Clean JSON 404 for unknown API paths (never return SPA HTML for /api/*)
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    // Long-term immutable cache for hashed JS/CSS chunks; always revalidate HTML & sw.js
    app.use(
      express.static(distDir, {
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('/sw.js') || normalized.endsWith('/index.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (normalized.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`examguid server running on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref?.();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start examguid server:', err);
  process.exit(1);
});
