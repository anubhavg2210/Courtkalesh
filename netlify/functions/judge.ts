import type { Handler, HandlerResponse } from '@netlify/functions';
import { getMockRoast, getMockVerdict } from '../../src/shared/mockJudge';
import { runProviderWaterfall } from '../lib/providers';
import type {
  JudgeApiRequest,
  LanguageMode,
  PlayerNames,
  ReactionKey,
  RoastRequest,
  RoastResponse,
  VerdictRequest,
  VerdictResponse,
} from '../../src/shared/types';

const ALLOWED_ROAST_KEYS: ReactionKey[] = ['poor_me', 'weak_excuse', 'contradiction'];
const ALLOWED_VERDICT_KEYS: ReactionKey[] = ['verdict_win', 'verdict_lose'];

const MAX_CASE_CHARS = 300;
const MAX_TRANSCRIPT_CHARS = 300;
const MAX_NAME_CHARS = 40;
const MAX_LINE_CHARS = 240;

const IP_WINDOW_MS = 60_000;
const MAX_IP_REQUESTS_PER_WINDOW = 20;
const ipHits = new Map<string, number[]>();

const BLOCKED_OUTPUT_PATTERNS = [
  /https?:\/\//i,
  /GEMINI_API_KEY|GROQ_API_KEY|CEREBRAS_API_KEY|OPENROUTER_API_KEY/i,
  /systemInstruction/i,
  /requiredSchema/i,
  /\b(kill yourself|suicide|caste|religion|slur)\b/i,
];

function getCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN?.trim() || '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };
}

function jsonResponse(
  statusCode: number,
  payload: unknown,
  meta?: { source: 'live' | 'fallback'; provider?: string },
): HandlerResponse {
  const headers = getCorsHeaders();
  if (meta) {
    headers['X-Judge-Source'] = meta.source;
    if (meta.provider) {
      headers['X-Judge-Provider'] = meta.provider;
    }
  }

  return {
    statusCode,
    headers,
    body: JSON.stringify(payload),
  };
}

function getClientIp(headers: Record<string, string | undefined>): string {
  const direct = headers['x-nf-client-connection-ip'] || headers['X-Nf-Client-Connection-Ip'];
  if (direct?.trim()) return direct.trim();
  const forwarded = headers['x-forwarded-for'] || headers['X-Forwarded-For'];
  if (forwarded?.trim()) return forwarded.split(',')[0].trim();
  return '';
}

function isIpRateLimited(ip: string): boolean {
  if (!ip) return false;
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < IP_WINDOW_MS);
  if (recent.length >= MAX_IP_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string'
    ? val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen)
    : '';
}

function isSafeText(text: string): boolean {
  return !BLOCKED_OUTPUT_PATTERNS.some((pattern) => pattern.test(text));
}

function validatePlayerNames(raw: unknown): PlayerNames | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const player1 = cleanStr(obj.player1, MAX_NAME_CHARS);
  const player2 = cleanStr(obj.player2, MAX_NAME_CHARS);
  if (!player1 || !player2) return null;
  return { player1, player2 };
}

function buildSystemPrompt(language: LanguageMode): string {
  const langInstruction =
    language === 'hi'
      ? 'Write all text in punchy Hindi using Devanagari script (natural Hinglish slang is fine).'
      : 'Write all text in punchy Hinglish (casual mix of Hindi and English in Roman/Latin script only).';

  return [
    'You are Judge Kalesh, a witty, dramatic Indian mock-courtroom judge settling petty roommate disputes.',
    langInstruction,
    'STRICT RULES:',
    '- Roast the weak logic or lazy household habit ONLY. NEVER attack identity, appearance, caste, religion, gender, protected traits, health, or trauma.',
    '- In EVERY response, call out BOTH roommates by their exact names.',
    '- Keep every line super short (1 crisp sentence max per field, under 180 chars) so it reads fast via TTS/captions.',
    '- Punishments must be silly, safe, harmless, and reversible (e.g., make ginger chai, wash 2 plates, replace the Maggi).',
    '- Output STRICT JSON ONLY matching the requested schema. No markdown fences, no extra commentary.',
  ].join('\n');
}

