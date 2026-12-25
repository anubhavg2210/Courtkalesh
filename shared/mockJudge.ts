import type {
  PlayerSlot,
  ReactionKey,
  RoastRequest,
  RoastResponse,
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

function detectReactionKey(transcript: string, priorTranscript: string): ReactionKey {
  const text = transcript.toLowerCase();
  const prev = priorTranscript.toLowerCase();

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
    'main toh',
    'bichaara',
  ];
  const contradictionSignals = [
    'झूठ',
    'नहीं किया',
    'सबूत',
    'उसने',
    'कल रात',
    'पहले तो',
    'jhoot',
    'jhooth',
    'nahi kiya',
    'saboot',
    'pehle',
    'video',
    'cctv',
  ];

  if (prev && contradictionSignals.some((word) => text.includes(word))) {
    return 'contradiction';
  }
  if (poorMeSignals.some((word) => text.includes(word))) {
    return 'poor_me';
  }
  if (contradictionSignals.some((word) => text.includes(word))) {
    return 'contradiction';
  }
  return 'weak_excuse';
}

function pickTopicBucket(caseText: string): 'ac' | 'dishes' | 'food' | 'wifi' | 'general' {
  const text = caseText.toLowerCase();
  if (text.includes('ac') || text.includes('18') || text.includes('24') || text.includes('रिमोट')) {
    return 'ac';
  }
  if (
    text.includes('सिंक') ||
    text.includes('बर्तन') ||
    text.includes('sink') ||
    text.includes('bartan') ||
    text.includes('झाड़ू')
  ) {
    return 'dishes';
  }
  if (
    text.includes('मैगी') ||
    text.includes('maggi') ||
    text.includes('चिप्स') ||
    text.includes('chips') ||
    text.includes('चाय') ||
    text.includes('chai') ||
    text.includes('फ्रिज')
  ) {
    return 'food';
  }
  if (
    text.includes('wi-fi') ||
    text.includes('wifi') ||
    text.includes('वाई-फाई') ||
    text.includes('बिल') ||
    text.includes('bill')
  ) {
    return 'wifi';
  }
  return 'general';
}

const JUDGE_OPENERS_HI = [
  'सुन लिया, पर सबूत अभी भी चाय ब्रेक पर हैं।',
  'दलील इतनी पतली थी कि पंखे से उड़ जाती।',
  'कोर्ट हैरान है — इतनी ओवरएक्टिंग और लॉजिक जीरो!',
  'ऑर्डर-ऑर्डर! ये बहाना तो ऑटो-रिक्शा भी रिजेक्ट कर दे।',
];

const JUDGE_OPENERS_ROMAN = [
  'Sun liya, par saboot abhi bhi chai break par hain.',
  'Daleel itni patli thi ki pankhe se ud jaati.',
  'Court hairan hai — itni overacting aur logic zero!',
  'Order-order! Ye bahana toh auto-rickshaw bhi reject kar de.',
];

const SPEAKER_ROASTS_HI: Record<string, string[]> = {
  ac: [
    '{name}, रिमोट को लोकतंत्र नहीं, अपने कब्जे का हथियार मान रहे हो।',
    '{name}, तुम्हारे तर्क से ज़्यादा ठंडा तो AC का फैन मोड है।',
  ],
  dishes: [
    '{name}, तीन दिन तक बर्तन भिगोना सफाई नहीं, आर्केयोलॉजी प्रोजेक्ट है।',
    '{name}, इतनी सफाई से बहाने बनाए हैं, काश एक प्लेट भी धो देते।',
  ],
  food: [
    '{name}, रात दो बजे की भूख तुम्हारी ईमानदारी से बड़ी साबित हुई।',
    '{name}, मैगी केस में तुम्हारा बयान कच्चे मसाले जैसा अधूरा है।',
  ],
  wifi: [
    '{name}, बिल बचाना चाहते हो पर स्पीड टेस्ट में खुद पहले आते हो।',
    '{name}, डेटा का हिसाब तुम्हारे स्क्रीन-टाइम से मैच नहीं कर रहा।',
  ],
  general: [
    '{name}, कॉन्फिडेंस पूरा हाई था, पर पॉइंट अभी भी बफर कर रहा है।',
    '{name}, इतनी लंबी कहानी सुनाकर भी मेन सवाल को स्किप कर गए।',
  ],
};

