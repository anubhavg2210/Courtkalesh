import { getJudgePersona, type JudgePersonaId } from './judges';
import type {
  PlayerSlot,
  ReactionKey,
  RoastRequest,
  RoastResponse,
  SamosaAward,
  Turn,
  VerdictRequest,
  VerdictResponse,
} from './types';

export type JudgeScriptMode = 'devanagari' | 'roman';

export interface SampleCase {
  id: string;
  labelHi: string;
  labelRoman: string;
  textHi: string;
  textRoman: string;
}

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'ac-temp',
    labelHi: 'AC 18 vs 24',
    labelRoman: 'AC 18 vs 24',
    textHi: 'AC 18°C पर चलेगा या 24°C पर — रूम शिमला बने या सहारा?',
    textRoman: 'AC 18°C par chalega ya 24°C par — room Shimla bane ya Sahara?',
  },
  {
    id: 'sink-dishes',
    labelHi: 'सिंक में बर्तन',
    labelRoman: 'Sink mein bartan',
    textHi: 'सिंक में 3 दिन से रखे बर्तन “भीग रहे हैं” या इतिहास बन रहे हैं?',
    textRoman: 'Sink mein 3 din se rakhe bartan "bheeg rahe hain" ya itihas ban rahe hain?',
  },
  {
    id: 'last-maggi',
    labelHi: 'लास्ट मैगी',
    labelRoman: 'Last Maggi',
    textHi: 'रात 2 बजे आख़िरी मैगी का पैकेट किसके पेट में और किसके पाप में गया?',
    textRoman: 'Raat 2 baje aakhiri Maggi ka packet kiske pet mein aur kiske paap mein gaya?',
  },
  {
    id: 'wifi-bill',
    labelHi: 'Wi-Fi बिल स्प्लिट',
    labelRoman: 'Wi-Fi bill split',
    textHi: 'Wi-Fi बिल आधा-आधा क्यों हो जब एक बंदा 4K रील्स और दूसरा सिर्फ़ मीटिंग चलाए?',
    textRoman: 'Wi-Fi bill aadha-aadha kyun ho jab ek banda 4K reels aur doosra sirf meeting chalaye?',
  },
];

