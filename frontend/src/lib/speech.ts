import {
  formatJudgeSpeechText,
  hasDevanagari,
  HINGLISH_PHONETIC_MAP,
  transliterateDevanagariToRoman,
} from '../../../shared/hinglishSpeech';
import {
  DEFAULT_JUDGE_ID,
  getJudgePersona,
  type JudgePersonaId,
} from '../../../shared/judges';
import type { JudgeScriptMode } from '../../../shared/mockJudge';

export { formatJudgeSpeechText, hasDevanagari, transliterateDevanagariToRoman };

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    length: number;
    [index: number]: { transcript: string; confidence?: number };
  }>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface RecognitionHandlers {
  onTranscript: (text: string, isFinal: boolean, alternatives?: string[]) => void;
  onError: (code: 'unsupported' | 'denied' | 'error') => void;
  onEnd: (reason?: 'ended' | 'no-speech' | 'aborted') => void;
}

export interface RecognitionOptions {
  continuous?: boolean;
}

export interface SpeechSession {
  stop: () => void;
  abort: () => void;
}

/**
 * Starts speech recognition in hi-IN (continuous by default so brief pauses
 * while speaking do not prematurely stop dictation).
 * Caller must call stop()/abort() when the turn ends or component unmounts.
 */
export function startHindiRecognition(
  handlers: RecognitionHandlers,
  locale = 'hi-IN',
  options: RecognitionOptions = {},
): SpeechSession | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    handlers.onError('unsupported');
    return null;
  }

  let recognition: SpeechRecognitionInstance;
  try {
    recognition = new Ctor();
  } catch {
    handlers.onError('error');
    return null;
  }

  recognition.lang = locale;
  recognition.continuous = options.continuous ?? true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  let finished = false;
  const emitEnd = (reason: 'ended' | 'no-speech' | 'aborted') => {
    if (finished) return;
    finished = true;
    handlers.onEnd(reason);
  };

  recognition.onresult = (event) => {
    let finalText = '';
    let interimText = '';
    const candidateFinal = ['', '', ''];
    const candidateInterim = ['', '', ''];
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const phrase = result?.[0]?.transcript ?? '';
      if (result.isFinal) {
        finalText += `${phrase} `;
      } else {
        interimText += phrase;
      }
      for (let alternativeIndex = 0; alternativeIndex < 3; alternativeIndex += 1) {
        const alternative = result?.[alternativeIndex]?.transcript ?? phrase;
        if (result.isFinal) candidateFinal[alternativeIndex] += `${alternative} `;
        else candidateInterim[alternativeIndex] += alternative;
      }
    }
    const combined = `${finalText}${interimText}`.trim();
    const alternatives = candidateFinal
      .map((candidate, index) => `${candidate}${candidateInterim[index]}`.trim())
      .filter((candidate, index, all) => candidate && all.indexOf(candidate) === index);
    const lastResult = event.results[event.results.length - 1];
    handlers.onTranscript(combined, Boolean(lastResult?.isFinal), alternatives);
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      finished = true;
      handlers.onError('denied');
    } else if (event.error === 'no-speech' || event.error === 'aborted') {
      // Treat quietly as end of this recognition segment so caller can restart seamlessly
      emitEnd(event.error);
    } else {
      finished = true;
      handlers.onError('error');
    }
  };

  recognition.onend = () => {
    emitEnd('ended');
  };

  try {
    recognition.start();
  } catch {
    handlers.onError('error');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors if already ended
      }
    },
  };
}

function getTtsEndpointUrl(): string {
  const rawBase = import.meta.env?.VITE_API_BASE_URL;
  const base = typeof rawBase === 'string' ? rawBase.trim().replace(/\/+$/, '') : '';
  return base ? `${base}/api/judge/tts` : '/api/judge/tts';
}

const TTS_FETCH_TIMEOUT_MS = 32_000;
const NEURAL_404_COOLDOWN_MS = 4000;
const CLIENT_RETRY_DELAY_MS = 250;
const MAX_LOCKED_PROVIDER_RETRIES = 2;
const MAX_CLIENT_AUDIO_CACHE = 32;

const MALE_VOICE_HINT_RE =
  /\b(madhur|prabhat|ravi|hemant|rishi|arjun|kiran|kabir|rohan|vikram|manoj|george|ryan|daniel|david|mark|guy|andrew|male|man)\b/i;
