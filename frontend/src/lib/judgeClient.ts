import { cleanSpokenHinglishSentence } from '../../../shared/hinglishSpeech';
import { getMockRoast, getMockVerdict, type JudgeScriptMode } from '../../../shared/mockJudge';
import type {
  PlayerRoast,
  ReactionKey,
  RoastRequest,
  RoastResponse,
  VerdictRequest,
  VerdictResponse,
} from '../../../shared/types';

const JUDGE_TIMEOUT_MS = 6000;

function getApiUrl(path: string): string {
  const rawBase = import.meta.env?.VITE_API_BASE_URL;
  const base = typeof rawBase === 'string' ? rawBase.trim().replace(/\/+$/, '') : '';
  return base ? `${base}${path}` : path;
}

const VALID_REACTION_KEYS = new Set<ReactionKey>([
  'court_open',
  'poor_me',
  'weak_excuse',
  'contradiction',
  'valid_point',
  'judge_buffering',
  'verdict_win',
  'verdict_lose',
]);

function isValidReactionKey(value: unknown): value is ReactionKey {
  return typeof value === 'string' && VALID_REACTION_KEYS.has(value as ReactionKey);
}

function hasBothPlayerRoasts(roasts: unknown): roasts is PlayerRoast[] {
  if (!Array.isArray(roasts) || roasts.length !== 2) return false;
  const slots = new Set<string>();
  for (const item of roasts) {
    if (
      !item ||
      typeof item !== 'object' ||
      (item.player !== 'player1' && item.player !== 'player2') ||
      typeof item.line !== 'string' ||
      item.line.trim().length === 0
    ) {
      return false;
    }
    slots.add(item.player);
  }
  return slots.has('player1') && slots.has('player2');
}

function isValidRoastResponse(data: unknown): data is RoastResponse {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  return (
    hasBothPlayerRoasts(candidate.roasts) &&
    typeof candidate.judgeLine === 'string' &&
    candidate.judgeLine.trim().length > 0 &&
    isValidReactionKey(candidate.reactionKey) &&
    (candidate.samosaAward === undefined ||
      candidate.samosaAward === 1 ||
      candidate.samosaAward === 3 ||
      candidate.samosaAward === 5) &&
    (candidate.normalizedTranscript === undefined || typeof candidate.normalizedTranscript === 'string')
  );
}

function isValidVerdictResponse(data: unknown): data is VerdictResponse {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  return (
    (candidate.winner === 'player1' || candidate.winner === 'player2') &&
    typeof candidate.ruling === 'string' &&
    candidate.ruling.trim().length > 0 &&
    typeof candidate.punishment === 'string' &&
    candidate.punishment.trim().length > 0 &&
    hasBothPlayerRoasts(candidate.roasts) &&
    (candidate.reactionKey === 'verdict_win' || candidate.reactionKey === 'verdict_lose')
  );
}

async function postJsonWithTimeout(
  url: string,
  body: unknown
): Promise<{ data: unknown; sourceHeader: string | null }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), JUDGE_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Judge API responded with ${response.status}`);
    }
    const sourceHeader = response.headers.get('x-judge-source');
    const data = await response.json();
    return { data, sourceHeader };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export interface JudgeCallResult<T> {
  data: T;
  usedFallback: boolean;
}

export async function requestJudgeRoast(
  payload: RoastRequest,
  scriptMode: JudgeScriptMode = 'roman'
): Promise<JudgeCallResult<RoastResponse>> {
  try {
    const { data: raw, sourceHeader } = await postJsonWithTimeout(getApiUrl('/api/judge/roast'), {
      ...payload,
      scriptMode,
    });
    if (isValidRoastResponse(raw)) {
      return { data: raw, usedFallback: sourceHeader === 'fallback' };
    }
  } catch {
    // Fallback to deterministic local mock judge so demo never stalls
  }
  return {
    data: getMockRoast(payload, scriptMode),
    usedFallback: true,
  };
}

export async function requestJudgeVerdict(
  payload: VerdictRequest,
  scriptMode: JudgeScriptMode = 'roman'
): Promise<JudgeCallResult<VerdictResponse>> {
  try {
    const { data: raw, sourceHeader } = await postJsonWithTimeout(getApiUrl('/api/judge/verdict'), {
      ...payload,
      scriptMode,
    });
    if (isValidVerdictResponse(raw)) {
      return { data: raw, usedFallback: sourceHeader === 'fallback' };
    }
  } catch {
    // Fallback to deterministic local mock judge so demo never stalls
  }
  return {
    data: getMockVerdict(payload, scriptMode),
    usedFallback: true,
  };
}

const POLISH_TIMEOUT_MS = 2400;

export async function polishVoiceSentence(
  text: string,
  options: {
    alternatives?: string[];
    scriptMode?: JudgeScriptMode;
    kind?: 'case' | 'turn';
    maxLength?: number;
  } = {},
): Promise<string> {
  const { alternatives = [], scriptMode = 'roman', kind = 'case', maxLength = 140 } = options;
  const localCleaned = cleanSpokenHinglishSentence(text, scriptMode, maxLength);
  if (!localCleaned) return '';

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), POLISH_TIMEOUT_MS);
  try {
    const response = await fetch(getApiUrl('/api/judge/polish'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: localCleaned,
        ...(alternatives.length > 0 ? { alternatives } : {}),
        scriptMode,
        kind,
        maxLength,
      }),
      signal: controller.signal,
    });
    if (!response.ok) return localCleaned;
    const data = (await response.json()) as { cleanedText?: string };
    if (typeof data?.cleanedText === 'string' && data.cleanedText.trim()) {
      return cleanSpokenHinglishSentence(data.cleanedText, scriptMode, maxLength) || localCleaned;
    }
  } catch {
    // Offline or timeout — return instant deterministic Hinglish auto-correction
  } finally {
    window.clearTimeout(timer);
  }
  return localCleaned;
}