const LISTENER_ROASTS_HI: Record<string, string[]> = {
  ac: [
    '{name}, चुपचाप कंबल ओढ़कर मासूम बनने की एक्टिंग बढ़िया चल रही है।',
    '{name}, तुम्हारी बारी में भी रिमोट गायब मिले तो कोर्ट हैरान नहीं होगा।',
  ],
  dishes: [
    '{name}, तुम भी कम नहीं — स्टील वूल से ज़्यादा बहाने चमकते हैं।',
    '{name}, चुप बैठने से सिंक अपने आप साफ़ नहीं होने वाला, भाई।',
  ],
  food: [
    '{name}, तुम्हारे किचन रिकॉर्ड भी पूरे बेदाग नहीं, अलमारी चेक हो सकती है।',
    '{name}, विक्टिम कार्ड अच्छा है, पर खाली पैकेट के राज़ सबको पता हैं।',
  ],
  wifi: [
    '{name}, “सिर्फ़ पढ़ाई” वाले तुम्हारे डाउनलोड भी कोर्ट की नज़र में हैं।',
    '{name}, शांत बैठकर बिल आधा कराने की ट्रिक पुरानी हो चुकी है।',
  ],
  general: [
    '{name}, चुप बैठकर भोला चेहरा बनाना डिफेंस नहीं, सस्पेंस है।',
    '{name}, अगला बयान तैयार रखो, कोर्ट को तुम्हारे बहाने भी सुनने हैं।',
  ],
};

const SPEAKER_ROASTS_ROMAN: Record<string, string[]> = {
  ac: [
    '{name}, remote ko loktantra nahi, apne kabze ka hathiyar maan rahe ho.',
    '{name}, tumhare tark se zyada thanda toh AC ka fan mode hai.',
  ],
  dishes: [
    '{name}, teen din tak bartan bhigona safai nahi, archaeology project hai.',
    '{name}, itni safai se bahane banaye hain, kaash ek plate bhi dho dete.',
  ],
  food: [
    '{name}, raat do baje ki bhookh tumhari imaandari se badi saabit hui.',
    '{name}, Maggi case mein tumhara bayaan kacche masale jaisa adhura hai.',
  ],
  wifi: [
    '{name}, bill bachana chahte ho par speed test mein khud pehle aate ho.',
    '{name}, data ka hisaab tumhare screen-time se match nahi kar raha.',
  ],
  general: [
    '{name}, confidence poora high tha, par point abhi bhi buffer kar raha hai.',
    '{name}, itni lambi kahani sunakar bhi main sawaal skip kar gaye.',
  ],
};

const LISTENER_ROASTS_ROMAN: Record<string, string[]> = {
  ac: [
    '{name}, chupchaap kambal odhkar masoom banne ki acting badhiya chal rahi hai.',
    '{name}, tumhari baari mein bhi remote gayab mile toh court hairan nahi hoga.',
  ],
  dishes: [
    '{name}, tum bhi kam nahi — steel wool se zyada bahane chamakte hain.',
    '{name}, chup baithne se sink apne aap saaf nahi hone wala, bhai.',
  ],
  food: [
    '{name}, tumhare kitchen record bhi poore bedaag nahi, almari check ho sakti hai.',
    '{name}, victim card achha hai, par khaali packet ke raaz sabko pata hain.',
  ],
  wifi: [
    '{name}, "sirf padhai" wale tumhare download bhi court ki nazar mein hain.',
    '{name}, shaant baithkar bill aadha karane ki trick purani ho chuki hai.',
  ],
  general: [
    '{name}, chup baithkar bhola chehra banana defense nahi, suspense hai.',
    '{name}, agla bayaan taiyaar rakho, court ko tumhare bahane bhi sunne hain.',
  ],
};

const PUNISHMENTS_HI = [
  'हारने वाला आज दोनों के लिए अदरक वाली चाय बनाएगा — बिना कड़वाहट।',
  'सज़ा तय: कल तक एक बड़ा चिप्स पैकेट लाओ और दो बर्तन धोकर दिखाओ।',
  'कोर्ट का हुक्म: आज रात की रसोई की सफ़ाई और पानी की बोतलें भरना तुम्हारे ज़िम्मे।',
  'दो दिन तक रिमोट जीतने वाले का रहेगा, और हारने वाला स्नैक्स पास करेगा।',
];

const PUNISHMENTS_ROMAN = [
  'Haarne wala aaj dono ke liye adrak wali chai banayega — bina kadwahat.',
  'Saza tay: kal tak ek bada chips packet lao aur do bartan dhokar dikhao.',
  'Court ka hukm: aaj raat ki rasoi ki safai aur paani ki bottle bharna tumhare zimme.',
  'Do din tak remote jeetne wale ka rahega, aur haarne wala snacks pass karega.',
];

function fillName(template: string, name: string): string {
  return template.replace('{name}', name);
}

