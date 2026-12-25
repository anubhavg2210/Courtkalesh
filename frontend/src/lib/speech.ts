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

/**
 * Curated whole-word Roman Hinglish -> Devanagari pronunciation map for TTS ONLY.
 * Inspired by OpenHinglish's display-vs-speech separation while keeping English words,
 * numbers, and proper player names completely untouched.
 * Never used to alter UI display text.
 */
const HI_TTS_WORD_MAP: Record<string, string> = {
  adalat: 'अदालत',
  faisla: 'फैसला',
  sunaaya: 'सुनाया',
  sunaya: 'सुनाया',
  jaata: 'जाता',
  jata: 'जाता',
  jaati: 'जाती',
  jati: 'जाती',
  bayaan: 'बयान',
  bayan: 'बयान',
  katghare: 'कटघरे',
  katghara: 'कटघरा',
  aaiye: 'आइए',
  aiye: 'आइए',
  saboot: 'सबूत',
  pesh: 'पेश',
  kijiye: 'कीजिए',
  jirah: 'जिरह',
  jaari: 'जारी',
  rahegi: 'रहेगी',
  sunwai: 'सुनवाई',
  agali: 'अगली',
  agli: 'अगली',
  saza: 'सज़ा',
  kalesh: 'कलेश',
  bartan: 'बर्तन',
  bahana: 'बहाना',
  bahane: 'बहाने',
  chup: 'चुप',
  chupchap: 'चुपचाप',
  chupchaap: 'चुपचाप',
  shaant: 'शांत',
  pehle: 'पहले',
  khula: 'खुला',
  khuli: 'खुली',
  kyunki: 'क्योंकि',
  maine: 'मैंने',
  nahi: 'नहीं',
  nahin: 'नहीं',
  hai: 'है',
  hain: 'हैं',
  hoga: 'होगा',
  hogi: 'होगी',
  hua: 'हुआ',
  hui: 'हुई',
  kar: 'कर',
  karo: 'करो',
  karenge: 'करेंगे',
  liya: 'लिया',
  liye: 'लिए',
  diya: 'दिया',
  raha: 'रहा',
  rahi: 'रही',
  rahe: 'रहे',
  toh: 'तो',
  bhi: 'भी',
  abhi: 'अभी',
  yeh: 'यह',
  ye: 'ये',
  aapki: 'आपकी',
  aapka: 'आपका',
  tumhara: 'तुम्हारा',
  tumhari: 'तुम्हारी',
  mera: 'मेरा',
  meri: 'मेरी',
  kya: 'क्या',
  raai: 'राय',
  ispe: 'इसपे',
  par: 'पर',
  mein: 'में',
  se: 'से',
  ko: 'को',
  ka: 'का',
  ki: 'की',
  ke: 'के',
  aur: 'और',
  ya: 'या',
  bas: 'बस',
  sirf: 'सिर्फ़',
  bahut: 'बहुत',
  thoda: 'थोड़ा',
  zyada: 'ज़्यादा',
  chhota: 'छोटा',
  lamba: 'लंबा',
  lambi: 'लंबी',
  baat: 'बात',
  bina: 'बिना',
  suno: 'सुनो',
  bolo: 'बोलो',
  chai: 'चाय',
  adrak: 'अदरक',
  paani: 'पानी',
  ghar: 'घर',
  kal: 'कल',
  aaj: 'आज',
  raat: 'रात',
  subah: 'सुबह',
  baje: 'बजे',
  kamzor: 'कमज़ोर',
  mazboot: 'मज़बूत',
  daleel: 'दलील',
  daleelein: 'दलीलें',
  zimmedari: 'ज़िम्मेदारी',
  zimmedaari: 'ज़िम्मेदारी',
  jeet: 'जीत',
  gaye: 'गए',
  gaya: 'गया',
  gayi: 'गई',
  aap: 'आप',
  aapko: 'आपको',
  aapne: 'आपने',
  aapke: 'आपके',
  unki: 'उनकी',
  unka: 'उनका',
  unke: 'उनके',
  wali: 'वाली',
  wale: 'वाले',
  wala: 'वाला',
  paaya: 'पाया',
  karna: 'करना',
  record: 'रिकॉर्ड',
  jhoot: 'झूठ',
  jhooth: 'झूठ',
  sacch: 'सच',
  sach: 'सच',
  haar: 'हार',
  haq: 'हक़',
  dono: 'दोनों',
  bhai: 'भाई',
  saab: 'साहब',
  sahab: 'साहब',
  naya: 'नया',
  pichhla: 'पिछला',
  pichhle: 'पिछले',
  zikr: 'ज़िक्र',
  dhoya: 'धोया',
  dhoyega: 'धोएगा',
  banayega: 'बनाएगा',
  laana: 'लाना',
  suna: 'सुना',
  pakad: 'पकड़',
  pakde: 'पकड़े',
  phir: 'फिर',
};

/**
 * Formats display Roman Hinglish text for Web Speech API synthesis WITHOUT changing UI text.
 * - For `hi-IN` voices: maps known common Roman-Hindi words to Devanagari while preserving
 *   English words, acronyms, numbers, and proper names verbatim.
 * - For `en-IN`/other voices: keeps clean Roman text with smoothed punctuation/units.
 */
export function formatJudgeSpeechText(
  displayText: string,
  voiceLang = 'hi-IN',
  protectedWords: string[] = [],
): string {
  const smoothed = displayText
    .replace(/°\s*C\b/gi, ' degree ')
    .replace(/[—–]/g, ', ')
    .replace(/["“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!smoothed) return '';

  // Only convert curated Hindi words when the selected TTS voice is Hindi (`hi*`)
  if (!voiceLang.toLowerCase().startsWith('hi')) {
    return smoothed;
  }

  const protectedWordSet = new Set(
    protectedWords.map((word) => word.trim().toLocaleLowerCase()).filter(Boolean),
  );

  return smoothed.replace(/\b[A-Za-z]+\b/g, (word) => {
    // Keep ALL-CAPS acronyms (e.g., AC, CID, CCTV) and capitalized proper names intact
    if (word.length >= 2 && word === word.toUpperCase()) {
      return word;
    }
    const lower = word.toLowerCase();
    if (protectedWordSet.has(lower)) return word;
    return HI_TTS_WORD_MAP[lower] ?? word;
  });
}

export interface SpeakJudgeOptions {
  enabled?: boolean;
  muted?: boolean;
  rate?: number;
  protectedWords?: string[];
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakJudgeVoice(text: string, options: SpeakJudgeOptions = {}): void {
  const {
    enabled = true,
    muted = false,
    rate = 1.03,
    protectedWords = [],
    onStart,
    onEnd,
  } = options;
  const clean = text.trim();
  if (!enabled || muted || !clean || !isSpeechSynthesisSupported()) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const voice = pickBestIndianVoice();
    const targetLang = voice?.lang || 'hi-IN';
    const speechText = formatJudgeSpeechText(clean, targetLang, protectedWords);
    if (!speechText) {
      onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(speechText);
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
