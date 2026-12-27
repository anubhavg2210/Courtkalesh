import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createInterface, type Interface as ReadlineInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import {
  hasUnknownLatinForPiper,
  prepareEdgeHinglishText,
  prepareGeminiHinglishText,
  preparePiperHinglishText,
} from '../../shared/hinglishSpeech';
import {
  DEFAULT_JUDGE_ID,
  getJudgePersona,
  isJudgePersonaId,
  type JudgePersona,
  type JudgePersonaId,
} from '../../shared/judges';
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
const TOTAL_TTS_BUDGET_MS = 28_000;
const PER_ATTEMPT_TIMEOUT_MS = 6000;
const MIN_ATTEMPT_BUDGET_MS = 1200;
const MAX_CACHE_ENTRIES = 48;
const TTS_IP_WINDOW_MS = 60_000;
const MAX_TTS_IP_REQUESTS = 30;
const MODEL_COOLDOWN_RATE_LIMIT_MS = 60_000;
const MODEL_COOLDOWN_AUTH_MS = 300_000;
const MODEL_COOLDOWN_TRANSIENT_MS = 15_000;
const EDGE_CLOCK_SYNC_INTERVAL_MS = 10 * 60_000;

type TtsProviderName = 'piper' | 'gemini' | 'edge';

interface CachedTtsAudio {
  audioBase64: string;
  mimeType: string;
  voice: string;
  model: string;
  provider: TtsProviderName;
}

interface TtsAttemptTarget {
  model: string;
  voice: string;
}

export type EdgeTtsSynthesizer = (
  persona: JudgePersona,
  rawText: string,
  protectedWords: string[],
  timeoutMs: number,
) => Promise<{ audioBase64: string; mimeType: string }>;

export type PiperTtsSynthesizer = (
  persona: JudgePersona,
  preparedText: string,
  timeoutMs: number,
) => Promise<{ audioBase64: string; mimeType: string }>;

interface PiperPaths {
  scriptPath: string;
  voicesDir: string;
}