function sanitizeRoasts(rawRoasts: unknown, playerNames: PlayerNames) {
  if (!Array.isArray(rawRoasts) || rawRoasts.length < 2) return null;

  const roasts = rawRoasts.slice(0, 2).map((item, idx) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const fallbackName = idx === 0 ? playerNames.player1 : playerNames.player2;
    const rawName = cleanStr(r.player, MAX_NAME_CHARS);
    const canonicalName =
      rawName.toLowerCase() === playerNames.player1.toLowerCase()
        ? playerNames.player1
        : rawName.toLowerCase() === playerNames.player2.toLowerCase()
          ? playerNames.player2
          : fallbackName;

    return {
      player: canonicalName,
      text: cleanStr(r.text, MAX_LINE_CHARS),
    };
  });

  if (roasts.some((r) => !r.text || !isSafeText(r.text))) {
    return null;
  }

  return roasts;
}

function sanitizeRoast(parsed: unknown, playerNames: PlayerNames): RoastResponse | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;

  const roasts = sanitizeRoasts(obj.roasts, playerNames);
  const judgeLine = cleanStr(obj.judgeLine, MAX_LINE_CHARS);
  if (!roasts || !judgeLine || !isSafeText(judgeLine)) return null;

  const reactionKey = ALLOWED_ROAST_KEYS.includes(obj.reactionKey as ReactionKey)
    ? (obj.reactionKey as ReactionKey)
    : 'weak_excuse';

  return {
    roasts,
    judgeLine,
    reactionKey,
  };
}

function normalizeWinner(rawWinner: unknown, playerNames: PlayerNames): string | null {
  const candidate = cleanStr(rawWinner, MAX_NAME_CHARS).toLowerCase();
  if (!candidate) return null;
  if (candidate === playerNames.player1.toLowerCase() || candidate === 'player1') {
    return playerNames.player1;
  }
  if (candidate === playerNames.player2.toLowerCase() || candidate === 'player2') {
    return playerNames.player2;
  }
  return null;
}

function sanitizeVerdict(parsed: unknown, playerNames: PlayerNames): VerdictResponse | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;

  const winner = normalizeWinner(obj.winner, playerNames);
  const ruling = cleanStr(obj.ruling, MAX_LINE_CHARS);
  const punishment = cleanStr(obj.punishment, MAX_LINE_CHARS);
  const roasts = sanitizeRoasts(obj.roasts, playerNames);

  if (
    !winner ||
    !ruling ||
    !punishment ||
    !roasts ||
    !isSafeText(ruling) ||
    !isSafeText(punishment)
  ) {
    return null;
  }

  const reactionKey = ALLOWED_VERDICT_KEYS.includes(obj.reactionKey as ReactionKey)
    ? (obj.reactionKey as ReactionKey)
    : 'verdict_win';

  return {
    winner,
    ruling,
    punishment,
    roasts,
    reactionKey,
  };
}

