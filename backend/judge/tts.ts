import {
  cleanText,
  getClientIp,
  isPlainObject,
  readJsonBody,
  setCommonHeaders,
  type ApiRequest,
  type ApiResponse,
} from './_providers';

const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const DEFAULT_TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const DEFAULT_TTS_TERTIARY_MODEL = 'gemini-2.5-flash-preview-tts';
const DEFAULT_TTS_VOICE = 'en-in-advisor-3';
const DEFAULT_STANDARD_MALE_VOICE = 'Orus';

const MAX_TTS_TEXT_LENGTH = 450;
const TOTAL_TTS_BUDGET_MS = 8500;
const PER_ATTEMPT_TIMEOUT_MS = 4800;
const MIN_ATTEMPT_BUDGET_MS = 1200;
const MAX_CACHE_ENTRIES = 48;
const TTS_IP_WINDOW_MS = 60_000;
const MAX_TTS_IP_REQUESTS = 30;
const MODEL_COOLDOWN_RATE_LIMIT_MS = 60_000;
const MODEL_COOLDOWN_AUTH_MS = 300_000;
const MODEL_COOLDOWN_TRANSIENT_MS = 15_000;

interface CachedTtsAudio {
  audioBase64: string;
  mimeType: string;
  voice: string;
  model: string;
}

interface TtsAttemptTarget {
  model: string;
  voice: string;
}

const ttsAudioCache = new Map<string, CachedTtsAudio>();
const ttsIpHits = new Map<string, number[]>();
const ttsModelCooldowns = new Map<string, number>();

export function resetTtsState(): void {
  ttsAudioCache.clear();
  ttsIpHits.clear();
  ttsModelCooldowns.clear();
}

function isTtsIpRateLimited(ip: string): boolean {
  if (!ip) return false;
  const now = Date.now();
  const recent = (ttsIpHits.get(ip) || []).filter((ts) => now - ts < TTS_IP_WINDOW_MS);
  if (recent.length >= MAX_TTS_IP_REQUESTS) {
    ttsIpHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ttsIpHits.set(ip, recent);
  return false;
}

function isModelCoolingDown(model: string, now: number): boolean {
  const until = ttsModelCooldowns.get(model);
  if (!until) return false;
  if (now >= until) {
    ttsModelCooldowns.delete(model);
    return false;
  }
  return true;
}

function getCacheEntry(key: string): CachedTtsAudio | null {
  const entry = ttsAudioCache.get(key);
  if (!entry) return null;
  ttsAudioCache.delete(key);
  ttsAudioCache.set(key, entry);
  return entry;
}

function setCacheEntry(key: string, value: CachedTtsAudio): void {
  if (ttsAudioCache.has(key)) {
    ttsAudioCache.delete(key);
  } else if (ttsAudioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, value);
}

/**
 * Clean punctuation slightly so neural TTS pauses naturally without altering words.
 */
function normalizeTextForTts(input: string): string {
  return input
    .replace(/\s+/g, ' ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/"+/g, '')
    .trim();
}

/**
 * Wrap raw PCM (audio/L16) with a WAV header if an alternate TTS model omits container framing.
 */
function ensurePlayableAudio(
  audioBase64: string,
  rawMimeType: string,
): { audioBase64: string; mimeType: string } {
  const normalizedMime = rawMimeType.toLowerCase();
  if (!normalizedMime.includes('l16') && !normalizedMime.includes('pcm')) {
    return {
      audioBase64,
      mimeType: rawMimeType || 'audio/wav',
    };
  }

  const rateMatch = /rate=(\d+)/i.exec(rawMimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
  const pcmBuffer = Buffer.from(audioBase64, 'base64');
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  return {
    audioBase64: Buffer.concat([wavHeader, pcmBuffer]).toString('base64'),
    mimeType: 'audio/wav',
  };
}

function getCandidateTargets(): TtsAttemptTarget[] {
  const primaryModel = process.env.GEMINI_TTS_MODEL?.trim() || DEFAULT_TTS_MODEL;
  const primaryVoice = process.env.GEMINI_TTS_VOICE?.trim() || DEFAULT_TTS_VOICE;
  const fallbackModel = process.env.GEMINI_TTS_FALLBACK_MODEL?.trim() || DEFAULT_TTS_FALLBACK_MODEL;

  const targets: TtsAttemptTarget[] = [{ model: primaryModel, voice: primaryVoice }];
  const seenModels = new Set<string>([primaryModel]);

  if (fallbackModel && !seenModels.has(fallbackModel)) {
    targets.push({ model: fallbackModel, voice: primaryVoice });
    seenModels.add(fallbackModel);
  }

  if (!seenModels.has(DEFAULT_TTS_TERTIARY_MODEL)) {
    targets.push({ model: DEFAULT_TTS_TERTIARY_MODEL, voice: DEFAULT_STANDARD_MALE_VOICE });
  }

  return targets;
}

async function synthesizeWithGeminiTts(
  apiKey: string,
  model: string,
  voiceName: string,
  text: string,
  timeoutMs: number,
): Promise<{ audioBase64: string; mimeType: string; status?: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      }),
    });

    if (!response.ok) {
      return { audioBase64: '', mimeType: '', status: response.status };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string };
          }>;
        };
      }>;
    };

    const inlineData = payload?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawBase64 = typeof inlineData?.data === 'string' ? inlineData.data.trim() : '';
    const rawMime = typeof inlineData?.mimeType === 'string' ? inlineData.mimeType : 'audio/wav';

    if (!rawBase64) {
      return { audioBase64: '', mimeType: '' };
    }

    return ensurePlayableAudio(rawBase64, rawMime);
  } finally {
    clearTimeout(timer);
  }
}

