import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(body: unknown): unknown;
  setHeader?(name: string, value: string): unknown;
}

class MissingApiKeyError extends Error {
  constructor() {
    super('No Gemini API key found. Click "API Key" in the top bar to enter your own key, or try the offline sample decks.');
    this.name = 'MissingApiKeyError';
  }
}

export function getConfiguredApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.API_KEY || undefined;
}

function extractRequestApiKey(req?: ApiRequest): string | undefined {
  const raw = req?.headers?.['x-gemini-api-key'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed || getConfiguredApiKey();
}

function createAiClient(req?: ApiRequest): GoogleGenAI {
  const apiKey = extractRequestApiKey(req);
  if (!apiKey) {
    throw new MissingApiKeyError();
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const FAST_PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const SECONDARY_MODEL = 'gemini-4-hydrogen';

function resolveLanguageName(lang?: string): string {
  if (lang === 'id') return 'Bahasa Indonesia';
  if (lang === 'zh') return 'Simplified Chinese (简体中文)';
  return 'English';
}

function isTransientError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = (err as { message?: string }).message || '';
  const status = (err as { status?: number }).status;
  return (
    status === 429 ||
    status === 503 ||
    /429|503|RESOURCE_EXHAUSTED|UNAVAILABLE|rate limit|high demand|timed out/i.test(msg)
  );
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = (err as { message?: string }).message || '';
  const status = (err as { status?: number }).status;
  return status === 429 || /429|RESOURCE_EXHAUSTED|rate limit/i.test(msg);
}

function extractReadableErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Unexpected server error');
  const jsonStart = raw.indexOf('{');
  const jsonEnd = raw.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as {
        error?: { message?: string; code?: number };
      };
      if (parsed?.error?.message) {
        return parsed.error.message;
      }
    } catch {
      // not valid JSON
    }
  }
  return raw;
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: unknown;
  },
  primaryTimeoutMs = 26000
) {
  const baseConfig: Record<string, unknown> = {};
  if (params.systemInstruction) baseConfig.systemInstruction = params.systemInstruction;
  if (params.responseMimeType) baseConfig.responseMimeType = params.responseMimeType;
  if (params.responseSchema) baseConfig.responseSchema = params.responseSchema;

  const callModel = (model: string, thinkingLevel: ThinkingLevel, timeoutMs: number) =>
    withTimeout(
      ai.models.generateContent({
        model,
        contents: params.contents as never,
        config: {
          ...baseConfig,
          thinkingConfig: { thinkingLevel },
        } as never,
      }),
      timeoutMs,
      model
    );

  try {
    return await callModel(FAST_PRIMARY_MODEL, ThinkingLevel.LOW, primaryTimeoutMs);
  } catch (err) {
    if (!isTransientError(err)) {
      throw err;
    }
    try {
      return await callModel(SECONDARY_MODEL, ThinkingLevel.LOW, 28000);
    } catch (secondErr) {
      if (!isTransientError(secondErr)) {
        throw secondErr;
      }
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return await callModel(FAST_PRIMARY_MODEL, ThinkingLevel.MINIMAL, 22000);
    }
  }
}

function handleApiError(res: ApiResponse, err: unknown) {
  if (err instanceof MissingApiKeyError) {
    return res.status(503).json({ error: err.message });
  }
  console.error('Gemini API error:', err);
  if (isRateLimitError(err)) {
    return res.status(429).json({
      error: 'Rate limit hit—please wait a few seconds and try again.',
      retryAfterSeconds: 3,
      code: 429,
    });
  }
  const rawMsg = err instanceof Error ? err.message : String(err || '');
  const readable = extractReadableErrorMessage(err);
  if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(`${rawMsg} ${readable}`)) {
    return res.status(401).json({
      error: 'Invalid Gemini API key. Check your key in the top-right "API Key" button.',
    });
  }
  if (/high demand|UNAVAILABLE|503|timed out/i.test(`${rawMsg} ${readable}`)) {
    return res.status(503).json({
      error: 'AI servers are temporarily busy. Please try again in a few seconds.',
    });
  }
  return res.status(502).json({ error: readable });
}

