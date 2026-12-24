import type { JudgeScriptMode } from '../../../shared/mockJudge';

export type ScriptMode = JudgeScriptMode;

export interface AppCopy {
  brand: string;
  tagline: string;
  scriptToggleDevanagari: string;
  scriptToggleRoman: string;
  setup: {
    badge: string;
    heading: string;
    subhead: string;
    player1Label: string;
    player1Placeholder: string;
    player2Label: string;
    player2Placeholder: string;
    caseLabel: string;
    casePlaceholder: string;
    sampleCasesLabel: string;
    modeLabel: string;
    passAndPlay: string;
    passAndPlayDesc: string;
    onlineRoom: string;
    onlineRoomBadge: string;
    onlineRoomDesc: string;
    onlineUnavailableDesc: string;
    createRoomTab: string;
    joinRoomTab: string;
    joinCodeLabel: string;
    joinCodePlaceholder: string;
    joinRoomButton: string;
    validationJoinCode: string;
    waitingHostTitle: (code: string) => string;
    waitingHostDesc: string;
    cancelJoin: string;
    startButton: string;
    validationName: string;
    validationCase: string;
    vs: string;
  };
  court: {
    caseBanner: string;
    roundProgress: (step: number, total: number) => string;
    judgeName: string;
    judgeReady: string;
    judgeBuffering: string;
    judgeListening: string;
    judgeRoastDone: string;
    judgeVerdictPrep: string;
    activeSpeaker: string;
    waitingTurn: string;
    doneTurn: string;
    turnPrompt: (name: string) => string;
    transcriptPlaceholder: (name: string) => string;
    submitTurn: string;
    submitting: string;
    micStart: string;
    micStop: string;
    micListening: string;
    micUnsupported: string;
    micDenied: string;
    micError: string;
    charLimit: (used: number, max: number) => string;
    emptyTranscript: string;
    timelineTitle: string;
    statementLabel: string;
    roastSectionTitle: string;
    verdictTrigger: string;
    waitingForHostVerdict: string;
    waitingForOpponentTurn: (name: string) => string;
    roomCodeLabel: string;
    copyRoomCode: string;
    copiedRoomCode: string;
    partnerLive: string;
    partnerWaiting: string;
    resetGame: string;
    muteAudio: string;
    unmuteAudio: string;
    ttsLabel: string;
    ttsOn: string;
    ttsOff: string;
    missingAssetsTitle: string;
    missingAssetsHint: string;
    missingVisual: string;
    missingAudio: string;
    playClip: string;
    judgeNoteLabel: string;
    fallbackBadge: string;
  };
  verdict: {
    badge: string;
    winnerLabel: string;
    rulingTitle: string;
    punishmentTitle: string;
    finalRoastsTitle: string;
    shareButton: string;
    copiedToast: string;
    replaySame: string;
    newCase: string;
    courtClosed: string;
    shareHeader: string;
    loserLabel: string;
  };
}

