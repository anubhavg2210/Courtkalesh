export type JudgePersonaId =
  | 'kalesh'
  | 'nyayadhish'
  | 'mantri'
  | 'warden'
  | 'mama';

export interface JudgePersona {
  id: JudgePersonaId;
  nameRoman: string;
  nameHi: string;
  archetypeBadgeRoman: string;
  archetypeBadgeHi: string;
  taglineRoman: string;
  taglineHi: string;
  geminiVoice: string;
  geminiFallbackVoice: string;
  edgeVoice: string;
  edgePitch: string;
  edgeRate: string;
  piperModel: 'pratham' | 'rohan';
  piperLengthScale: number;
  piperPitchFactor: number;
  piperNoiseScale: number;
  studioEq: {
    lowFreq: number;
    lowGain: number;
    presenceFreq: number;
    presenceGain: number;
  };
  browserPitch: number;
  browserRate: number;
  actingDirection: string;
  promptStyleRoman: string;
  promptStyleHi: string;
  openerPrefixRoman: string;
  openerPrefixHi: string;
  roastCuePrefixesRoman: string[];
  roastCuePrefixesHi: string[];
  verdictClosingRoman: string;
  verdictClosingHi: string;
  sampleGreetingRoman: string;
  sampleGreetingHi: string;
}

export const DEFAULT_JUDGE_ID: JudgePersonaId = 'kalesh';

