/**
 * Shared Indian Hinglish speech normalization & pronunciation helpers.
 * Keeps UI display text untouched while guiding both cloud TTS engines and browser
 * SpeechSynthesis to pronounce Roman Hinglish with authentic Indian cadence.
 */

export const HI_TTS_WORD_MAP: Record<string, string> = {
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
  deviyon: 'देवियो',
  sajjano: 'सज्जनो',
  mitron: 'मित्रों',
  bhaiyon: 'भाइयों',
  behno: 'बहनों',
  mukadma: 'मुक़दमा',
  janta: 'जनता',
  baaki: 'बाक़ी',
  bhanje: 'भांजे',
  asli: 'असली',
  khaali: 'खाली',
  chhodkar: 'छोड़कर',
  seedha: 'सीधा',
  poora: 'पूरा',
  hisaab: 'हिसाब',
  jawab: 'जवाब',
  batao: 'बताओ',
  poochti: 'पूछती',
  jaanna: 'जानना',
  chahti: 'चाहती',
  kaun: 'कौन',
  kahan: 'कहाँ',
  kaise: 'कैसे',
  maane: 'माने',
  gawah: 'गवाह',
  shuru: 'शुरू',
  milegi: 'मिलेगी',
  kisi: 'किसी',
};

export const HINGLISH_PHONETIC_MAP: Array<[RegExp, string]> = [
  [/\bkalesh\b/gi, 'kalaysh'],
  [/\braai\b/gi, 'raaye'],
  [/\bfaisla\b/gi, 'faislaa'],
  [/\bsaza\b/gi, 'sazaa'],
  [/\bgharelu\b/gi, 'gharaylu'],
  [/\bshuru\b/gi, 'shuroo'],
  [/\bkyun\b/gi, 'kyoon'],
  [/\bispe\b/gi, 'is pay'],
  [/\btumpe\b/gi, 'tum pay'],
  [/\busspe\b/gi, 'us pay'],
  [/\buspe\b/gi, 'us pay'],
  [/\bpe\b/gi, 'pay'],
  [/\bmaggi\b/gi, 'maigee'],
  [/\bkhaai\b/gi, 'khaayee'],
  [/\bkhayi\b/gi, 'khaayee'],
];

/**
 * Formats display Roman Hinglish text for `hi-IN` speech engines WITHOUT changing UI text.
 * - For `hi*` voices: maps known common Roman-Hindi words to Devanagari while preserving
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

  if (!voiceLang.toLowerCase().startsWith('hi')) {
    return smoothed;
  }

  const protectedWordSet = new Set(
    protectedWords.map((word) => word.trim().toLocaleLowerCase()).filter(Boolean),
  );

  return smoothed.replace(/\b[A-Za-z]+\b/g, (word) => {
    if (word.length >= 2 && word === word.toUpperCase()) {
      return word;
    }
    const lower = word.toLowerCase();
    if (protectedWordSet.has(lower)) return word;
    return HI_TTS_WORD_MAP[lower] ?? word;
  });
}

/**
 * Smooths punctuation, units, and phonetic Hinglish spellings for cloud neural TTS.
 */
export function prepareGeminiHinglishText(displayText: string): string {
  let processed = displayText
    .replace(/°\s*C\b/gi, ' degree ')
    .replace(/\s*&\s*/g, ' aur ')
    .replace(/[—–]/g, ', ')
    .replace(/["“”]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!processed) return '';

  if (!/[\u0900-\u097F]/.test(processed)) {
    for (const [pattern, replacement] of HINGLISH_PHONETIC_MAP) {
      processed = processed.replace(pattern, replacement);
    }
  }

  return processed;
}

/**
 * Prepares text specifically for Edge Neural voices (`hi-IN-MadhurNeural` / `en-IN-PrabhatNeural`).
 * Maps common Hindi words in Roman script to Devanagari when using `hi-IN`, while keeping
 * English terms and player names intact, and returns XML-safe text for SSML wrapping.
 */
export function prepareEdgeHinglishText(
  displayText: string,
  voiceName: string,
  protectedWords: string[] = [],
): string {
  const isHindiVoice = voiceName.toLowerCase().startsWith('hi');
  const formatted = isHindiVoice
    ? formatJudgeSpeechText(displayText, 'hi-IN', protectedWords)
    : prepareGeminiHinglishText(displayText);

  return escapeXml(formatted);
}

export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