interface PendingPiperJob {
  resolve: (value: { audioBase64: string; mimeType: string }) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const ttsAudioCache = new Map<string, CachedTtsAudio>();
const piperDevanagariCache = new Map<string, string>();
const MAX_TRANSLIT_CACHE_ENTRIES = 64;
const ttsIpHits = new Map<string, number[]>();
const ttsModelCooldowns = new Map<string, number>();

let customEdgeSynthesizer: EdgeTtsSynthesizer | null = null;
let customPiperSynthesizer: PiperTtsSynthesizer | null = null;
let lastEdgeClockSyncAt = 0;

let piperChild: ChildProcessWithoutNullStreams | null = null;
let piperReadline: ReadlineInterface | null = null;
let piperStartupPromise: Promise<void> | null = null;
let piperExitHookRegistered = false;
let piperReqSeq = 0;
const pendingPiperJobs = new Map<string, PendingPiperJob>();
const warmedPiperModels = new Set<'pratham' | 'rohan'>();

function resolvePiperPaths(): PiperPaths | null {
  const cwd = process.cwd();
  const here = path.dirname(fileURLToPath(import.meta.url));
  const scriptCandidates = [
    path.resolve(cwd, 'backend', 'judge', 'piper_worker.py'),
    path.resolve(here, 'piper_worker.py'),
    path.resolve(here, '..', '..', 'backend', 'judge', 'piper_worker.py'),
  ];
  const voicesCandidates = [
    process.env.PIPER_VOICES_DIR?.trim() || '',
    path.resolve(cwd, '.cache', 'piper-voices'),
    path.resolve(here, '..', '..', '.cache', 'piper-voices'),
  ].filter(Boolean);

  const scriptPath = scriptCandidates.find((candidate) => existsSync(candidate));
  const voicesDir = voicesCandidates.find((dir) =>
    existsSync(path.join(dir, 'hi_IN-pratham-medium.onnx')),
  );

  if (!scriptPath || !voicesDir) return null;
  return { scriptPath, voicesDir };
}

function isLocalPiperReady(): boolean {
  if (process.env.DISABLE_LOCAL_PIPER === '1') return false;
  return Boolean(customPiperSynthesizer || resolvePiperPaths());
}

function terminatePiperWorker(): void {
  for (const [, job] of pendingPiperJobs) {
    clearTimeout(job.timer);
    job.reject(new Error('Piper worker stopped'));
  }
  pendingPiperJobs.clear();
  warmedPiperModels.clear();
  piperStartupPromise = null;
  if (piperReadline) {
    try {
      piperReadline.close();
    } catch {
      // Ignore close error
    }
    piperReadline = null;
  }
  if (piperChild) {
    try {
      piperChild.kill();
    } catch {
      // Ignore kill error
    }
    piperChild = null;
  }
}

export function setEdgeTtsSynthesizerForTest(fn: EdgeTtsSynthesizer | null): void {
  customEdgeSynthesizer = fn;
}

export function setPiperTtsSynthesizerForTest(fn: PiperTtsSynthesizer | null): void {
  customPiperSynthesizer = fn;
}

export function resetTtsState(): void {
  ttsAudioCache.clear();
  piperDevanagariCache.clear();
  ttsIpHits.clear();
  ttsModelCooldowns.clear();
  customEdgeSynthesizer = null;
  customPiperSynthesizer = null;
  lastEdgeClockSyncAt = 0;
  (MsEdgeTTS as unknown as { _clockOffsetMs?: number })._clockOffsetMs = 0;
  terminatePiperWorker();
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

function isModelCoolingDown(modelKey: string, now: number): boolean {
  const until = ttsModelCooldowns.get(modelKey);
  if (!until) return false;
  if (now >= until) {
    ttsModelCooldowns.delete(modelKey);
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

function getProviderOrder(): TtsProviderName[] {
  const raw = process.env.TTS_PROVIDER_ORDER?.trim().toLowerCase();
  if (raw) {
    const parsed = raw
      .split(',')
      .map((item) => item.trim())
      .filter(
        (item): item is TtsProviderName =>
          item === 'piper' || item === 'gemini' || item === 'edge',
      );
    if (parsed.length > 0) return Array.from(new Set(parsed));
  }

  return ['edge'];
}

async function ensurePiperWorker(paths: PiperPaths, timeoutMs: number): Promise<ChildProcessWithoutNullStreams> {
  if (piperChild && !piperChild.killed && piperChild.exitCode === null) {
    if (piperStartupPromise) await piperStartupPromise;
    return piperChild;
  }

  terminatePiperWorker();

  const pythonCmd = process.env.PIPER_PYTHON?.trim() || 'python';
  const child = spawn(pythonCmd, [paths.scriptPath, paths.voicesDir], {
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  piperChild = child;

  if (!piperExitHookRegistered) {
    piperExitHookRegistered = true;
    process.once('exit', terminatePiperWorker);
  }

  const rl = createInterface({ input: child.stdout });
  piperReadline = rl;

  let readySettled = false;
  piperStartupPromise = new Promise<void>((resolve, reject) => {
    const startTimer = setTimeout(() => {
      if (!readySettled) {
        readySettled = true;
        reject(new Error('Piper worker startup timed out'));
      }
    }, Math.max(Math.min(timeoutMs, 20_000), 12_000));

    rl.on('line', (line) => {
      if (!line.trim()) return;
      let msg: {
        ready?: boolean;
        id?: string;
        ok?: boolean;
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      try {
        msg = JSON.parse(line);
      } catch {
        return;
      }

      if (msg.ready) {
        if (!readySettled) {
          readySettled = true;
          clearTimeout(startTimer);
          resolve();
        }
        return;
      }

      const jobId = typeof msg.id === 'string' ? msg.id : '';
      const job = pendingPiperJobs.get(jobId);
      if (!job) return;
      pendingPiperJobs.delete(jobId);
      clearTimeout(job.timer);

      if (msg.ok && typeof msg.audioBase64 === 'string' && msg.audioBase64) {
        job.resolve({
          audioBase64: msg.audioBase64,
          mimeType: msg.mimeType || 'audio/wav',
        });
      } else {
        job.reject(new Error(msg.error || 'Piper synthesis failed'));
      }
    });

    child.once('error', (err) => {
      if (!readySettled) {
        readySettled = true;
        clearTimeout(startTimer);
        reject(err);
      }
      terminatePiperWorker();
    });

    child.once('exit', () => {
      if (!readySettled) {
        readySettled = true;
        clearTimeout(startTimer);
        reject(new Error('Piper worker exited unexpectedly'));
      }
      terminatePiperWorker();
    });
  });

  await piperStartupPromise;
  return child;
}

async function synthesizeWithPiperDefault(
  persona: JudgePersona,
  preparedText: string,
  timeoutMs: number,
): Promise<{ audioBase64: string; mimeType: string }> {
  const paths = resolvePiperPaths();
  if (!paths) {
    throw new Error('Piper local models unavailable');
  }

  const child = await ensurePiperWorker(paths, timeoutMs);
  const reqId = `piper-${++piperReqSeq}`;

  return new Promise<{ audioBase64: string; mimeType: string }>((resolve, reject) => {
    const timer = setTimeout(() => {
      pendingPiperJobs.delete(reqId);
      reject(new Error('Piper synthesis timed out'));
    }, timeoutMs);

    pendingPiperJobs.set(reqId, { resolve, reject, timer });

    const payload = JSON.stringify({
      id: reqId,
      voice: persona.piperModel,
      text: preparedText,
      lengthScale: persona.piperLengthScale,
      noiseScale: persona.piperNoiseScale,
      noiseWScale: 0.8,
      pitchFactor: persona.piperPitchFactor,
    });

    child.stdin.write(`${payload}\n`, (err) => {
      if (err) {
        const job = pendingPiperJobs.get(reqId);
        if (job) {
          pendingPiperJobs.delete(reqId);
          clearTimeout(job.timer);
          job.reject(err);
        }
      }
    });
  }).then((res) => {
    warmedPiperModels.add(persona.piperModel);
    return res;
  });
}

let warmEnginePromise: Promise<void> | null = null;

/**
 * Pre-loads local Piper Indian neural models at server boot so even the very first
 * Judge turn plays fast with zero cold-start delay.
 */
export async function warmTtsEngine(): Promise<void> {
  if (!isLocalPiperReady() || customPiperSynthesizer) return;
  const order = getProviderOrder();
  if (!order.includes('piper')) return;
  if (warmEnginePromise) return warmEnginePromise;

  warmEnginePromise = (async () => {
    const paths = resolvePiperPaths();
    if (!paths) return;
    try {
      await ensurePiperWorker(paths, 25_000);
      for (const modelKey of ['pratham', 'rohan'] as const) {
        if (warmedPiperModels.has(modelKey)) continue;
        const persona = getJudgePersona(modelKey === 'rohan' ? 'warden' : 'kalesh');
        await synthesizeWithPiperDefault(persona, 'नमस्ते।', 20_000);
      }
      console.log('[tts] Pre-warmed local Piper Indian neural voices (pratham + rohan)');
    } catch {
      // Non-fatal: first request can still load lazily
    }
  })().finally(() => {
    warmEnginePromise = null;
  });

  return warmEnginePromise;
}

function getGeminiCandidateTargets(persona: JudgePersona, judgeId: JudgePersonaId): TtsAttemptTarget[] {
  const primaryModel = process.env.GEMINI_TTS_MODEL?.trim() || DEFAULT_TTS_MODEL;
  const envVoice = process.env.GEMINI_TTS_VOICE?.trim();
  const primaryVoice =
    judgeId === DEFAULT_JUDGE_ID
      ? envVoice || persona.geminiVoice || DEFAULT_TTS_VOICE
      : persona.geminiVoice;
  const fallbackModel = process.env.GEMINI_TTS_FALLBACK_MODEL?.trim() || DEFAULT_TTS_FALLBACK_MODEL;

  const targets: TtsAttemptTarget[] = [{ model: primaryModel, voice: primaryVoice }];
  const seenModels = new Set<string>([primaryModel]);

  if (fallbackModel && !seenModels.has(fallbackModel)) {
    targets.push({ model: fallbackModel, voice: primaryVoice });
    seenModels.add(fallbackModel);
  }

  if (!seenModels.has(DEFAULT_TTS_TERTIARY_MODEL)) {
    const standardVoice =
      judgeId === DEFAULT_JUDGE_ID ? DEFAULT_STANDARD_MALE_VOICE : persona.geminiFallbackVoice;
    targets.push({
      model: DEFAULT_TTS_TERTIARY_MODEL,
      voice: standardVoice || DEFAULT_STANDARD_MALE_VOICE,
    });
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

const EDGE_VOICES_URL =
  'https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=6A5AA1D4EAFF4E9FB37E23D68491D6F4';

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function syncEdgeClockIfNeeded(): Promise<void> {
  const now = Date.now();
  if (now - lastEdgeClockSyncAt < EDGE_CLOCK_SYNC_INTERVAL_MS) return;
  lastEdgeClockSyncAt = now;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    const res = await fetch(EDGE_VOICES_URL, {
      method: 'HEAD',
      signal: controller.signal,
    });
    const dateHeader = res.headers.get('date');
    const serverMs = dateHeader ? Date.parse(dateHeader) : NaN;
    if (Number.isFinite(serverMs)) {
      (MsEdgeTTS as unknown as { _clockOffsetMs?: number })._clockOffsetMs = serverMs - Date.now();
    }
  } catch {
    // Best-effort clock sync; MsEdgeTTS handles explicit 403 skew fallback too
  } finally {
    clearTimeout(timer);
  }
}

async function runSingleEdgeSocketAttempt(
  persona: JudgePersona,
  xmlSafeText: string,
  timeoutMs: number,
  abortSignal?: AbortSignal,
): Promise<{ audioBase64: string; mimeType: string }> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: Math.min(timeoutMs, 6000),
    synthesisTimeoutMs: timeoutMs,
  });

  let timer: ReturnType<typeof setTimeout> | null = null;
  let abortedHandler: (() => void) | null = null;

  try {
    if (abortSignal?.aborted) {
      throw new Error('Edge TTS attempt aborted');
    }

    await tts.setMetadata(persona.edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    if (abortSignal?.aborted) {
      throw new Error('Edge TTS attempt aborted');
    }

    const { audioStream } = tts.toStream(xmlSafeText, {
      pitch: persona.edgePitch,
      rate: persona.edgeRate,
    });

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      let settled = false;

      const finishErr = (err: unknown) => {
        if (settled) return;
        settled = true;
        reject(err);
      };

      abortedHandler = () => {
        try {
          audioStream.destroy(new Error('Edge TTS race loser closed'));
        } catch {
          // Ignore destroy failure
        }
        finishErr(new Error('Edge TTS race loser closed'));
      };
      if (abortSignal) {
        abortSignal.addEventListener('abort', abortedHandler, { once: true });
      }

      timer = setTimeout(() => {
        try {
          audioStream.destroy(new Error('Edge TTS stream timed out'));
        } catch {
          // Ignore destroy failure
        }
        finishErr(new Error('Edge TTS stream timed out'));
      }, timeoutMs);

      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        if (settled) return;
        settled = true;
        resolve(Buffer.concat(chunks));
      });
      audioStream.on('error', finishErr);
    });

    if (buffer.length === 0) {
      throw new Error('Edge TTS returned empty audio');
    }

    return {
      audioBase64: buffer.toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } finally {
    if (timer) clearTimeout(timer);
    if (abortedHandler && abortSignal) {
      abortSignal.removeEventListener('abort', abortedHandler);
    }
    try {
      tts.close();
    } catch {
      // Ignore WebSocket cleanup failures
    }
  }
}

async function raceEdgeSockets(
  concurrency: number,
  persona: JudgePersona,
  xmlSafeText: string,
  timeoutMs: number,
): Promise<{ audioBase64: string; mimeType: string }> {
  const controllers = Array.from({ length: concurrency }, () => new AbortController());
  const attempts = controllers.map((controller) =>
    runSingleEdgeSocketAttempt(persona, xmlSafeText, timeoutMs, controller.signal).then((res) => {
      for (const other of controllers) {
        if (other !== controller) other.abort();
      }
      return res;
    }),
  );

  try {
    return await Promise.any(attempts);
  } finally {
    for (const c of controllers) {
      c.abort();
    }
  }
}

function splitSpeechForEdge(rawText: string): string[] {
  const trimmed = rawText.trim();
  if (trimmed.length <= 190) return [trimmed];

  const boundaryMatches = Array.from(trimmed.matchAll(/[.!?।]+\s+/g));
  const mid = Math.floor(trimmed.length / 2);
  let bestSplit = -1;
  let bestDist = Infinity;

  for (const match of boundaryMatches) {
    const endIdx = (match.index ?? 0) + match[0].length;
    if (endIdx < 50 || trimmed.length - endIdx < 45) continue;
    const dist = Math.abs(endIdx - mid);
    if (dist < bestDist) {
      bestDist = dist;
      bestSplit = endIdx;
    }
  }

  if (bestSplit === -1) {
    const commaMatches = Array.from(trimmed.matchAll(/[—–,;:]\s+/g));
    for (const match of commaMatches) {
      const endIdx = (match.index ?? 0) + match[0].length;
      if (endIdx < 50 || trimmed.length - endIdx < 45) continue;
      const dist = Math.abs(endIdx - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = endIdx;
      }
    }
  }

  if (bestSplit === -1) return [trimmed];
  const first = trimmed.slice(0, bestSplit).trim();
  const second = trimmed.slice(bestSplit).trim();
  return first && second ? [first, second] : [trimmed];
}

async function synthesizeEdgeChunkWithRetries(
  persona: JudgePersona,
  xmlSafeText: string,
  deadline: number,
): Promise<{ audioBase64: string; mimeType: string }> {
  const isLong = xmlSafeText.length > 90;
  const rounds: Array<{ concurrency: number; pauseBeforeMs: number; capMs: number }> = isLong
    ? [
        { concurrency: 1, pauseBeforeMs: 0, capMs: 14_000 },
        { concurrency: 2, pauseBeforeMs: 220, capMs: 11_000 },
      ]
    : [
        { concurrency: 1, pauseBeforeMs: 0, capMs: 7500 },
        { concurrency: 2, pauseBeforeMs: 220, capMs: 7500 },
        { concurrency: 2, pauseBeforeMs: 260, capMs: 6500 },
      ];

  let lastErr: unknown;
  for (let i = 0; i < rounds.length; i += 1) {
    const round = rounds[i];
    if (round.pauseBeforeMs > 0) {
      const remBeforePause = deadline - Date.now();
      if (remBeforePause <= MIN_ATTEMPT_BUDGET_MS + round.pauseBeforeMs) break;
      await delayMs(round.pauseBeforeMs);
    }

    const rem = deadline - Date.now();
    if (rem < MIN_ATTEMPT_BUDGET_MS) break;

    const attemptTimeout = Math.min(rem, round.capMs);
    try {
      return round.concurrency === 1
        ? await runSingleEdgeSocketAttempt(persona, xmlSafeText, attemptTimeout)
        : await raceEdgeSockets(round.concurrency, persona, xmlSafeText, attemptTimeout);
    } catch (err) {
      lastErr = err;
      const inner = err instanceof AggregateError ? err.errors[0] : err;
      const msg = inner instanceof Error ? inner.message : String(inner);
      console.warn(`[tts] Edge attempt ${i + 1} failed: ${msg}`);
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('Edge TTS synthesis failed');
}

async function synthesizeWithEdgeTtsReliable(
  persona: JudgePersona,
  rawText: string,
  protectedWords: string[],
  deadline: number,
): Promise<{ audioBase64: string; mimeType: string }> {
  await syncEdgeClockIfNeeded();

  const rawChunks = splitSpeechForEdge(rawText);
  if (rawChunks.length === 1) {
    const xmlSafeText = prepareEdgeHinglishText(rawChunks[0], persona.edgeVoice, protectedWords);
    if (!xmlSafeText) return { audioBase64: '', mimeType: '' };
    return synthesizeEdgeChunkWithRetries(persona, xmlSafeText, deadline);
  }

  const xmlChunks = rawChunks
    .map((chunk) => prepareEdgeHinglishText(chunk, persona.edgeVoice, protectedWords))
    .filter(Boolean);
  if (xmlChunks.length === 0) return { audioBase64: '', mimeType: '' };
  if (xmlChunks.length === 1) {
    return synthesizeEdgeChunkWithRetries(persona, xmlChunks[0], deadline);
  }

  const partResults = await Promise.all(
    xmlChunks.map((xml) => synthesizeEdgeChunkWithRetries(persona, xml, deadline)),
  );
  const combined = Buffer.concat(partResults.map((part) => Buffer.from(part.audioBase64, 'base64')));
  return {
    audioBase64: combined.toString('base64'),
    mimeType: 'audio/mpeg',
  };
}

function sendFallback(res: ApiResponse, reason: string): void {
  res.setHeader('X-TTS-Source', 'fallback');
  res.status(200).json({ fallback: true, reason });
}

function sendSuccess(res: ApiResponse, source: 'live' | 'cache', entry: CachedTtsAudio): void {
  res.setHeader('X-TTS-Source', source);
  res.setHeader('X-TTS-Provider', entry.provider);
  res.status(200).json({
    fallback: false,
    audioBase64: entry.audioBase64,
    mimeType: entry.mimeType,
    voice: entry.voice,
    model: entry.model,
    provider: entry.provider,
  });
}

async function transliterateForPiperWithGemini(
  text: string,
  apiKey: string,
  budgetMs: number,
): Promise<string | null> {
  const cached = piperDevanagariCache.get(text);
  if (cached) return cached;

  const models = [
    process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite',
    process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.5-flash-lite',
  ];
  const uniqueModels = Array.from(new Set(models.filter(Boolean)));
  const deadline = Date.now() + Math.min(budgetMs, 3000);

  const prompt =
    'Convert this Hinglish courtroom line into pure Hindi Devanagari script for TTS pronunciation. ' +
    'Write every Hindi word, English loanword, acronym, and name phonetically in Devanagari with zero Latin letters left ' +
    '(keep katghare=कटघरे, faisla=फ़ैसला, saza=सज़ा, saboot=सबूत, bayaan=बयान, kalesh=कलेश, maggi=मैगी). ' +
    'Preserve punctuation naturally for speech. Output ONLY the converted Devanagari text.\n\n' +
    text;

  for (const model of uniqueModels) {
    const rem = deadline - Date.now();
    if (rem < 500) break;
    if (isModelCoolingDown(`translit:${model}`, Date.now())) continue;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(rem, 2200));
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 256,
            thinkingConfig: { thinkingLevel: 'MINIMAL' },
          },
        }),
      });
      if (!res.ok) {
        if (res.status === 429) {
          ttsModelCooldowns.set(`translit:${model}`, Date.now() + MODEL_COOLDOWN_RATE_LIMIT_MS);
        } else if (res.status === 401 || res.status === 403) {
          ttsModelCooldowns.set(`translit:${model}`, Date.now() + MODEL_COOLDOWN_AUTH_MS);
        } else {
          ttsModelCooldowns.set(`translit:${model}`, Date.now() + MODEL_COOLDOWN_TRANSIENT_MS);
        }
        continue;
      }