const FEMALE_VOICE_HINT_RE =
  /\b(swara|heera|kalpana|neerja|aditi|raveena|lekha|priya|kanya|isha|divya|shruti|veena|sangeeta|female|woman|zira|hazel|samantha|victoria|karen|tessa|aria|jenny|sonia)\b/i;

const neuralAudioUrlCache = new Map<string, string>();
const inFlightTtsRequests = new Map<string, Promise<string | null>>();
const lockedProviderByJudge = new Map<JudgePersonaId, 'piper' | 'edge' | 'gemini'>();

let speechGeneration = 0;
let routeMissingUntil = 0;
let activeJudgeAudio: HTMLAudioElement | null = null;
let activeAudioCleanup: (() => void) | null = null;
let studioAudioCtx: AudioContext | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeFinishCallback: (() => void) | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

export function isJudgeVoiceSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    (typeof Audio !== 'undefined' || 'speechSynthesis' in window)
  );
}

export interface SpeakJudgeOptions {
  enabled?: boolean;
  muted?: boolean;
  rate?: number;
  judgeId?: JudgePersonaId;
  scriptMode?: JudgeScriptMode;
  protectedWords?: string[];
  onStart?: () => void;
  onEnd?: () => void;
}

function attachVoicesListener(): void {
  if (voicesListenerAttached || !isSpeechSynthesisSupported()) return;
  voicesListenerAttached = true;
  const refresh = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch {
      cachedVoices = [];
    }
  };
  refresh();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refresh);
  }
}

function scoreIndianMaleVoice(voice: SpeechSynthesisVoice, preferDevanagari: boolean): number {
  const lang = voice.lang.toLowerCase();
  const name = voice.name;
  let score = 0;

  if (lang === 'en-in') {
    score += preferDevanagari ? 92 : 105;
  } else if (lang === 'hi-in') {
    score += preferDevanagari ? 115 : 98;
  } else if (lang.startsWith('hi') || /india|hindi/i.test(name)) {
    score += 75;
  } else if (lang.startsWith('en-')) {
    score += 20;
  }

  if (MALE_VOICE_HINT_RE.test(name)) {
    score += 55;
  }
  if (FEMALE_VOICE_HINT_RE.test(name)) {
    score -= 45;
  }
  if (/natural|neural|online/i.test(name)) {
    score += 18;
  }
  if (/google/i.test(name) && lang.startsWith('hi')) {
    score += 6;
  }

  return score;
}

function pickBestMaleIndianVoice(text: string): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  attachVoicesListener();
  const voices = window.speechSynthesis.getVoices();
  const pool = voices.length ? voices : cachedVoices;
  if (!pool.length) return null;

  const preferDevanagari = hasDevanagari(text);
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;

  for (const voice of pool) {
    const score = scoreIndianMaleVoice(voice, preferDevanagari);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestScore > 0 ? bestVoice : null;
}

function normalizeHinglishForSpeech(
  text: string,
  voice: SpeechSynthesisVoice | null,
  protectedWords: string[] = [],
): string {
  const targetLang = voice?.lang || 'en-IN';
  if (voice && voice.lang.toLowerCase().startsWith('hi') && !hasDevanagari(text)) {
    return formatJudgeSpeechText(text, targetLang, protectedWords);
  }
  let processed = text.replace(/\s*—\s*/g, ', ').replace(/\s+/g, ' ').trim();
  if (hasDevanagari(processed) && voice && !voice.lang.toLowerCase().startsWith('hi')) {
    processed = transliterateDevanagariToRoman(processed);
  }
  if (!hasDevanagari(processed)) {
    for (const [pattern, replacement] of HINGLISH_PHONETIC_MAP) {
      processed = processed.replace(pattern, replacement);
    }
  }
  return processed;
}

