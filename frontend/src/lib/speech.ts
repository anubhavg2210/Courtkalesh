import {
  formatJudgeSpeechText,
  HINGLISH_PHONETIC_MAP,
} from '../../../shared/hinglishSpeech';
import {
  DEFAULT_JUDGE_ID,
  getJudgePersona,
  type JudgePersonaId,
} from '../../../shared/judges';
import type { JudgeScriptMode } from '../../../shared/mockJudge';

export { formatJudgeSpeechText };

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
  onEnd: () => void;
}

export interface SpeechSession {
  stop: () => void;
  abort: () => void;
}

/**
 * Starts single-turn push-to-talk recognition in hi-IN.
 * Caller must call stop()/abort() when the turn ends or component unmounts.
 */
export function startHindiRecognition(
  handlers: RecognitionHandlers,
  locale = 'hi-IN'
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
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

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
      handlers.onError('denied');
    } else if (event.error === 'no-speech' || event.error === 'aborted') {
      // Treat quietly as end of attempt
      handlers.onEnd();
    } else {
      handlers.onError('error');
    }
  };

  recognition.onend = () => {
    handlers.onEnd();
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

const TTS_FETCH_TIMEOUT_MS = 9000;
const NEURAL_COOLDOWN_MS = 15_000;
const MAX_CLIENT_AUDIO_CACHE = 32;

const MALE_VOICE_HINT_RE =
  /\b(madhur|prabhat|ravi|hemant|rishi|arjun|kiran|kabir|rohan|vikram|manoj|george|ryan|daniel|david|mark|guy|andrew|male|man)\b/i;
const FEMALE_VOICE_HINT_RE =
  /\b(swara|heera|kalpana|neerja|aditi|raveena|lekha|priya|kanya|isha|divya|shruti|veena|sangeeta|female|woman|zira|hazel|samantha|victoria|karen|tessa|aria|jenny|sonia)\b/i;

const neuralAudioUrlCache = new Map<string, string>();
const inFlightTtsRequests = new Map<string, Promise<string | null>>();

let speechGeneration = 0;
let neuralCooldownUntil = 0;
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

function attachCourtroomStudioChain(audio: HTMLAudioElement): () => void {
  if (typeof window === 'undefined') return () => {};
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};

  try {
    if (!studioAudioCtx || studioAudioCtx.state === 'closed') {
      studioAudioCtx = new AudioCtx();
    }
    if (studioAudioCtx.state === 'suspended') {
      void studioAudioCtx.resume().catch(() => {});
    }

    const source = studioAudioCtx.createMediaElementSource(audio);

    // Subtle low-shelf courtroom body + crisp vocal presence + broadcast compressor
    const lowShelf = studioAudioCtx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 140;
    lowShelf.gain.value = 2.4;

    const presencePeak = studioAudioCtx.createBiquadFilter();
    presencePeak.type = 'peaking';
    presencePeak.frequency.value = 2800;
    presencePeak.Q.value = 1.0;
    presencePeak.gain.value = 2.2;

    const compressor = studioAudioCtx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;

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

  if (Date.now() < neuralCooldownUntil) {
    return null;
  }

  const requestPromise = (async (): Promise<string | null> => {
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
          ...(protectedWords.length > 0 ? { protectedWords } : {}),
        }),
        signal: controller?.signal,
      });

      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) {
          neuralCooldownUntil = Date.now() + NEURAL_COOLDOWN_MS;
        }
        return null;
      }

      const data = (await response.json()) as {
        fallback?: boolean;
        audioBase64?: string;
        mimeType?: string;
      };

      if (data?.fallback || typeof data?.audioBase64 !== 'string' || !data.audioBase64) {
        return null;
      }

      const blobUrl = decodeBase64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
      if (!blobUrl) return null;

      setCachedAudioUrl(cacheKey, blobUrl);
      return blobUrl;
    } catch {
      neuralCooldownUntil = Date.now() + NEURAL_COOLDOWN_MS;
      return null;
    } finally {
      if (timer) clearTimeout(timer);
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
        const cleanupStudio = attachCourtroomStudioChain(audio);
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
      } catch {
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
      }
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

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI_RE.test(text);
}

const INDEPENDENT_VOWELS: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ऋ: 'ri',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  ऑ: 'o',
  ऍ: 'e',
};

const CONSONANTS: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'n',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'n',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  ळ: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  क़: 'q',
  ख़: 'kh',
  ग़: 'gh',
  ज़: 'z',
  ड़: 'r',
  ढ़: 'rh',
  फ़: 'f',
};

const NUKTA_CONSONANTS: Record<string, string> = {
  क: 'q',
  ख: 'kh',
  ग: 'gh',
  ज: 'z',
  ड: 'r',
  ढ: 'rh',
  फ: 'f',
};

const MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॉ': 'o',
  'ॅ': 'e',
};

const DEVANAGARI_DIGITS = '०१२३४५६७८९';

/**
 * Lightweight, dependency-free Devanagari -> Roman Hinglish transliterator.
 * Used when browser `hi-IN` speech recognition returns Devanagari while the app is in Roman mode.
 * Users can still freely edit the resulting transcript before submitting.
 */
export function transliterateDevanagariToRoman(input: string): string {
  if (!hasDevanagari(input)) return input;

  const chars = Array.from(input);
  let out = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Devanagari digits
    const digitIdx = DEVANAGARI_DIGITS.indexOf(ch);
    if (digitIdx !== -1) {
      out += String(digitIdx);
      continue;
    }

    // Punctuation
    if (ch === '।' || ch === '॥') {
      out += '.';
      continue;
    }

    // Independent vowels
    if (INDEPENDENT_VOWELS[ch]) {
      out += INDEPENDENT_VOWELS[ch];
      continue;
    }

    // Nasal marks & visarga
    if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
      continue;
    }
    if (ch === 'ः') {
      out += 'h';
      continue;
    }

    // Standalone halant or nukta
    if (ch === '्' || ch === '़') {
      continue;
    }

    // Consonant (with optional nukta)
    if (CONSONANTS[ch]) {
      let base = CONSONANTS[ch];
      let lookIdx = i + 1;
      if (chars[lookIdx] === '़') {
        base = NUKTA_CONSONANTS[ch] ?? base;
        i += 1;
        lookIdx += 1;
      }

      const after = chars[lookIdx];
      if (after === '्') {
        out += base;
        i = lookIdx;
      } else if (after && MATRAS[after]) {
        out += base + MATRAS[after];
        i = lookIdx;
      } else {
        // Drop inherent trailing schwa at word end (e.g. bartan, ram, ghar)
        const isWordEnd = !after || !DEVANAGARI_RE.test(after) || after === '।' || after === '॥';
        out += isWordEnd && next !== 'ं' && next !== 'ँ' ? base : `${base}a`;
      }
      continue;
    }

    // Standalone matra fallback
    if (MATRAS[ch]) {
      out += MATRAS[ch];
      continue;
    }

    out += ch;
  }

  return out;
}
