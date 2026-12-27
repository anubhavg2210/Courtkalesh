import type { PlayerSlot, ReactionKey } from '../../shared/types';

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, listener: (chunk?: unknown) => void) => void;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (payload: unknown) => void;
  end: (body?: string) => void;
}

export interface ProviderSpec {
  id: string;
  kind: 'gemini' | 'anthropic' | 'openai';
  model: string;
  apiKey: string;
  baseUrl?: string;
  useMaxCompletionTokens?: boolean;
  supportsJsonResponseFormat?: boolean;
}

export class ProviderHttpError extends Error {
  status: number;
  constructor(providerId: string, status: number, message?: string) {
    super(message || `${providerId} HTTP ${status}`);
    this.status = status;
  }
}

export const VALID_REACTION_KEYS = new Set<ReactionKey>([
  'court_open',
  'poor_me',
  'weak_excuse',
  'contradiction',
  'valid_point',
  'judge_buffering',
  'verdict_win',
  'verdict_lose',
]);

const TOTAL_BUDGET_MS = 7500;
const SINGLE_PROVIDER_MAX_MS = 3400;
const FAST_PROVIDER_ATTEMPT_MS = 2400;
const GEMINI_ATTEMPT_MS = 3200;
const MIN_ATTEMPT_BUDGET_MS = 350;

const COOLDOWN_RATE_LIMIT_MS = 60_000;
const COOLDOWN_AUTH_OR_MODEL_MS = 300_000;
const COOLDOWN_TRANSIENT_MS = 15_000;

const IP_WINDOW_MS = 60_000;
const MAX_IP_REQUESTS_PER_WINDOW = 20;

const BLOCKED_OUTPUT_PATTERNS = [
  /https?:\/\//i,
  /GEMINI_API_KEY|GROQ_API_KEY|CEREBRAS_API_KEY|OPENROUTER_API_KEY|LLM_API_KEY/i,
  /systemInstruction|requiredSchema/i,
  /\b(kill yourself|suicide|caste|religion|slur)\b/i,
];

const cooldownMap = new Map<string, number>();
const ipHits = new Map<string, number[]>();

export function resetProviderCooldowns(): void {
  cooldownMap.clear();
  ipHits.clear();
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isPlayerSlot(value: unknown): value is PlayerSlot {
  return value === 'player1' || value === 'player2';
}

export function isReactionKey(value: unknown): value is ReactionKey {
  return typeof value === 'string' && VALID_REACTION_KEYS.has(value as ReactionKey);
}

export function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

export function isSafeOutputText(text: string): boolean {
  return !BLOCKED_OUTPUT_PATTERNS.some((pattern) => pattern.test(text));
}

export function setCommonHeaders(res: ApiResponse): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN?.trim() || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader(
    'Access-Control-Expose-Headers',
    'X-Judge-Source, X-Judge-Provider, X-TTS-Source, X-TTS-Provider',
  );
}

export function getClientIp(req: ApiRequest): string {
  const headers = req.headers || {};
  const direct = headers['x-real-ip'] || headers['x-vercel-forwarded-for'];
  if (typeof direct === 'string' && direct.trim()) {
    return direct.split(',')[0].trim();
  }
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]?.trim()) {
    return forwarded[0].split(',')[0].trim();
  }
  return '';
}