function decodeBase64ToBlobUrl(audioBase64: string, mimeType: string): string | null {
  if (typeof window === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') {
    return null;
  }
  try {
    const binary = window.atob(audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

function getCachedAudioUrl(key: string): string | null {
  const hit = neuralAudioUrlCache.get(key);
  if (!hit) return null;
  neuralAudioUrlCache.delete(key);
  neuralAudioUrlCache.set(key, hit);
  return hit;
}

function setCachedAudioUrl(key: string, url: string): void {
  const existing = neuralAudioUrlCache.get(key);
  if (existing && existing !== url) {
    try {
      URL.revokeObjectURL(existing);
    } catch {
      // Ignore revoke failures
    }
    neuralAudioUrlCache.delete(key);
  } else if (neuralAudioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = neuralAudioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = neuralAudioUrlCache.get(oldestKey);
      neuralAudioUrlCache.delete(oldestKey);
      if (oldestUrl) {
        try {
          URL.revokeObjectURL(oldestUrl);
        } catch {
          // Ignore revoke failures
        }
      }
    }
  }
  neuralAudioUrlCache.set(key, url);
}

/**
 * Creates/resumes the shared Web Audio context during a user gesture so automatic
 * judge speech after meme clips and async API calls is never silenced by autoplay rules.
 */
export function unlockJudgeAudio(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!studioAudioCtx || studioAudioCtx.state === 'closed') {
      studioAudioCtx = new AudioCtx();
    }
    if (studioAudioCtx.state === 'suspended') {
      void studioAudioCtx.resume().catch(() => {});
    }
  } catch {
    // Ignore Web Audio failures; HTMLAudioElement still plays directly
  }
}

