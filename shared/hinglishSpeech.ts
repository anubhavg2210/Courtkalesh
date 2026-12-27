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
  chalega: 'चलेगा',
  bane: 'बने',
  rakhe: 'रखे',
  bheeg: 'भीग',
  itihas: 'इतिहास',
  aakhiri: 'आख़िरी',
  kiske: 'किसके',
  paap: 'पाप',
  aadha: 'आधा',
  sahi: 'सही',
  galat: 'ग़लत',
  bechara: 'बेचारा',
  bechari: 'बेचारी',
  galti: 'ग़लती',
  akele: 'अकेले',
  dekho: 'देखो',
  dekha: 'देखा',
  dekhi: 'देखी',
  dekh: 'देख',
  milta: 'मिलता',
  pakda: 'पकड़ा',
  pata: 'पता',
  sab: 'सब',
  apna: 'अपना',
  apni: 'अपनी',
  apne: 'अपने',
  tum: 'तुम',
  tumhe: 'तुम्हें',
  hum: 'हम',
  hamein: 'हमें',
  usne: 'उसने',
  tune: 'तूने',
  uski: 'उसकी',
  uska: 'उसका',
  uske: 'उसके',
  khud: 'ख़ुद',
  mat: 'मत',
  bolein: 'बोलें',
  likho: 'लिखो',
  samjho: 'समझो',
  lagta: 'लगता',
  chahiye: 'चाहिए',
  rahiye: 'रहिए',
  raho: 'रहो',
  khelo: 'खेलो',
  baari: 'बारी',
  udhar: 'उधर',
  idhar: 'इधर',
  tak: 'तक',
  kuchh: 'कुछ',
  kuch: 'कुछ',
  sabhi: 'सभी',
  saare: 'सारे',
  saari: 'सारी',
  kyon: 'क्यों',
  chhod: 'छोड़',
  rakha: 'रखा',
  jaao: 'जाओ',
  aao: 'आओ',
  nikal: 'निकल',
  nikalta: 'निकलता',
  lagao: 'लगाओ',
  dikhao: 'दिखाओ',
  banao: 'बनाओ',
  karke: 'करके',
  bolega: 'बोलेगा',
  bolegi: 'बोलेगी',
  karega: 'करेगा',
  karegi: 'करेगी',
  mukadme: 'मुक़दमे',
  namaste: 'नमस्ते',
  paksh: 'पक्ष',
  rakho: 'रखो',
  rakhega: 'रखेगा',
  sabha: 'सभा',
  mutabik: 'मुताबिक',
  gharelu: 'घरेलू',
  jhaadu: 'झाड़ू',
  jhadu: 'झाड़ू',
  safai: 'सफ़ाई',
  safaai: 'सफ़ाई',
  karoge: 'करोगे',
  kyu: 'क्यों',
  nhi: 'नहीं',
  taiyaar: 'तैयार',
  taiyar: 'तैयार',
  poochta: 'पूछता',
  kiska: 'किसका',
  kiski: 'किसकी',
  itna: 'इतना',
  itni: 'इतनी',
  bata: 'बता',
  karle: 'कर ले',
  karein: 'करें',
  chaliye: 'चलिए',
  sunao: 'सुनाओ',
  suniye: 'सुनिए',
  aawaz: 'आवाज़',
  awaz: 'आवाज़',
  paisa: 'पैसा',
  paise: 'पैसे',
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
 * For standard multilingual voices (e.g. Charon/Orus/Fenrir/Puck), maps unambiguous
 * Roman-Hindi words to Devanagari while keeping English words & player names intact.
 * For dedicated `en-in-*` voices, keeps smooth phonetic Roman Hinglish.
 */