export function buildDefaultHandoffPrompt(
  request: RoastRequest,
  mode: JudgeScriptMode = 'roman'
): string {
  const { playerNames, speaker, transcript } = request;
  const listener: PlayerSlot = speaker === 'player1' ? 'player2' : 'player1';
  const speakerName = playerNames[speaker];
  const listenerName = playerNames[listener];
  const cleanPoint = transcript.trim().replace(/\s+/g, ' ').slice(0, 90);

  if (mode === 'devanagari') {
    return `${speakerName} का पॉइंट नोट हो गया! ${listenerName}, ${speakerName} आपसे कह रहे हैं: "${cleanPoint}" — आपकी क्या राय है इस पर? बोलो!`;
  }
  return `${speakerName} ka point note ho gaya! ${listenerName}, ${speakerName} aapko yeh keh rahe hain: "${cleanPoint}" — aapki kya raai hai ispe? Bolo!`;
}

export function getMockRoast(
  request: RoastRequest,
  mode: JudgeScriptMode = 'roman'
): RoastResponse {
  const { caseText, playerNames, speaker, transcript, priorTurns } = request;
  const listener: PlayerSlot = speaker === 'player1' ? 'player2' : 'player1';
  const topic = pickTopicBucket(caseText);
  const seed = stableHash(`${caseText}|${speaker}|${transcript}|${priorTurns.length}`);
  const priorTranscript = priorTurns.map((t) => t.transcript).join(' ');
  const reactionKey = detectReactionKey(transcript, priorTranscript);

  const openers = mode === 'roman' ? JUDGE_OPENERS_ROMAN : JUDGE_OPENERS_HI;
  const speakerPool = (mode === 'roman' ? SPEAKER_ROASTS_ROMAN : SPEAKER_ROASTS_HI)[topic];
  const listenerPool = (mode === 'roman' ? LISTENER_ROASTS_ROMAN : LISTENER_ROASTS_HI)[topic];

  const speakerLine = fillName(speakerPool[seed % speakerPool.length], playerNames[speaker]);
  const listenerLine = fillName(listenerPool[(seed + 1) % listenerPool.length], playerNames[listener]);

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
    judgeLine: openers[seed % openers.length],
    handoffPrompt: buildDefaultHandoffPrompt(request, mode),
    reactionKey,
  };
}

export function getMockVerdict(
  request: VerdictRequest,
  mode: JudgeScriptMode = 'roman'
): VerdictResponse {
  const { caseText, playerNames, turns } = request;
  const p1Turn = turns
    .filter((t) => t.player === 'player1')
    .map((t) => t.transcript)
    .join(' ');
  const p2Turn = turns
    .filter((t) => t.player === 'player2')
    .map((t) => t.transcript)
    .join(' ');

  // Mild deterministic scoring: reward slightly clearer, non-empty reasoning with a hash tiebreak.
  const p1Score = Math.min(p1Turn.trim().length, 160) + (p1Turn.includes('?') ? 6 : 0);
  const p2Score = Math.min(p2Turn.trim().length, 160) + (p2Turn.includes('?') ? 6 : 0);
  const hash = stableHash(`${caseText}|${p1Turn}|${p2Turn}`);

  let winner: PlayerSlot;
  if (Math.abs(p1Score - p2Score) <= 12) {
    winner = hash % 2 === 0 ? 'player1' : 'player2';
  } else {
    winner = p1Score >= p2Score ? 'player1' : 'player2';
  }
  const loser: PlayerSlot = winner === 'player1' ? 'player2' : 'player1';

  const punishments = mode === 'roman' ? PUNISHMENTS_ROMAN : PUNISHMENTS_HI;
  const punishment = punishments[hash % punishments.length];

  const ruling =
    mode === 'roman'
      ? `Sabhi bahane aur zero saboot dekhne ke baad, court ka faisla ${playerNames[winner]} ke haq mein hai!`
      : `सभी बहाने और ज़ीरो सबूत देखने के बाद, कोर्ट का फ़ैसला ${playerNames[winner]} के हक़ में है!`;

  const winnerRoast =
    mode === 'roman'
      ? `${playerNames[winner]}, jeet gaye par zyada hero mat bano — kal case phir khul sakta hai.`
      : `${playerNames[winner]}, जीत गए पर ज़्यादा हीरो मत बनो — कल केस फिर खुल सकता है।`;

  const loserRoast =
    mode === 'roman'
      ? `${playerNames[loser]}, dil chhota mat karo — bartan ya chai mein redemption zaroor milega.`
      : `${playerNames[loser]}, दिल छोटा मत करो — बर्तन या चाय में रिडेंप्शन ज़रूर मिलेगा।`;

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