function parseJsonBody<T>(req: ApiRequest): T {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as T;
    } catch {
      return {} as T;
    }
  }
  return (req.body ?? {}) as T;
}

function requirePost(req: ApiRequest, res: ApiResponse): boolean {
  if (req.method === 'OPTIONS') {
    res.status(200).json({ ok: true });
    return false;
  }
  if (req.method && req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return false;
  }
  return true;
}

const VALID_STYLES = new Set(['Hands-On', 'Visual', 'Analogy', 'Exam Drill']);

function normalizeQuizQuestion(raw: Record<string, unknown>, fallbackId: string) {
  const rawOptions = Array.isArray(raw.options)
    ? raw.options.map((o) => String(o ?? '').trim()).filter(Boolean)
    : [];
  while (rawOptions.length < 4) {
    rawOptions.push(`Option ${rawOptions.length + 1}`);
  }
  const options = rawOptions.slice(0, 4);
  const parsedIdx = Number(raw.correctIndex);
  const correctIndex =
    Number.isInteger(parsedIdx) && parsedIdx >= 0 && parsedIdx < options.length ? parsedIdx : 0;

  const trapExplanation = String(raw.trapExplanation || 'Review the visual overview above.').trim();
  const rawOptExp = Array.isArray(raw.optionExplanations)
    ? raw.optionExplanations.map((e) => String(e ?? '').trim())
    : [];
  const optionExplanations = options.map((opt, idx) => {
    if (rawOptExp[idx]) return rawOptExp[idx];
    if (idx === correctIndex) return trapExplanation;
    return `"${opt}" does not satisfy the core principle here. ${trapExplanation}`;
  });

  return {
    id: String(raw.id || fallbackId).trim() || fallbackId,
    question: String(raw.question || 'Check your understanding of this concept.').trim(),
    options,
    correctIndex,
    optionExplanations,
    trapExplanation,
  };
}

function normalizeStep(raw: Record<string, unknown>, fallbackId: string) {
  const rawStyle = String(raw.style ?? 'Visual');
  const style = VALID_STYLES.has(rawStyle) ? rawStyle : 'Visual';
  const id = String(raw.id || fallbackId).trim() || fallbackId;

  const rawQuiz = Array.isArray(raw.quiz) ? raw.quiz : [];
  const normalizedQuiz = rawQuiz
    .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
    .map((q, idx) => normalizeQuizQuestion(q, `${id}-q${idx + 1}`));

  const rawCheck = (raw.check && typeof raw.check === 'object' ? raw.check : null) as Record<string, unknown> | null;
  const primaryCheck = rawCheck
    ? normalizeQuizQuestion(rawCheck, `${id}-q1`)
    : normalizedQuiz[0] ?? normalizeQuizQuestion({}, `${id}-q1`);

  const finalQuiz = normalizedQuiz.length > 0 ? normalizedQuiz.slice(0, 5) : [primaryCheck];

  return {
    id,
    kisiKisiTarget: String(raw.kisiKisiTarget || 'Core concept').trim(),
    sourceNoteSnippet: String(raw.sourceNoteSnippet || '').trim(),
    isExternalKnowledge: Boolean(raw.isExternalKnowledge),
    style,
    headline: String(raw.headline || 'Study Step').trim(),
    visualOverview: String(raw.visualOverview || '').trim(),
    body: String(raw.body || '').trim(),
    praktekAction: String(raw.praktekAction || '').trim(),
    check: primaryCheck,
    quiz: finalQuiz,
  };
}