export const JUDGE_PERSONAS: JudgePersona[] = [
  {
    id: 'kalesh',
    nameRoman: 'Judge Kalesh',
    nameHi: 'जज कलेश',
    archetypeBadgeRoman: 'DEFAULT BENCH',
    archetypeBadgeHi: 'मुख्य जज',
    taglineRoman: 'Deadpan Delhi-hostel wit & sharp Hinglish roasts',
    taglineHi: 'हाज़िरजवाब दिल्ली-हॉस्टल तंज़ और तेज़ हिंग्लिश रोस्ट',
    geminiVoice: 'en-in-advisor-3',
    geminiFallbackVoice: 'Orus',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '+0Hz',
    edgeRate: '+2%',
    piperModel: 'pratham',
    piperLengthScale: 0.98,
    piperPitchFactor: 1.0,
    piperNoiseScale: 0.667,
    studioEq: { lowFreq: 140, lowGain: 1.4, presenceFreq: 2800, presenceGain: 1.2 },
    browserPitch: 0.88,
    browserRate: 0.97,
    actingDirection:
      'Witty, slightly deadpan North Indian mock-courtroom judge speaking crisp urban Hinglish with punchy comedic pauses.',
    promptStyleRoman:
      'Persona: Judge Kalesh — sharp, deadpan Indian hostel-court judge. Use crisp desi sarcasm like "Order-order!", "record par liya jaata hai", "saboot pesh kijiye".',
    promptStyleHi:
      'व्यक्तित्व: जज कलेश — तेज़, हाज़िरजवाब और हल्के व्यंग्य वाले देसी जज। "ऑर्डर-ऑर्डर!", "रिकॉर्ड पर लिया जाता है", "सबूत पेश कीजिए" जैसे अंदाज़ रखें।',
    openerPrefixRoman: 'Order-order!',
    openerPrefixHi: 'ऑर्डर-ऑर्डर!',
    roastCuePrefixesRoman: [
      'Court ne note kiya:',
      'Order-order!',
      'Katghare ka record bolega:',
      'Objection ke baad bhi:',
    ],
    roastCuePrefixesHi: [
      'अदालत ने नोट किया:',
      'ऑर्डर-ऑर्डर!',
      'कटघरे का रिकॉर्ड बोलेगा:',
      'आपत्ति के बावजूद:',
    ],
    verdictClosingRoman: 'Court dismissed! Ab chai lao.',
    verdictClosingHi: 'अदालत बर्ख़ास्त! अब चाय लाओ।',
    sampleGreetingRoman:
      'Order, order! Katghare mein saboot pesh kijiye — aaj kisi ko bail nahi milegi!',
    sampleGreetingHi:
      'ऑर्डर, ऑर्डर! कटघरे में सबूत पेश कीजिए — आज किसी को बेल नहीं मिलेगी!',
  },
  {
    id: 'nyayadhish',
    nameRoman: 'Maha-Nyayadhish',
    nameHi: 'महा-न्यायाधीश',
    archetypeBadgeRoman: 'BARITONE HOST',
    archetypeBadgeHi: 'गंभीर आवाज़',
    taglineRoman: 'Deep quiz-show drama & heavy suspenseful pauses',
    taglineHi: 'गंभीर गेम-शो स्टाइल और सस्पेंस से भरा अंदाज़',
    geminiVoice: 'Charon',
    geminiFallbackVoice: 'Orus',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '-10Hz',
    edgeRate: '-8%',
    piperModel: 'pratham',
    piperLengthScale: 1.08,
    piperPitchFactor: 0.87,
    piperNoiseScale: 0.62,
    studioEq: { lowFreq: 120, lowGain: 2.2, presenceFreq: 2400, presenceGain: 1.4 },
    browserPitch: 0.78,
    browserRate: 0.9,
    actingDirection:
      'Deep, resonant Indian baritone game-show host judge; deliberate, dramatic pacing with dignified pauses.',
    promptStyleRoman:
      'Persona: Maha-Nyayadhish — deep, theatrical Indian quiz-show host judge. Use dignified suspense phrases like "Deviyon aur sajjano", "lock kiya jaye", "computer ji record check karein", while staying original.',
    promptStyleHi:
      'व्यक्तित्व: महा-न्यायाधीश — भारी, नाटकीय और सस्पेंस भरे गेम-शो होस्ट जज। "देवियो और सज्जनो", "लॉक किया जाए", "रिकॉर्ड की जांच होगी" जैसा शाही अंदाज़ रखें।',
    openerPrefixRoman: 'Deviyon aur sajjano,',
    openerPrefixHi: 'देवियो और सज्जनो,',
    roastCuePrefixesRoman: [
      'Lock kiya jaye—court ne note kiya:',
      'Deviyon aur sajjano, record par suniye:',
      'Sahi jawab ya galat? Katghare mein:',
      'Saboot ka lifeline fail hua:',
    ],
    roastCuePrefixesHi: [
      'लॉक किया जाए—अदालत ने नोट किया:',
      'देवियो और सज्जनो, रिकॉर्ड पर सुनिए:',
      'सबूत की लाइफलाइन फेल हुई:',
    ],
    verdictClosingRoman: 'Faisla lock ho chuka hai!',
    verdictClosingHi: 'फ़ैसला लॉक हो चुका है!',
    sampleGreetingRoman:
      'Deviyon aur sajjano, aaj ka mukadma lock kiya jaye! Ab saboot ki baari hai.',
    sampleGreetingHi:
      'देवियो और सज्जनो, आज का मुक़दमा लॉक किया जाए! अब सबूत की बारी है।',
  },
  {
    id: 'mantri',
    nameRoman: 'Chai-Pe-Charcha Judge',
    nameHi: 'चाय-पे-चर्चा जज',
    archetypeBadgeRoman: 'ORATOR VIBE',
    archetypeBadgeHi: 'भाषण स्टाइल',
    taglineRoman: 'Town-hall rally cadence & chai-table wisdom',
    taglineHi: 'चाय की चौपाल वाला जोशीला और मज़ेदार भाषण अंदाज़',
    geminiVoice: 'Orus',
    geminiFallbackVoice: 'Charon',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '-4Hz',
    edgeRate: '-5%',
    piperModel: 'pratham',
    piperLengthScale: 1.03,
    piperPitchFactor: 0.95,
    piperNoiseScale: 0.72,
    studioEq: { lowFreq: 160, lowGain: 1.8, presenceFreq: 2200, presenceGain: 1.4 },
    browserPitch: 0.84,
    browserRate: 0.93,
    actingDirection:
      'Folksy, rhythmic Indian town-hall orator with warm emphasis, clear Hinglish diction, and charismatic pauses.',
    promptStyleRoman:
      'Persona: Chai-Pe-Charcha Judge — rhythmic, folksy Indian town-hall orator judge. Use phrases like "Bhaiyon aur behno", "chai ki chuski ke saath", "janta sab dekh rahi hai".',
    promptStyleHi:
      'व्यक्तित्व: चाय-पे-चर्चा जज — जोशीले और देसी चौपाल वक्ता वाले जज। "भाइयों और बहनों", "चाय की चुस्की के साथ", "जनता सब देख रही है" जैसे अंदाज़ अपनाएँ।',
    openerPrefixRoman: 'Bhaiyon aur behno,',
    openerPrefixHi: 'भाइयों और बहनों,',
    roastCuePrefixesRoman: [
      'Bhaiyon aur behno, chai-sabha mein suniye:',
      'Janta sab dekh rahi hai—record par:',
      'Chai ki chuski ke saath court note karti hai:',
    ],
    roastCuePrefixesHi: [
      'भाइयों और बहनों, चाय-चौपाल में सुनिए:',
      'जनता सब देख रही है—रिकॉर्ड पर:',
      'चाय की चुस्की के साथ अदालत नोट करती है:',
    ],
    verdictClosingRoman: 'Chai-sabha ka faisla poora hua!',
    verdictClosingHi: 'चाय-सभा का फ़ैसला पूरा हुआ!',
    sampleGreetingRoman:
      'Bhaiyon aur behno, chai ke saath is kalesh ka poora hisaab aaj adalat mein hoga!',
    sampleGreetingHi:
      'भाइयों और बहनों, चाय के साथ इस कलेश का पूरा हिसाब आज अदालत में होगा!',
  },
  {
    id: 'warden',
    nameRoman: 'Hostel Warden',
    nameHi: 'हॉस्टल वार्डन',
    archetypeBadgeRoman: 'STRICT CURFEW',
    archetypeBadgeHi: 'सख़्त नियम',
    taglineRoman: 'No-nonsense 11 PM curfew discipline & snappy roasts',
    taglineHi: 'रात 11 बजे कर्फ्यू वाली सख़्ती और तेज़-तर्रार डांट',
    geminiVoice: 'Fenrir',
    geminiFallbackVoice: 'Orus',
    edgeVoice: 'en-IN-PrabhatNeural',
    edgePitch: '+4Hz',
    edgeRate: '+9%',
    piperModel: 'rohan',
    piperLengthScale: 0.88,
    piperPitchFactor: 1.04,
    piperNoiseScale: 0.64,
    studioEq: { lowFreq: 140, lowGain: 0.4, presenceFreq: 3000, presenceGain: 1.8 },
    browserPitch: 0.92,
    browserRate: 1.04,
    actingDirection:
      'Crisp, brisk, authoritative Indian college hostel warden speaking fast, sharp Hinglish with strict discipline.',
    promptStyleRoman:
      'Persona: Strict Hostel Warden — impatient 11 PM curfew disciplinarian. Use phrases like "Attendance register khulega", "bahane mess ke bahar chhodo", "fine double hoga".',
    promptStyleHi:
      'व्यक्तित्व: सख़्त हॉस्टल वार्डन — 11 बजे कर्फ्यू वाले अनुशासित वार्डन। "रजिस्टर खुलेगा", "बहाने मेस के बाहर छोड़ो", "फाइन डबल होगा" जैसा सख़्त लहज़ा रखें।',
    openerPrefixRoman: 'Silence in hostel!',
    openerPrefixHi: 'हॉस्टल में सन्नाटा!',
    roastCuePrefixesRoman: [
      'Attendance register par note hua:',
      'Curfew rule ke mutabik, katghare mein:',
      'Warden ka notice—record par:',
    ],
    roastCuePrefixesHi: [
      'अटेंडेंस रजिस्टर पर नोट हुआ:',
      'कर्फ्यू नियम के मुताबिक, कटघरे में:',
      'वार्डन का नोटिस—रिकॉर्ड पर:',
    ],
    verdictClosingRoman: 'Roll call khatam! Saza time par poori karo.',
    verdictClosingHi: 'रोल कॉल ख़त्म! सज़ा समय पर पूरी करो।',
    sampleGreetingRoman:
      'Attendance register khul chuka hai! Apne bahane room ke bahar chhodkar seedha point bolo!',
    sampleGreetingHi:
      'अटेंडेंस रजिस्टर खुल चुका है! बहाने बाहर छोड़कर सीधा अपनी बात बोलो!',
  },
  {
    id: 'mama',
    nameRoman: 'Soorma Bhopali',
    nameHi: 'सूरमा भोपाली',
    archetypeBadgeRoman: 'BHOPALI SWAG',
    archetypeBadgeHi: 'भोपाली अंदाज़',
    taglineRoman: 'Old-Bhopal banter, laid-back nawabi swagger & crisp "miyaan" roasts',
    taglineHi: 'पुराने भोपाल वाला लहज़ा, मियाँ-खाँ अंदाज़ और मज़ेदार तंज़',
    geminiVoice: 'Puck',
    geminiFallbackVoice: 'Charon',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '-5Hz',
    edgeRate: '-2%',
    piperModel: 'rohan',
    piperLengthScale: 0.98,
    piperPitchFactor: 0.96,
    piperNoiseScale: 0.64,
    studioEq: { lowFreq: 160, lowGain: 1.2, presenceFreq: 2600, presenceGain: 1.2 },
    browserPitch: 0.85,
    browserRate: 0.92,
    actingDirection:
      'Classic Old-Bhopal raconteur judge with laid-back nawabi confidence, warm mischievous drawl, and playful Bhopali Hinglish banter ("miyaan", "khaan", "bhaiya").',
    promptStyleRoman:
      'Persona: Soorma Bhopali — witty, boastful Old-Bhopal mock-court judge with classic Bhopali tehzeeb and comedic swagger. Sprinkle natural Bhopali flair like "Arre miyaan", "suno khaan", "aisi-taisi", "humara naam Soorma Bhopali hai", keeping roasts funny, clean, and grounded in the case.',
    promptStyleHi:
      'व्यक्तित्व: सूरमा भोपाली — पुराने भोपाल वाले मज़ेदार, रौबदार और हल्के तंज़ भरे जज। "अरे मियाँ", "सुनो खाँ", "हमारा नाम सूरमा भोपाली है" जैसे स्वाभाविक भोपाली अंदाज़ रखें और हर बात केस से जोड़ें।',
    openerPrefixRoman: 'Arre miyaan,',
    openerPrefixHi: 'अरे मियाँ,',
    roastCuePrefixesRoman: [
      'Arre miyaan! Adalat ne note kiya:',
      'Suno khaan! Katghare ke record par:',
      'Bhopali court alert! Saboot ke bina:',
    ],
    roastCuePrefixesHi: [
      'अरे मियाँ! अदालत ने नोट किया:',
      'सुनो खाँ! कटघरे के रिकॉर्ड पर:',
      'भोपाली अदालत अलर्ट! सबूत के बिना:',
    ],
    verdictClosingRoman: 'Aise hi thodi naam hai — Soorma Bhopali!',
    verdictClosingHi: 'ऐसे ही थोड़ी नाम है — सूरमा भोपाली!',
    sampleGreetingRoman:
      'Arre miyaan! Aao katghare mein — aaj faisla pakke Bhopali andaaz mein hoga!',
    sampleGreetingHi:
      'अरे मियाँ! आओ कटघरे में — आज फ़ैसला पक्के भोपाली अंदाज़ में होगा!',
  },
];

