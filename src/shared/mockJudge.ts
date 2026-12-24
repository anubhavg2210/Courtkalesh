import type {
  LanguageMode,
  PlayerNames,
  PlayerSlot,
  ReactionKey,
  RoastResponse,
  SampleDispute,
  VerdictResponse,
} from './types';

export const SAMPLE_DISPUTES: SampleDispute[] = [
  {
    id: 'maggi',
    title: 'आखिरी मैगी किसने खाई?',
    caseText: 'रात 2 बजे किचन की आखिरी मैगी गायब है, और दोनों एक-दूसरे पर इल्ज़ाम लगा रहे हैं।',
    caseTextRoman: 'Raat 2 baje kitchen ki aakhiri Maggi gayab hai, aur dono ek-dusre par ilzaam laga rahe hain.',
  },
  {
    id: 'ac-temp',
    title: 'AC: 18°C बनाम 24°C',
    caseText: 'एक रूममेट को कमरा शिमला चाहिए, दूसरा कंबल ओढ़कर बिजली के बिल पर रो रहा है।',
    caseTextRoman: 'Ek roommate ko kamra Shimla chahiye, dusra kambal odhkar bijli ke bill par ro raha hai.',
  },
  {
    id: 'dishes',
    title: 'सिंक में बर्तन',
    caseText: 'तीन दिन से सिंक में वही पतीला "भीगने" के नाम पर रखा है, कोई छूने को तैयार नहीं।',
    caseTextRoman: 'Teen din se sink mein wahi patila "bheegne" ke naam par rakha hai, koi chhoone ko taiyaar nahi.',
  },
  {
    id: 'charger',
    title: 'चार्जर की चोरी',
    caseText: 'बेड के साइड से फ़ोन का चार्जर रोज़ गायब होकर दूसरे के बैग में मिलता है।',
    caseTextRoman: 'Bed ke side se phone ka charger roz gayab hokar dusre ke bag mein milta hai.',
  },
];

const FALLBACK_REACTIONS: ReactionKey[] = ['weak_excuse', 'contradiction', 'poor_me'];