function attachCourtroomStudioChain(
  audio: HTMLAudioElement,
  judgeId: JudgePersonaId = DEFAULT_JUDGE_ID,
): () => void {
  if (typeof window === 'undefined') return () => {};
  if (!studioAudioCtx || studioAudioCtx.state !== 'running') {
    // Never connect createMediaElementSource to a suspended AudioContext — that silences playback.
    unlockJudgeAudio();
    return () => {};
  }

  try {
    const eq = getJudgePersona(judgeId).studioEq;
    const source = studioAudioCtx.createMediaElementSource(audio);

    // Subtle persona-tuned low-shelf body + vocal presence + broadcast compressor
    const lowShelf = studioAudioCtx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = eq.lowFreq;
    lowShelf.gain.value = eq.lowGain;

    const presencePeak = studioAudioCtx.createBiquadFilter();
    presencePeak.type = 'peaking';
    presencePeak.frequency.value = eq.presenceFreq;
    presencePeak.Q.value = 1.0;
    presencePeak.gain.value = eq.presenceGain;

    const compressor = studioAudioCtx.createDynamicsCompressor();
    compressor.threshold.value = -22;
    compressor.knee.value = 14;
    compressor.ratio.value = 2.2;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.2;

    source.connect(lowShelf);
    lowShelf.connect(presencePeak);
    presencePeak.connect(compressor);
    compressor.connect(studioAudioCtx.destination);

    return () => {
      try {
        source.disconnect();
        lowShelf.disconnect();
        presencePeak.disconnect();
        compressor.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };
  } catch {
    return () => {};
  }
}

async function requestTtsAudioOnce(
  cleanText: string,
  judgeId: JudgePersonaId,
  scriptMode: JudgeScriptMode,
  protectedWords: string[],
  preferredProvider: 'piper' | 'edge' | 'gemini' | undefined,
  lockProvider: boolean,
): Promise<{ blobUrl: string | null; retryable: boolean; provider?: 'piper' | 'edge' | 'gemini' }> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TTS_FETCH_TIMEOUT_MS) : null;

  try {
    const response = await fetch(getTtsEndpointUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        judgeId,
        scriptMode,
        ...(preferredProvider ? { preferredProvider } : {}),
        ...(lockProvider ? { lockProvider: true } : {}),
        ...(protectedWords.length > 0 ? { protectedWords } : {}),
      }),
      signal: controller?.signal,
    });

    if (response.status === 404) {
      routeMissingUntil = Date.now() + NEURAL_404_COOLDOWN_MS;
      return { blobUrl: null, retryable: false };
    }

    if (!response.ok) {
      return { blobUrl: null, retryable: response.status >= 500 };
    }

    const data = (await response.json()) as {
      fallback?: boolean;
      audioBase64?: string;
      mimeType?: string;
      provider?: 'piper' | 'edge' | 'gemini';
    };

    if (data?.fallback || typeof data?.audioBase64 !== 'string' || !data.audioBase64) {
      return { blobUrl: null, retryable: true };
    }

    const blobUrl = decodeBase64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
    if (!blobUrl) return { blobUrl: null, retryable: false };

    return {
      blobUrl,
      retryable: false,
      provider:
        data.provider === 'piper' || data.provider === 'edge' || data.provider === 'gemini'
          ? data.provider
          : undefined,
    };
  } catch {
    return { blobUrl: null, retryable: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchNeuralJudgeAudioUrl(
  cleanText: string,
  judgeId: JudgePersonaId = DEFAULT_JUDGE_ID,
  scriptMode: JudgeScriptMode = 'roman',
  protectedWords: string[] = [],
): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function' || typeof Audio === 'undefined') {
    return null;
  }

  const cacheKey = `${judgeId}::${scriptMode}::${cleanText}`;
  const cached = getCachedAudioUrl(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightTtsRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  if (Date.now() < routeMissingUntil) {
    return null;
  }

  const requestPromise = (async (): Promise<string | null> => {
    try {
      const lockedProvider = lockedProviderByJudge.get(judgeId);
      let attempt = await requestTtsAudioOnce(
        cleanText,
        judgeId,
        scriptMode,
        protectedWords,
        lockedProvider,
        Boolean(lockedProvider),
      );

      const maxRetries = lockedProvider ? MAX_LOCKED_PROVIDER_RETRIES : 1;
      for (
        let retryIndex = 0;
        !attempt.blobUrl &&
        attempt.retryable &&
        retryIndex < maxRetries &&
        Date.now() >= routeMissingUntil;
        retryIndex += 1
      ) {
        await new Promise((resolve) =>
          setTimeout(resolve, CLIENT_RETRY_DELAY_MS * (retryIndex + 1)),
        );
        attempt = await requestTtsAudioOnce(
          cleanText,
          judgeId,
          scriptMode,
          protectedWords,
          lockedProvider,
          Boolean(lockedProvider),
        );
      }

      if (!attempt.blobUrl) return null;

      if (attempt.provider && !lockedProviderByJudge.has(judgeId)) {
        lockedProviderByJudge.set(judgeId, attempt.provider);
      }

      setCachedAudioUrl(cacheKey, attempt.blobUrl);
      return attempt.blobUrl;
    } finally {
      inFlightTtsRequests.delete(cacheKey);
    }
  })();

  inFlightTtsRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

export interface PrefetchJudgeOptions {
  enabled?: boolean;
  muted?: boolean;
  judgeId?: JudgePersonaId;
  scriptMode?: JudgeScriptMode;
  protectedWords?: string[];
}

/**
 * Starts neural Hinglish voice synthesis in the background (for example while a meme clip
 * is playing) so the selected Judge speaks with zero latency the instant the meme ends.
 */
export function prefetchJudgeVoice(text: string, options: PrefetchJudgeOptions = {}): void {
  const {
    enabled = true,
    muted = false,
    judgeId = DEFAULT_JUDGE_ID,
    scriptMode = 'roman',
    protectedWords = [],
  } = options;
  const clean = text.trim();
  if (!enabled || muted || !clean) return;
  void fetchNeuralJudgeAudioUrl(clean, judgeId, scriptMode, protectedWords);
}

function speakWithMaleBrowserFallback(
  cleanText: string,
  expectedGen: number,
  judgeId: JudgePersonaId,
  rateOverride: number | undefined,
  protectedWords: string[],
  onStart: (() => void) | undefined,
  finish: () => void,
): void {
  if (expectedGen !== speechGeneration || !isSpeechSynthesisSupported()) {
    finish();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const persona = getJudgePersona(judgeId);
    const voice = pickBestMaleIndianVoice(cleanText);
    const spokenText = normalizeHinglishForSpeech(cleanText, voice, protectedWords);
    if (!spokenText) {
      finish();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(spokenText);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-IN';
    }

    const baseRate = rateOverride ?? persona.browserRate;
    utterance.rate = Math.min(Math.max(baseRate, 0.82), 1.12);
    utterance.pitch = persona.browserPitch;
    utterance.volume = 1;

    activeUtterance = utterance;

    utterance.onstart = () => {
      if (expectedGen === speechGeneration) {
        onStart?.();
      }
    };
    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      finish();
    };
    utterance.onerror = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      finish();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    activeUtterance = null;
    finish();
  }
}

export function speakJudgeVoice(text: string, options: SpeakJudgeOptions = {}): void {
  const {
    enabled = true,
    muted = false,
    rate,
    judgeId = DEFAULT_JUDGE_ID,
    scriptMode = 'roman',
    protectedWords = [],
    onStart,
    onEnd,
  } = options;
  const clean = text.trim();
  if (!enabled || muted || !clean || !isJudgeVoiceSupported()) {
    onEnd?.();
    return;
  }

  stopJudgeVoice();
  const myGen = ++speechGeneration;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (activeFinishCallback === finish) {
      activeFinishCallback = null;
    }
    onEnd?.();
  };
  activeFinishCallback = finish;

  void (async () => {
    const neuralUrl = await fetchNeuralJudgeAudioUrl(clean, judgeId, scriptMode, protectedWords);
    if (myGen !== speechGeneration) {
      finish();
      return;
    }

    if (neuralUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(neuralUrl);
        audio.preload = 'auto';
        audio.volume = 1;
        activeJudgeAudio = audio;
        const cleanupStudio = attachCourtroomStudioChain(audio, judgeId);
        activeAudioCleanup = cleanupStudio;

        let settled = false;
        const cleanupAudio = () => {
          if (settled) return;
          settled = true;
          cleanupStudio();
          if (activeAudioCleanup === cleanupStudio) activeAudioCleanup = null;
          if (activeJudgeAudio === audio) {
            activeJudgeAudio = null;
          }
          finish();
        };

        audio.onended = cleanupAudio;
        audio.onerror = () => {
          if (settled) return;
          settled = true;
          cleanupStudio();
          if (activeAudioCleanup === cleanupStudio) activeAudioCleanup = null;
          if (activeJudgeAudio === audio) {
            activeJudgeAudio = null;
          }
          // Keep the judge voice consistent once a neural provider has succeeded for this judge.
          if (lockedProviderByJudge.has(judgeId)) {
            finish();
            return;
          }
          speakWithMaleBrowserFallback(
            clean,
            myGen,
            judgeId,
            rate,
            protectedWords,
            onStart,
            finish,
          );
        };
        audio.onplay = () => {
          if (!settled && myGen === speechGeneration) {
            onStart?.();
          }
        };

        await audio.play();
        if (myGen !== speechGeneration) {
          settled = true;
          cleanupStudio();
          if (activeAudioCleanup === cleanupStudio) activeAudioCleanup = null;
          try {
            audio.pause();
          } catch {
            // Ignore pause error
          }
          if (activeJudgeAudio === audio) {
            activeJudgeAudio = null;
          }
          finish();
        }
        return;
      } catch (err) {
        if (activeAudioCleanup) {
          activeAudioCleanup();
          activeAudioCleanup = null;
        }
        if (activeJudgeAudio) {
          try {
            activeJudgeAudio.onended = null;
            activeJudgeAudio.onerror = null;
            activeJudgeAudio.onplay = null;
            activeJudgeAudio.pause();
          } catch {
            // Ignore pause error
          }
          activeJudgeAudio = null;
        }
        const errName = err instanceof Error ? err.name : '';
        // Do not swap to a different browser voice on autoplay block, cancellation, or once locked.
        if (
          errName === 'NotAllowedError' ||
          errName === 'AbortError' ||
          lockedProviderByJudge.has(judgeId)
        ) {
          finish();
          return;
        }
      }
    }

    // Never silently switch mid-hearing to the robotic OS browser voice after a neural voice succeeded.
    if (lockedProviderByJudge.has(judgeId)) {
      finish();
      return;
    }

    speakWithMaleBrowserFallback(
      clean,
      myGen,
      judgeId,
      rate,
      protectedWords,
      onStart,
      finish,
    );
  })();
}

/**
 * Optional accessibility fallback wrapper around speakJudgeVoice.
 */
export function speakAccessibilityFallback(text: string, enabled: boolean): void {
  speakJudgeVoice(text, { enabled });
}

export function stopJudgeVoice(): void {
  speechGeneration += 1;

  if (activeAudioCleanup) {
    activeAudioCleanup();
    activeAudioCleanup = null;
  }

  if (activeJudgeAudio) {
    try {
      activeJudgeAudio.onended = null;
      activeJudgeAudio.onerror = null;
      activeJudgeAudio.onplay = null;
      activeJudgeAudio.pause();
      activeJudgeAudio.currentTime = 0;
    } catch {
      // Graceful no-op
    }
    activeJudgeAudio = null;
  }

  activeUtterance = null;

  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Graceful no-op
    }
  }

  if (activeFinishCallback) {
    const cb = activeFinishCallback;
    activeFinishCallback = null;
    cb();
  }
}

export function stopAccessibilityFallback(): void {
  stopJudgeVoice();
}
