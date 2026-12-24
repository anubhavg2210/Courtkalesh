import { getMockRoast, type JudgeScriptMode } from '../../src/shared/mockJudge';
import type {
  PlayerRoast,
  PlayerSlot,
  ReactionKey,
  RoastRequest,
  RoastResponse,
  Turn,
} from '../../src/shared/types';

declare const process: {
  env: Record<string, string | undefined>;
};

const LLM_TIMEOUT_MS = 4000;
const MAX_CASE_LENGTH = 220;
const MAX_NAME_LENGTH = 40;
const MAX_TRANSCRIPT_LENGTH = 220;
const MAX_PRIOR_TURNS = 6;
const MAX_LINE_LENGTH = 280;

const VALID_REACTION_KEYS = new Set<ReactionKey>([
  'court_open',
  'poor_me',
  'weak_excuse',
  'contradiction',
  'judge_buffering',
  'verdict_win',
  'verdict_lose',
]);

type ApiRequest = {
  method?: string;
  body?: unknown;
  on?: (event: string, listener: (chunk?: unknown) => void) => void;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (payload: unknown) => void;
  end: (body?: string) => void;
};

type ProviderCandidate = {
  provider: string;
  apiKey: string;
  model: string;
  baseUrl?: string;
  keyEnvName: string;
};

const JUDGE_SYSTEM_PROMPT = `You are Judge Kalesh, a sharp, funny, dramatic Indian mock-courtroom judge settling petty roommate disputes.
Language: natural, casual Roman Hinglish by default (use Devanagari Hindi ONLY if scriptInstruction explicitly requests Devanagari).

CRITICAL GROUNDING RULES:
1. Read caseText, speaker, current transcript, AND every priorTurn carefully.
2. Write TWO DISTINCT, personalized roasts: one for player1 and one for player2.
3. Reference SPECIFIC words, claims, excuses, or contradictions from what the players ACTUALLY said. Do NOT write generic lines that could fit any case.
4. NEVER invent, guess, or fabricate something a player said. Check spokenStatus:
   - If a player HAS spoken, roast a specific detail/logic flaw/habit in their actual statement.
   - If a player has NOT spoken yet, roast ONLY what is known (their name, their silent/waiting stance, or their role in the case) without pretending they made an argument or excuse.
5. Roast arguments and harmless roommate habits only. Never target identity, caste, religion, appearance, body, health, sexuality, trauma, or personal vulnerability.
6. Keep each roast short and punchy (1 sentence, under 22 words). Keep judgeLine short too (under 18 words).
7. Return STRICT JSON only — no markdown, no code fences, no extra text.
8. reactionKey must be one of: "court_open" | "poor_me" | "weak_excuse" | "contradiction" | "judge_buffering" | "verdict_win" | "verdict_lose". Prefer "poor_me", "weak_excuse", or "contradiction" for turn roasts.

Required JSON schema:
{
  "roasts": [
    { "player": "player1", "line": "string" },
    { "player": "player2", "line": "string" }
  ],
  "judgeLine": "string",
  "reactionKey": "weak_excuse"
}`;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPlayerSlot(value: unknown): value is PlayerSlot {
  return value === 'player1' || value === 'player2';
}

function isReactionKey(value: unknown): value is ReactionKey {
  return typeof value === 'string' && VALID_REACTION_KEYS.has(value as ReactionKey);
}

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

function isValidTurn(value: unknown): value is Turn {
  if (!isPlainObject(value)) return false;
  if (!isPlayerSlot(value.player)) return false;
  if (!cleanText(value.transcript, MAX_TRANSCRIPT_LENGTH)) return false;
  if (!isReactionKey(value.reactionKey)) return false;
  if (typeof value.roomId !== 'string' || typeof value.submittedAt !== 'string') return false;
  if (!Array.isArray(value.judgeRoasts)) return false;
  for (const roast of value.judgeRoasts) {
    if (!isPlainObject(roast) || !isPlayerSlot(roast.player) || typeof roast.line !== 'string') {
      return false;
    }
  }
  return true;
}