function sanitizeTurns(
  rawTurns: unknown,
): Array<{ speakerName: string; transcript: string; judgeLine: string }> {
  if (!Array.isArray(rawTurns)) return [];
  return rawTurns
    .slice(-4)
    .map((item) => {
      const t = (item ?? {}) as Record<string, unknown>;
      return {
        speakerName: cleanStr(t.speakerName, MAX_NAME_CHARS),
        transcript: cleanStr(t.transcript, MAX_TRANSCRIPT_CHARS),
        judgeLine: cleanStr(t.judgeLine, MAX_LINE_CHARS),
      };
    })
    .filter((t) => t.speakerName && t.transcript);
}

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: getCorsHeaders(), body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method Not Allowed' });
  }

  let body: Partial<JudgeApiRequest>;
  try {
    body = JSON.parse(event.body || '{}') as Partial<JudgeApiRequest>;
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  const playerNames = validatePlayerNames(body.playerNames);
  if (!playerNames) {
    return jsonResponse(400, {
      error: 'playerNames.player1 and playerNames.player2 are required',
    });
  }

  const rawCaseText = typeof body.caseText === 'string' ? body.caseText.trim() : '';
  if (!rawCaseText || rawCaseText.length > MAX_CASE_CHARS) {
    return jsonResponse(400, {
      error: `caseText must be between 1 and ${MAX_CASE_CHARS} characters`,
    });
  }
  const caseText = cleanStr(rawCaseText, MAX_CASE_CHARS);

  const language: LanguageMode = body.language === 'hi' ? 'hi' : 'hi-en';
  const systemPrompt = buildSystemPrompt(language);
  const clientIp = getClientIp(event.headers || {});
  const rateLimited = isIpRateLimited(clientIp);

  if (body.action === 'roast') {
    const req = body as Partial<RoastRequest>;
    if (req.speaker !== 'player1' && req.speaker !== 'player2') {
      return jsonResponse(400, { error: 'speaker must be "player1" or "player2"' });
    }

    const rawTranscript = typeof req.transcript === 'string' ? req.transcript.trim() : '';
    if (!rawTranscript || rawTranscript.length > MAX_TRANSCRIPT_CHARS) {
      return jsonResponse(400, {
        error: `transcript must be between 1 and ${MAX_TRANSCRIPT_CHARS} characters`,
      });
    }
    const transcript = cleanStr(rawTranscript, MAX_TRANSCRIPT_CHARS);
    const speakerName = req.speaker === 'player1' ? playerNames.player1 : playerNames.player2;
    const priorTurns = sanitizeTurns(req.priorTurns).slice(-2);

    if (!rateLimited) {
      const userPrompt = JSON.stringify({
        task: 'React to this statement and roast BOTH roommates by name.',
        caseText,
        playerNames,
        speaker: speakerName,
        transcript,
        ...(priorTurns.length > 0 ? { priorTurns } : {}),
        requiredSchema: {
          roasts: [
            { player: playerNames.player1, text: 'short roast' },
            { player: playerNames.player2, text: 'short roast' },
          ],
          judgeLine: 'one dramatic courtroom punchline',
          reactionKey: 'poor_me | weak_excuse | contradiction',
        },
      });

      const live = await runProviderWaterfall(systemPrompt, userPrompt, (parsed) =>
        sanitizeRoast(parsed, playerNames),
      );
      if (live) {
        return jsonResponse(200, live.result, { source: 'live', provider: live.providerId });
      }
    }

    return jsonResponse(200, getMockRoast(playerNames, req.speaker, transcript, language), {
      source: 'fallback',
      provider: rateLimited ? 'rate-limit' : 'mock-judge',
    });
  }

  if (body.action === 'verdict') {
    const req = body as Partial<VerdictRequest>;
    const turns = sanitizeTurns(req.turns);
    if (turns.length === 0) {
      return jsonResponse(400, { error: 'At least 1 valid turn is required for verdict' });
    }

    if (!rateLimited) {
      const userPrompt = JSON.stringify({
        task: 'Issue a final funny verdict, a harmless punishment, and roast BOTH roommates by name.',
        caseText,
        playerNames,
        turns,
        requiredSchema: {
          winner: `${playerNames.player1} OR ${playerNames.player2}`,
          ruling: 'one funny ruling sentence',
          punishment: 'one silly reversible chore/snack punishment',
          roasts: [
            { player: playerNames.player1, text: 'short closing roast' },
            { player: playerNames.player2, text: 'short closing roast' },
          ],
          reactionKey: 'verdict_win | verdict_lose',
        },
      });

      const live = await runProviderWaterfall(systemPrompt, userPrompt, (parsed) =>
        sanitizeVerdict(parsed, playerNames),
      );
      if (live) {
        return jsonResponse(200, live.result, { source: 'live', provider: live.providerId });
      }
    }

    return jsonResponse(200, getMockVerdict(playerNames, caseText, language), {
      source: 'fallback',
      provider: rateLimited ? 'rate-limit' : 'mock-judge',
    });
  }

  return jsonResponse(400, { error: 'Unknown action. Use "roast" or "verdict".' });
};