      const payload = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const out = payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      if (
        out &&
        /[\u0900-\u097F]/.test(out) &&
        !/https?:\/\//i.test(out) &&
        out.length >= Math.max(2, Math.floor(text.length * 0.3)) &&
        out.length <= Math.ceil(text.length * 2.4) + 20
      ) {
        if (piperDevanagariCache.size >= MAX_TRANSLIT_CACHE_ENTRIES) {
          const oldest = piperDevanagariCache.keys().next().value;
          if (oldest) piperDevanagariCache.delete(oldest);
        }
        piperDevanagariCache.set(text, out);
        return out;
      }
    } catch {
      ttsModelCooldowns.set(`translit:${model}`, Date.now() + MODEL_COOLDOWN_TRANSIENT_MS);
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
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

  const judgeId: JudgePersonaId = isJudgePersonaId(rawBody.judgeId)
    ? rawBody.judgeId
    : DEFAULT_JUDGE_ID;
  const persona = getJudgePersona(judgeId);
  const scriptMode = rawBody.scriptMode === 'devanagari' ? 'devanagari' : 'roman';
  const protectedWords = Array.isArray(rawBody.protectedWords)
    ? rawBody.protectedWords
        .slice(0, 4)
        .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
    : [];

  const cacheTextKey = prepareGeminiHinglishText(cleanedText, persona.geminiVoice, protectedWords);
  if (!cacheTextKey) {
    res.status(400).json({ error: 'text must contain speakable characters.' });
    return;
  }

  if (isTtsIpRateLimited(getClientIp(req))) {
    sendFallback(res, 'rate_limited');
    return;
  }

  const configuredOrder = getProviderOrder();
  const preferredProvider: TtsProviderName | null =
    rawBody.preferredProvider === 'piper' ||
    rawBody.preferredProvider === 'edge' ||
    rawBody.preferredProvider === 'gemini'
      ? rawBody.preferredProvider
      : null;
  const lockProvider = rawBody.lockProvider === true;

  let providerOrder = configuredOrder;
  if (preferredProvider && configuredOrder.includes(preferredProvider)) {
    providerOrder = lockProvider
      ? [preferredProvider]
      : [preferredProvider, ...configuredOrder.filter((item) => item !== preferredProvider)];
  }

  const cacheKey = `${providerOrder.join(',')}::${judgeId}::${scriptMode}::${cacheTextKey}`;

  const cached = getCacheEntry(cacheKey);
  if (cached) {
    sendSuccess(res, 'cache', cached);
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const now = Date.now();
  const deadline = now + TOTAL_TTS_BUDGET_MS;
  let lastReason = apiKey ? 'synthesis_unavailable' : 'missing_api_key';

  for (const provider of providerOrder) {
    const remainingMs = deadline - Date.now();
    if (remainingMs < MIN_ATTEMPT_BUDGET_MS) break;

    if (provider === 'piper') {
      if (!isLocalPiperReady()) {
        lastReason = 'piper_unavailable';
        continue;
      }

      let piperInput = cleanedText;
      if (!customPiperSynthesizer && apiKey && hasUnknownLatinForPiper(cleanedText)) {
        const transliterated = await transliterateForPiperWithGemini(
          cleanedText,
          apiKey,
          Math.max(0, remainingMs - 2000),
        );
        if (transliterated) {
          piperInput = transliterated;
        }
      }

      const piperText = preparePiperHinglishText(piperInput);
      if (!piperText) continue;

      const coldModelNeedMs = warmedPiperModels.has(persona.piperModel) ? remainingMs : 26_000;
      const piperTimeoutMs = customPiperSynthesizer
        ? remainingMs
        : Math.max(remainingMs, coldModelNeedMs);

      try {
        const result = customPiperSynthesizer
          ? await customPiperSynthesizer(persona, piperText, piperTimeoutMs)
          : await synthesizeWithPiperDefault(persona, piperText, piperTimeoutMs);
        if (result.audioBase64) {
          const entry: CachedTtsAudio = {
            audioBase64: result.audioBase64,
            mimeType: result.mimeType,
            voice: `hi_IN-${persona.piperModel}-medium`,
            model: 'piper-onnx',
            provider: 'piper',
          };
          setCacheEntry(cacheKey, entry);
          sendSuccess(res, 'live', entry);
          return;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[tts] Piper failed for ${judgeId}: ${msg}`);
        lastReason = 'piper_unavailable';
      }
    }

    if (provider === 'gemini') {
      if (!apiKey) {
        lastReason = 'missing_api_key';
        continue;
      }

      const targets = getGeminiCandidateTargets(persona, judgeId);
      const eligible = targets.filter((t) => !isModelCoolingDown(`gemini:${t.model}`, Date.now()));
      if (eligible.length === 0) {
        lastReason = 'upstream_cooldown';
        continue;
      }

      for (let i = 0; i < eligible.length; i += 1) {
        const target = eligible[i];
        const rem = deadline - Date.now();
        if (rem < MIN_ATTEMPT_BUDGET_MS) break;

        const targetsLeft = eligible.length - i;
        const timeoutMs = targetsLeft > 1 ? Math.min(PER_ATTEMPT_TIMEOUT_MS, rem) : rem;

        try {
          const voiceReadyText =
            prepareGeminiHinglishText(cleanedText, target.voice, protectedWords) || cleanedText;
          const result = await synthesizeWithGeminiTts(
            apiKey,
            target.model,
            target.voice,
            voiceReadyText,
            timeoutMs,
          );

          if (result.audioBase64) {
            const entry: CachedTtsAudio = {
              audioBase64: result.audioBase64,
              mimeType: result.mimeType,
              voice: target.voice,
              model: target.model,
              provider: 'gemini',
            };
            setCacheEntry(cacheKey, entry);
            sendSuccess(res, 'live', entry);
            return;
          }

          if (result.status === 401 || result.status === 403) {
            ttsModelCooldowns.set(`gemini:${target.model}`, Date.now() + MODEL_COOLDOWN_AUTH_MS);
            lastReason = `upstream_${result.status}`;
          } else if (result.status === 429) {
            ttsModelCooldowns.set(
              `gemini:${target.model}`,
              Date.now() + MODEL_COOLDOWN_RATE_LIMIT_MS,
            );
            lastReason = 'upstream_429';
          } else {
            ttsModelCooldowns.set(
              `gemini:${target.model}`,
              Date.now() + MODEL_COOLDOWN_TRANSIENT_MS,
            );
          }
        } catch {
          ttsModelCooldowns.set(
            `gemini:${target.model}`,
            Date.now() + MODEL_COOLDOWN_TRANSIENT_MS,
          );
        }
      }
    }

    if (provider === 'edge') {
      const rem = deadline - Date.now();
      if (rem < MIN_ATTEMPT_BUDGET_MS) break;

      try {
        const result = customEdgeSynthesizer
          ? await customEdgeSynthesizer(persona, cleanedText, protectedWords, Math.min(rem, 5000))
          : await synthesizeWithEdgeTtsReliable(persona, cleanedText, protectedWords, deadline);
        if (result.audioBase64) {
          const entry: CachedTtsAudio = {
            audioBase64: result.audioBase64,
            mimeType: result.mimeType,
            voice: persona.edgeVoice,
            model: 'msedge-tts',
            provider: 'edge',
          };
          setCacheEntry(cacheKey, entry);
          sendSuccess(res, 'live', entry);
          return;
        }
      } catch {
        lastReason = 'edge_unavailable';
      }
    }
  }

  sendFallback(res, lastReason);
}