export const DEFAULT_PLAYER_NAMES: Record<JudgeScriptMode, { player1: string; player2: string }> = {
  devanagari: { player1: 'अमन', player2: 'रोहित' },
  roman: { player1: 'Aman', player2: 'Rohit' },
};

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function normalizeWhitespace(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Extracts a short, natural phrase from a player's statement so mock lines
 * reference what was ACTUALLY said instead of fabricating fake details.
 */
function extractClaimSnippet(transcript: string, maxChars = 48): string {
  const clean = normalizeWhitespace(transcript).replace(/^["'“”]+|["'“”]+$/g, '');
  if (!clean) return '';

  // Prefer the clause after common excuse markers ("kyunki", "ki", "par", ",") if punchy
  const parts = clean
    .split(/(?:,\s*|\bkyunki\b|\bmagar\b|\blekin\b|\bpar\b|—|–)/i)
    .map((part) => part.trim())
    .filter((part) => part.length >= 6);

  const chosen = parts.find((p) => /\d/.test(p)) ?? parts[0] ?? clean;
  if (chosen.length <= maxChars) return chosen;

  const cut = chosen.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 16 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

function extractTimeOrNumberAnchor(transcript: string): string | null {
  const match = transcript.match(
    /\b\d+\s*(?:min|mins|minute|minutes|sec|ghante|ghanta|baje|din|rs|rupee|rupaye|°?c|gb|k)?\b/i
  );
  return match ? normalizeWhitespace(match[0]) : null;
}

function findKeywords(text: string, words: string[]): string[] {
  const lower = text.toLowerCase();
  return words.filter((w) => lower.includes(w));
}

function detectObjectAnchor(text: string): string | null {
  const candidates: Array<{ pattern: RegExp; label: string }> = [
    // Check specific dishes/items BEFORE generic words like "packet" so "Maggi ka packet" never becomes "chips packet"!
    { pattern: /\b(maggi|noodles)\b|मैगी|नूडल्स/i, label: 'Maggi' },
    { pattern: /\b(chips|namkeen|kurkure|biscuit|lays|bhujia)\b|चिप्स|नमकीन|कुरकुरे|बिस्कुट/i, label: 'chips packet' },
    { pattern: /\b(plate|plates|bartan|patila|sink|spoon|chammach|cup|mug)\b|बर्तन|प्लेट|सिंक/i, label: 'plate/bartan' },
    { pattern: /\b(ac|remote|temperature|temp|fan|pankha|kambal|blanket)\b|रिमोट|कंबल/i, label: 'AC remote' },
    { pattern: /\b(wi-?fi|router|bill|recharge|data|reels)\b|वाई-फाई|बिल/i, label: 'Wi-Fi bill' },
    { pattern: /\b(charger|cable|plug|adapter)\b|चार्जर/i, label: 'charger' },
    { pattern: /\b(coffee|cold coffee|chai|milk|doodh|fridge)\b|चाय|कॉफी|फ्रिज/i, label: 'chai/fridge' },
  ];

  for (const item of candidates) {
    if (item.pattern.test(text)) return item.label;
  }
  return null;
}

interface ContradictionHit {
  priorAnchor: string;
  currentDenial: string;
}

function detectCrossTurnContradiction(
  currentTranscript: string,
  speaker: PlayerSlot,
  priorTurns: Turn[]
): ContradictionHit | null {
  const cur = currentTranscript.toLowerCase();
  const denialWords = [
    'use kiye hi nahi',
    'use nahi kiya',
    'use hi nahi',
    'nahi khaya',
    'nahi liya',
    'nahi kiya',
    'dekha hi nahi',
    'dekha bhi nahi',
    'haath nahi lagaya',
    'mujhe nahi pata',
    'नहीं किया',
    'नहीं खाया',
    'यूज़ नहीं',
    'इस्तेमाल नहीं',
  ];
  const matchedDenial = denialWords.find((phrase) => cur.includes(phrase));
  if (!matchedDenial) return null;

  // Check if any prior turn (same player or opponent) explicitly mentions the object/plate/use
  const objectWords = [
    'plate',
    'bartan',
    'patila',
    'sink',
    'spoon',
    'chips',
    'packet',
    'maggi',
    'remote',
    'ac',
    'charger',
    'chai',
    'coffee',
    'प्लेट',
    'बर्तन',
    'सिंक',
    'मैगी',
    'रिमोट',
  ];

  const relevantPrior = [
    ...priorTurns.filter((t) => t.player === speaker),
    ...priorTurns.filter((t) => t.player !== speaker),
  ];

  for (const turn of relevantPrior) {
    const found = findKeywords(turn.transcript, objectWords);
    if (found.length > 0) {
      return {
        priorAnchor: extractClaimSnippet(turn.transcript, 44),
        currentDenial: matchedDenial,
      };
    }
  }
  return null;
}

function detectReactionKey(
  transcript: string,
  speaker: PlayerSlot,
  priorTurns: Turn[]
): ReactionKey {
  if (detectCrossTurnContradiction(transcript, speaker, priorTurns)) {
    return 'contradiction';
  }

  const text = transcript.toLowerCase();
  const poorMeSignals = [
    'मैं तो',
    'बेचारा',
    'बेचारी',
    'हमेशा मैं',
    'मेरी क्या गलती',
    'अकेले',
    'bechara',
    'hamesha main',
    'meri galti',
    'main toh sirf',
    'bas 2 minute',
    'bichaara',
    'sorry',
  ];
  const contradictionSignals = [
    'झूठ',
    'नहीं किया',
    'सबूत',
    'उसने',
    'पहले से',
    'पहले तो',
    'jhoot',
    'jhooth',
    'pehle se',
    'saboot',
    'video',
    'cctv',
    'lekin',
  ];

  const validPointSignals = [
    'photo',
    'screenshot',
    'receipt',
    'timestamp',
    'sealed',
    'cctv',
    'video',
    'recording',
    'whatsapp',
    'chat',
    'message',
    'history',
    'proof hai',
    'saboot hai',
    'gawah hai',
    'check kar',
    'dekh lo',
    'bill hai',
    'फोटो',
    'स्क्रीनशॉट',
    'रसीद',
    'वीडियो',
    'रिकॉर्डिंग',
    'सबूत है',
    'गवाह है',
    'चेक कर',
    'देख लो',
  ];

  if (poorMeSignals.some((word) => text.includes(word))) {
    return 'poor_me';
  }
  if (validPointSignals.some((word) => text.includes(word))) {
    return 'valid_point';
  }
  if (priorTurns.length > 0 && contradictionSignals.some((word) => text.includes(word))) {
    return 'contradiction';
  }
  if (contradictionSignals.some((word) => text.includes(word))) {
    return 'weak_excuse';
  }
  return 'weak_excuse';
}

function pickUnused<T extends string>(pool: T[], seed: number, usedText: string): T {
  const lowerUsed = usedText.toLowerCase();
  for (let i = 0; i < pool.length; i += 1) {
    const candidate = pool[(seed + i) % pool.length];
    const probe = candidate.slice(0, 18).toLowerCase();
    if (!lowerUsed.includes(probe)) return candidate;
  }
  return pool[seed % pool.length];
}

function buildCourtOpeners(
  mode: JudgeScriptMode,
  priorText: string,
  seed: number,
  judgeId?: JudgePersonaId,
): string {
  const persona = getJudgePersona(judgeId);
  const hasPersonaFlavor = Boolean(judgeId && judgeId !== 'kalesh');
  const romanPool = [
    `${hasPersonaFlavor ? `${persona.openerPrefixRoman} ` : 'Order-order! '}Yeh bayaan record par liya jaata hai.`,
    'Court ne note kar liya — ab sabooton ka post-mortem hoga.',
    'Katghare mein sunwai jaari hai, aur excuse thoda shaky lag raha hai.',
    'Sunwai interesting ho rahi hai — jirah jaari rahegi!',
    'Courtroom mein sannata hai, file khul chuki hai.',
  ];
  const hiPool = [
    `${hasPersonaFlavor ? `${persona.openerPrefixHi} ` : 'ऑर्डर-ऑर्डर! '}यह बयान रिकॉर्ड पर लिया जाता है।`,
    'कोर्ट ने नोट कर लिया — अब सबूतों का हिसाब होगा।',
    'कटघरे में सुनवाई जारी है, दलील थोड़ी डगमगाती दिख रही है।',
    'सुनवाई दिलचस्प हो रही है — जिरह जारी रहेगी!',
  ];
  return pickUnused(mode === 'roman' ? romanPool : hiPool, seed, priorText);
}

export function buildDefaultHandoffPrompt(
  request: RoastRequest,
  mode: JudgeScriptMode = 'roman'
): string {
  const { playerNames, speaker, transcript } = request;
  const listener: PlayerSlot = speaker === 'player1' ? 'player2' : 'player1';
  const listenerName = playerNames[listener];
  const snippet = extractClaimSnippet(transcript, 46);
  const objectAnchor = detectObjectAnchor(`${transcript} ${request.caseText}`);
  const timeAnchor = extractTimeOrNumberAnchor(transcript);
  const contradiction = detectCrossTurnContradiction(transcript, speaker, request.priorTurns);
  const seed = stableHash(`${request.caseText}|${speaker}|${transcript}|${request.priorTurns.length}`);
  const persona = getJudgePersona(request.judgeId);
  const personaTag =
    request.judgeId && request.judgeId !== 'kalesh'
      ? `${mode === 'devanagari' ? persona.openerPrefixHi : persona.openerPrefixRoman} `
      : '';

  if (mode === 'devanagari') {
    if (contradiction) {
      const questions = [
        `${listenerName}, जिरह में बताइए—पहले "${contradiction.priorAnchor}" और अब "${contradiction.currentDenial}", अदालत किस बयान को माने?`,
        `${listenerName}, कटघरे में जवाब दीजिए—${contradiction.priorAnchor} वाला रिकॉर्ड इस इनकार से कैसे मेल खाता है?`,
      ];
      return questions[seed % questions.length];
    }
    if (objectAnchor === 'chips packet' && timeAnchor) {
      const questions = [
        `${listenerName}, अदालत पूछती है—"${snippet}" के बाद चिप्स पैकेट का असली हिसाब क्या है, गवाह पेश करेंगे?`,
        `${listenerName}, कटघरे में बताइए—${timeAnchor} वाली दलील और खुले पैकेट का सबूत कहाँ है?`,
      ];
      return questions[seed % questions.length];
    }
    if (objectAnchor === 'AC remote' && timeAnchor) {
      const questions = [
        `${listenerName}, अदालत पूछती है—AC को ${timeAnchor} पर चलाने का सबूत किसके पास है?`,
        `${listenerName}, कटघरे में बताइए—${timeAnchor} डिग्री वाली बात रिकॉर्ड पर कैसे साबित करेंगे?`,
      ];
      return questions[seed % questions.length];
    }
    const focus = objectAnchor ?? snippet;
    const questions = [
      `${personaTag}${listenerName}, कटघरे में बताइए—"${focus}" वाली बात का आपके पास क्या सबूत है?`,
      `${personaTag}${listenerName}, अदालत जानना चाहती है—"${focus}" पर आपकी सफ़ाई क्या है, कोई गवाह है?`,
    ];
    return questions[seed % questions.length];
  }

  if (contradiction) {
    const questions = [
      `${listenerName}, jirah mein batao—pehle "${contradiction.priorAnchor}" aur ab "${contradiction.currentDenial}", adalat kis bayaan ko maane?`,
      `${listenerName}, katghare mein jawab do—${contradiction.priorAnchor} wala record is inkaar se kaise match hua?`,
    ];
    return questions[seed % questions.length];
  }
  if (objectAnchor === 'chips packet' && timeAnchor) {
    const questions = [
      `${listenerName}, adalat poochti hai—"${snippet}" ke baad chips packet ka asli hisaab kya hai, gawah pesh karoge?`,
      `${listenerName}, katghare mein batao—${timeAnchor} wali daleel aur khule packet ka saboot kahan hai?`,
    ];
    return questions[seed % questions.length];
  }
  if (objectAnchor === 'AC remote' && timeAnchor) {
    const questions = [
      `${listenerName}, adalat poochti hai—AC ko ${timeAnchor} par chalane ka saboot kiske paas hai?`,
      `${listenerName}, katghare mein batao—${timeAnchor} degree wali baat record par kaise saabit karoge?`,
    ];
    return questions[seed % questions.length];
  }

  const focus = objectAnchor ?? snippet;
  if (objectAnchor === 'Maggi') {
    const maggiQuestions = [
      `${personaTag}${listenerName}, katghare mein kasam kha ke batao—${snippet} wala ilzaam sach hai ya kitchen mein koi aur bhookha aatma thi?`,
      `${personaTag}${listenerName}, jirah mein seedha jawab do—Maggi ke masala aur khaali packet par tumhare fingerprints ka kya scene hai?`,
      `${personaTag}${listenerName}, adalat poochti hai—"${snippet}" sun liya, ab alibi pesh karo: us waqt tum so rahe the ya paani ubaal rahe the?`,
    ];
    return maggiQuestions[seed % maggiQuestions.length];
  }
  const questions = [
    `${personaTag}${listenerName}, katghare mein seedha batao—"${snippet}" sunke tumhara alibi kya hai, koi pakka saboot laaye ho?`,
    `${personaTag}${listenerName}, adalat poochti hai—${focus} wale ilzaam mein tum bequsoor ho ya bas pakde jaane ka wait kar rahe the?`,
    `${personaTag}${listenerName}, jirah mein sach bolo—"${snippet}" wali baat jhooth hai toh asli kahani aur gawah abhi pesh karo!`,
  ];
  return questions[seed % questions.length];
}

function buildSpeakerSpecificRoast(
  speakerName: string,
  transcript: string,
  caseText: string,
  speaker: PlayerSlot,
  priorTurns: Turn[],
  mode: JudgeScriptMode,
  seed: number
): string {
  const lower = transcript.toLowerCase();
  const contradiction = detectCrossTurnContradiction(transcript, speaker, priorTurns);
  const numAnchor = extractTimeOrNumberAnchor(transcript);
  const objectAnchor = detectObjectAnchor(`${transcript} ${caseText}`);
  const snippet = extractClaimSnippet(transcript, 46);
  const isLongDefense = normalizeWhitespace(transcript).length >= 90;

  if (contradiction) {
    if (mode === 'devanagari') {
      return `${speakerName}, पहले "${contradiction.priorAnchor}" का ज़िक्र और अब "${contradiction.currentDenial}" — कोर्ट में ये दो बयान आपस में ही लड़ रहे हैं!`;
    }
    return `${speakerName}, pehle "${contradiction.priorAnchor}" ka zikr aur ab "${contradiction.currentDenial}" — yeh dono bayaan record par hi bhid gaye!`;
  }

  // "packet toh pehle se khula tha" / blame-shift excuse
  if (/pehle se|already open|khula tha|पहले से|खुला था/i.test(lower)) {
    const timePart = numAnchor ? `${numAnchor} ` : '';
    if (mode === 'devanagari') {
      return `${speakerName}, "${timePart}के लिए लिया था और पैकेट पहले से खुला था" — ये डिफेंस नहीं, स्नैक-लॉ का नया नियम है!`;
    }
    return `${speakerName}, "${timePart}liya aur packet pehle se khula tha" — court ne note kiya, ye bahana toh khud khul kar gir gaya!`;
  }

  // "sirf / bas" small excuse with number/time
  if (numAnchor && /\b(bas|sirf|just|only)\b|बस|सिर्फ/i.test(lower)) {
    if (mode === 'devanagari') {
      return `${speakerName}, कोर्ट के रिकॉर्ड में सिर्फ़ "${numAnchor}" बोलकर ${objectAnchor ?? 'इस मामले'} से बरी होना मुश्किल है!`;
    }
    return `${speakerName}, "${numAnchor}" bolkar ${objectAnchor ?? 'is case'} se clean chit maang rahe ho? Saboot pesh kijiye!`;
  }

  // Long monologue defense
  if (isLongDefense) {
    if (mode === 'devanagari') {
      return `${speakerName}, इतना लंबा बयान तो सुप्रीम कोर्ट के वकील भी लंच से पहले न दें — "${snippet}" में सबूत अभी भी कम हैं!`;
    }
    return `${speakerName}, itni lambi speech sunke court ka chai break miss ho gaya — "${snippet}" mein saboot abhi bhi missing hai!`;
  }

  // General grounded snippet (never fabricates fake facts)
  if (snippet.length >= 8) {
    const romanLines = [
      `${speakerName}, "${snippet}" bolke seedha ilzaam daal diya — par court mein WhatsApp forward nahi, solid saboot chalta hai!`,
      `${speakerName}, "${snippet}" sunke judge sahab ka bharosa bhaag gaya — itne confidence se bina saboot aaye ho?`,
      `${speakerName}, yeh "${snippet}" wala drama masala movie mein chalta, katghare mein saboot leke aao!`,
    ];
    const hiLines = [
      `${speakerName}, "${snippet}" बोलकर सीधा इल्ज़ाम जड़ दिया — पर कोर्ट में कहानी नहीं, ठोस सबूत चलता है!`,
      `${speakerName}, "${snippet}" सुनकर जज साहब ने चश्मा उतार लिया — इतने कॉन्फिडेंस से बिना सबूत कैसे आ गए?`,
      `${speakerName}, ये "${snippet}" वाला ड्रामा फिल्मों में ठीक है, कटघरे में पक्का सबूत पेश कीजिए!`,
    ];
    const pool = mode === 'roman' ? romanLines : hiLines;
    return pool[seed % pool.length];
  }

  return mode === 'roman'
    ? `${speakerName}, itna chhota bayaan? Court ne note kar liya, par detail abhi pending hai.`
    : `${speakerName}, इतना छोटा बयान? कोर्ट ने नोट कर लिया, पर बात अभी अधूरी है।`;
}

function buildListenerSpecificRoast(
  listenerName: string,
  listenerSlot: PlayerSlot,
  speakerName: string,
  currentTranscript: string,
  priorTurns: Turn[],
  objectAnchor: string | null,
  mode: JudgeScriptMode,
  seed: number
): string {
  const listenerPriorTurns = priorTurns.filter((t) => t.player === listenerSlot);

  // Player HAS spoken before: ground strictly in their actual previous turn!
  if (listenerPriorTurns.length > 0) {
    const prevSnippet = extractClaimSnippet(
      listenerPriorTurns[listenerPriorTurns.length - 1].transcript,
      42
    );
    if (mode === 'devanagari') {
      return `${listenerName}, आपके पिछले बयान "${prevSnippet}" को भी फाइल में रखा गया है — जिरह में दोनों पक्ष नपेंगे।`;
    }
    return `${listenerName}, aapka pichhla bayaan "${prevSnippet}" abhi bhi file mein hai — agali sunwai mein cross-check hoga!`;
  }

  // Player HAS NOT spoken yet: never fabricate an argument! Roast only silence / waiting turn.
  const isLongOpponentDefense = normalizeWhitespace(currentTranscript).length >= 90;
  if (isLongOpponentDefense) {
    if (mode === 'devanagari') {
      return `${listenerName}, उधर इतनी लंबी दलील चल रही है और आप शांत बैठे हैं — कटघरे में जवाब तैयार रखिए।`;
    }
    return `${listenerName}, udhar itni lambi speech khatam hui aur aap bilkul shaant hain — katghare mein apni baari ka jawab taiyaar rakhiye!`;
  }

  const topicHint = objectAnchor ? `${objectAnchor} case mein ` : '';
  const romanUnspoken = [
    `${listenerName}, tumhari khamoshi dekh ke lag raha hai alibi abhi Google par search ho raha hai — katghare mein aao!`,
    `${listenerName}, ${topicHint}itni pin-drop silence kyun? ${speakerName} ne ilzaam daal diya, ab apna defense ready rakho!`,
  ];
  const hiUnspoken = [
    `${listenerName}, आपकी ख़ामोशी देखकर लग रहा है सफ़ाई अभी तैयार की जा रही है — कटघरे में आइए!`,
    `${listenerName}, इतनी ख़ामोशी क्यों? ${speakerName} का इल्ज़ाम रिकॉर्ड पर आ गया है, अब जवाब तैयार रखिए!`,
  ];
  const pool = mode === 'roman' ? romanUnspoken : hiUnspoken;
  return pool[seed % pool.length];
}

export function getSamosaAwardForReaction(
  reactionKey: ReactionKey,
  transcript = '',
): SamosaAward {
  if (reactionKey === 'valid_point') return 5;
  if (reactionKey === 'poor_me') return 3;
  if (reactionKey === 'weak_excuse' && normalizeWhitespace(transcript).length >= 65) return 3;
  return 1;
}

export function getMockRoast(
  request: RoastRequest,
  mode: JudgeScriptMode = 'roman'
): RoastResponse {
  const context = `${request.caseText} ${request.priorTurns.map((turn) => turn.transcript).join(' ')}`;
  let normalizedTranscript = request.transcript.trim().replace(/\s+/g, ' ');
  if (request.voiceInput) {
    if (/\bmaggi\b/i.test(context)) {
      normalizedTranscript = normalizedTranscript.replace(/\b(?:maigi|maaggi|megi|meggi)\b/gi, 'Maggi');
    }
    if (/\bchips?\b/i.test(context)) {
      normalizedTranscript = normalizedTranscript
        .replace(/\bchipp?as\b/gi, 'chips')
        .replace(/\b(?:pakat|paket|packit)\b/gi, 'packet');
    }
    normalizedTranscript = normalizedTranscript
      .replace(/\bkyoki\b/gi, 'kyunki')
      .replace(/\bkyo\s+ki\b/gi, 'kyunki');
  }
  const normalizedRequest = { ...request, transcript: normalizedTranscript };
  const { caseText, playerNames, speaker, transcript, priorTurns } = normalizedRequest;
  const listener: PlayerSlot = speaker === 'player1' ? 'player2' : 'player1';
  const seed = stableHash(`${caseText}|${speaker}|${transcript}|${priorTurns.length}`);
  const priorJudgeText = priorTurns
    .map((t) => `${t.judgeLine ?? ''} ${t.judgeRoasts.map((r) => r.line).join(' ')}`)
    .join(' ');
  const objectAnchor = detectObjectAnchor(`${transcript} ${caseText}`);
  const reactionKey = detectReactionKey(transcript, speaker, priorTurns);

  const speakerLine = buildSpeakerSpecificRoast(
    playerNames[speaker],
    transcript,
    caseText,
    speaker,
    priorTurns,
    mode,
    seed
  );
  const listenerLine = buildListenerSpecificRoast(
    playerNames[listener],
    listener,
    playerNames[speaker],
    transcript,
    priorTurns,
    objectAnchor,
    mode,
    seed
  );

  const roasts =
    speaker === 'player1'
      ? [
          { player: 'player1' as const, line: speakerLine },
          { player: 'player2' as const, line: listenerLine },
        ]
      : [
          { player: 'player1' as const, line: listenerLine },
          { player: 'player2' as const, line: speakerLine },
        ];

  return {
    roasts,
    judgeLine: buildCourtOpeners(mode, priorJudgeText, seed, request.judgeId),
    handoffPrompt: buildDefaultHandoffPrompt(normalizedRequest, mode),
    reactionKey,
    samosaAward: getSamosaAwardForReaction(reactionKey, transcript),
    normalizedTranscript,
  };
}

function buildContextualPunishment(
  loserName: string,
  winnerName: string,
  objectAnchor: string | null,
  mode: JudgeScriptMode,
  seed: number,
  judgeId?: JudgePersonaId,
): string {
  if (objectAnchor === 'chips packet') {
    return mode === 'roman'
      ? `${loserName}, kal ${winnerName} ke liye ek sealed chips packet laana aapki zimmedari hai — packet kholne ka haq winner ko.`
      : `${loserName} को कल ${winnerName} के लिए एक नया सील्ड चिप्स पैकेट लाना होगा।`;
  }
  if (objectAnchor === 'plate/bartan') {
    return mode === 'roman'
      ? `${loserName}, aaj sink ke pending bartan dhona aapki zimmedari hai — sponge uthaiye, appeal baad mein.`
      : `${loserName} आज सिंक की प्लेटें बिना बहस धोएगा और चाय भी बनाएगा।`;
  }
  if (objectAnchor === 'Maggi') {
    return mode === 'roman'
      ? `${loserName}, aaj ${winnerName} ke liye ek packet Maggi banana aapki saza hai — masala poora, bahana zero.`
      : `${loserName} को ${winnerName} के लिए एक पैकेट फ्रेश मैगी बनाकर देनी होगी।`;
  }
  if (objectAnchor === 'AC remote') {
    return mode === 'roman'
      ? `Agale do din AC remote ${winnerName} ke paas rahega; ${loserName}, temperature par appeal sirf adalat mein.`
      : `अगले 2 दिन AC रिमोट ${winnerName} की कस्टडी में रहेगा।`;
  }

  const personaTag =
    judgeId && judgeId !== 'kalesh'
      ? `${mode === 'roman' ? getJudgePersona(judgeId).openerPrefixRoman : getJudgePersona(judgeId).openerPrefixHi} `
      : '';

  const romanPool = [
    `${personaTag}${loserName}, aaj dono ke liye adrak wali chai banana aapki zimmedari hai — objection chai ke baad sunenge.`,
    `${personaTag}${loserName}, kal snack packet laaiye aur paani ki bottles bhar dijiye; court ka order seedha hai.`,
    `${personaTag}Adalat ka hukm: ${loserName} aaj kitchen counter saaf karenge; report saaf honi chahiye.`,
  ];
  const hiPool = [
    `${personaTag}${loserName} आज दोनों के लिए अदरक वाली चाय बनाएगा — बिना किसी ऑब्जेक्शन के।`,
    `${personaTag}${loserName} कल एक स्नैक पैकेट लाएगा और पानी की बोतलें भी भरेगा।`,
  ];
  const pool = mode === 'roman' ? romanPool : hiPool;
  return pool[seed % pool.length];
}

export function getMockVerdict(
  request: VerdictRequest,
  mode: JudgeScriptMode = 'roman'
): VerdictResponse {
  const { caseText, playerNames, turns } = request;
  const p1TurnText = turns
    .filter((t) => t.player === 'player1')
    .map((t) => t.transcript)
    .join(' ');
  const p2TurnText = turns
    .filter((t) => t.player === 'player2')
    .map((t) => t.transcript)
    .join(' ');

  const p1Contradiction = detectCrossTurnContradiction(p1TurnText, 'player1', turns);
  const p2Contradiction = detectCrossTurnContradiction(p2TurnText, 'player2', turns);
  const p1Score =
    Math.min(p1TurnText.trim().length, 160) +
    (p1TurnText.includes('?') ? 6 : 0) -
    (p1Contradiction ? 50 : 0);
  const p2Score =
    Math.min(p2TurnText.trim().length, 160) +
    (p2TurnText.includes('?') ? 6 : 0) -
    (p2Contradiction ? 50 : 0);

  const hash = stableHash(`${caseText}|${p1TurnText}|${p2TurnText}`);
  let winner: PlayerSlot;
  if (Math.abs(p1Score - p2Score) <= 10) {
    winner = hash % 2 === 0 ? 'player1' : 'player2';
  } else {
    winner = p1Score >= p2Score ? 'player1' : 'player2';
  }
  const loser: PlayerSlot = winner === 'player1' ? 'player2' : 'player1';

  const winnerName = playerNames[winner];
  const loserName = playerNames[loser];
  const winnerSnippet = extractClaimSnippet(
    winner === 'player1' ? p1TurnText : p2TurnText,
    40
  );
  const loserSnippet = extractClaimSnippet(
    loser === 'player1' ? p1TurnText : p2TurnText,
    40
  );
  const objectAnchor = detectObjectAnchor(`${caseText} ${p1TurnText} ${p2TurnText}`);

  const punishment = buildContextualPunishment(
    loserName,
    winnerName,
    objectAnchor,
    mode,
    hash,
    request.judgeId,
  );

  const persona = getJudgePersona(request.judgeId);
  const verdictLeadRoman =
    request.judgeId && request.judgeId !== 'kalesh'
      ? `${persona.openerPrefixRoman} Adalat ka faisla:`
      : 'Adalat ka faisla:';
  const verdictLeadHi =
    request.judgeId && request.judgeId !== 'kalesh'
      ? `${persona.openerPrefixHi} अदालत का फ़ैसला:`
      : 'अदालत का फ़ैसला:';

  const ruling =
    mode === 'roman'
      ? loserSnippet
        ? `${verdictLeadRoman} ${winnerName} jeet gaye. ${loserName} ka "${loserSnippet}" wala bayaan court ko convince nahi kar paaya.`
        : `${verdictLeadRoman} ${winnerName} jeet gaye; unki daleel record par zyada saaf rahi.`
      : `${verdictLeadHi} ${loserName} की दलील ${winnerName} के सामने कमज़ोर पड़ी, इसलिए जीत ${winnerName} के हक़ में सुनाई जाती है!`;

  const winnerRoast =
    mode === 'roman'
      ? winnerSnippet
        ? `${winnerName}, "${winnerSnippet}" wali daleel aaj chal gayi — jeet ka jashn zyada mat kheecho.`
        : `${winnerName}, aaj jeet gaye — abhi se judge banna mat shuru kar dena.`
      : `${winnerName}, जीत गए पर ज़्यादा हीरो मत बनो — कल केस फिर खुल सकता है।`;

  const loserRoast =
    mode === 'roman'
      ? loserSnippet
        ? `${loserName}, "${loserSnippet}" wala point court ko convince nahi kar paaya — ab saza imaandari se poori kijiye.`
        : `${loserName}, aaj aapki daleel kamzor padi — agali baar saboot saath laaiye.`
      : `${loserName}, आज दलील हल्की पड़ी — सज़ा पूरी करके ही अगली अपील करना।`;

  return {
    winner,
    ruling,
    punishment,
    roasts: [
      {
        player: 'player1',
        line: winner === 'player1' ? winnerRoast : loserRoast,
      },
      {
        player: 'player2',
        line: winner === 'player2' ? winnerRoast : loserRoast,
      },
    ],
    reactionKey: 'verdict_win',
  };
}