const PERSONA_BY_ID = new Map<JudgePersonaId, JudgePersona>(
  JUDGE_PERSONAS.map((persona) => [persona.id, persona]),
);

export function isJudgePersonaId(value: unknown): value is JudgePersonaId {
  return typeof value === 'string' && PERSONA_BY_ID.has(value as JudgePersonaId);
}

export function getJudgePersona(id?: JudgePersonaId | string | null): JudgePersona {
  if (typeof id === 'string' && PERSONA_BY_ID.has(id as JudgePersonaId)) {
    return PERSONA_BY_ID.get(id as JudgePersonaId)!;
  }
  return PERSONA_BY_ID.get(DEFAULT_JUDGE_ID)!;
}

export function buildJudgeCourtOpenLine(
  judgeId: JudgePersonaId | undefined,
  player1Name: string,
  player2Name: string,
  mode: 'roman' | 'devanagari',
): string {
  const id = judgeId ?? DEFAULT_JUDGE_ID;
  if (mode === 'devanagari') {
    switch (id) {
      case 'nyayadhish':
        return `देवियो और सज्जनो! ${player1Name} और ${player2Name} का मुक़दमा लॉक किया जाए! ${player1Name}, पहले आप कटघरे में बोलिए!`;
      case 'mantri':
        return `भाइयों और बहनों! चाय के कप तैयार हैं, ${player1Name} और ${player2Name} का कलेश शुरू! ${player1Name}, पहले अपनी बात रखो!`;
      case 'warden':
        return `हॉस्टल में सन्नाटा! ${player1Name} और ${player2Name}, अटेंडेंस रजिस्टर खुल गया है—${player1Name}, पहले सीधा पॉइंट बोलो!`;
      case 'mama':
        return `अरे मियाँ! ${player1Name} और ${player2Name} का भोपाली ट्रायल शुरू! ${player1Name}, पहले तुम अपना किस्सा सुनाओ!`;
      default:
        return `ऑर्डर, ऑर्डर! ${player1Name} और ${player2Name} का कलेश शुरू! ${player1Name}, पहले आप अपना पॉइंट बोलो!`;
    }
  }

  switch (id) {
    case 'nyayadhish':
      return `Deviyon aur sajjano! ${player1Name} aur ${player2Name} ka mukadma lock kiya jaye! ${player1Name}, pehle aap katghare mein bolein!`;
    case 'mantri':
      return `Bhaiyon aur behno! Chai ke cup taiyaar hain, ${player1Name} aur ${player2Name} ka kalesh shuru! ${player1Name}, pehle apna paksh rakho!`;
    case 'warden':
      return `Silence in hostel! ${player1Name} aur ${player2Name}, attendance register khul gaya hai—${player1Name}, pehle seedha point bolo!`;
    case 'mama':
      return `Arre miyaan! ${player1Name} aur ${player2Name} ka Bhopali trial shuru! ${player1Name}, pehle tum apna kissa sunao!`;
    default:
      return `Order, order! ${player1Name} aur ${player2Name} ka court shuru! ${player1Name}, pehle aap apna point bolo!`;
  }
}

export function buildJudgeVerdictSpeechLine(
  judgeId: JudgePersonaId | undefined,
  winnerName: string,
  loserName: string,
  ruling: string,
  punishment: string,
  mode: 'roman' | 'devanagari',
): string {
  const persona = getJudgePersona(judgeId);
  const full =
    mode === 'devanagari'
      ? `अंतिम फ़ैसला! विजेता हैं ${winnerName}! ${ruling} ${loserName} की घरेलू सज़ा: ${punishment} ${persona.verdictClosingHi}`
      : `Final faisla! Winner hain ${winnerName}! ${ruling} ${loserName} ki gharelu saza: ${punishment} ${persona.verdictClosingRoman}`;

  // Keep spoken verdict comfortably within TTS 450-char limit
  if (full.length <= 420) return full;
  const compact =
    mode === 'devanagari'
      ? `विजेता ${winnerName}! ${ruling} सज़ा: ${punishment}`
      : `Winner ${winnerName}! ${ruling} Saza: ${punishment}`;
  return compact.slice(0, 420);
}