function normalizeDeck(raw: Record<string, unknown>, fallbackSubject: string, language?: string) {
  const rawRounds = Array.isArray(raw.rounds) ? raw.rounds : [];
  const usedIds = new Set<string>();

  const rounds = rawRounds
    .map((r, rIdx) => {
      const roundObj = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
      const rawSteps = Array.isArray(roundObj.steps) ? roundObj.steps : [];
      const steps = rawSteps.map((s, sIdx) => {
        const stepObj = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>;
        const baseId = `r${rIdx + 1}-s${sIdx + 1}`;
        const normalized = normalizeStep(stepObj, baseId);
        let uniqueId = normalized.id;
        if (usedIds.has(uniqueId)) {
          uniqueId = `${baseId}-${usedIds.size + 1}`;
        }
        usedIds.add(uniqueId);
        return { ...normalized, id: uniqueId };
      });
      return {
        roundNumber: rIdx + 1,
        roundTitle: String(roundObj.roundTitle || `Round ${rIdx + 1}`).trim(),
        steps,
      };
    })
    .filter((r) => r.steps.length > 0);

  return {
    deckTitle: String(raw.deckTitle || 'Study Session').trim(),
    subjectCategory: String(raw.subjectCategory || fallbackSubject || 'General').trim(),
    detectedLanguage: language || String(raw.detectedLanguage || 'en').trim(),
    rounds,
  };
}

const quizQuestionSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    correctIndex: { type: Type.INTEGER },
    optionExplanations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    trapExplanation: { type: Type.STRING },
  },
  required: ['question', 'options', 'correctIndex', 'optionExplanations', 'trapExplanation'],
};

const stepSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    kisiKisiTarget: { type: Type.STRING },
    sourceNoteSnippet: { type: Type.STRING },
    isExternalKnowledge: { type: Type.BOOLEAN },
    style: { type: Type.STRING },
    headline: { type: Type.STRING },
    visualOverview: { type: Type.STRING },
    body: { type: Type.STRING },
    praktekAction: { type: Type.STRING },
    check: quizQuestionSchema,
    quiz: {
      type: Type.ARRAY,
      items: quizQuestionSchema,
    },
  },
  required: [
    'id',
    'kisiKisiTarget',
    'sourceNoteSnippet',
    'isExternalKnowledge',
    'style',
    'headline',
    'visualOverview',
    'body',
    'praktekAction',
    'check',
    'quiz',
  ],
};

const deckSchema = {
  type: Type.OBJECT,
  properties: {
    deckTitle: { type: Type.STRING },
    subjectCategory: { type: Type.STRING },
    detectedLanguage: { type: Type.STRING },
    rounds: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          roundNumber: { type: Type.INTEGER },
          roundTitle: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: stepSchema,
          },
        },
        required: ['roundNumber', 'roundTitle', 'steps'],
      },
    },
  },
  required: ['deckTitle', 'subjectCategory', 'detectedLanguage', 'rounds'],
};

const teacherPackSchema = {
  type: Type.OBJECT,
  properties: {
    bahanMateri: { type: Type.STRING },
    learningObjectives: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    quizIdeas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: ['question', 'options', 'correctIndex', 'explanation'],
      },
    },
    assignmentPrompt: { type: Type.STRING },
  },
  required: ['bahanMateri', 'learningObjectives', 'quizIdeas', 'assignmentPrompt'],
};

export function handleHealth(req: ApiRequest, res: ApiResponse) {
  return res.status(200).json({ ok: true, hasKey: Boolean(extractRequestApiKey(req)) });
}

export async function handleMediaExtract(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const { mimeType, base64Data, targetField, language } = parseJsonBody<{
      mimeType?: string;
      base64Data?: string;
      targetField?: 'kisi-kisi' | 'materi';
      language?: string;
    }>(req);

    if (!mimeType || !base64Data) {
      return res.status(400).json({ error: 'Missing uploaded file data.' });
    }
    if (base64Data.length > 5_800_000) {
      return res.status(413).json({
        error: 'Uploaded file is too large. Please use an image or PDF under 3 MB.',
      });
    }

    const ai = createAiClient(req);
    const targetLang = resolveLanguageName(language);
    const prompt =
      targetField === 'kisi-kisi'
        ? `Extract all exam blueprint / syllabus / kisi-kisi items from this document or image as a clean numbered or bulleted list in ${targetLang} (preserving technical terms). Output only the extracted text.`
        : `Extract all study notes, formulas, definitions, and key points from this image or PDF cleanly in ${targetLang} (preserving technical terms). Remove page numbers, headers, and slide footers. Output only the cleaned notes text.`;

    const response = await generateWithFallback(ai, {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
    });

    return res.status(200).json({ text: (response.text ?? '').trim() });
  } catch (err) {
    return handleApiError(res, err);
  }
}

