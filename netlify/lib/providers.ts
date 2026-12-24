export interface ProviderSpec {
  id: string;
  kind: 'gemini' | 'openai';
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

const TOTAL_BUDGET_MS = 3500;
const SINGLE_PROVIDER_MAX_MS = 3400;
const FAST_PROVIDER_ATTEMPT_MS = 1400;
const GEMINI_ATTEMPT_MS = 2500;
const MIN_ATTEMPT_BUDGET_MS = 350;

const COOLDOWN_RATE_LIMIT_MS = 60_000;
const COOLDOWN_AUTH_OR_MODEL_MS = 300_000;
const COOLDOWN_TRANSIENT_MS = 15_000;

const cooldownMap = new Map<string, number>();

export function resetProviderCooldowns(): void {
  cooldownMap.clear();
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

  // 1. Groq first when configured: empirically ~500-750ms, saving full budget if fallback needed.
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

  // 2 & 3. Google AI Studio Flash-Lite tiers (fast JSON, MINIMAL thinking).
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

  // 5. OpenRouter Free Router as final live catch-all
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
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const generationConfig: Record<string, unknown> = {
    responseMimeType: 'application/json',
    temperature: 0.9,
    maxOutputTokens: 360,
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

async function callOpenAiCompatibleProvider(
  spec: ProviderSpec,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const payload: Record<string, unknown> = {
    model: spec.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.9,
  };

  if (spec.useMaxCompletionTokens) {
    payload.max_completion_tokens = 360;
  } else {
    payload.max_tokens = 360;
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
          ? await callGeminiProvider(spec, systemPrompt, userPrompt, attemptTimeoutMs)
          : await callOpenAiCompatibleProvider(spec, systemPrompt, userPrompt, attemptTimeoutMs);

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