function hashText(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const HINGLISH_ROAST_POOL: Array<{
  speakerLine: (s: string, o: string) => string;
  otherLine: (s: string, o: string) => string;
  judgeLine: string;
}> = [
  {
    speakerLine: (s) => `${s}, itni confident acting toh auditions mein bhi nahi chalti—evidence kahan hai?`,
    otherLine: (_s, o) => `${o}, abhi se smile mat karo, agli baari mein tumhara excuse bhi post-mortem hoga.`,
    judgeLine: 'Dono ka drama sun ke court ko chai aur patience dono chahiye.',
  },
  {
    speakerLine: (s) => `${s}, tumhare statement mein logic kam aur WhatsApp forward zyada lag raha hai.`,
    otherLine: (_s, o) => `${o}, eyebrows mat uthao, court ke paas tumhare pichhle bahane bhi note hain.`,
    judgeLine: 'Binod bhi dekh raha hai ki ghar mein asli crime kiska laziness hai.',
  },
  {
    speakerLine: (s) => `${s}, itna massoom chehra bana ke sirf hostel warden ko bewakoof banaya ja sakta hai.`,
    otherLine: (_s, o) => `${o}, witness box mein aane ki taiyaari rakho, tumhari file bhi khulne wali hai.`,
    judgeLine: 'Case chhota hai par dono vakilon ki overacting full Bollywood hai.',
  },
  {
    speakerLine: (s) => `${s}, ye alibi toh expiry date nikal chuki bread se bhi zyada weak hai.`,
    otherLine: (_s, o) => `${o}, side mein baith ke judge mat bano, tumhara defense bhi equally suspicious hai.`,
    judgeLine: 'Aisa lagta hai dono ne script ek hi group chat se copy ki hai.',
  },
  {
    speakerLine: (s) => `${s}, bolne ka confidence 100/100 hai, par proof zero battery pe chal raha hai.`,
    otherLine: (_s, o) => `${o}, agar tumhare paas solid saboot nahi hua toh aaj ka bill tumhare naam.`,
    judgeLine: 'Court mein sannata hai aur dono ke bahane buffering mode mein hain.',
  },
  {
    speakerLine: (s) => `${s}, "maine dekha hi nahi" bolne se CCTV aur roommates dono blind nahi ho jaate.`,
    otherLine: (_s, o) => `${o}, tumhari silent smile hi sabse bada red flag lag rahi hai.`,
    judgeLine: 'Ek packet snack ya AC remote pe Supreme Court level ki ladai chal rahi hai.',
  },
];

const HINGLISH_VERDICT_POOL: Array<{
  ruling: (w: string, l: string) => string;
  punishment: (w: string, l: string) => string;
  winnerRoast: (w: string) => string;
  loserRoast: (l: string) => string;
}> = [
  {
    ruling: (w) => `Sabhi ghatiya bahane sunne ke baad court maanti hai ki ${w} ka drama thoda kam jhootha tha.`,
    punishment: (_w, l) => `${l} agle 2 din bina complaint kiye sabke liye chai banayega aur 1 packet chips layega.`,
    winnerRoast: (w) => `${w}, jeet gaye par zyada hawa mein mat udo—ghar ka kalesh abhi khatam nahi hua.`,
    loserRoast: (l) => `${l}, appeal ka sirf ek hi raasta hai: adrak wali chai, bina cheeni kam kiye.`,
  },
  {
    ruling: (w, l) => `${l} ka excuse itna shaky tha ki judge ka gavel khud hil gaya—advantage ${w}.`,
    punishment: (_w, l) => `${l} aaj raat ke saare sink wale bartan dhoyega, bina headphone lagaye.`,
    winnerRoast: (w) => `${w}, aaj nyay tumhare side hai, par kal tumhara bhi number aayega.`,
    loserRoast: (l) => `${l}, rona band karo aur Vim bar uthao—court adjourned.`,
  },
  {
    ruling: (w) => `Dono barabar ke nautanki hain, par kam se kam ${w} ne story mein continuity toh rakhi.`,
    punishment: (w, l) => `${l} ko ${w} ke liye kal subah Maggi ya coffee deliver karni hogi, no excuses.`,
    winnerRoast: (w) => `${w}, trophy nahi mil rahi, sirf ek din ki moral superiority enjoy karo.`,
    loserRoast: (l) => `${l}, ab "main toh bhool gaya tha" wala card 1 week ke liye ban hai.`,
  },
  {
    ruling: (w, l) => `Suboot kam aur drama zyada tha, lekin ${l} ke story mein plot hole Taj Mahal jitna bada tha; ${w} wins.`,
    punishment: (_w, l) => `${l} ko agle 3 din AC remote aur WiFi router se 5 feet door rehna hoga.`,
    winnerRoast: (w) => `${w}, itni khushi mat manao, roommate ke saath hi rehna hai.`,
    loserRoast: (l) => `${l}, penalty simple hai: zero attitude aur full room sweeping duty.`,
  },
  {
    ruling: (w) => `Court ke exhaustive analysis ke baad ${w} ko benefit of doubt milta hai.`,
    punishment: (w, l) => `${l} aaj sham ka chai-samosa sponsor karega aur ${w} ka charger wapas bed par rakhega.`,
    winnerRoast: (w) => `${w}, jeet ki party khud ke paison se mat expect karna—samosa kaafi hai.`,
    loserRoast: (l) => `${l}, agli baar better script likh ke aana, aaj toh case gaya.`,
  },
];

export function getMockRoast(
  playerNames: PlayerNames,
  speaker: PlayerSlot,
  transcript: string,
  language: LanguageMode = 'hi-en',
): RoastResponse {
  const { player1, player2 } = playerNames;
  const speakerName = speaker === 'player1' ? player1 : player2;
  const otherName = speaker === 'player1' ? player2 : player1;
  const lowered = transcript.toLowerCase();

  const reactionKey: ReactionKey =
    lowered.includes('sorry') || lowered.includes('galti') || lowered.includes('गलती')
      ? 'poor_me'
      : lowered.includes('nahi') || lowered.includes('नहीं') || lowered.includes('jhoot')
        ? 'contradiction'
        : FALLBACK_REACTIONS[transcript.length % FALLBACK_REACTIONS.length];

  if (language === 'hi-en') {
    const idx = hashText(`${speakerName}:${otherName}:${transcript}`) % HINGLISH_ROAST_POOL.length;
    const item = HINGLISH_ROAST_POOL[idx];
    return {
      roasts: [
        { player: speakerName, text: item.speakerLine(speakerName, otherName) },
        { player: otherName, text: item.otherLine(speakerName, otherName) },
      ],
      judgeLine: item.judgeLine,
      reactionKey,
    };
  }

  return {
    roasts: [
      {
        player: speakerName,
        text: `${speakerName}, इतनी कॉन्फ़िडेंट एक्टिंग तो ऑडिशन में भी नहीं चलती—सबूत कहाँ है?`,
      },
      {
        player: otherName,
        text: `${otherName}, अभी से मुस्कुराओ मत, अगली बारी में तुम्हारा बहाना भी एक्स-रे होगा।`,
      },
    ],
    judgeLine: 'दोनों का ड्रामा सुनकर अदालत को चाय और सब्र दोनों चाहिए।',
    reactionKey,
  };
}

export function getMockVerdict(
  playerNames: PlayerNames,
  caseText: string,
  language: LanguageMode = 'hi-en',
): VerdictResponse {
  const { player1, player2 } = playerNames;
  const seed = hashText(`${player1}:${player2}:${caseText}`);
  const winner = seed % 2 === 0 ? player1 : player2;
  const loser = winner === player1 ? player2 : player1;

  if (language === 'hi-en') {
    const item = HINGLISH_VERDICT_POOL[seed % HINGLISH_VERDICT_POOL.length];
    return {
      winner,
      ruling: item.ruling(winner, loser),
      punishment: item.punishment(winner, loser),
      roasts: [
        { player: winner, text: item.winnerRoast(winner) },
        { player: loser, text: item.loserRoast(loser) },
      ],
      reactionKey: 'verdict_win',
    };
  }

  return {
    winner,
    ruling: `सारे कमज़ोर बहाने सुनने के बाद अदालत मानती है कि ${winner} का ड्रामा थोड़ा कम झूठा था।`,
    punishment: `${loser} अगले 2 दिन बिना शिकायत किए चाय बनाएगा और 1 पैकेट चिप्स लाकर देगा।`,
    roasts: [
      {
        player: winner,
        text: `${winner}, जीत गए पर ज़्यादा हवा में मत उड़ो—कमरे का क्लेश अभी बाकी है।`,
      },
      {
        player: loser,
        text: `${loser}, अपील का सिर्फ़ एक ही रास्ता है: अदरक वाली चाय, टाइम पर।`,
      },
    ],
    reactionKey: 'verdict_win',
  };
}