export async function handleDeckGenerate(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const {
      learningStyleInput,
      preferredStyle,
      subjectCategory,
      subtopic,
      pacingMode,
      kisiKisi,
      materi,
      language,
    } = parseJsonBody<{
      learningStyleInput?: string;
      preferredStyle?: string;
      subjectCategory?: string;
      subtopic?: string;
      pacingMode?: 'sprint' | 'balanced' | 'deep';
      kisiKisi?: string;
      materi?: string;
      language?: string;
    }>(req);

    if (!subtopic?.trim() && !kisiKisi?.trim() && !materi?.trim()) {
      return res.status(400).json({ error: 'Please provide a topic, kisi-kisi, or study notes.' });
    }

    const targetLang = resolveLanguageName(language);
    const safeKisi = (kisiKisi || '').trim().slice(0, 4000);
    const safeMateri = (materi || '').trim().slice(0, 14000);

    const pacingInstruction =
      pacingMode === 'sprint'
        ? 'SPRINT MODE (10-15 min ADHD/Focus): Strictly 1 single idea per card. Keep `body` <= 45 words. Crisp, punchy, zero fluff. Create 2 rounds of 2 steps each (4 steps total).'
        : pacingMode === 'deep'
          ? 'DEEP DIVE MODE (45+ min): Include derivations, edge cases, formulas, and exam traps in `body` (75-110 words). Create 2 rounds of 3 steps each (6 steps total).'
          : 'BALANCED MODE (25 min): Core concept, bolded **key terms** and formulas, clear intuition (50-75 words). Create 2 rounds of 2-3 steps each (5 steps total).';

    const systemInstruction = `You are studium.ai, an adaptive syllabus-anchored curriculum architect for middle school, high school, and university students across all subjects.
CRITICAL RULES:
1. STRICT OUTPUT LANGUAGE: Write the ENTIRE JSON deck—including \`deckTitle\`, \`roundTitle\`, \`kisiKisiTarget\`, \`headline\`, \`visualOverview\`, \`body\`, \`praktekAction\`, \`check\`, AND every item in \`quiz\` (\`question\`, \`options\`, \`optionExplanations\`, \`trapExplanation\`)—strictly in ${targetLang}. Do NOT switch to another language even if the raw notes use mixed terms (keep only proper technical terms/formulas if needed). Set \`detectedLanguage\` to "${language || 'en'}".
2. 5-QUESTION QUIZ PER STEP: Every single step MUST include \`quiz\` with EXACTLY 5 distinct, high-quality multiple-choice questions testing that step's concept from different angles (recall, application, misconception trap, comparison, calculation/scenario). Also set \`check\` to match \`quiz[0]\`.
3. PER-OPTION WRONG-ANSWER EXPLANATIONS: For EVERY question in \`quiz\` and \`check\`, \`optionExplanations\` MUST be an array of 4 concise strings corresponding 1-to-1 with \`options[0..3]\`:
   - For the correct option (\`correctIndex\`), explain concisely why it is right.
   - For EACH incorrect option, explain specifically WHY that chosen option is wrong (the exact misconception behind choosing it) AND briefly contrast it with why the right answer works.
4. MATH FORMATTING: Wrap mathematical equations in \`body\`, \`praktekAction\`, and quiz fields using $...$ (inline) or $$...$$ (block) LaTeX notation. Do NOT use $ delimiters in \`headline\`, \`roundTitle\`, \`kisiKisiTarget\`, or \`visualOverview\` (use plain readable Unicode symbols there).
5. VISUAL OVERVIEW: Every step MUST include a crisp plain-text/ASCII comparison grid, flow diagram, or structured equation layout inside \`visualOverview\`.
6. SOURCE GROUNDING: If \`materi\` is provided, quote a brief matching excerpt in \`sourceNoteSnippet\` and set \`isExternalKnowledge: false\`. Otherwise set \`sourceNoteSnippet\` to a short curriculum note and \`isExternalKnowledge: true\`.
7. STYLE: Tailor \`body\` and \`praktekAction\` to ${preferredStyle || 'Visual'} ("${learningStyleInput || ''}"). \`style\` MUST be one of: "Hands-On", "Visual", "Analogy", "Exam Drill".
8. ${pacingInstruction}`;

    const userPrompt = `Target Output Language: ${targetLang}
Subject Category: ${subjectCategory || 'General'}
Subtopic: ${subtopic || 'Core Concepts'}
Preferred Style: ${preferredStyle || 'Visual'} (User note: "${learningStyleInput || 'Clear visual examples'}")
Pacing Mode: ${pacingMode || 'balanced'}

Kisi-Kisi / Learning Outcomes:
${safeKisi || '(None provided — infer key syllabus learning outcomes from the subtopic.)'}

Materi / Student Notes:
${safeMateri || '(None provided — generate accurate foundational material directly from the subtopic and kisi-kisi, marking isExternalKnowledge: true.)'}`;

    const ai = createAiClient(req);
    const response = await generateWithFallback(
      ai,
      {
        contents: userPrompt,
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: deckSchema,
      },
      28000
    );

    const rawJson = (response.text ?? '').trim();
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const normalizedDeck = normalizeDeck(parsed, subjectCategory || 'General', language);
    if (normalizedDeck.rounds.length === 0) {
      return res.status(502).json({ error: 'Generated deck was empty. Please try again.' });
    }
    return res.status(200).json({ deck: normalizedDeck });
  } catch (err) {
    return handleApiError(res, err);
  }
}