export function prepareGeminiHinglishText(
  displayText: string,
  voiceName = 'en-in-advisor-3',
  protectedWords: string[] = [],
): string {
  let processed = displayText
    .replace(/°\s*C\b/gi, ' degree ')
    .replace(/\s*&\s*/g, ' aur ')
    .replace(/[—–]/g, ', ')
    .replace(/["“”]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!processed) return '';

  const isEnInVoice = voiceName.toLowerCase().startsWith('en-in');
  if (!isEnInVoice && !/[\u0900-\u097F]/.test(processed)) {
    return formatJudgeSpeechText(processed, 'hi-IN', protectedWords);
  }

  if (!/[\u0900-\u097F]/.test(processed)) {
    for (const [pattern, replacement] of HINGLISH_PHONETIC_MAP) {
      processed = processed.replace(pattern, replacement);
    }
  }

  return processed;
}

export const PIPER_HINGLISH_PHONETIC_DEVANAGARI: Record<string, string> = {
  court: 'कोर्ट',
  judge: 'जज',
  order: 'ऑर्डर',
  winner: 'विनर',
  final: 'फ़ाइनल',
  record: 'रिकॉर्ड',
  point: 'पॉइंट',
  points: 'पॉइंट्स',
  logic: 'लॉजिक',
  bail: 'बेल',
  trial: 'ट्रायल',
  case: 'केस',
  room: 'रूम',
  roommate: 'रूममेट',
  roommates: 'रूममेट्स',
  hostel: 'हॉस्टल',
  curfew: 'कर्फ्यू',
  attendance: 'अटेंडेंस',
  register: 'रजिस्टर',
  fine: 'फ़ाइन',
  double: 'डबल',
  mess: 'मेस',
  maggi: 'मैगी',
  packet: 'पैकेट',
  chips: 'चिप्स',
  ac: 'ए सी',
  remote: 'रिमोट',
  wifi: 'वाई फाई',
  filter: 'फ़िल्टर',
  sink: 'सिंक',
  fridge: 'फ़्रिज',
  kitchen: 'किचन',
  cup: 'कप',
  tea: 'टी',
  bill: 'बिल',
  split: 'स्प्लिट',
  charger: 'चार्जर',
  phone: 'फ़ोन',
  alarm: 'अलार्म',
  clean: 'क्लीन',
  lock: 'लॉक',
  computer: 'कंप्यूटर',
  lifeline: 'लाइफ़लाइन',
  interval: 'इंटरवल',
  twist: 'ट्विस्ट',
  camera: 'कैमरा',
  zoom: 'ज़ूम',
  climax: 'क्लाइमैक्स',
  villain: 'विलेन',
  hero: 'हीरो',
  picture: 'पिक्चर',
  dialogue: 'डायलॉग',
  happy: 'हैप्पी',
  ending: 'एंडिंग',
  roll: 'रोल',
  credits: 'क्रेडिट्स',
  credit: 'क्रेडिट',
  spotlight: 'स्पॉटलाइट',
  excuse: 'एक्सक्यूज़',
  dismissed: 'डिस्मिस्ड',
  objection: 'ऑब्जेक्शन',
  silence: 'साइलेंस',
  note: 'नोट',
  challenge: 'चैलेंज',
  degree: 'डिग्री',
  minute: 'मिनट',
  minutes: 'मिनट',
  sorry: 'सॉरी',
  boss: 'बॉस',
  bro: 'ब्रो',
  sir: 'सर',
  please: 'प्लीज़',
  time: 'टाइम',
  ne: 'ने',
  kha: 'खा',
  khayi: 'खाई',
  khaai: 'खाई',
  khaya: 'खाया',
  khana: 'खाना',
  khaana: 'खाना',
  li: 'ली',
  le: 'ले',
  lo: 'लो',
  de: 'दे',
  do: 'दो',
  tha: 'था',
  thi: 'थी',
  the: 'थे',
  kiya: 'किया',
  jaye: 'जाए',
  jaaye: 'जाए',
  arre: 'अरे',
  are: 'अरे',
  wah: 'वाह',
  waah: 'वाह',
  chalo: 'चलो',
  chala: 'चला',
  chali: 'चली',
  chale: 'चले',
  chalta: 'चलता',
  chalti: 'चलती',
  chalte: 'चलते',
  dekhte: 'देखते',
  dekhna: 'देखना',
  dekhti: 'देखती',
  dekhta: 'देखता',
  lekin: 'लेकिन',
  magar: 'मगर',
  mujhe: 'मुझे',
  tujhe: 'तुझे',
  humne: 'हमने',
  tumne: 'तुमने',
  unhe: 'उन्हें',
  unhone: 'उन्होंने',
  isne: 'इसने',
  yaar: 'यार',
  kab: 'कब',
  yahan: 'यहाँ',
  wahan: 'वहाँ',
  wahi: 'वही',
  yahi: 'यही',
  aisa: 'ऐसा',
  aisi: 'ऐसी',
  aise: 'ऐसे',
  waisa: 'वैसा',
  itne: 'इतने',
  utna: 'उतना',
  kitna: 'कितना',
  kitni: 'कितनी',
  kitne: 'कितने',
  jaise: 'जैसे',
  waise: 'वैसे',
  bohot: 'बहुत',
  piya: 'पिया',
  pi: 'पी',
  peena: 'पीना',
  soya: 'सोया',
  soyi: 'सोई',
  sone: 'सोने',
  aaya: 'आया',
  aayi: 'आई',
  aaye: 'आए',
  hota: 'होता',
  hoti: 'होती',
  hote: 'होते',
  ho: 'हो',
  hi: 'ही',
  ab: 'अब',
  na: 'ना',
  pe: 'पे',
  to: 'तो',
  hun: 'हूँ',
  hoon: 'हूँ',
  bana: 'बना',
  bani: 'बनी',
  bataya: 'बताया',
  batayi: 'बताई',
  bataye: 'बताए',
  kaha: 'कहा',
  kahi: 'कही',
  bola: 'बोला',
  boli: 'बोली',
  bole: 'बोले',
  sun: 'सुन',
  sunna: 'सुनना',
  suni: 'सुनी',
  sune: 'सुने',
  mila: 'मिला',
  mili: 'मिली',
  mile: 'मिले',
  karti: 'करती',
  karta: 'करता',
  karte: 'करते',
  karne: 'करने',
  karni: 'करनी',
  karna: 'करना',
  deta: 'देता',
  deti: 'देती',
  dete: 'देते',
  dena: 'देना',
  leta: 'लेता',
  leti: 'लेती',
  lete: 'लेते',
  lena: 'लेना',
  baith: 'बैठ',
  baitha: 'बैठा',
  baithi: 'बैठी',
  baithe: 'बैठे',
  khada: 'खड़ा',
  khadi: 'खड़ी',
  khade: 'खड़े',
  bheja: 'भेजा',
  bheji: 'भेजी',
  la: 'ला',
  lao: 'लाओ',
  laya: 'लाया',
  layi: 'लाई',
  laye: 'लाए',
  maang: 'माँग',
  maanga: 'माँगा',
  maangi: 'माँगी',
  maana: 'माना',
  maani: 'मानी',
  maan: 'मान',
  jab: 'जब',
  tab: 'तब',
  agar: 'अगर',
  warna: 'वरना',
  isliye: 'इसलिए',
  matlab: 'मतलब',
  shayad: 'शायद',
  zaroor: 'ज़रूर',
  bilkul: 'बिल्कुल',
  aadmi: 'आदमी',
  log: 'लोग',
  paas: 'पास',
  saath: 'साथ',
  baad: 'बाद',
  andar: 'अंदर',
  bahar: 'बाहर',
  upar: 'ऊपर',
  neeche: 'नीचे',
  beech: 'बीच',
  nazar: 'नज़र',
  waqt: 'वक़्त',
  shaam: 'शाम',
  din: 'दिन',
  hafta: 'हफ़्ता',
  mahina: 'महीना',
  saal: 'साल',
  dost: 'दोस्त',
  dimaag: 'दिमाग़',
  dil: 'दिल',
  pet: 'पेट',
  haath: 'हाथ',
  kaam: 'काम',
  cheez: 'चीज़',
  cheezein: 'चीज़ें',
  gussa: 'गुस्सा',
  shanti: 'शांति',
  neend: 'नींद',
  bhookh: 'भूख',
  bhookha: 'भूखा',
  bhookhi: 'भूखी',
  thanda: 'ठंडा',
  garam: 'गरम',
  masala: 'मसाला',
  chammach: 'चम्मच',
  thali: 'थाली',
  doodh: 'दूध',
  cheeni: 'चीनी',
  namak: 'नमक',
  pankha: 'पंख़ा',
  darwaza: 'दरवाज़ा',
  beta: 'बेटा',
  beti: 'बेटी',
  mama: 'मामा',
  soorma: 'सूरमा',
  shoorma: 'सूरमा',
  bhopali: 'भोपाली',
  bhopal: 'भोपाल',
  miyaan: 'मियाँ',
  miyan: 'मियाँ',
  miya: 'मियाँ',
  khaan: 'खाँ',
  khan: 'खाँ',
  bhaiya: 'भैया',
  humara: 'हमारा',
  humari: 'हमारी',
  tumhare: 'तुम्हारे',
  kamre: 'कमरे',
  chupke: 'चुपके',
  aa: 'आ',
  ja: 'जा',
  udaya: 'उड़ाया',
  udayi: 'उड़ाई',
  ilzaam: 'इल्ज़ाम',
  daal: 'डाल',
  daala: 'डाला',
  bakwaas: 'बकवास',
  bakwas: 'बकवास',
  taisi: 'तैसी',
  kissa: 'किस्सा',
  andaaz: 'अंदाज़',
  tehzeeb: 'तहज़ीब',
  pakke: 'पक्के',
  thodi: 'थोड़ी',
  chacha: 'चाचा',
  behen: 'बहन',
  didi: 'दीदी',
  mummy: 'मम्मी',
  papa: 'पापा',
  warden: 'वार्डन',
  mantri: 'मंत्री',
  nyayadhish: 'न्यायाधीश',
  maha: 'महा',
  samosa: 'समोसा',
  samosas: 'समोसे',
  proof: 'प्रूफ़',
  photo: 'फ़ोटो',
  video: 'वीडियो',
  receipt: 'रिसीट',
  evidence: 'एविडेंस',
  delivery: 'डिलीवरी',
  parcel: 'पार्सल',
  rent: 'रेंट',
  scene: 'सीन',
  drama: 'ड्रामा',
  story: 'स्टोरी',
  guilty: 'गिल्टी',
  loser: 'लूज़र',
  valid: 'वैलिड',
  invalid: 'इनवैलिड',
  next: 'नेक्स्ट',
  last: 'लास्ट',
  first: 'फ़र्स्ट',
  true: 'ट्रू',
  fake: 'फ़ेक',
  real: 'रियल',
  slap: 'स्लैप',
  wait: 'वेट',
  stop: 'स्टॉप',
  check: 'चेक',
  noted: 'नोटेड',
  aman: 'अमन',
  rohit: 'रोहित',
  kabir: 'कबीर',
  rahul: 'राहुल',
  priya: 'प्रिया',
  neha: 'नेहा',
  arjun: 'अर्जुन',
  vikram: 'विक्रम',
  karan: 'करण',
  simran: 'सिमरन',
};

const HINDI_ACRONYM_LETTERS: Record<string, string> = {
  A: 'ए',
  B: 'बी',
  C: 'सी',
  D: 'डी',
  E: 'ई',
  F: 'एफ़',
  G: 'जी',
  H: 'एच',
  I: 'आई',
  J: 'जे',
  K: 'के',
  L: 'एल',
  M: 'एम',
  N: 'एन',
  O: 'ओ',
  P: 'पी',
  Q: 'क्यू',
  R: 'आर',
  S: 'एस',
  T: 'टी',
  U: 'यू',
  V: 'वी',
  W: 'डब्ल्यू',
  X: 'एक्स',
  Y: 'वाई',
  Z: 'ज़ेड',
};

const ROMAN_DEV_VOWELS: Array<[string, string, string]> = [
  ['aa', 'आ', 'ा'],
  ['ee', 'ई', 'ी'],
  ['oo', 'ऊ', 'ू'],
  ['ai', 'ऐ', 'ै'],
  ['au', 'औ', 'ौ'],
  ['ou', 'औ', 'ौ'],
  ['ei', 'ए', 'े'],
  ['a', 'अ', ''],
  ['i', 'इ', 'ि'],
  ['u', 'उ', 'ु'],
  ['e', 'ए', 'े'],
  ['o', 'ओ', 'ो'],
];

const ROMAN_DEV_CONSONANTS: Array<[string, string]> = [
  ['chh', 'छ'],
  ['ksh', 'क्ष'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ़'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['ng', 'ंग'],
  ['ny', 'न्य'],
  ['k', 'क'],
  ['q', 'क'],
  ['c', 'क'],
  ['g', 'ग'],
  ['j', 'ज'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ़'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
  ['z', 'ज़'],
  ['x', 'क्स'],
];

function matchPrefix<T extends readonly [string, ...unknown[]]>(
  text: string,
  index: number,
  table: readonly T[],
): T | null {
  for (const entry of table) {
    if (text.startsWith(entry[0], index)) return entry;
  }
  return null;
}

/**
 * Best-effort offline Roman Hinglish -> Devanagari fallback so `hi_IN` Piper never
 * receives raw ASCII words that `espeak-ng` would spell/mangle in English.
 */
function transliterateRomanWordToDevanagari(word: string): string {
  const lower = word.toLowerCase();
  let out = '';
  let i = 0;
  let pendingConsonant = false;

  while (i < lower.length) {
    const vowel = matchPrefix(lower, i, ROMAN_DEV_VOWELS);
    if (vowel) {
      const [token, standalone, matra] = vowel;
      if (pendingConsonant) {
        // Keep trailing single 'a' silent unless it's a single-consonant syllable
        const atEnd = i + token.length >= lower.length;
        if (token === 'a' && atEnd && out.length > 1) {
          // Schwa deletion at word end
        } else {
          out += matra;
        }
        pendingConsonant = false;
      } else {
        out += standalone;
      }
      i += token.length;
      continue;
    }

    const cons = matchPrefix(lower, i, ROMAN_DEV_CONSONANTS);
    if (cons) {
      const [token, dev] = cons;
      if (pendingConsonant) {
        // Double consonant or cluster: skip duplicate halant stutter
        if (out.endsWith(dev)) {
          i += token.length;
          continue;
        }
        out += '्';
      }
      out += dev;
      pendingConsonant = token !== 'ng';
      i += token.length;
      continue;
    }

    pendingConsonant = false;
    out += lower[i];
    i += 1;
  }

  return out || word;
}

/**
 * Returns true when `displayText` contains Latin words not covered by the verified
 * Hinglish/English Devanagari dictionaries (meaning an LLM transliteration pass will
 * substantially improve Piper `hi_IN` pronunciation for English loanwords and names).
 */
export function hasUnknownLatinForPiper(displayText: string): boolean {
  const words = displayText.match(/[A-Za-z]+/g);
  if (!words) return false;
  return words.some((word) => {
    const lower = word.toLowerCase();
    if (word.length >= 2 && word === word.toUpperCase()) return false;
    return !PIPER_HINGLISH_PHONETIC_DEVANAGARI[lower] && !HI_TTS_WORD_MAP[lower];
  });
}

/**
 * Prepares text for the local `hi_IN` Piper neural voices so both Hindi and Hinglish
 * English words are spoken with authentic Indian cadence rather than English spelling sounds.
 */
export function preparePiperHinglishText(displayText: string): string {
  const smoothed = displayText
    .replace(/°\s*C\b/gi, ' डिग्री ')
    .replace(/\s*&\s*/g, ' और ')
    .replace(/(\w)-(\w)/g, '$1 $2')
    .replace(/[—–]+/g, ', ')
    .replace(/([.!?।]+)\s*["“”]+/g, ', ')
    .replace(/["“”]+/g, ' ')
    .replace(/[.!?।]+\s*,/g, ', ')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!smoothed) return '';

  return smoothed.replace(/\b[A-Za-z]+\b/g, (word) => {
    const lower = word.toLowerCase();
    if (PIPER_HINGLISH_PHONETIC_DEVANAGARI[lower]) {
      return PIPER_HINGLISH_PHONETIC_DEVANAGARI[lower];
    }
    if (HI_TTS_WORD_MAP[lower]) {
      return HI_TTS_WORD_MAP[lower];
    }
    if (word.length >= 2 && word === word.toUpperCase()) {
      return word
        .split('')
        .map((ch) => HINDI_ACRONYM_LETTERS[ch] || ch)
        .join(' ');
    }
    return transliterateRomanWordToDevanagari(word);
  });
}

/**
 * Prepares text specifically for Edge Neural voices (`hi-IN-MadhurNeural` / `en-IN-PrabhatNeural`).
 * Maps common Hindi words in Roman script to Devanagari when using `hi-IN`, while keeping
 * English terms and player names intact. For `en-IN` voices, transliterates Devanagari into
 * Roman Hinglish so Indian English voices never skip Devanagari words. Returns XML-safe text.
 */
export function prepareEdgeHinglishText(
  displayText: string,
  voiceName: string,
  protectedWords: string[] = [],
): string {
  const isHindiVoice = voiceName.toLowerCase().startsWith('hi');
  const sourceText =
    !isHindiVoice && hasDevanagari(displayText)
      ? transliterateDevanagariToRoman(displayText)
      : displayText;
  const formatted = isHindiVoice
    ? formatJudgeSpeechText(sourceText, 'hi-IN', protectedWords)
    : prepareGeminiHinglishText(sourceText, voiceName, protectedWords);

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
 * Used when browser `hi-IN` speech recognition returns Devanagari or when an `en-IN`
 * voice receives Hindi mode text.
 */
export function transliterateDevanagariToRoman(input: string): string {
  if (!hasDevanagari(input)) return input;

  const chars = Array.from(input);
  let out = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1];

    const digitIdx = DEVANAGARI_DIGITS.indexOf(ch);
    if (digitIdx !== -1) {
      out += String(digitIdx);
      continue;
    }

    if (ch === '।' || ch === '॥') {
      out += '.';
      continue;
    }

    if (INDEPENDENT_VOWELS[ch]) {
      out += INDEPENDENT_VOWELS[ch];
      continue;
    }

    if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
      continue;
    }
    if (ch === 'ः') {
      out += 'h';
      continue;
    }

    if (ch === '्' || ch === '़') {
      continue;
    }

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
        const isWordEnd = !after || !DEVANAGARI_RE.test(after) || after === '।' || after === '॥';
        out += isWordEnd && next !== 'ं' && next !== 'ँ' ? base : `${base}a`;
      }
      continue;
    }

    if (MATRAS[ch]) {
      out += MATRAS[ch];
      continue;
    }

    out += ch;
  }

  return out;
}

const VOICE_CLEANUP_RULES: Array<[RegExp, string]> = [
  [/\b([A-Za-z]{2,})\s+\1\b/gi, '$1'],
  [/\bmene\b/gi, 'maine'],
  [/\btume\b/gi, 'tumhe'],
  [/\bnhi\b/gi, 'nahi'],
  [/\bkyo\b/gi, 'kyun'],
  [/\bkyu\b/gi, 'kyun'],
  [/\bachi\b/gi, 'achhi'],
  [/\bwaha\b/gi, 'wahan'],
  [/\byaha\b/gi, 'yahan'],
  [/\bkaha\b/gi, 'kahan'],
  [/\bmereko\b/gi, 'mujhe'],
  [/\btereko\b/gi, 'tujhe'],
  [/\bh\b/gi, 'hai'],
  [/\bhu\b/gi, 'hoon'],
  [/\bkr\b/gi, 'kar'],
  [/\bkri\b/gi, 'ki'],
  [/\bmagi\b/gi, 'Maggi'],
  [/\bmaggie\b/gi, 'Maggi'],
  [/\ba\s+c\b/gi, 'AC'],
  [/\bwi\s+fi\b/gi, 'Wi-Fi'],
  [/\bwifi\b/gi, 'Wi-Fi'],
];

const QUESTION_CUE_RE =
  /\b(kya|kyun|kab|kaun|kahan|kaise|kisne|kiske|kisko|who|what|why|when|where|how)\b|क्या|क्यों|कब|कौन|कहाँ|कैसे|किसने|किसके/i;

/**
 * Deterministically cleans & auto-corrects dictated Hindi/Hinglish sentences:
 * - In Roman mode, transliterates stray Devanagari words cleanly
 * - Fixes common speech-to-text Hinglish spellings and repeated stutters
 * - Adds sentence capitalization and ending `?` / `.` / `।`
 */
export function cleanSpokenHinglishSentence(
  rawText: string,
  scriptMode: 'roman' | 'devanagari' = 'roman',
  maxLength = 220,
): string {
  let text = rawText.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  if (scriptMode === 'roman' && hasDevanagari(text)) {
    text = transliterateDevanagariToRoman(text).replace(/\s+/g, ' ').trim();
  }

  for (const [pattern, replacement] of VOICE_CLEANUP_RULES) {
    text = text.replace(pattern, replacement);
  }

  text = text.replace(/\s+([,?!.।])/g, '$1').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  if (scriptMode === 'roman') {
    text = text.replace(/^([a-z])/, (_, ch: string) => ch.toUpperCase());
  }

  const hasTerminal = /[.?!।]$/.test(text);
  if (!hasTerminal) {
    const terminator = QUESTION_CUE_RE.test(text)
      ? '?'
      : scriptMode === 'devanagari'
        ? '।'
        : '.';
    if (text.length + 1 <= maxLength) {
      text += terminator;
    }
  }

  return text.slice(0, maxLength).trim();
}
