export type PlayerAvatarId =
  | 'red_shades'
  | 'full_drama'
  | 'order_order'
  | 'side_eye_aunty'
  | 'chai_witness'
  | 'objection'
  | 'munna_bhai'
  | 'circuit';

export interface PlayerAvatarMeta {
  id: PlayerAvatarId;
  labelRoman: string;
  labelHi: string;
  taglineRoman: string;
  taglineHi: string;
  imagePath: string;
  accentHex: string;
}

export const DEFAULT_P1_AVATAR: PlayerAvatarId = 'red_shades';
export const DEFAULT_P2_AVATAR: PlayerAvatarId = 'chai_witness';

export const PLAYER_AVATARS: PlayerAvatarMeta[] = [
  {
    id: 'red_shades',
    labelRoman: 'Red Shades',
    labelHi: 'रेड शेड्स',
    taglineRoman: 'Cool under cross-examination.',
    taglineHi: 'जिरह में भी फुल कूल स्वैग।',
    imagePath: '/avatars/red_shades.jpg',
    accentHex: '#FFD84D',
  },
  {
    id: 'full_drama',
    labelRoman: 'Full Drama',
    labelHi: 'फुल ड्रामा',
    taglineRoman: 'Objection bhi, performance bhi!',
    taglineHi: 'ऑब्जेक्शन भी, पूरी एक्टिंग भी!',
    imagePath: '/avatars/full_drama.jpg',
    accentHex: '#FF9E44',
  },
  {
    id: 'order_order',
    labelRoman: 'Order! Order!',
    labelHi: 'ऑर्डर! ऑर्डर!',
    taglineRoman: 'Court ki garima banaye rakhiye!',
    taglineHi: 'कोर्ट की गरिमा बनाए रखिए!',
    imagePath: '/avatars/order_order.jpg',
    accentHex: '#22E6FF',
  },
  {
    id: 'side_eye_aunty',
    labelRoman: 'Side-Eye Aunty',
    labelHi: 'साइड-आई आंटी',
    taglineRoman: 'Sab dekh rahi hai, Sab yaad hai!',
    taglineHi: 'सब देख रही हैं, सब याद है!',
    imagePath: '/avatars/side_eye_aunty.jpg',
    accentHex: '#6FFFB0',
  },
  {
    id: 'chai_witness',
    labelRoman: 'Chai Witness',
    labelHi: 'चाय गवाह',
    taglineRoman: 'Har kalesh ka chashmdeed gawah.',
    taglineHi: 'हर कलेश का चश्मदीद गवाह।',
    imagePath: '/avatars/chai_witness.jpg',
    accentHex: '#22E6FF',
  },
  {
    id: 'objection',
    labelRoman: 'Objection!',
    labelHi: 'ऑब्जेक्शन!',
    taglineRoman: 'Strong case, stronger attitude!',
    taglineHi: 'दमदार केस, ज़ोरदार तेवर!',
    imagePath: '/avatars/objection.jpg',
    accentHex: '#FF3F91',
  },
  {
    id: 'munna_bhai',
    labelRoman: 'Munna Bhai',
    labelHi: 'मुन्ना भाई',
    taglineRoman: 'Tension lene ka nahi, settlement karne ka!',
    taglineHi: 'टेंशन लेने का नहीं, सेटलमेंट करने का!',
    imagePath: '/avatars/munna_bhai.jpg',
    accentHex: '#FF9E44',
  },
  {
    id: 'circuit',
    labelRoman: 'Circuit',
    labelHi: 'सर्किट',
    taglineRoman: 'Bhai ka legal advisor, full jugaad specialist!',
    taglineHi: 'भाई का लीगल एडवाइज़र, फुल जुगाड़!',
    imagePath: '/avatars/circuit.jpg',
    accentHex: '#FFD84D',
  },
];

const AVATAR_BY_ID = new Map<PlayerAvatarId, PlayerAvatarMeta>(
  PLAYER_AVATARS.map((item) => [item.id, item]),
);

export function isPlayerAvatarId(value: unknown): value is PlayerAvatarId {
  return typeof value === 'string' && AVATAR_BY_ID.has(value as PlayerAvatarId);
}

export function getPlayerAvatar(
  id?: PlayerAvatarId | string | null,
  fallback: PlayerAvatarId = DEFAULT_P1_AVATAR,
): PlayerAvatarMeta {
  if (typeof id === 'string' && AVATAR_BY_ID.has(id as PlayerAvatarId)) {
    return AVATAR_BY_ID.get(id as PlayerAvatarId)!;
  }
  return AVATAR_BY_ID.get(fallback)!;
}