export async function handleTeacherGenerate(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const { subject, gradeLevel, topic, language } = parseJsonBody<{
      subject?: string;
      gradeLevel?: string;
      topic?: string;
      language?: string;
    }>(req);

    if (!subject?.trim() || !topic?.trim()) {
      return res.status(400).json({ error: 'Please provide both subject and topic/syllabus.' });
    }

    const targetLang = resolveLanguageName(language);
    const systemInstruction = `You are studium.ai's Teacher Studio assistant helping educators prepare structured classroom materials.
CRITICAL RULES:
1. STRICT OUTPUT LANGUAGE: Write the ENTIRE output strictly in ${targetLang}.
2. \`bahanMateri\`: Structured, ready-to-teach handout with clear headings, **bolded key concepts**, real-world examples, and formulas wrapped in $...$ or $$...$$ LaTeX where appropriate (250-400 words).
3. \`learningObjectives\`: 3 to 5 clear, measurable syllabus objectives (kisi-kisi bullets).
4. \`quizIdeas\`: 5 ready-to-use multiple-choice quiz questions with 4 options each, \`correctIndex\` (0-3), and a clear \`explanation\`.
5. \`assignmentPrompt\`: A concise, student-facing study prompt summarizing what students must master and check.`;

    const userPrompt = `Output Language: ${targetLang}
Subject: ${subject.trim()}
Grade Level: ${gradeLevel?.trim() || 'High School / General'}
Topic & Syllabus (Kisi-Kisi): ${topic.trim()}`;

    const ai = createAiClient(req);
    const response = await generateWithFallback(
      ai,
      {
        contents: userPrompt,
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: teacherPackSchema,
      },
      25000
    );

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      bahanMateri?: string;
      learningObjectives?: string[];
      quizIdeas?: Array<{
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
      }>;
      assignmentPrompt?: string;
    };

    const quizIdeas = (parsed.quizIdeas ?? []).slice(0, 6).map((q) => {
      const opts = (q.options ?? []).map((o) => String(o)).slice(0, 4);
      while (opts.length < 4) opts.push(`Option ${opts.length + 1}`);
      const cIdx = Number.isInteger(Number(q.correctIndex)) ? Number(q.correctIndex) : 0;
      return {
        question: String(q.question || '').trim(),
        options: opts,
        correctIndex: cIdx >= 0 && cIdx < 4 ? cIdx : 0,
        explanation: String(q.explanation || '').trim(),
      };
    });

    return res.status(200).json({
      bahanMateri: String(parsed.bahanMateri || '').trim(),
      learningObjectives: (parsed.learningObjectives ?? []).map((o) => String(o).trim()).filter(Boolean),
      quizIdeas,
      assignmentPrompt: String(parsed.assignmentPrompt || '').trim(),
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}

export async function handleStepImage(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const { headline, kisiKisiTarget, visualOverview, subjectCategory, language } = parseJsonBody<{
      headline?: string;
      kisiKisiTarget?: string;
      visualOverview?: string;
      subjectCategory?: string;
      language?: string;
    }>(req);

    if (!headline && !kisiKisiTarget) {
      return res.status(400).json({ error: 'Missing step details for visual generation.' });
    }

    const targetLang = resolveLanguageName(language);
    const ai = createAiClient(req);
    const prompt = `Create a clean, high-contrast educational SVG diagram (width="800" height="450" viewBox="0 0 800 450") explaining this study step visually for a student.
Output Language for ALL SVG Labels: ${targetLang}
Subject: ${subjectCategory || 'General'}
Headline: ${headline || ''}
Learning Target: ${kisiKisiTarget || ''}
Mental Model: ${(visualOverview || '').slice(0, 800)}

Design requirements:
- Return ONLY raw valid <svg ...>...</svg> markup with NO markdown fences and NO explanation text.
- Write all text labels inside the diagram in ${targetLang}.
- Dark slate background (#0C0D10) with crisp light cards (#14161B), hairline borders (#242832), clean white text (#F2F4F7), cobalt blue accents (#2563EB), and emerald highlights (#16A34A).
- Draw real geometric diagrams, labeled arrows, axes/curves (for math/physics/econ), or structured cells/components (for biology/chemistry/cs) with clear readable font-family="sans-serif" labels.
- No <script>, no external URLs, no event attributes.`;

    const response = await generateWithFallback(ai, {
      contents: prompt,
    });

    let svg = (response.text ?? '').trim();
    const svgStart = svg.indexOf('<svg');
    const svgEnd = svg.lastIndexOf('</svg>');
    if (svgStart === -1 || svgEnd === -1) {
      return res.status(502).json({ error: 'Could not generate a valid visual diagram.' });
    }
    svg = svg.slice(svgStart, svgEnd + 6);
    svg = svg
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
      .replace(/javascript:/gi, '');

    const encoded = Buffer.from(svg, 'utf-8').toString('base64');
    return res.status(200).json({ imageUrl: `data:image/svg+xml;base64,${encoded}` });
  } catch (err) {
    return handleApiError(res, err);
  }
}