const DEVANAGARI_COPY: AppCopy = {
  brand: 'कोर्ट कलेश',
  tagline: 'घर के छोटे झगड़े, अब हाई-कोर्ट स्टाइल में।',
  scriptToggleDevanagari: 'हिन्दी',
  scriptToggleRoman: 'Hinglish',
  setup: {
    badge: 'मुक़दमा नंबर 420',
    heading: 'कटघरे में आ जाओ!',
    subhead: 'दोनों रूममेट्स के नाम और आज का कलेश लिखो। जज कलेश हर बयान पर दोनों की बराबर धुलाई करेंगे।',
    player1Label: 'वादी (Player 1)',
    player1Placeholder: 'जैसे: अमन',
    player2Label: 'प्रतिवादी (Player 2)',
    player2Placeholder: 'जैसे: रोहित',
    caseLabel: 'आज का कलेश क्या है?',
    casePlaceholder: 'जैसे: रात 2 बजे आख़िरी मैगी किसने खाई?',
    sampleCasesLabel: 'तैयार मसालेदार केस:',
    modeLabel: 'खेलने का तरीक़ा',
    passAndPlay: 'एक फ़ोन (Pass & Play)',
    passAndPlayDesc: 'एक ही फ़ोन पर बारी-बारी से बयान दो',
    onlineRoom: 'ऑनलाइन रूम (4-अक्षर कोड)',
    onlineRoomBadge: '2 फ़ोन लाइव',
    onlineRoomDesc: 'रूम कोड बनाओ और दूसरे फ़ोन पर जुड़ो',
    onlineUnavailableDesc: 'दो फ़ोन मोड के लिए .env में Supabase keys जोड़ें',
    createRoomTab: 'नया रूम (Host)',
    joinRoomTab: 'कोड से जुड़ो (Guest)',
    joinCodeLabel: '4-अक्षर का रूम कोड',
    joinCodePlaceholder: 'जैसे: KLSH',
    joinRoomButton: 'कोर्ट में शामिल हों',
    validationJoinCode: 'कृपया सही 4-अक्षर का रूम कोड डालें।',
    waitingHostTitle: (code) => `रूम ${code} से जुड़ गए!`,
    waitingHostDesc: 'होस्ट के अदालत शुरू करने का इंतज़ार हो रहा है...',
    cancelJoin: 'वापस जाएं',
    startButton: 'अदालत शुरू करो',
    validationName: 'दोनों खिलाड़ियों के नाम लिखना ज़रूरी है।',
    validationCase: 'कृपया कलेश का मामला लिखें या ऊपर से चुनें।',
    vs: 'बनाम',
  },
  court: {
    caseBanner: 'मुक़दमा',
    roundProgress: (step, total) => `बयान ${step} / ${total}`,
    judgeName: 'जज कलेश',
    judgeReady: 'गवाह तैयार है — ऑर्डर, ऑर्डर!',
    judgeBuffering: 'जज साहब चाय पीकर फ़ैसला सोच रहे हैं...',
    judgeListening: 'माइक चालू है... अपनी सफ़ाई बोलो!',
    judgeRoastDone: 'दोनों को रोस्ट मिल गया — अगली बारी!',
    judgeVerdictPrep: 'दोनों के बयान हो गए — अब अंतिम फ़ैसला!',
    activeSpeaker: 'आपकी बारी',
    waitingTurn: 'इंतज़ार',
    doneTurn: 'बयान दर्ज',
    turnPrompt: (name) => `${name}, कटघरे में बोलो या लिखो:`,
    transcriptPlaceholder: (name) => `${name} का बयान यहाँ टाइप करें या माइक दबाकर बोलें...`,
    submitTurn: 'बयान दर्ज करो',
    submitting: 'जज सुन रहे हैं...',
    micStart: 'बोलो',
    micStop: 'रोको',
    micListening: 'सुन रहे हैं...',
    micUnsupported: 'इस ब्राउज़र में माइक सपोर्ट नहीं है — नीचे टाइप करके खेलो।',
    micDenied: 'माइक की अनुमति नहीं मिली — नीचे टाइप करके बयान दो।',
    micError: 'आवाज़ साफ़ नहीं आई — दोबारा कोशिश करो या टाइप करो।',
    charLimit: (used, max) => `${used}/${max}`,
    emptyTranscript: 'कम से कम छोटा-सा बयान तो लिखो भाई!',
    timelineTitle: 'अदालत की कार्यवाही',
    statementLabel: 'का बयान',
    roastSectionTitle: 'जज का डबल रोस्ट',
    verdictTrigger: 'अंतिम फ़ैसला सुनाओ',
    waitingForHostVerdict: 'दोनों बयान दर्ज हो गए — होस्ट अंतिम फ़ैसला सुना रहे हैं...',
    waitingForOpponentTurn: (name) => `${name} कटघरे में अपना बयान लिख/बोल रहे हैं...`,
    roomCodeLabel: 'रूम',
    copyRoomCode: 'लिंक कॉपी',
    copiedRoomCode: 'कॉपी हो गया!',
    partnerLive: 'पार्टनर लाइव',
    partnerWaiting: 'पार्टनर का इंतज़ार',
    resetGame: 'नया केस',
    muteAudio: 'आवाज़ बंद',
    unmuteAudio: 'आवाज़ चालू',
    ttsLabel: 'TTS',
    ttsOn: 'TTS चालू',
    ttsOff: 'TTS बंद',
    missingAssetsTitle: 'मीम फ़ाइलें नहीं मिलीं (Dev Notice)',
    missingAssetsHint: 'असली मीम चलाने के लिए ये फ़ाइलें frontend/public/memes/ में रखें:',
    missingVisual: 'विज़ुअल फ़ाइल गायब',
    missingAudio: 'ऑडियो फ़ाइल गायब',
    playClip: 'क्लिप दोबारा चलाओ',
    judgeNoteLabel: 'जज की टिप्पणी',
    fallbackBadge: 'लोकल जज मोड',
  },
  verdict: {
    badge: 'अंतिम फ़ैसला',
    winnerLabel: 'विजेता',
    rulingTitle: 'कोर्ट का आदेश',
    punishmentTitle: 'घरेलू सज़ा',
    finalRoastsTitle: 'अंतिम डबल रोस्ट',
    shareButton: 'फ़ैसला शेयर करो',
    copiedToast: 'फ़ैसला कॉपी हो गया!',
    replaySame: 'इसी केस पर फिर भिड़ो',
    newCase: 'नया कलेश शुरू करो',
    courtClosed: 'अदालत बर्ख़ास्त!',
    shareHeader: 'कोर्ट कलेश — अंतिम फ़ैसला',
    loserLabel: 'सज़ा का हक़दार',
  },
};