function parseRoastRequest(
  raw: unknown
): { ok: true; data: RoastRequest } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const caseText = cleanText(raw.caseText, MAX_CASE_LENGTH);
  if (!caseText) {
    return {
      ok: false,
      error: `caseText must be a non-empty string up to ${MAX_CASE_LENGTH} characters.`,
    };
  }

  if (!isPlainObject(raw.playerNames)) {
    return { ok: false, error: 'playerNames object is required.' };
  }

  const player1 = cleanText(raw.playerNames.player1, MAX_NAME_LENGTH);
  const player2 = cleanText(raw.playerNames.player2, MAX_NAME_LENGTH);
  if (!player1 || !player2) {
    return {
      ok: false,
      error: `player1 and player2 names must be non-empty strings up to ${MAX_NAME_LENGTH} characters.`,
    };
  }

  if (!isPlayerSlot(raw.speaker)) {
    return { ok: false, error: 'speaker must be "player1" or "player2".' };
  }

  const transcript = cleanText(raw.transcript, MAX_TRANSCRIPT_LENGTH);
  if (!transcript) {
    return {
      ok: false,
      error: `transcript must be a non-empty string up to ${MAX_TRANSCRIPT_LENGTH} characters.`,
    };
  }

  const rawPriorTurns = raw.priorTurns === undefined ? [] : raw.priorTurns;
  if (!Array.isArray(rawPriorTurns) || rawPriorTurns.length > MAX_PRIOR_TURNS) {
    return {
      ok: false,
      error: `priorTurns must be an array with at most ${MAX_PRIOR_TURNS} turns.`,
    };
  }

  const priorTurns: Turn[] = [];
  for (const item of rawPriorTurns) {
    if (!isValidTurn(item)) {
      return { ok: false, error: 'priorTurns contains an invalid turn object.' };
    }
    priorTurns.push({
      roomId: item.roomId,
      player: item.player,
      transcript: item.transcript.trim(),
      submittedAt: item.submittedAt,
      judgeRoasts: item.judgeRoasts,
      reactionKey: item.reactionKey,
    });
  }

  return {
    ok: true,
    data: {
      caseText,
      playerNames: { player1, player2 },
      speaker: raw.speaker,
      transcript,
      priorTurns,
    },
  };
}

function detectScriptMode(request: RoastRequest): JudgeScriptMode {
  const sample = [
    request.caseText,
    request.playerNames.player1,
    request.playerNames.player2,
    request.transcript,
    ...request.priorTurns.map((turn) => turn.transcript),
  ].join(' ');

  if (/[\u0900-\u097F]/.test(sample)) {
    return 'devanagari';
  }
  return 'roman';
}

function normalizeRoastResponse(raw: unknown): RoastResponse | null {
  if (!isPlainObject(raw)) return null;
  if (!Array.isArray(raw.roasts) || raw.roasts.length !== 2) return null;

  const byPlayer = new Map<PlayerSlot, string>();
  for (const item of raw.roasts) {
    if (!isPlainObject(item) || !isPlayerSlot(item.player)) return null;
    const line = cleanText(item.line, MAX_LINE_LENGTH);
    if (!line || byPlayer.has(item.player)) return null;
    byPlayer.set(item.player, line);
  }

  const p1Line = byPlayer.get('player1');
  const p2Line = byPlayer.get('player2');
  if (!p1Line || !p2Line) return null;

  const judgeLine = cleanText(raw.judgeLine, MAX_LINE_LENGTH);
  if (!judgeLine) return null;

  if (!isReactionKey(raw.reactionKey)) return null;

  const roasts: PlayerRoast[] = [
    { player: 'player1', line: p1Line },
    { player: 'player2', line: p2Line },
  ];

  return {
    roasts,
    judgeLine,
    reactionKey: raw.reactionKey,
  };
}

