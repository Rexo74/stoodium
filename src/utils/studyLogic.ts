import { Deck, PacingMode, Round, StepOutcome, StudySession, StudyStep } from '../types/study';

/**
 * Cleans raw pasted notes/slides by stripping page numbers, slide footers,
 * broken hyphenated line wraps, and normalizing whitespace while keeping
 * intentional paragraph breaks and list markers.
 */
export function cleanRawNotes(rawText: string): string {
  if (!rawText) return '';

  const normalized = rawText.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const cleanedLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      cleanedLines.push('');
      continue;
    }

    // Remove standalone page numbers: "12", "- 12 -", "Page 4 of 20", "Hal. 3", "Slide 5"
    if (
      /^[-–—]?\s*\d{1,4}\s*[-–—]?$/.test(line) ||
      /^(page|hal|halaman|slide|sl)\.?\s*\d+(\s*(of|dari|\/)\s*\d+)?$/i.test(line)
    ) {
      continue;
    }

    // Remove common slide header/footer noise like "CONFIDENTIAL", "Copyright © 2024..."
    if (/^(copyright\s*©|all rights reserved|www\.\S+\.\S+)$/i.test(line)) {
      continue;
    }

    cleanedLines.push(line);
  }

  // Rejoin broken mid-sentence line wraps while preserving bullets and paragraphs
  const resultParagraphs: string[] = [];
  let buffer = '';

  const flushBuffer = () => {
    if (buffer.trim()) {
      resultParagraphs.push(buffer.trim());
      buffer = '';
    }
  };

  for (const line of cleanedLines) {
    if (!line) {
      flushBuffer();
      continue;
    }

    const isBulletOrHeading =
      /^([-•*]|\d+[.)]|[A-Z]\.)\s+/.test(line) ||
      /^[A-Z0-9\s]{3,40}:$/.test(line);

    if (isBulletOrHeading) {
      flushBuffer();
      buffer = line;
      continue;
    }

    if (!buffer) {
      buffer = line;
    } else if (buffer.endsWith('-')) {
      // Fix hyphenated word break across lines
      buffer = buffer.slice(0, -1) + line;
    } else if (/[.!?:;]$/.test(buffer)) {
      flushBuffer();
      buffer = line;
    } else {
      buffer = `${buffer} ${line}`;
    }
  }
  flushBuffer();

  return resultParagraphs.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Safe recursive-descent math evaluator for the built-in Scratchpad calculator.
 * Supports +, -, *, /, ^, %, parentheses, pi, e, and sqrt/sin/cos/tan/log/ln/abs.
 */
