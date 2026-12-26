export type PlayerAvatarId =
  | 'chai_addict'
  | 'maggi_chor'
  | 'ac_boss'
  | 'bartan_dodger'
  | 'night_owl'
  | 'wifi_moocher';

export interface PlayerAvatarMeta {
  id: PlayerAvatarId;
  labelRoman: string;
  labelHi: string;
  badgeRoman: string;
  badgeHi: string;
  accentHex: string;
}

export const DEFAULT_P1_AVATAR: PlayerAvatarId = 'chai_addict';
export const DEFAULT_P2_AVATAR: PlayerAvatarId = 'maggi_chor';

export const PLAYER_AVATARS: PlayerAvatarMeta[] = [
  {
    id: 'chai_addict',
    labelRoman: 'Chai Addict',
    labelHi: 'चाय अड्डिक्ट',
    badgeRoman: 'KULHAD VIP',
    badgeHi: 'कुल्हड़ VIP',
    accentHex: '#FFD84D',
  },
  {
    id: 'maggi_chor',
    labelRoman: 'Maggi Chor',
    labelHi: 'मैगी चोर',
    badgeRoman: '2 AM BANDIT',
    badgeHi: '2 AM चोर',
    accentHex: '#FF3F91',
  },
  {
    id: 'ac_boss',
    labelRoman: '18°C AC Boss',
    labelHi: '18°C AC बॉस',
    badgeRoman: 'REMOTE HOG',
    badgeHi: 'रिमोट किंग',
    accentHex: '#22E6FF',
  },
  {
    id: 'bartan_dodger',
    labelRoman: 'Sink Dodger',
    labelHi: 'बर्तन डिफ़ॉल्टर',
    badgeRoman: 'KAL DHUNGA',
    badgeHi: 'कल धोऊँगा',
    accentHex: '#FF9E44',
  },
  {
    id: 'night_owl',
    labelRoman: '2 AM Reel Owl',
    labelHi: '2 AM रील उल्लू',
    badgeRoman: 'FULL VOLUME',
    badgeHi: 'फुल वॉल्यूम',
    accentHex: '#B68CFF',
  },
  {
    id: 'wifi_moocher',
    labelRoman: 'Wi-Fi Gunda',
    labelHi: 'वाई-फ़ाई गुंडा',
    badgeRoman: '4K TORRENT',
    badgeHi: 'डेटा चोर',
    accentHex: '#6FFFB0',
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
