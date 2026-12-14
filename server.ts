import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

class MissingApiKeyError extends Error {
  constructor() {
    super('AI service is unavailable because the server API key is not configured.');
    this.name = 'MissingApiKeyError';
  }
}

function getConfiguredApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.API_KEY || undefined;
}

function createAiClient(): GoogleGenAI {
  const apiKey = getConfiguredApiKey();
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

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = (err as { message?: string }).message || '';
  const status = (err as { status?: number }).status;
  return status === 429 || /429|RESOURCE_EXHAUSTED|rate limit/i.test(msg);
}

async function callWithBackoff<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      if (isRateLimitError(err) && attempt < maxRetries) {
        attempt++;
        const delayMs = 2000 * attempt;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
}

function handleApiError(res: Response, err: unknown) {
  if (err instanceof MissingApiKeyError) {
    console.warn('Gemini request skipped: GEMINI_API_KEY is not set on the server.');
    return res.status(503).json({
      error: `${err.message} You can still use the built-in offline sample decks.`,
    });
  }
  console.error('Gemini API error:', err);
  if (isRateLimitError(err)) {
    return res.status(429).json({
      error: 'Rate limit hit—please retry shortly.',
      retryAfterSeconds: 3,
      code: 429,
    });
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  return res.status(502).json({ error: message });
}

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
            items: {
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
                check: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    trapExplanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'trapExplanation'],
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
              ],
            },
          },
        },
        required: ['roundNumber', 'roundTitle', 'steps'],
      },
    },
  },
  required: ['deckTitle', 'subjectCategory', 'detectedLanguage', 'rounds'],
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
    check: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctIndex: { type: Type.INTEGER },
        trapExplanation: { type: Type.STRING },
      },
      required: ['question', 'options', 'correctIndex', 'trapExplanation'],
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
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasKey: Boolean(getConfiguredApiKey()) });
  });

  app.post('/api/media/extract', async (req: Request, res: Response) => {
    try {
      const { mimeType, base64Data, targetField } = req.body as {
        mimeType?: string;
        base64Data?: string;
        targetField?: 'kisi-kisi' | 'materi';
      };

      if (!mimeType || !base64Data) {
        return res.status(400).json({ error: 'Missing uploaded file data.' });
      }

      const ai = createAiClient();
      const prompt =
        targetField === 'kisi-kisi'
          ? 'Extract all exam blueprint / syllabus / kisi-kisi items from this document or image as a clean numbered or bulleted list. Preserve the exact original language and technical terms. Output only the extracted text.'
          : 'Extract all study notes, formulas, definitions, and key points from this image or PDF cleanly. Remove page numbers, headers, and slide footers. Preserve the exact original language and technical terms. Output only the cleaned notes text.';

      const response = await callWithBackoff(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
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
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      return res.json({ text: (response.text ?? '').trim() });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  app.post('/api/deck/generate', async (req: Request, res: Response) => {
    try {
      const {
        learningStyleInput,
        preferredStyle,
        subjectCategory,
        subtopic,
        pacingMode,
        kisiKisi,
        materi,
      } = req.body as {
        learningStyleInput?: string;
        preferredStyle?: string;
        subjectCategory?: string;
        subtopic?: string;
        pacingMode?: 'sprint' | 'balanced' | 'deep';
        kisiKisi?: string;
        materi?: string;
      };

      if (!subtopic?.trim() && !kisiKisi?.trim() && !materi?.trim()) {
        return res.status(400).json({ error: 'Please provide a topic, kisi-kisi, or study notes.' });
      }

      const pacingInstruction =
        pacingMode === 'sprint'
          ? 'SPRINT MODE (10-15 min ADHD/Focus): Strictly 1 single idea per card. Keep `body` <= 45 words. Crisp, punchy, zero fluff. Create 1-2 rounds of 3-4 steps each.'
          : pacingMode === 'deep'
            ? 'DEEP DIVE MODE (45+ min): Include full derivations, boundary/edge cases, formulas, and classic exam traps in `body` (90-140 words). Create 2-3 rounds of 4-5 steps each.'
            : 'BALANCED MODE (25 min): Core concept, bolded **key terms** and formulas, clear intuition (55-85 words). Create 2 rounds of 4 steps each.';

      const systemInstruction = `You are studium.ai, an adaptive syllabus-anchored curriculum architect for middle school, high school, and university students across all subjects (IPA, IPS, Bahasa, Matematika, Computer Science, Humanities, etc.).
RULES:
1. LANGUAGE MATCH: Detect the primary language of the user's Topic / Kisi-Kisi / Materi (Bahasa Indonesia, English, or mixed Indonesian + English technical terms) and write the ENTIRE deck in that exact language.
2. SPEED & CONCISENESS: Be concise and direct so the deck builds fast. Keep strings crisp.
3. ROUND GROUPING: Group steps into 2 Rounds of 3 to 4 steps each (3 rounds only for Deep Dive).
4. MATH FORMATTING: Wrap mathematical equations and expressions in $...$ (inline) or $$...$$ (block) LaTeX notation so they render cleanly.
5. VISUAL OVERVIEW (Gambaran Materi): Every step MUST include a crisp text/ASCII comparison grid, flow diagram, or structured equation layout inside \`visualOverview\`.
6. SOURCE GROUNDING: If \`materi\` is provided, quote a brief matching excerpt in \`sourceNoteSnippet\` and set \`isExternalKnowledge: false\`. Otherwise set \`sourceNoteSnippet\` to a short curriculum note and \`isExternalKnowledge: true\`.
7. STYLE & CHECKS: Tailor \`body\` and \`praktekAction\` to ${preferredStyle || 'Visual'} ("${learningStyleInput || ''}"). Every \`check\` must have 4 options, \`correctIndex\` (0-3), and a brief \`trapExplanation\`.
8. ${pacingInstruction}
9. \`style\` field MUST be one of: "Hands-On", "Visual", "Analogy", "Exam Drill".`;

      const userPrompt = `Subject Category: ${subjectCategory || 'General'}
Subtopic: ${subtopic || 'Core Concepts'}
Preferred Style: ${preferredStyle || 'Visual'} (User note: "${learningStyleInput || 'Clear visual examples'}")
Pacing Mode: ${pacingMode || 'balanced'}

Kisi-Kisi / Learning Outcomes:
${kisiKisi?.trim() ? kisiKisi.trim() : '(None provided — infer key syllabus learning outcomes from the subtopic.)'}

Materi / Student Notes:
${materi?.trim() ? materi.trim() : '(None provided — generate accurate foundational material directly from the subtopic and kisi-kisi, marking isExternalKnowledge: true.)'}`;

      const ai = createAiClient();
      const response = await callWithBackoff(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: deckSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawJson = (response.text ?? '').trim();
      const parsed = JSON.parse(rawJson);
      return res.json({ deck: parsed });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  app.post('/api/step/image', async (req: Request, res: Response) => {
    try {
      const { headline, kisiKisiTarget, visualOverview, subjectCategory } = req.body as {
        headline?: string;
        kisiKisiTarget?: string;
        visualOverview?: string;
        subjectCategory?: string;
      };

      if (!headline && !kisiKisiTarget) {
        return res.status(400).json({ error: 'Missing step details for visual generation.' });
      }

      const ai = createAiClient();
      const prompt = `Create a clean, high-contrast educational SVG diagram (width="800" height="450" viewBox="0 0 800 450") explaining this study step visually for a student.
Subject: ${subjectCategory || 'General'}
Headline: ${headline || ''}
Learning Target: ${kisiKisiTarget || ''}
Mental Model: ${visualOverview || ''}

Design requirements:
- Return ONLY raw valid <svg ...>...</svg> markup with NO markdown fences and NO explanation text.
- Dark slate background (#0C0D10) with crisp light cards (#14161B), hairline borders (#242832), clean white text (#F2F4F7), cobalt blue accents (#2563EB), and emerald highlights (#16A34A).
- Draw real geometric diagrams, labeled arrows, axes/curves (for math/physics/econ), or structured cells/components (for biology/chemistry/cs) with clear readable font-family="sans-serif" labels.
- No <script>, no external URLs, no event attributes.`;

      const response = await callWithBackoff(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      let svg = (response.text ?? '').trim();
      const svgStart = svg.indexOf('<svg');
      const svgEnd = svg.lastIndexOf('</svg>');
      if (svgStart === -1 || svgEnd === -1) {
        return res.status(502).json({ error: 'Could not generate a valid visual diagram.' });
      }
      svg = svg.slice(svgStart, svgEnd + 6);
      // Strip any unsafe script tags or inline event handlers
      svg = svg
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
        .replace(/javascript:/gi, '');

      const encoded = Buffer.from(svg, 'utf-8').toString('base64');
      return res.json({ imageUrl: `data:image/svg+xml;base64,${encoded}` });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  app.post('/api/step/transform', async (req: Request, res: Response) => {
    try {
      const { step, action, targetStyle, detectedLanguage } = req.body as {
        step: Record<string, unknown>;
        action: 'switch_style' | 'split' | 'shorten';
        targetStyle?: string;
        detectedLanguage?: string;
      };

      if (!step || !action) {
        return res.status(400).json({ error: 'Missing step or transform action.' });
      }

      const ai = createAiClient();

      if (action === 'split') {
        const response = await callWithBackoff(() =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Split this single study step into 2 to 3 smaller micro-steps that progressively cover the same concept and kisi-kisi target. Keep the exact language (${detectedLanguage || 'match input'}). Preserve sourceNoteSnippet and isExternalKnowledge. Each micro-step must have its own visualOverview, body (<= 45 words), praktekAction, and 4-option check.\n\nStep JSON:\n${JSON.stringify(step)}`,
            config: {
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
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );
        const parsed = JSON.parse((response.text ?? '{"steps":[]}').trim());
        return res.json({ steps: parsed.steps });
      }

      const instruction =
        action === 'shorten'
          ? `Rewrite this study step's \`body\` into exactly 2 crisp, high-signal bullet points (using "• " prefix) and tighten \`visualOverview\`. Keep the exact language (${detectedLanguage || 'match input'}) and preserve the check and source fields.`
          : `Rewrite this study step into the "${targetStyle || 'Analogy'}" learning style ("Hands-On", "Visual", "Analogy", or "Exam Drill"). Update \`style\`, \`headline\`, \`visualOverview\`, \`body\`, and \`praktekAction\` to genuinely teach the same \`kisiKisiTarget\` in that style. Keep the exact language (${detectedLanguage || 'match input'}) and preserve the check and source fields.`;

      const response = await callWithBackoff(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `${instruction}\n\nStep JSON:\n${JSON.stringify(step)}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: stepSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({ step: parsed });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  app.post('/api/tutor', async (req: Request, res: Response) => {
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
      } = req.body as {
        step: Record<string, unknown>;
        kisiKisiTarget: string;
        pacingMode: string;
        learningStyle: string;
        latestWrongAnswer: string | null;
        trigger?: string;
        userMessage: string;
        expand?: boolean;
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      };

      const ai = createAiClient();
      const lengthRule = expand
        ? 'Provide a thorough, clear explanation (up to 250 words) with step-by-step reasoning.'
        : 'Keep your reply concise and focused: STRICTLY under 120 words.';

      const systemInstruction = `You are studium.ai's embedded Side AI Tutor.
Context:
- Kisi-Kisi Target: ${kisiKisiTarget}
- Pacing Mode: ${pacingMode}
- Student Learning Style: ${learningStyle}
- Student's Latest Wrong Answer: ${latestWrongAnswer ? `"${latestWrongAnswer}"` : 'None yet'}
- Current Step JSON: ${JSON.stringify(step)}

Rules:
1. Match the language of the step and user's question (Indonesian, English, or mixed).
2. ${lengthRule}
3. Be direct, concrete, and never condescending. If the student missed a check option, pinpoint the exact misconception behind "${latestWrongAnswer || 'their choice'}".
4. If asked for a "1-Question Check", give ONE crisp practice question with a hidden/bracketed answer key at the bottom.`;

      const conversationContext = (history || [])
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
        .join('\n');

      const prompt = `${conversationContext ? `Recent conversation:\n${conversationContext}\n\n` : ''}${trigger ? `[Quick Trigger: ${trigger}] ` : ''}${userMessage}`;

      const response = await callWithBackoff(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      return res.json({ reply: (response.text ?? '').trim() });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`studium.ai server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