export function evaluateMathExpression(input: string): { result: string | null; error: string | null } {
  const expr = input.trim();
  if (!expr) {
    return { result: null, error: null };
  }

  const tokens: Array<{ type: 'num' | 'op' | 'fn' | 'paren'; value: string }> = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') dotCount++;
        if (dotCount > 1) return { result: null, error: 'Invalid number format' };
        numStr += expr[i++];
      }
      tokens.push({ type: 'num', value: numStr });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z0-9]/.test(expr[i])) {
        ident += expr[i++];
      }
      const lower = ident.toLowerCase();
      if (lower === 'pi') {
        tokens.push({ type: 'num', value: String(Math.PI) });
      } else if (lower === 'e') {
        tokens.push({ type: 'num', value: String(Math.E) });
      } else if (['sqrt', 'sin', 'cos', 'tan', 'log', 'ln', 'abs'].includes(lower)) {
        tokens.push({ type: 'fn', value: lower });
      } else {
        return { result: null, error: `Unknown symbol: ${ident}` };
      }
      continue;
    }

    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    return { result: null, error: `Unexpected character: ${ch}` };
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
      const op = consume().value;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        if (right === 0) throw new Error('Modulo by zero');
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && peek().value === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && peek().value === '-') {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === 'op' && peek().value === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');

    if (tok.type === 'num') {
      consume();
      const val = Number(tok.value);
      if (Number.isNaN(val)) throw new Error('Invalid number');
      return val;
    }

    if (tok.type === 'fn') {
      const fn = consume().value;
      if (peek()?.type !== 'paren' || peek().value !== '(') {
        throw new Error(`Expected '(' after ${fn}`);
      }
      consume();
      const arg = parseExpression();
      if (peek()?.type !== 'paren' || peek().value !== ')') {
        throw new Error(`Expected ')' after ${fn} argument`);
      }
      consume();
      switch (fn) {
        case 'sqrt':
          if (arg < 0) throw new Error('Square root of negative number');
          return Math.sqrt(arg);
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'log':
          if (arg <= 0) throw new Error('Logarithm domain error');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Natural log domain error');
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function ${fn}`);
      }
    }

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'paren' || peek().value !== ')') {
        throw new Error('Mismatched parentheses');
      }
      consume();
      return val;
    }

    throw new Error(`Unexpected token: ${tok.value}`);
  }

  try {
    const value = parseExpression();
    if (pos < tokens.length) {
      return { result: null, error: 'Unexpected trailing tokens' };
    }
    if (!Number.isFinite(value)) {
      return { result: null, error: 'Result is not finite' };
    }
    const rounded = Math.abs(value - Math.round(value)) < 1e-10
      ? String(Math.round(value))
      : String(Number(value.toPrecision(10)));
    return { result: rounded, error: null };
  } catch (err) {
    return { result: null, error: err instanceof Error ? err.message : 'Invalid expression' };
  }
}

/**
 * Detects embedded in-app webviews (Instagram, WhatsApp, TikTok, Line, Facebook)
 * where localStorage may not persist across sessions.
 */
export function detectInAppWebView(userAgent: string): { isInApp: boolean; appName: string | null } {
  if (!userAgent) return { isInApp: false, appName: null };

  const checks: Array<[RegExp, string]> = [
    [/Instagram/i, 'Instagram'],
    [/WhatsApp/i, 'WhatsApp'],
    [/BytedanceWebview|musical_ly|TikTok/i, 'TikTok'],
    [/\bLine\//i, 'Line'],
    [/FBAN|FBAV/i, 'Facebook'],
  ];

  for (const [pattern, name] of checks) {
    if (pattern.test(userAgent)) {
      return { isInApp: true, appName: name };
    }
  }
  return { isInApp: false, appName: null };
}

export function getTotalStepsCount(deck: Deck): number {
  return deck.rounds.reduce((sum, round) => sum + round.steps.length, 0);
}

export function getGlobalStepNumber(deck: Deck, roundIndex: number, stepIndex: number): number {
  let count = 0;
  for (let r = 0; r < deck.rounds.length; r++) {
    if (r < roundIndex) {
      count += deck.rounds[r].steps.length;
    } else if (r === roundIndex) {
      count += stepIndex + 1;
      break;
    }
  }
  return count;
}

export function getNextStepTarget(
  deck: Deck,
  roundIndex: number,
  stepIndex: number
): { roundIndex: number; stepIndex: number } | null {
  const currentRound = deck.rounds[roundIndex];
  if (!currentRound) return null;

  if (stepIndex + 1 < currentRound.steps.length) {
    return { roundIndex, stepIndex: stepIndex + 1 };
  }
  if (roundIndex + 1 < deck.rounds.length && deck.rounds[roundIndex + 1].steps.length > 0) {
    return { roundIndex: roundIndex + 1, stepIndex: 0 };
  }
  return null;
}

export function getPrevStepTarget(
  deck: Deck,
  roundIndex: number,
  stepIndex: number
): { roundIndex: number; stepIndex: number } | null {
  if (stepIndex > 0) {
    return { roundIndex, stepIndex: stepIndex - 1 };
  }
  if (roundIndex > 0) {
    const prevRound = deck.rounds[roundIndex - 1];
    if (prevRound && prevRound.steps.length > 0) {
      return { roundIndex: roundIndex - 1, stepIndex: prevRound.steps.length - 1 };
    }
  }
  return null;
}

export function isSprintRapidRecallStep(
  pacingMode: PacingMode,
  deck: Deck,
  roundIndex: number,
  stepIndex: number
): boolean {
  if (pacingMode !== 'sprint') return false;
  const globalStep = getGlobalStepNumber(deck, roundIndex, stepIndex);
  return globalStep > 0 && globalStep % 3 === 0;
}

/**
 * Filters a deck down to only weak/missed steps (needed_retry or unattempted)
 * and re-chunks them into clean rounds of at most 4 steps for focused replay.
 */
export function buildWeakStepsDeck(deck: Deck, outcomes: Record<string, StepOutcome>): Deck {
  const weakSteps: StudyStep[] = [];
  for (const round of deck.rounds) {
    for (const step of round.steps) {
      const outcome = outcomes[step.id];
      if (!outcome || outcome.status !== 'passed_first_try') {
        weakSteps.push(step);
      }
    }
  }

  const chunkSize = 4;
  const newRounds: Round[] = [];
  for (let i = 0; i < weakSteps.length; i += chunkSize) {
    const slice = weakSteps.slice(i, i + chunkSize);
    const roundNumber = Math.floor(i / chunkSize) + 1;
    newRounds.push({
      roundNumber,
      roundTitle: `Weak-Spot Drill ${roundNumber}`,
      steps: slice,
    });
  }

  return {
    ...deck,
    deckTitle: `${deck.deckTitle} — Weak-Spot Drill`,
    rounds: newRounds,
  };
}

export function getSessionMasteryStats(deck: Deck, outcomes: Record<string, StepOutcome>) {
  const items: Array<{
    step: StudyStep;
    roundNumber: number;
    status: StepOutcome['status'];
    attempts: number;
  }> = [];

  let firstTryCount = 0;
  let retryCount = 0;
  let unattemptedCount = 0;

  for (const round of deck.rounds) {
    for (const step of round.steps) {
      const outcome = outcomes[step.id];
      const status = outcome?.status ?? 'unattempted';
      const attempts = outcome?.attempts ?? 0;
      if (status === 'passed_first_try') firstTryCount++;
      else if (status === 'needed_retry') retryCount++;
      else unattemptedCount++;
      items.push({ step, roundNumber: round.roundNumber, status, attempts });
    }
  }

  const total = items.length;
  const accuracyPercent = total > 0 ? Math.round((firstTryCount / total) * 100) : 0;

  return {
    items,
    total,
    firstTryCount,
    retryCount,
    unattemptedCount,
    accuracyPercent,
  };
}

export function formatCheatSheetText(session: StudySession): string {
  const lines: string[] = [];
  lines.push(`# ${session.deck.deckTitle}`);
  lines.push(`Subject: ${session.deck.subjectCategory} | Pacing: ${session.pacingMode.toUpperCase()}`);
  lines.push('');

  for (const round of session.deck.rounds) {
    lines.push(`## Round ${round.roundNumber}: ${round.roundTitle}`);
    lines.push('');
    for (const step of round.steps) {
      const outcome = session.outcomes[step.id];
      const statusLabel =
        outcome?.status === 'passed_first_try'
          ? 'Passed First Try'
          : outcome?.status === 'needed_retry'
            ? 'Needed Retry'
            : 'Pending';
      lines.push(`### ${step.headline} [${statusLabel}]`);
      lines.push(`Kisi-Kisi: ${step.kisiKisiTarget}`);
      lines.push('');
      lines.push(step.visualOverview);
      lines.push('');
      lines.push(step.body);
      lines.push('');
      lines.push(`Check Answer: ${step.check.options[step.check.correctIndex]}`);
      lines.push('---');
    }
  }

  return lines.join('\n');
}
