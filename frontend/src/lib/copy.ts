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
    roomTagLabel: string;
    roomTagPlaceholder: string;
    createRoomButton: string;
    validationRoomTag: string;
    roomReadyTitle: string;
    roomCodeHint: string;
    copyCode: string;
    copiedCode: string;
    copyInvite: string;
    copiedInvite: string;
    changeRoom: string;
    partnerJoinedLobby: (name?: string) => string;
    partnerWaitingLobby: (code: string) => string;
    joinCodeLabel: string;
    joinCodePlaceholder: string;
    guestNameLabel: string;
    guestNamePlaceholder: string;
    joinRoomButton: string;
    validationJoinCode: string;
    waitingHostTitle: (code: string) => string;
    waitingHostDesc: string;
    realtimeErrorDesc: string;
    cancelJoin: string;
    startButton: string;
    avatarLabel: string;
    guestProfileTitle: string;
    guestProfileDesc: string;
    guestProfileSynced: string;
    waitingPartnerBannerTitle: string;
    waitingPartnerBannerDesc: (code: string) => string;
    connectedTeammateReady: (name?: string) => string;
    voiceAutoWriteButton: string;
    voicePolishingLabel: string;
    voiceAutoCorrectedBadge: string;
    autoSubmitCountdown: (sec: number) => string;
    autoSubmitCancel: string;
    autoSubmitSendNow: string;
    autoSubmitPausedByEdit: string;
    judgeSelectorLabel: string;
    testVoiceButton: string;
    testingVoiceButton: string;
    stopVoiceButton: string;
    validationName: string;
    validationCase: string;
    vs: string;
  };
  court: {
    caseBanner: string;
    roundProgress: (step: number) => string;
    progressLabel: string;
    caseStage: string;
    turnStage: (name: string) => string;
    verdictStage: string;
    turnTimerLabel: string;
    turnTimerOn: string;
    turnTimerOff: string;
    turnTimerExpired: string;
    judgeName: string;
    judgeReady: string;
    judgeBuffering: string;
    judgeBufferingNamed: (name: string) => string;
    judgeSpeaking: string;
    judgeSpeakingNamed: (name: string) => string;
    replayJudgeVoice: string;
    replayVerdictVoice: string;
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
    privateRoastTitle: (name: string) => string;
    privateRoastBadge: string;
    handoffBannerTitle: string;
    maxTurnsReached: string;
    continueHint: string;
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
    onlineRoom: 'ऑनलाइन रूम (4-अंक कोड)',
    onlineRoomBadge: '2 फ़ोन लाइव',
    onlineRoomDesc: 'रूम बनाओ और कोड दूसरे फ़ोन पर शेयर करो',
    onlineUnavailableDesc: 'दो फ़ोन मोड के लिए .env में Supabase keys जोड़ें',
    createRoomTab: 'नया रूम (Host)',
    joinRoomTab: 'कोड से जुड़ो (Guest)',
    roomTagLabel: 'रूम टैग / नाम',
    roomTagPlaceholder: 'जैसे: रूम 302 या मैगी कलेश',
    createRoomButton: 'रूम बनाओ (4-अंक कोड पाओ)',
    validationRoomTag: 'कृपया पहले एक छोटा रूम टैग लिखें।',
    roomReadyTitle: 'रूम तैयार है! यह कोड शेयर करें:',
    roomCodeHint: 'रूममेट दूसरे फ़ोन में "कोड से जुड़ो" खोलकर यह 4-अंक का कोड डाले।',
    copyCode: 'कोड कॉपी',
    copiedCode: 'कॉपी!',
    copyInvite: 'लिंक कॉपी',
    copiedInvite: 'लिंक कॉपी!',
    changeRoom: 'रूम बदलें',
    partnerJoinedLobby: (name) =>
      name ? `${name} जुड़ गए! अब नीचे आज का कलेश लिखो।` : 'रूममेट जुड़ गया! अब आज का कलेश लिखो।',
    partnerWaitingLobby: (code) => `कोड ${code} पर रूममेट के जुड़ने का इंतज़ार... (चाहो तो केस अभी लिख लो)`,
    joinCodeLabel: '4-अंक का रूम कोड',
    joinCodePlaceholder: 'जैसे: 4829',
    guestNameLabel: 'आपका नाम (वैकल्पिक)',
    guestNamePlaceholder: 'जैसे: रोहित',
    joinRoomButton: 'रूम में जुड़ो',
    validationJoinCode: 'कृपया सही 4-अंक का रूम कोड डालें।',
    waitingHostTitle: (code) => `रूम ${code} से जुड़ गए!`,
    waitingHostDesc: 'अपना नाम और अवतार चुनें — होस्ट के कलेश लिखते ही अदालत शुरू हो जाएगी।',
    realtimeErrorDesc: 'Supabase कनेक्शन में दिक्कत आ रही है — .env में Supabase URL/key चेक करें।',
    cancelJoin: 'वापस जाएं',
    startButton: 'अदालत शुरू करो',
    avatarLabel: 'अवतार चुनें',
    guestProfileTitle: 'आपका नाम और अवतार',
    guestProfileDesc: 'दोनों खिलाड़ी जुड़ गए! नीचे अपना नाम व अवतार सेट करें (होस्ट को लाइव दिखेगा)।',
    guestProfileSynced: 'होस्ट के साथ लाइव सिंक हो गया!',
    waitingPartnerBannerTitle: 'पहले पार्टनर को कोड से जोड़ें',
    waitingPartnerBannerDesc: (code) => `ऊपर वाला कोड ${code} पार्टनर को दें — जुड़ते ही नाम, अवतार, जज और कलेश खुल जाएगा।`,
    connectedTeammateReady: (name) =>
      name ? `${name} जुड़ गए! अब नाम, अवतार, जज और कलेश सेट करें।` : 'दोनों खिलाड़ी जुड़ गए! अब नीचे नाम, अवतार, जज और कलेश सेट करें।',
    voiceAutoWriteButton: 'बोलकर लिखें',
    voicePolishingLabel: 'वाक्य ऑटो-सही हो रहा है...',
    voiceAutoCorrectedBadge: 'ऑटो-सही किया गया',
    autoSubmitCountdown: (sec) => `${sec} सेकंड में अपने आप सबमिट होगा — चाहें तो अभी एडिट करें`,
    autoSubmitCancel: 'रुकें / एडिट करें',
    autoSubmitSendNow: 'अभी भेजें',
    autoSubmitPausedByEdit: 'एडिट के कारण ऑटो-सबमिट रोका गया — तैयार होने पर सबमिट दबाएं।',
    judgeSelectorLabel: 'अपना जज चुनें',
    testVoiceButton: 'आवाज़ सुनें',
    testingVoiceButton: 'जज बोल रहे हैं...',
    stopVoiceButton: 'रोकें',
    validationName: 'दोनों खिलाड़ियों के नाम लिखना ज़रूरी है।',
    validationCase: 'कृपया कलेश का मामला लिखें या ऊपर से चुनें।',
    vs: 'बनाम',
  },
  court: {
    caseBanner: 'मुक़दमा',
    roundProgress: (step) => `पॉइंट #${step}`,
    progressLabel: 'अदालत की प्रगति',
    caseStage: 'केस दर्ज',
    turnStage: (name) => `${name} का बयान`,
    verdictStage: 'फ़ैसला',
    turnTimerLabel: '30 सेकंड टाइमर (इस डिवाइस पर)',
    turnTimerOn: 'टाइमर चालू',
    turnTimerOff: 'टाइमर बंद',
    turnTimerExpired: 'समय पूरा—चाहें तो बयान पूरा करके जमा करें।',
    judgeName: 'जज कलेश',
    judgeReady: 'गवाह तैयार है — ऑर्डर, ऑर्डर!',
    judgeBuffering: 'जज साहब चाय पीकर फ़ैसला सोच रहे हैं...',
    judgeBufferingNamed: (name) => `${name} सबूत देख रहे हैं...`,
    judgeSpeaking: 'जज कलेश बोल रहे हैं...',
    judgeSpeakingNamed: (name) => `${name} बोल रहे हैं...`,
    replayJudgeVoice: 'जज को सुनें',
    replayVerdictVoice: 'फ़ैसला सुनें',
    judgeListening: 'माइक चालू है... अपनी सफ़ाई बोलो!',
    judgeRoastDone: 'पॉइंट नोट हो गया — अगली बारी!',
    judgeVerdictPrep: 'दोनों के पॉइंट आ गए — बहस जारी रखो या अंतिम फ़ैसला सुनो!',
    activeSpeaker: 'आपकी बारी',
    waitingTurn: 'इंतज़ार',
    doneTurn: 'बयान दर्ज',
    turnPrompt: (name) => `${name}, कटघरे में बोलो या लिखो:`,
    transcriptPlaceholder: (name) => `${name} का बयान यहाँ टाइप करें या माइक दबाकर बोलें...`,
    submitTurn: 'पॉइंट दर्ज करो',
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
    statementLabel: 'का पॉइंट',
    privateRoastTitle: (name) => `${name} का प्राइवेट रोस्ट`,
    privateRoastBadge: 'सिर्फ़ आपके लिए (दूसरा खिलाड़ी नहीं देख सकता)',
    handoffBannerTitle: 'जज का अगला सवाल',
    maxTurnsReached: 'बहस चरम पर है — अब अंतिम फ़ैसला सुनाने का वक्त आ गया!',
    continueHint: 'या ऊपर माइक/बॉक्स से बहस जारी रखें',
    verdictTrigger: 'विजेता व घरेलू सज़ा सुनाओ',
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
    fallbackBadge: 'Mock/Demo',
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
    onlineRoom: 'Online Room (4-digit code)',
    onlineRoomBadge: '2 Phones Live',
    onlineRoomDesc: 'Room banao aur 4-digit code roommate ko do',
    onlineUnavailableDesc: '2-phone sync ke liye .env mein Supabase keys add karein',
    createRoomTab: 'Create Room (Host)',
    joinRoomTab: 'Join Code (Guest)',
    roomTagLabel: 'Room Tag',
    roomTagPlaceholder: 'e.g. Room 302 or Hostel Kalesh',
    createRoomButton: 'Create Room (Get 4-Digit Code)',
    validationRoomTag: 'Pehle ek chhota Room Tag likho bhai!',
    roomReadyTitle: 'Room ban gaya! Yeh 4-digit code share karo:',
    roomCodeHint: 'Roommate apne phone pe "Join Code" mein yeh code daal kar join kar sakta hai.',
    copyCode: 'Copy Code',
    copiedCode: 'Copied!',
    copyInvite: 'Copy Link',
    copiedInvite: 'Link Copied!',
    changeRoom: 'Change Room',
    partnerJoinedLobby: (name) =>
      name ? `${name} room mein aa gaya! Ab neeche kalesh likho.` : 'Roommate join ho gaya! Ab neeche kalesh likho.',
    partnerWaitingLobby: (code) => `Code ${code} pe roommate ka wait ho raha hai... (aap tab tak kalesh likh sakte ho)`,
    joinCodeLabel: '4-digit Room Code',
    joinCodePlaceholder: 'e.g. 4829',
    guestNameLabel: 'Aapka Naam (Optional)',
    guestNamePlaceholder: 'e.g. Rohit',
    joinRoomButton: 'Join Room',
    validationJoinCode: '4-digit ka valid room code enter karein.',
    waitingHostTitle: (code) => `Room ${code} connected!`,
    waitingHostDesc: 'Apna naam aur avatar chunein — Host kalesh file karke court shuru kar rahe hain...',
    realtimeErrorDesc: 'Supabase realtime connection fail hua — .env mein Supabase URL/key check karein.',
    cancelJoin: 'Cancel',
    startButton: 'Court shuru karo',
    avatarLabel: 'Choose Avatar',
    guestProfileTitle: 'Apna Naam & Avatar Chunein',
    guestProfileDesc: 'Connection ready! Ab apna naam aur Kalesh avatar select karo (Host ko live dikhega).',
    guestProfileSynced: 'Live synced with Host!',
    waitingPartnerBannerTitle: 'Pehle Teammate Ko Connect Karein',
    waitingPartnerBannerDesc: (code) => `Yeh 4-digit code ${code} teammate ko do — connect hote hi Name, Avatar, Judge aur Kalesh khul jayega.`,
    connectedTeammateReady: (name) =>
      name ? `${name} connected! Ab names, avatars, judge aur kalesh set karo.` : 'Dono players connected! Ab names, avatars, judge aur kalesh set karo.',
    voiceAutoWriteButton: 'Speak Kalesh',
    voicePolishingLabel: 'Auto-correcting sentence...',
    voiceAutoCorrectedBadge: 'Auto-corrected',
    autoSubmitCountdown: (sec) => `Auto-submitting in ${sec}s — edit anytime to pause`,
    autoSubmitCancel: 'Pause / Edit',
    autoSubmitSendNow: 'Submit Now',
    autoSubmitPausedByEdit: 'Auto-submit paused while editing — click Submit when ready.',
    judgeSelectorLabel: 'Apna Judge Chunein',
    testVoiceButton: 'Test Voice',
    testingVoiceButton: 'Speaking...',
    stopVoiceButton: 'Stop',
    validationName: 'Dono players ke naam likhna zaroori hai.',
    validationCase: 'Please kalesh likhein ya upar se sample chunein.',
    vs: 'VS',
  },
  court: {
    caseBanner: 'Case',
    roundProgress: (step) => `Point #${step}`,
    progressLabel: 'Court progress',
    caseStage: 'Case filed',
    turnStage: (name) => `${name} speaks`,
    verdictStage: 'Faisla',
    turnTimerLabel: '30s timer (this device)',
    turnTimerOn: 'Timer on',
    turnTimerOff: 'Timer off',
    turnTimerExpired: 'Time is up—finish your point and submit when ready.',
    judgeName: 'Judge Kalesh',
    judgeReady: 'Gawah taiyaar hai — Order, Order!',
    judgeBuffering: 'Judge sahab chai peekar reply soch rahe hain...',
    judgeBufferingNamed: (name) => `${name} saboot dekh rahe hain...`,
    judgeSpeaking: 'Judge Kalesh bol rahe hain...',
    judgeSpeakingNamed: (name) => `${name} bol rahe hain...`,
    replayJudgeVoice: 'Hear Judge',
    replayVerdictVoice: 'Hear Verdict',
    judgeListening: 'Mic chalu hai... apna point bolo!',
    judgeRoastDone: 'Point note ho gaya — ab agle player ki baari!',
    judgeVerdictPrep: 'Bahas garm hai! Aage reply karo ya final faisla & gharelu saza suno.',
    activeSpeaker: 'Aapki baari',
    waitingTurn: 'Wait',
    doneTurn: 'Noted',
    turnPrompt: (name) => `${name}, katghare mein bolo ya likho:`,
    transcriptPlaceholder: (name) => `${name} ka point yahan type karein ya mic dabakar bolein...`,
    submitTurn: 'Point submit karo',
    submitting: 'Judge sun rahe hain...',
    micStart: 'Bolo',
    micStop: 'Roko',
    micListening: 'Sun rahe hain...',
    micUnsupported: 'Is browser mein mic support nahi hai — neeche type karke khelo.',
    micDenied: 'Mic permission denied — neeche type karke bayaan do.',
    micError: 'Awaaz saaf nahi aayi — phir se try karo ya type karo.',
    charLimit: (used, max) => `${used}/${max}`,
    emptyTranscript: 'Kam se kam chhota-sa point toh likho bhai!',
    timelineTitle: 'Court proceedings',
    statementLabel: 'ka point',
    privateRoastTitle: (name) => `${name}'s Private Roast`,
    privateRoastBadge: 'Private — doosre player ko nahi dikhega',
    handoffBannerTitle: 'Judge ka agla sawal',
    maxTurnsReached: 'Bahas wild ho gayi — ab final winner aur gharelu saza ka time!',
    continueHint: 'Ya upar mic/box se aage bahas continue karo',
    verdictTrigger: 'Finalise Winner & Gharelu Saza',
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
    fallbackBadge: 'Mock/Demo',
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
