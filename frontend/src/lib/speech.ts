export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    length: number;
    [index: number]: { transcript: string };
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
  onTranscript: (text: string, isFinal: boolean) => void;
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
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let finalText = '';
    let interimText = '';
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const phrase = result?.[0]?.transcript ?? '';
      if (result.isFinal) {
        finalText += `${phrase} `;
      } else {
        interimText += phrase;
      }
    }
    const combined = `${finalText}${interimText}`.trim();
    const lastResult = event.results[event.results.length - 1];
    handlers.onTranscript(combined, Boolean(lastResult?.isFinal));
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

function pickBestIndianVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'hi-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
    voices.find((v) => /india|hindi/i.test(v.name)) ??
    null
  );
}

export interface SpeakJudgeOptions {
  enabled?: boolean;
  muted?: boolean;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakJudgeVoice(text: string, options: SpeakJudgeOptions = {}): void {
  const { enabled = true, muted = false, rate = 1.03, onStart, onEnd } = options;
  const clean = text.trim();
  if (!enabled || muted || !clean || !isSpeechSynthesisSupported()) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    const voice = pickBestIndianVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'hi-IN';
    }
    utterance.rate = rate;
    utterance.pitch = 1.0;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onEnd?.();
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

/**
 * Optional accessibility fallback wrapper around speakJudgeVoice.
 */
export function speakAccessibilityFallback(text: string, enabled: boolean): void {
  speakJudgeVoice(text, { enabled });
}

export function stopJudgeVoice(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Graceful no-op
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
