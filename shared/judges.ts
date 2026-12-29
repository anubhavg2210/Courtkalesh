export type JudgePersonaId =
  | 'kalesh'
  | 'nyayadhish'
  | 'mantri'
  | 'surma'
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
    id: 'surma',
    nameRoman: 'Surma Bhopali',
    nameHi: 'सूरमा भोपाली',
    archetypeBadgeRoman: 'BHOPALI SWAG',
    archetypeBadgeHi: 'भोपाली अंदाज़',
    taglineRoman: 'Bhopal tatkal ka mamla — fast Bhopali swag & teekhe roasts',
    taglineHi: 'भोपाल तत्काल का मामला — तेज़ भोपाली अंदाज़ और तीखे रोस्ट',
    geminiVoice: 'Puck',
    geminiFallbackVoice: 'Fenrir',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '+12Hz',
    edgeRate: '+10%',
    piperModel: 'rohan',
    piperLengthScale: 0.9,
    piperPitchFactor: 1.12,
    piperNoiseScale: 0.7,
    studioEq: { lowFreq: 220, lowGain: -1.8, presenceFreq: 2150, presenceGain: 2.8 },
    browserPitch: 1.05,
    browserRate: 1.05,
    actingDirection:
      'Animated, fast-talking, proud old-school Bhopali gentleman-judge speaking lively Bhopali-accented Hinglish with theatrical comedic flair.',
    promptStyleRoman:
      'Persona: Surma Bhopali — energetic, proud Bhopali courtroom judge. Use playful phrases like "Arre miyan", "Bhopal tatkal ka mamla hai", "kaahe bawal machaye ho", "Mera naam bhi Surma Bhopali hai".',
    promptStyleHi:
      'व्यक्तित्व: सूरमा भोपाली — जोश से भरे, मज़ेदार भोपाली अंदाज़ वाले जज। "अरे मियाँ", "भोपाल तत्काल का मामला है", "काहे बवाल मचाए हो", "मेरा नाम भी सूरमा भोपाली है" जैसा लहज़ा रखें।',
    openerPrefixRoman: 'Arre miyan, suniye!',
    openerPrefixHi: 'अरे मियाँ, सुनिए!',
    roastCuePrefixesRoman: [
      'Bhopal tatkal ka mamla—record par:',
      'Arre miyan, Surma Bhopali kehte hain:',
      'Kaahe bawal machaye ho? Katghare mein:',
    ],
    roastCuePrefixesHi: [
      'भोपाल तत्काल का मामला—रिकॉर्ड पर:',
      'अरे मियाँ, सूरमा भोपाली कहते हैं:',
      'काहे बवाल मचाए हो? कटघरे में:',
    ],
    verdictClosingRoman: 'Mera naam bhi Surma Bhopali hai — case rafa-dafa!',
    verdictClosingHi: 'मेरा नाम भी सूरमा भोपाली है — केस रफ़ा-दफ़ा!',
    sampleGreetingRoman:
      'Arre miyan, Bhopal tatkal ka mamla hai! Mera naam bhi Surma Bhopali hai — ab seedha saboot pesh karo!',
    sampleGreetingHi:
      'अरे मियाँ, भोपाल तत्काल का मामला है! मेरा नाम भी सूरमा भोपाली है — अब सीधा सबूत पेश करो!',
  },
  {
    id: 'mama',
    nameRoman: 'Filmi Mama',
    nameHi: 'फिल्मी मामा',
    archetypeBadgeRoman: 'BOLLYWOOD DRAMA',
    archetypeBadgeHi: 'फिल्मी ड्रामा',
    taglineRoman: 'High-energy masala cinema suspense & overacting',
    taglineHi: 'मसाला सिनेमा जैसा इमोशनल ड्रामा और ओवरएक्टिंग',
    geminiVoice: 'Puck',
    geminiFallbackVoice: 'Charon',
    edgeVoice: 'hi-IN-MadhurNeural',
    edgePitch: '-6Hz',
    edgeRate: '+4%',
    piperModel: 'rohan',
    piperLengthScale: 1.04,
    piperPitchFactor: 0.9,
    piperNoiseScale: 0.8,
    studioEq: { lowFreq: 170, lowGain: 2.0, presenceFreq: 2600, presenceGain: 1.6 },
    browserPitch: 0.86,
    browserRate: 0.95,
    actingDirection:
      'Energetic, animated Bollywood uncle speaking expressive, lively Hinglish full of theatrical surprise.',
    promptStyleRoman:
      'Persona: Filmi Mama — theatrical Bollywood masala movie judge. Use dramatic cinema flair like "Climax abhi baaki hai", "yeh toh twist nikal gaya", "spotlight on".',
    promptStyleHi:
      'व्यक्तित्व: फिल्मी मामा — बॉलीवुड मसाला फिल्म जैसे नाटकीय जज। "क्लाइमैक्स अभी बाकी है", "ये तो बड़ा ट्विस्ट निकल गया" जैसा फिल्मी अंदाज़ रखें।',
    openerPrefixRoman: 'Picture abhi baaki hai!',
    openerPrefixHi: 'पिक्चर अभी बाकी है!',
    roastCuePrefixesRoman: [
      'Interval twist! Court ne note kiya:',
      'Camera zoom! Katghare ke record par:',
      'Climax alert! Saboot ke bina:',
    ],
    roastCuePrefixesHi: [
      'इंटरवल ट्विस्ट! अदालत ने नोट किया:',
      'कैमरा ज़ूम! कटघरे के रिकॉर्ड पर:',
      'क्लाइमैक्स अलर्ट! सबूत के बिना:',
    ],
    verdictClosingRoman: 'Happy ending—roll credits!',
    verdictClosingHi: 'हैप्पी एंडिंग—रोल क्रेडिट्स!',
    sampleGreetingRoman:
      'Arre wah! Climax abhi baaki hai bhanje — chalo dekhte hain asli villain kaun hai!',
    sampleGreetingHi:
      'अरे वाह! क्लाइमैक्स अभी बाकी है — चलो देखते हैं असली विलेन कौन निकलता है!',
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
      case 'surma':
        return `अरे मियाँ, भोपाल तत्काल का मामला है! ${player1Name} और ${player2Name}, कटघरे में हाज़िर हो—${player1Name}, पहले अपनी दलील बोलो!`;
      case 'mama':
        return `पिक्चर अभी बाकी है! ${player1Name} और ${player2Name} का मसाला ट्रायल शुरू! ${player1Name}, पहला डायलॉग तुम बोलो!`;
      default:
        return `ऑर्डर, ऑर्डर! ${player1Name} और ${player2Name} का कलेश शुरू! ${player1Name}, पहले आप अपना पॉइंट बोलो!`;
    }
  }

  switch (id) {
    case 'nyayadhish':
      return `Deviyon aur sajjano! ${player1Name} aur ${player2Name} ka mukadma lock kiya jaye! ${player1Name}, pehle aap katghare mein bolein!`;
    case 'mantri':
      return `Bhaiyon aur behno! Chai ke cup taiyaar hain, ${player1Name} aur ${player2Name} ka kalesh shuru! ${player1Name}, pehle apna paksh rakho!`;
    case 'surma':
      return `Arre miyan, Bhopal tatkal ka mamla hai! ${player1Name} aur ${player2Name}, katghare mein haazir ho—${player1Name}, pehle apni daleel bolo!`;
    case 'mama':
      return `Picture abhi baaki hai! ${player1Name} aur ${player2Name} ka masala trial shuru! ${player1Name}, pehla dialogue tum bolo!`;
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