const ROMAN_COPY: AppCopy = {
  brand: 'Court Kalesh',
  tagline: 'Ghar ke chhote jhagde, ab high-court style mein.',
  scriptToggleDevanagari: 'हिन्दी',
  scriptToggleRoman: 'Hinglish',
  setup: {
    badge: 'Case No. 420',
    heading: 'Katghare mein aa jao!',
    subhead: 'Dono roommates ke naam aur aaj ka kalesh likho. Judge Kalesh har bayaan par dono ki barabar dhulai karenge.',
    player1Label: 'Player 1 (Vaadi)',
    player1Placeholder: 'e.g. Aman',
    player2Label: 'Player 2 (Prativaadi)',
    player2Placeholder: 'e.g. Rohit',
    caseLabel: 'Aaj ka kalesh kya hai?',
    casePlaceholder: 'e.g. Raat 2 baje aakhiri Maggi kisne khayi?',
    sampleCasesLabel: 'Ready masaledar cases:',
    modeLabel: 'Khelne ka tareeka',
    passAndPlay: 'Ek Phone (Pass & Play)',
    passAndPlayDesc: 'Ek hi phone par baari-baari se bayaan do',
    onlineRoom: 'Online Room (4-letter code)',
    onlineRoomBadge: '2 Phones Live',
    onlineRoomDesc: 'Host room banao aur doosre phone se join karo',
    onlineUnavailableDesc: '2-phone sync ke liye .env mein Supabase keys add karein',
    createRoomTab: 'Create Room (Host)',
    joinRoomTab: 'Join Code (Guest)',
    joinCodeLabel: '4-letter Room Code',
    joinCodePlaceholder: 'e.g. KLSH',
    joinRoomButton: 'Court Join Karo',
    validationJoinCode: '4-letter ka valid room code enter karein.',
    waitingHostTitle: (code) => `Room ${code} connected!`,
    waitingHostDesc: 'Host ke court open karne ka wait ho raha hai...',
    cancelJoin: 'Cancel',
    startButton: 'Court shuru karo',
    validationName: 'Dono players ke naam likhna zaroori hai.',
    validationCase: 'Please kalesh likhein ya upar se sample chunein.',
    vs: 'VS',
  },
  court: {
    caseBanner: 'Case',
    roundProgress: (step, total) => `Turn ${step} / ${total}`,
    judgeName: 'Judge Kalesh',
    judgeReady: 'Gawah taiyaar hai — Order, Order!',
    judgeBuffering: 'Judge sahab chai peekar faisla soch rahe hain...',
    judgeListening: 'Mic chalu hai... apni safai bolo!',
    judgeRoastDone: 'Dono ko roast mil gaya — agli baari!',
    judgeVerdictPrep: 'Dono bayaan ho gaye — ab final faisla!',
    activeSpeaker: 'Aapki baari',
    waitingTurn: 'Wait',
    doneTurn: 'Done',
    turnPrompt: (name) => `${name}, katghare mein bolo ya likho:`,
    transcriptPlaceholder: (name) => `${name} ka bayaan yahan type karein ya mic dabakar bolein...`,
    submitTurn: 'Bayaan submit karo',
    submitting: 'Judge sun rahe hain...',
    micStart: 'Bolo',
    micStop: 'Roko',
    micListening: 'Sun rahe hain...',
    micUnsupported: 'Is browser mein mic support nahi hai — neeche type karke khelo.',
    micDenied: 'Mic permission denied — neeche type karke bayaan do.',
    micError: 'Awaaz saaf nahi aayi — phir se try karo ya type karo.',
    charLimit: (used, max) => `${used}/${max}`,
    emptyTranscript: 'Kam se kam chhota-sa bayaan toh likho bhai!',
    timelineTitle: 'Court proceedings',
    statementLabel: 'ka bayaan',
    roastSectionTitle: 'Judge ka double roast',
    verdictTrigger: 'Final faisla sunao',
    waitingForHostVerdict: 'Dono bayaan ho gaye — Host final faisla drop kar rahe hain...',
    waitingForOpponentTurn: (name) => `${name} apni safai likh/bol rahe hain...`,
    roomCodeLabel: 'Room',
    copyRoomCode: 'Copy Invite',
    copiedRoomCode: 'Copied!',
    partnerLive: 'Partner Live',
    partnerWaiting: 'Partner Waiting',
    resetGame: 'Naya case',
    muteAudio: 'Mute',
    unmuteAudio: 'Unmute',
    ttsLabel: 'TTS',
    ttsOn: 'TTS On',
    ttsOff: 'TTS Off',
    missingAssetsTitle: 'Missing meme files (Dev Notice)',
    missingAssetsHint: 'Asli meme chalane ke liye ye files frontend/public/memes/ mein rakhein:',
    missingVisual: 'Visual file missing',
    missingAudio: 'Audio file missing',
    playClip: 'Clip replay karo',
    judgeNoteLabel: 'Judge line',
    fallbackBadge: 'Local judge mode',
  },
  verdict: {
    badge: 'Final Faisla',
    winnerLabel: 'Winner',
    rulingTitle: 'Court ka order',
    punishmentTitle: 'Gharelu saza',
    finalRoastsTitle: 'Final double roast',
    shareButton: 'Faisla share karo',
    copiedToast: 'Faisla copy ho gaya!',
    replaySame: 'Isi case par phir bhido',
    newCase: 'Naya kalesh shuru karo',
    courtClosed: 'Court adjourned!',
    shareHeader: 'Court Kalesh — Final Verdict',
    loserLabel: 'Saza pane wala',
  },
};

export function getCopy(mode: ScriptMode = 'roman'): AppCopy {
  return mode === 'devanagari' ? DEVANAGARI_COPY : ROMAN_COPY;
}