export function isIpRateLimited(ip: string): boolean {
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

export async function readJsonBody(req: ApiRequest): Promise<unknown> {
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

function isCoolingDown(providerId: string, now: number): boolean {
  const until = cooldownMap.get(providerId);
  if (!until) return false;
  if (now >= until) {
    cooldownMap.delete(providerId);
    return false;
  }
  return true;
}

function setCooldown(providerId: string, durationMs: number): void {
  cooldownMap.set(providerId, Date.now() + durationMs);
}

export function getConfiguredProviders(env: NodeJS.ProcessEnv = process.env): ProviderSpec[] {
  const providers: ProviderSpec[] = [];

  // 1 & 2. Google AI Studio Flash-Lite tiers (best natural Roman Hinglish + human logic in live benchmarks)
  const geminiKey = env.GEMINI_API_KEY?.trim();
  const geminiPrimary = env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const geminiSecondary = env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.1-flash-lite';

  if (geminiKey) {
    providers.push({
      id: 'gemini-primary',
      kind: 'gemini',
      model: geminiPrimary,
      apiKey: geminiKey,
    });

    if (geminiSecondary && geminiSecondary !== geminiPrimary) {
      providers.push({
        id: 'gemini-secondary',
        kind: 'gemini',
        model: geminiSecondary,
        apiKey: geminiKey,
      });
    }
  }

  // 3. OpenRouter (strong Hinglish grammar fallback)
  const openRouterKey = env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    providers.push({
      id: 'openrouter',
      kind: 'openai',
      model: env.OPENROUTER_MODEL?.trim() || 'openrouter/free',
      apiKey: openRouterKey,
      baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
      supportsJsonResponseFormat: false,
    });
  }

  // 4. Optional Cerebras Shared Inference
  const cerebrasKey = env.CEREBRAS_API_KEY?.trim();
  if (cerebrasKey) {
    providers.push({
      id: 'cerebras',
      kind: 'openai',
      model: env.CEREBRAS_MODEL?.trim() || 'qwen-3.8-27b',
      apiKey: cerebrasKey,
      baseUrl: 'https://api.cerebras.ai/v1/chat/completions',
      useMaxCompletionTokens: true,
      supportsJsonResponseFormat: true,
    });
  }

  // 5. Groq Free Tier (fastest latency, last resort because Qwen 3.8 Hinglish is weaker than Gemini)
  const groqKey = env.GROQ_API_KEY?.trim();
  if (groqKey) {
    providers.push({
      id: 'groq',
      kind: 'openai',
      model: env.GROQ_MODEL?.trim() || 'qwen/qwen3.8-27b',
      apiKey: groqKey,
      baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
      supportsJsonResponseFormat: true,
    });
  }

  // 6. Optional legacy single-provider env fallback (LLM_API_KEY / LLM_PROVIDER / LLM_MODEL)
  const legacyKey = env.LLM_API_KEY?.trim();
  if (legacyKey) {
    const legacyProvider = env.LLM_PROVIDER?.trim().toLowerCase() || 'openai';
    const legacyModel = env.LLM_MODEL?.trim();
    const legacyBase = env.LLM_BASE_URL?.trim();

    if (legacyProvider === 'gemini') {
      providers.push({
        id: 'legacy-gemini',
        kind: 'gemini',
        model: legacyModel || 'gemini-3.5-flash-lite',
        apiKey: legacyKey,
      });
    } else if (legacyProvider === 'anthropic') {
      providers.push({
        id: 'legacy-anthropic',
        kind: 'anthropic',
        model: legacyModel || 'claude-3-5-haiku-latest',
        apiKey: legacyKey,
      });
    } else {
      const baseUrl =
        legacyProvider === 'groq'
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : legacyProvider === 'openai_compatible' && legacyBase
            ? `${legacyBase.replace(/\/+$/, '')}/chat/completions`
            : 'https://api.openai.com/v1/chat/completions';

      providers.push({
        id: `legacy-${legacyProvider}`,
        kind: 'openai',
        model: legacyModel || 'gpt-4o-mini',
        apiKey: legacyKey,
        baseUrl,
        supportsJsonResponseFormat: true,
      });
    }
  }

  return providers;
}

export function extractJsonObject(raw: string): unknown {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const withoutFences = withoutThink
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFences);
  } catch {
    const firstBrace = withoutFences.indexOf('{');
    const lastBrace = withoutFences.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(withoutFences.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Response is not valid JSON');
  }
}

async function callGeminiProvider(
  spec: ProviderSpec,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
  maxOutputTokens: number,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const generationConfig: Record<string, unknown> = {
    responseMimeType: 'application/json',
    temperature: 0.68,
    maxOutputTokens,
  };

  if (spec.model.startsWith('gemini-2.5')) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  } else if (spec.model.startsWith('gemini-3')) {
    const level = spec.model.includes('flash-lite') ? 'MINIMAL' : 'LOW';
    generationConfig.thinkingConfig = { thinkingLevel: level };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(spec.model)}:generateContent?key=${encodeURIComponent(spec.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig,
      }),
    });

    if (!res.ok) {
      throw new ProviderHttpError(spec.id, res.status);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error(`${spec.id} empty response`);
    }
    return rawText;
  } finally {
    clearTimeout(timer);
  }
}

