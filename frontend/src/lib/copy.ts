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
  tagline: 'Small roommate fights, settled in dramatic courtroom style.',
  scriptToggleDevanagari: 'हिन्दी',
  scriptToggleRoman: 'Hinglish',
  setup: {
    badge: 'Case No. 420',
    heading: 'Step Into The Courtroom',
    subhead:
      'Enter both player names and today\'s roommate dispute. Judge Kalesh will roast both sides and declare one winner.',
    player1Label: 'Player 1 (Plaintiff)',
    player1Placeholder: 'e.g. Aman',
    player2Label: 'Player 2 (Defendant)',
    player2Placeholder: 'e.g. Rohit',
    caseLabel: 'What are you fighting about?',
    casePlaceholder: 'e.g. Who ate the last packet of Maggi at 2 AM?',
    sampleCasesLabel: 'Quick example cases:',
    modeLabel: 'Choose Game Mode',
    passAndPlay: 'Pass & Play (1 Phone)',
    passAndPlayDesc: 'Take turns speaking or typing on the same device',
    onlineRoom: 'Online Room (2 Phones)',
    onlineRoomBadge: 'Live Room Code',
    onlineRoomDesc: 'Create a room code or join a friend\'s code from another phone',
    onlineUnavailableDesc: 'Online rooms require Supabase keys in .env (Pass & Play works offline)',
    createRoomTab: 'Start New Room (Host)',
    joinRoomTab: 'Join Friend\'s Room (Guest)',
    roomTagLabel: 'Room Name (Optional)',
    roomTagPlaceholder: 'e.g. Room 302 or Late Night Maggi',
    createRoomButton: 'Create Room & Get 4-Digit Code',
    validationRoomTag: 'Please enter a short room name first.',
    roomReadyTitle: 'Room Created! Share this 4-digit code with your friend:',
    roomCodeHint:
      'Ask your roommate to click "Join a Friend\'s Case" and enter this 4-digit code (or open your invite link).',
    copyCode: 'Copy Code',
    copiedCode: 'Copied!',
    copyInvite: 'Copy Invite Link',
    copiedInvite: 'Link Copied!',
    changeRoom: 'Change Room',
    partnerJoinedLobby: (name) =>
      name ? `${name} joined! Enter today's dispute below.` : 'Your friend joined! Enter today\'s dispute below.',
    partnerWaitingLobby: (code) =>
      `Waiting for your friend on code ${code}... (you can write the dispute while waiting)`,
    joinCodeLabel: '4-Character Room Code',
    joinCodePlaceholder: 'e.g. 4829',
    guestNameLabel: 'Your Name (Optional)',
    guestNamePlaceholder: 'e.g. Rohit',
    joinRoomButton: 'Join Case',
    validationJoinCode: 'Enter a valid 4-character room code shared by your friend.',
    waitingHostTitle: (code) => `Joined Room ${code}`,
    waitingHostDesc:
      'Pick your name and character avatar below—the trial starts as soon as the Host opens the case.',
    realtimeErrorDesc:
      'Could not connect to the live room server. Check your internet connection or Supabase settings and try again.',
    cancelJoin: 'Back / Leave Room',
    startButton: 'Start Case',
    avatarLabel: 'Choose Avatar',
    guestProfileTitle: 'Your Name & Character Avatar',
    guestProfileDesc:
      'Connected to the room! Set your display name and avatar below (synced live with the Host).',
    guestProfileSynced: 'Synced live with Host',
    waitingPartnerBannerTitle: 'Wait For Your Friend To Connect',
    waitingPartnerBannerDesc: (code) =>
      `Share code ${code} above. Once your friend connects, player setup, judge selection, and the dispute box unlock automatically.`,
    connectedTeammateReady: (name) =>
      name
        ? `${name} connected! Customize players, choose a Judge, and enter the dispute below.`
        : 'Both players connected! Customize players, choose a Judge, and enter the dispute below.',
    voiceAutoWriteButton: 'Speak Case (hi-IN)',
    voicePolishingLabel: 'Cleaning up spoken text...',
    voiceAutoCorrectedBadge: 'Auto-Cleaned',
    autoSubmitCountdown: (sec) => `Auto-submitting in ${sec}s — edit anytime to pause`,
    autoSubmitCancel: 'Pause & Edit',
    autoSubmitSendNow: 'Submit Now',
    autoSubmitPausedByEdit: 'Auto-submit paused while editing — click Start Case when ready.',
    judgeSelectorLabel: 'Choose Your AI Judge',
    testVoiceButton: 'Preview Voice',
    testingVoiceButton: 'Speaking...',
    stopVoiceButton: 'Stop',
    validationName: 'Both player names are required before starting.',
    validationCase: 'Please enter a dispute or choose one of the example cases.',
    vs: 'VS',
  },
  court: {
    caseBanner: 'Case',
    roundProgress: (step) => `Turn #${step}`,
    progressLabel: 'Trial Progress',
    caseStage: 'Case Filed',
    turnStage: (name) => `${name} Speaks`,
    verdictStage: 'Final Verdict',
    turnTimerLabel: '30s Speaking Timer (this device)',
    turnTimerOn: 'Timer On',
    turnTimerOff: 'Timer Off',
    turnTimerExpired: 'Time is up — finish your point and submit when ready.',
    judgeName: 'Judge Kalesh',
    judgeReady: 'Court is in session — waiting for opening statement.',
    judgeBuffering: 'Judge is reviewing the statements and brewing tea...',
    judgeBufferingNamed: (name) => `${name} is reviewing the arguments...`,
    judgeSpeaking: 'Judge Kalesh is speaking...',
    judgeSpeakingNamed: (name) => `${name} is speaking...`,
    replayJudgeVoice: 'Replay Judge Voice',
    replayVerdictVoice: 'Replay Verdict',
    judgeListening: 'Microphone is listening — speak your side now!',
    judgeRoastDone: 'Statement recorded — next player\'s turn!',
    judgeVerdictPrep:
      'Both sides have spoken! Keep debating or click "Deliver Final Verdict" below.',
    activeSpeaker: 'Your Turn',
    waitingTurn: 'Waiting',
    doneTurn: 'Submitted',
    turnPrompt: (name) => `${name}, present your side:`,
    transcriptPlaceholder: (name) =>
      `Type ${name}'s argument here or click Speak below...`,
    submitTurn: 'Submit Statement',
    submitting: 'Submitting to Judge...',
    micStart: 'Speak',
    micStop: 'Stop Mic',
    micListening: 'Listening...',
    micUnsupported:
      'Voice input is not supported in this browser — type your argument instead.',
    micDenied:
      'Microphone permission denied — allow mic access or type your argument below.',
    micError: 'Could not hear clearly — try speaking again or type your point.',
    charLimit: (used, max) => `${used}/${max}`,
    emptyTranscript: 'Please enter a short statement before submitting.',
    timelineTitle: 'Courtroom Record',
    statementLabel: 'argued',
    privateRoastTitle: (name) => `${name}'s Private Roast`,
    privateRoastBadge: 'Private — hidden from your opponent',
    handoffBannerTitle: 'Judge\'s Follow-Up Question',
    maxTurnsReached: 'Maximum turns reached — time for the final verdict and penalty!',
    continueHint: 'Or add another rebuttal using the witness stand above',
    verdictTrigger: 'Deliver Final Verdict',
    waitingForHostVerdict:
      'Waiting for the Host to trigger the final verdict...',
    waitingForOpponentTurn: (name) =>
      `Waiting for ${name} to submit their statement...`,
    roomCodeLabel: 'Room',
    copyRoomCode: 'Copy Invite',
    copiedRoomCode: 'Copied!',
    partnerLive: 'Friend Connected',
    partnerWaiting: 'Waiting for Friend',
    resetGame: 'New Case',
    muteAudio: 'Mute Audio',
    unmuteAudio: 'Unmute Audio',
    ttsLabel: 'Voice',
    ttsOn: 'Voice On',
    ttsOff: 'Voice Off',
    missingAssetsTitle: 'Missing Meme Assets (Dev Notice)',
    missingAssetsHint: 'Add missing meme audio files inside frontend/public/memes/:',
    missingVisual: 'Visual missing',
    missingAudio: 'Audio missing',
    playClip: 'Replay Meme Clip',
    judgeNoteLabel: 'Judge Bench Note',
    fallbackBadge: 'Offline Mock',
  },
  verdict: {
    badge: 'Final Verdict',
    winnerLabel: 'Winner',
    rulingTitle: 'Judge\'s Ruling',
    punishmentTitle: 'Household Penalty (Gharelu Saza)',
    finalRoastsTitle: 'Final Double Roast',
    shareButton: 'Share Verdict',
    copiedToast: 'Verdict copied to clipboard!',
    replaySame: 'Replay Same Case',
    newCase: 'Start New Case',
    courtClosed: 'Court Adjourned',
    shareHeader: 'Court Kalesh — Final Verdict',
    loserLabel: 'Guilty Party',
  },
};

export function getCopy(mode: ScriptMode = 'roman'): AppCopy {
  return mode === 'devanagari' ? DEVANAGARI_COPY : ROMAN_COPY;
}