function stripJsonFences(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function getProviderCandidates(): ProviderCandidate[] {
  const candidates: ProviderCandidate[] = [];

  const explicitKey = process.env.LLM_API_KEY?.trim();
  if (explicitKey) {
    const provider = process.env.LLM_PROVIDER?.trim().toLowerCase() || 'openai';
    const defaultModels: Record<string, string> = {
      openai: 'gpt-4o-mini',
      gemini: 'gemini-2.5-flash',
      anthropic: 'claude-3-5-haiku-latest',
      groq: 'llama-3.3-70b-versatile',
      openrouter: 'openai/gpt-4o-mini',
      openai_compatible: 'gpt-4o-mini',
    };
    candidates.push({
      provider,
      apiKey: explicitKey,
      model: process.env.LLM_MODEL?.trim() || defaultModels[provider] || 'gpt-4o-mini',
      baseUrl: process.env.LLM_BASE_URL?.trim(),
      keyEnvName: 'LLM_API_KEY',
    });
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryGeminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const fallbackGeminiModel = process.env.GEMINI_FALLBACK_MODEL?.trim();
  if (geminiKey) {
    candidates.push({
      provider: 'gemini',
      apiKey: geminiKey,
      model: primaryGeminiModel,
      keyEnvName: 'GEMINI_API_KEY',
    });
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    candidates.push({
      provider: 'openrouter',
      apiKey: openRouterKey,
      model: process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini',
      keyEnvName: 'OPENROUTER_API_KEY',
    });
  }

  if (geminiKey && fallbackGeminiModel && fallbackGeminiModel !== primaryGeminiModel) {
    candidates.push({
      provider: 'gemini',
      apiKey: geminiKey,
      model: fallbackGeminiModel,
      keyEnvName: 'GEMINI_API_KEY',
    });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    candidates.push({
      provider: 'groq',
      apiKey: groqKey,
      model: process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile',
      keyEnvName: 'GROQ_API_KEY',
    });
  }

  return candidates;
}

async function callProviderJson(
  config: ProviderCandidate,
  systemPrompt: string,
  userPrompt: string,
  signal: AbortSignal
): Promise<unknown> {
  if (config.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': config.apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.85,
          maxOutputTokens: 600,
        },
      }),
      signal,
    });
    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini returned empty text');
    return JSON.parse(stripJsonFences(text));
  }

  if (config.provider === 'anthropic') {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 600,
        temperature: 0.85,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      signal,
    });
    if (!response.ok) {
      throw new Error(`Anthropic HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const text = payload.content?.find((block) => block.type === 'text')?.text;
    if (!text) throw new Error('Anthropic returned empty text');
    return JSON.parse(stripJsonFences(text));
  }

  let endpoint: string;
  if (config.provider === 'openai') {
    endpoint = 'https://api.openai.com/v1/chat/completions';
  } else if (config.provider === 'groq') {
    endpoint = 'https://api.groq.com/openai/v1/chat/completions';
  } else if (config.provider === 'openrouter') {
    endpoint = 'https://openrouter.ai/api/v1/chat/completions';
  } else if (config.provider === 'openai_compatible' && config.baseUrl) {
    endpoint = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  } else {
    throw new Error(`Unsupported LLM provider: ${config.provider}`);
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.85,
      max_tokens: 600,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`LLM HTTP ${response.status}`);
  }
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = payload.choices?.[0]?.message?.content;
  if (!text) throw new Error('Provider returned empty text');
  return JSON.parse(stripJsonFences(text));
}

async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  if (typeof req.on !== 'function') {
    return null;
  }

  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    req.on?.('data', (chunk) => {
      if (chunk !== undefined) {
        chunks.push(String(chunk));
      }
    });
    req.on?.('end', () => {
      const raw = chunks.join('').trim();
      if (!raw) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on?.('error', reject);
  });
}

function buildRoastUserPrompt(request: RoastRequest, scriptMode: JudgeScriptMode): string {
  const spokenSet = new Set<PlayerSlot>([request.speaker]);
  for (const turn of request.priorTurns) {
    spokenSet.add(turn.player);
  }

  const compactPrior = request.priorTurns.map((turn) => ({
    player: turn.player,
    name: request.playerNames[turn.player],
    transcript: turn.transcript,
  }));

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write judgeLine and both roasts in short natural Hindi (Devanagari).'
      : 'Write judgeLine and both roasts in short, casual Roman Hinglish.';

  return JSON.stringify({
    caseText: request.caseText,
    playerNames: request.playerNames,
    spokenStatus: {
      player1: spokenSet.has('player1') ? 'has_spoken' : 'has_not_spoken_yet',
      player2: spokenSet.has('player2') ? 'has_spoken' : 'has_not_spoken_yet',
    },
    currentSpeaker: request.speaker,
    currentSpeakerName: request.playerNames[request.speaker],
    currentTranscript: request.transcript,
    priorTurns: compactPrior,
    scriptInstruction,
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  let rawBody: unknown;
  try {
    rawBody = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  const parsed = parseRoastRequest(rawBody);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const requestData = parsed.data;
  const scriptMode = detectScriptMode(requestData);
  const candidates = getProviderCandidates();

  if (candidates.length === 0) {
    res.setHeader('X-Judge-Source', 'fallback');
    res.setHeader('X-Judge-Reason', 'no_api_key');
    res.status(200).json(getMockRoast(requestData, scriptMode));
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);
  const userPrompt = buildRoastUserPrompt(requestData, scriptMode);

  // Race configured providers concurrently within the strict 4-second server timeout.
  const raceCandidates = candidates.slice(0, 3);
  const attemptReasons: string[] = [];

  try {
    const winner = await Promise.any(
      raceCandidates.map(async (candidate) => {
        try {
          const rawModelJson = await callProviderJson(
            candidate,
            JUDGE_SYSTEM_PROMPT,
            userPrompt,
            controller.signal
          );
          const validated = normalizeRoastResponse(rawModelJson);
          if (!validated) {
            attemptReasons.push(`${candidate.provider}:invalid_json`);
            throw new Error('invalid_model_json');
          }
          return { candidate, validated };
        } catch (err) {
          const reason =
            err instanceof Error && err.name === 'AbortError'
              ? 'timeout'
              : err instanceof Error
                ? err.message.replace(/[^a-zA-Z0-9_ :-]/g, '').slice(0, 32)
                : 'error';
          attemptReasons.push(`${candidate.provider}:${reason}`);
          throw err;
        }
      })
    );

    controller.abort();
    res.setHeader('X-Judge-Source', 'live');
    res.setHeader('X-Judge-Provider', winner.candidate.provider);
    res.setHeader('X-Judge-Model', winner.candidate.model);
    res.status(200).json(winner.validated);
    return;
  } catch {
    res.setHeader('X-Judge-Source', 'fallback');
    res.setHeader(
      'X-Judge-Reason',
      (attemptReasons.join('|') || 'timeout').slice(0, 96)
    );
    res.status(200).json(getMockRoast(requestData, scriptMode));
  } finally {
    clearTimeout(timeoutId);
  }
}