async function callAnthropicProvider(
  spec: ProviderSpec,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
  maxOutputTokens: number,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': spec.apiKey,
        'anthropic-version': '2023-06-01',
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: spec.model,
        max_tokens: maxOutputTokens,
        temperature: 0.78,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!res.ok) {
      throw new ProviderHttpError(spec.id, res.status);
    }

    const data = (await res.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const rawText = data.content?.find((block) => block.type === 'text')?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error(`${spec.id} empty response`);
    }
    return rawText;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiCompatibleProvider(
  spec: ProviderSpec,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
  maxOutputTokens: number,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const payload: Record<string, unknown> = {
    model: spec.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.78,
  };

  if (spec.useMaxCompletionTokens) {
    payload.max_completion_tokens = maxOutputTokens;
  } else {
    payload.max_tokens = maxOutputTokens;
  }

  if (spec.supportsJsonResponseFormat) {
    payload.response_format = { type: 'json_object' };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${spec.apiKey}`,
  };

  if (spec.id === 'openrouter') {
    headers['HTTP-Referer'] = process.env.ALLOWED_ORIGIN?.trim() || 'https://courtkalesh.app';
    headers['X-Title'] = 'Court Kalesh';
  }

  try {
    const res = await fetch(spec.baseUrl!, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new ProviderHttpError(spec.id, res.status);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawText = data?.choices?.[0]?.message?.content;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error(`${spec.id} empty response`);
    }
    return rawText;
  } finally {
    clearTimeout(timer);
  }
}

function classifyCooldownMs(err: unknown): number {
  if (err instanceof ProviderHttpError) {
    if (err.status === 429) return COOLDOWN_RATE_LIMIT_MS;
    if (err.status === 401 || err.status === 402 || err.status === 403 || err.status === 404) {
      return COOLDOWN_AUTH_OR_MODEL_MS;
    }
  }
  return COOLDOWN_TRANSIENT_MS;
}

export async function runProviderWaterfall<T>(
  systemPrompt: string,
  userPrompt: string,
  validate: (parsed: unknown) => T | null,
  maxOutputTokens = 360,
): Promise<{ result: T; providerId: string } | null> {
  const allProviders = getConfiguredProviders();
  const now = Date.now();
  const eligible = allProviders.filter((p) => !isCoolingDown(p.id, now));

  if (eligible.length === 0) {
    return null;
  }

  const deadline = now + TOTAL_BUDGET_MS;

  for (let i = 0; i < eligible.length; i += 1) {
    const spec = eligible[i];
    const remainingMs = deadline - Date.now();
    if (remainingMs < MIN_ATTEMPT_BUDGET_MS) {
      break;
    }

    const providersLeft = eligible.length - i;
    const perAttemptCap =
      spec.kind === 'gemini' ? GEMINI_ATTEMPT_MS : FAST_PROVIDER_ATTEMPT_MS;
    const attemptTimeoutMs =
      eligible.length === 1
        ? Math.min(SINGLE_PROVIDER_MAX_MS, remainingMs)
        : providersLeft > 1
          ? Math.min(perAttemptCap, remainingMs)
          : remainingMs;

    try {
      const raw =
        spec.kind === 'gemini'
          ? await callGeminiProvider(spec, systemPrompt, userPrompt, attemptTimeoutMs, maxOutputTokens)
          : spec.kind === 'anthropic'
            ? await callAnthropicProvider(spec, systemPrompt, userPrompt, attemptTimeoutMs, maxOutputTokens)
            : await callOpenAiCompatibleProvider(spec, systemPrompt, userPrompt, attemptTimeoutMs, maxOutputTokens);

      const parsed = extractJsonObject(raw);
      const validated = validate(parsed);
      if (validated) {
        return { result: validated, providerId: `${spec.id}:${spec.model}` };
      }

      setCooldown(spec.id, COOLDOWN_TRANSIENT_MS);
    } catch (err) {
      setCooldown(spec.id, classifyCooldownMs(err));
    }
  }

  return null;
}