export async function handleStepTransform(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const { step, action, targetStyle, language } = parseJsonBody<{
      step: Record<string, unknown>;
      action: 'switch_style' | 'split' | 'shorten';
      targetStyle?: string;
      detectedLanguage?: string;
      language?: string;
    }>(req);

    if (!step || !action) {
      return res.status(400).json({ error: 'Missing step or transform action.' });
    }

    const targetLang = resolveLanguageName(language);
    const ai = createAiClient(req);

    if (action === 'split') {
      const response = await generateWithFallback(ai, {
        contents: `Split this single study step into 2 smaller micro-steps that progressively cover the same concept and kisi-kisi target. Write ALL text strictly in ${targetLang}. Preserve sourceNoteSnippet and isExternalKnowledge. Each micro-step must have its own visualOverview, body (<= 45 words), praktekAction, check, and 5-question \`quiz\` with per-option \`optionExplanations\`.\n\nStep JSON:\n${JSON.stringify(step)}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: stepSchema,
            },
          },
          required: ['steps'],
        },
      });
      const parsed = JSON.parse((response.text ?? '{"steps":[]}').trim()) as {
        steps?: Array<Record<string, unknown>>;
      };
      const baseId = String(step.id || 'step');
      const steps = (parsed.steps ?? []).map((s, idx) =>
        normalizeStep(s, `${baseId}-split-${idx + 1}`)
      );
      return res.status(200).json({ steps });
    }

    const instruction =
      action === 'shorten'
        ? `Rewrite this study step's \`body\` into exactly 2 crisp, high-signal bullet points (using "• " prefix) and tighten \`visualOverview\`. Write strictly in ${targetLang} and preserve the check, quiz, and source fields.`
        : `Rewrite this study step into the "${targetStyle || 'Analogy'}" learning style ("Hands-On", "Visual", "Analogy", or "Exam Drill"). Update \`style\`, \`headline\`, \`visualOverview\`, \`body\`, and \`praktekAction\` to genuinely teach the same \`kisiKisiTarget\` in that style. Write strictly in ${targetLang} and preserve the check, quiz, and source fields.`;

    const response = await generateWithFallback(ai, {
      contents: `${instruction}\n\nStep JSON:\n${JSON.stringify(step)}`,
      responseMimeType: 'application/json',
      responseSchema: stepSchema,
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
    return res.status(200).json({ step: normalizeStep(parsed, String(step.id || 'step')) });
  } catch (err) {
    return handleApiError(res, err);
  }
}

export async function handleTutor(req: ApiRequest, res: ApiResponse) {
  if (!requirePost(req, res)) return;
  try {
    const {
      step,
      kisiKisiTarget,
      pacingMode,
      learningStyle,
      latestWrongAnswer,
      trigger,
      userMessage,
      expand,
      history,
      language,
    } = parseJsonBody<{
      step: Record<string, unknown>;
      kisiKisiTarget: string;
      pacingMode: string;
      learningStyle: string;
      latestWrongAnswer: string | null;
      trigger?: string;
      userMessage: string;
      expand?: boolean;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      language?: string;
    }>(req);

    const targetLang = resolveLanguageName(language);
    const ai = createAiClient(req);
    const lengthRule = expand
      ? 'Provide a thorough, clear explanation (up to 250 words) with step-by-step reasoning.'
      : 'Keep your reply concise and focused: STRICTLY under 130 words.';

    const systemInstruction = `You are studium.ai's embedded Side AI Tutor.
Context:
- Target Response Language: ${targetLang} (MUST reply strictly in ${targetLang})
- Kisi-Kisi Target: ${kisiKisiTarget}
- Pacing Mode: ${pacingMode}
- Student Learning Style: ${learningStyle}
- Student's Latest Wrong Answer: ${latestWrongAnswer ? `"${latestWrongAnswer}"` : 'None yet'}
- Current Step JSON: ${JSON.stringify(step)}

Rules:
1. STRICT LANGUAGE: Reply strictly in ${targetLang} regardless of the step's original language.
2. ${lengthRule}
3. Be direct, concrete, and never condescending. If the student missed a quiz option, pinpoint the exact misconception behind "${latestWrongAnswer || 'their choice'}" and explain why the right answer works.
4. If asked for a "1-Question Check", give ONE crisp practice question with a bracketed answer key at the bottom.`;

    const conversationContext = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
      .join('\n');

    const prompt = `${conversationContext ? `Recent conversation:\n${conversationContext}\n\n` : ''}${trigger ? `[Quick Trigger: ${trigger}] ` : ''}${userMessage}`;

    const response = await generateWithFallback(ai, {
      contents: prompt,
      systemInstruction,
    });

    return res.status(200).json({ reply: (response.text ?? '').trim() });
  } catch (err) {
    return handleApiError(res, err);
  }
}
