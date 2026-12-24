import { getMockVerdict, type JudgeScriptMode } from '../../src/shared/mockJudge';
import type {
  PlayerRoast,
  PlayerSlot,
  ReactionKey,
  Turn,
  VerdictRequest,
  VerdictResponse,
} from '../../src/shared/types';

declare const process: {
  env: Record<string, string | undefined>;
};

const LLM_TIMEOUT_MS = 4000;
const MAX_CASE_LENGTH = 220;
const MAX_NAME_LENGTH = 40;
const MAX_TRANSCRIPT_LENGTH = 220;
const MAX_TURNS = 6;
const MAX_LINE_LENGTH = 260;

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

type LlmProviderConfig = {
  provider: string;
  apiKey: string;
  model: string;
  baseUrl?: string;
};

const VERDICT_SYSTEM_PROMPT = `You are Judge Kalesh, a dramatic and witty Indian mock-courtroom judge delivering the final verdict for a petty roommate dispute.
Language: short, casual Roman Hindi / Hinglish by default (only use Devanagari Hindi if explicitly requested in scriptInstruction). Use familiar desi slang where it improves the joke.

Rules:
1. Roast weak logic and harmless roommate habits only. Never attack identity, caste, religion, appearance, body, health, sexuality, trauma, or real vulnerability.
2. Pick one winner ("player1" or "player2") based on the arguments, even if both are silly.
3. Give a short, dramatic ruling (1 sentence).
4. Punishment MUST be silly, safe, and reversible household task (make chai, replace chips, wash two plates, fill water bottles).
5. Return one short final roast for EACH of the two players (under 18 words each).
6. Never threaten, humiliate, or create a real-world legal claim.
7. Return strict JSON only. Do not add markdown, code fences, or extra commentary.
8. reactionKey must be "verdict_win" or "verdict_lose". The frontend plays the real local meme voice mapped to that key.

Required JSON schema:
{
  "winner": "player1",
  "ruling": "string",
  "punishment": "string",
  "roasts": [
    { "player": "player1", "line": "string" },
    { "player": "player2", "line": "string" }
  ],
  "reactionKey": "verdict_win"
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

function parseVerdictRequest(
  raw: unknown
): { ok: true; data: VerdictRequest } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const caseText = cleanText(raw.caseText, MAX_CASE_LENGTH);
  if (!caseText) {
    return { ok: false, error: `caseText must be a non-empty string up to ${MAX_CASE_LENGTH} characters.` };
  }

  if (!isPlainObject(raw.playerNames)) {
    return { ok: false, error: 'playerNames object is required.' };
  }

  const player1 = cleanText(raw.playerNames.player1, MAX_NAME_LENGTH);
  const player2 = cleanText(raw.playerNames.player2, MAX_NAME_LENGTH);
  if (!player1 || !player2) {
    return { ok: false, error: `player1 and player2 names must be non-empty strings up to ${MAX_NAME_LENGTH} characters.` };
  }

  if (!Array.isArray(raw.turns) || raw.turns.length < 1 || raw.turns.length > MAX_TURNS) {
    return { ok: false, error: `turns must be an array with 1 to ${MAX_TURNS} turns.` };
  }

  const turns: Turn[] = [];
  for (const item of raw.turns) {
    if (!isValidTurn(item)) {
      return { ok: false, error: 'turns contains an invalid turn object.' };
    }
    turns.push({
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
      turns,
    },
  };
}

function detectScriptMode(request: VerdictRequest): JudgeScriptMode {
  const sample = [
    request.caseText,
    request.playerNames.player1,
    request.playerNames.player2,
    ...request.turns.map((turn) => turn.transcript),
  ].join(' ');

  if (/[\u0900-\u097F]/.test(sample)) {
    return 'devanagari';
  }
  return 'roman';
}

function normalizeVerdictResponse(raw: unknown): VerdictResponse | null {
  if (!isPlainObject(raw)) return null;
  if (!isPlayerSlot(raw.winner)) return null;

  const ruling = cleanText(raw.ruling, MAX_LINE_LENGTH);
  const punishment = cleanText(raw.punishment, MAX_LINE_LENGTH);
  if (!ruling || !punishment) return null;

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

  if (raw.reactionKey !== 'verdict_win' && raw.reactionKey !== 'verdict_lose') {
    return null;
  }

  const roasts: PlayerRoast[] = [
    { player: 'player1', line: p1Line },
    { player: 'player2', line: p2Line },
  ];

  return {
    winner: raw.winner,
    ruling,
    punishment,
    roasts,
    reactionKey: raw.reactionKey,
  };
}

function stripJsonFences(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function getProviderConfig(): LlmProviderConfig | null {
  const apiKey = process.env.LLM_API_KEY?.trim() ?? '';
  if (!apiKey) return null;

  const provider = (process.env.LLM_PROVIDER?.trim().toLowerCase() || 'openai');
  const configuredModel = process.env.LLM_MODEL?.trim();
  const baseUrl = process.env.LLM_BASE_URL?.trim();

  const defaultModels: Record<string, string> = {
    openai: 'gpt-4o-mini',
    gemini: 'gemini-2.0-flash',
    anthropic: 'claude-3-5-haiku-latest',
    groq: 'llama-3.3-70b-versatile',
    openai_compatible: 'gpt-4o-mini',
  };

  return {
    provider,
    apiKey,
    model: configuredModel || defaultModels[provider] || 'gpt-4o-mini',
    baseUrl,
  };
}

async function callProviderJson(
  config: LlmProviderConfig,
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
          temperature: 0.8,
          maxOutputTokens: 380,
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
        max_tokens: 380,
        temperature: 0.8,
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
  } else if (config.provider === 'openai_compatible' && config.baseUrl) {
    endpoint = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  } else {
    throw new Error(`Unsupported LLM_PROVIDER: ${config.provider}`);
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.8,
      max_tokens: 380,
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

function buildVerdictUserPrompt(request: VerdictRequest, scriptMode: JudgeScriptMode): string {
  const compactTurns = request.turns.map((turn) => ({
    player: turn.player,
    name: request.playerNames[turn.player],
    transcript: turn.transcript,
  }));

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write ruling, punishment, and both final roasts in short natural Hindi (Devanagari).'
      : 'Write ruling, punishment, and both final roasts in short, casual Roman Hindi / Hinglish.';

  return JSON.stringify({
    caseText: request.caseText,
    playerNames: request.playerNames,
    turns: compactTurns,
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

  const parsed = parseVerdictRequest(rawBody);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const requestData = parsed.data;
  const scriptMode = detectScriptMode(requestData);
  const config = getProviderConfig();

  if (!config) {
    res.status(200).json(getMockVerdict(requestData, scriptMode));
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const rawModelJson = await callProviderJson(
      config,
      VERDICT_SYSTEM_PROMPT,
      buildVerdictUserPrompt(requestData, scriptMode),
      controller.signal
    );
    const validated = normalizeVerdictResponse(rawModelJson);
    if (validated) {
      res.status(200).json(validated);
      return;
    }
  } catch {
    // Provider error, timeout, or invalid JSON -> safe deterministic fallback with HTTP 200
  } finally {
    clearTimeout(timeoutId);
  }

  res.status(200).json(getMockVerdict(requestData, scriptMode));
}