function sendFallback(res: ApiResponse, reason: string): void {
  res.setHeader('X-TTS-Source', 'fallback');
  res.status(200).json({ fallback: true, reason });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  setCommonHeaders(res);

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

  if (!isPlainObject(rawBody)) {
    res.status(400).json({ error: 'Request body must be a JSON object.' });
    return;
  }

  const cleanedText = cleanText(rawBody.text, MAX_TTS_TEXT_LENGTH);
  if (!cleanedText) {
    res.status(400).json({
      error: `text must be a non-empty string up to ${MAX_TTS_TEXT_LENGTH} characters.`,
    });
    return;
  }

  const spokenText = normalizeTextForTts(cleanedText);
  if (!spokenText) {
    res.status(400).json({ error: 'text must contain speakable characters.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    sendFallback(res, 'missing_api_key');
    return;
  }

  if (isTtsIpRateLimited(getClientIp(req))) {
    sendFallback(res, 'rate_limited');
    return;
  }

  const targets = getCandidateTargets();
  const primary = targets[0];
  const cacheKey = `${primary.voice}::${spokenText}`;

  const cached = getCacheEntry(cacheKey);
  if (cached) {
    res.setHeader('X-TTS-Source', 'cache');
    res.status(200).json({
      fallback: false,
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      voice: cached.voice,
      model: cached.model,
    });
    return;
  }

  const now = Date.now();
  const eligible = targets.filter((t) => !isModelCoolingDown(t.model, now));
  if (eligible.length === 0) {
    sendFallback(res, 'upstream_cooldown');
    return;
  }

  const deadline = now + TOTAL_TTS_BUDGET_MS;
  let lastReason = 'synthesis_unavailable';

  for (let i = 0; i < eligible.length; i += 1) {
    const target = eligible[i];
    const remainingMs = deadline - Date.now();
    if (remainingMs < MIN_ATTEMPT_BUDGET_MS) {
      break;
    }

    const targetsLeft = eligible.length - i;
    const timeoutMs = targetsLeft > 1 ? Math.min(PER_ATTEMPT_TIMEOUT_MS, remainingMs) : remainingMs;

    try {
      const result = await synthesizeWithGeminiTts(
        apiKey,
        target.model,
        target.voice,
        spokenText,
        timeoutMs,
      );

      if (result.audioBase64) {
        const entry: CachedTtsAudio = {
          audioBase64: result.audioBase64,
          mimeType: result.mimeType,
          voice: target.voice,
          model: target.model,
        };
        setCacheEntry(cacheKey, entry);
        res.setHeader('X-TTS-Source', 'live');
        res.status(200).json({
          fallback: false,
          audioBase64: entry.audioBase64,
          mimeType: entry.mimeType,
          voice: entry.voice,
          model: entry.model,
        });
        return;
      }

      if (result.status === 401 || result.status === 403) {
        ttsModelCooldowns.set(target.model, Date.now() + MODEL_COOLDOWN_AUTH_MS);
        lastReason = `upstream_${result.status}`;
      } else if (result.status === 429) {
        ttsModelCooldowns.set(target.model, Date.now() + MODEL_COOLDOWN_RATE_LIMIT_MS);
        lastReason = 'upstream_429';
      } else {
        ttsModelCooldowns.set(target.model, Date.now() + MODEL_COOLDOWN_TRANSIENT_MS);
      }
    } catch {
      ttsModelCooldowns.set(target.model, Date.now() + MODEL_COOLDOWN_TRANSIENT_MS);
    }
  }

  sendFallback(res, lastReason);
}
