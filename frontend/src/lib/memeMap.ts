import type { ReactionKey } from '../../../shared/types';
import type { ScriptMode } from './copy';

export type MemeCategory = 'winning' | 'losing' | 'random';

export type MemeMood =
  | 'intro'
  | 'celebration'
  | 'swagger'
  | 'dramatic_win'
  | 'victim'
  | 'busted'
  | 'defeat'
  | 'opener'
  | 'waiting'
  | 'sfx'
  | 'chaos'
  | 'explicit_roast';

export interface MemeAudioClip {
  filename: string;
  path: string;
  label: string;
  mood: MemeMood;
  explicit?: boolean;
  volume: number;
  maxDurationMs?: number;
}

export interface MemeAssetSpec {
  key: ReactionKey;
  category: MemeCategory;
  preferredMoods: MemeMood[];
  visualPath: string;
  visualFilename: string;
  audioPath: string;
  audioFilename: string;
  audioTitle: string;
  alternateAudio?: MemeAudioClip[];
  maxAudioDurationMs?: number;
  labelHi: string;
  labelRoman: string;
  captionHi: string;
  captionRoman: string;
  volume: number;
}

function memeUrl(relativePath: string): string {
  return `/memes/${relativePath.split('/').map(encodeURIComponent).join('/')}`;
}

function clip(
  relativePath: string,
  label: string,
  mood: MemeMood,
  options: {
    volume?: number;
    maxDurationMs?: number;
    explicit?: boolean;
  } = {},
): MemeAudioClip {
  const { volume = 0.72, maxDurationMs, explicit = false } = options;
  return {
    filename: relativePath,
    path: memeUrl(relativePath),
    label,
    mood,
    ...(explicit ? { explicit: true } : {}),
    volume,
    ...(maxDurationMs !== undefined ? { maxDurationMs } : {}),
  };
}

/** Universal intro sting played before Judge Kalesh speaks anything. */
export const JUDGE_INTRO_CLIP: MemeAudioClip = clip(
  'kbc-question.mp3',
  'KBC question sting',
  'intro',
  { volume: 0.65, maxDurationMs: 5500 },
);

/** Opening-only sting played when Soorma Bhopali (`mama`) starts a session. */
export const SOORMA_BHOPALI_INTRO_CLIP: MemeAudioClip = clip(
  'soorma-bhopali-intro.m4a',
  'Soorma Bhopali opening',
  'intro',
  { volume: 0.78, maxDurationMs: 3200 },
);

/** Winning pool (frontend/public/memes/winning/) — 12 clips across celebration, swagger, and dramatic_win. */
export const WINNING_MEME_CLIPS: MemeAudioClip[] = [
  // celebration (5)
  clip('winning/7-crore-kbc.mp3', '7 Crore!', 'celebration', { volume: 0.68, maxDurationMs: 3600 }),
  clip('winning/memekosh.com_itni-khushi.mp3', 'Itni khushi mujhe aaj tak nahi hui', 'celebration', {
    volume: 0.78,
    maxDurationMs: 6500,
  }),
  clip('winning/rom-rom-bhaiyo.mp3', 'Rom rom bhaiyo', 'celebration', { volume: 0.72 }),
  clip('winning/shabash-beta.mp3', 'Shabash beta', 'celebration', {
    volume: 0.72,
    maxDurationMs: 3600,
  }),
  clip('winning/udta-hi-firu-ft-modi.mp3', 'Udta hi firu', 'celebration', {
    volume: 0.68,
    maxDurationMs: 6500,
  }),
  // swagger (5)
  clip('winning/america-kya-kehta-tha.mp3', 'America kya kehta tha?', 'swagger', {
    volume: 0.68,
    maxDurationMs: 6500,
  }),
  clip('winning/matlab-wo-alag-hi-level-ka-banda-tha.mp3', 'Alag hi level ka banda', 'swagger', {
    volume: 0.72,
  }),
  clip('winning/memekosh.com_kitne-tejaswi-log-hai.mp3', 'Kitne tejaswi log hain', 'swagger', {
    volume: 0.72,
    maxDurationMs: 5500,
  }),
  clip('winning/memekosh.com_naam-ya-daam.mp3', 'Naam ya daam?', 'swagger', {
    volume: 0.7,
    maxDurationMs: 4600,
  }),
  clip('winning/memekosh.com_tadban-tadban-sheru-bhai.mp3', 'Tadban sheru bhai', 'swagger', {
    volume: 0.66,
    maxDurationMs: 6500,
  }),
  // dramatic_win (2)
  clip(
    'winning/hey-prabhu-hey-hari-ram-krishna-jagganath_Ew1vEwh.mp3',
    'Hey Prabhu, yeh kya hua?',
    'dramatic_win',
    { volume: 0.7, maxDurationMs: 5600 },
  ),
  clip('winning/kuchu-puchu-tum-kaha-ho.mp3', 'Kuchu puchu tum kaha ho', 'dramatic_win', {
    volume: 0.68,
    maxDurationMs: 6500,
  }),
];

/** Losing pool (frontend/public/memes/losing/) — 16 clips across victim, busted, defeat, and explicit_roast. */
export const LOSING_MEME_CLIPS: MemeAudioClip[] = [
  // victim (3)
  clip('losing/aji-mangal.mp3', 'Aji mangal bhavan', 'victim', {
    volume: 0.66,
    maxDurationMs: 6500,
  }),
  clip('losing/memekosh.com_depression-me-rehta-hu.mp3', 'Depression mein rehta hu', 'victim', {
    volume: 0.75,
    maxDurationMs: 5500,
  }),
  clip('losing/memekosh.com_hum-toh-fakir-admi-hai.mp3', 'Hum toh fakir aadmi hain', 'victim', {
    volume: 0.72,
    maxDurationMs: 4800,
  }),
  // busted (3)
  clip('losing/is-ka-karan-narendar-modi.mp3', 'Iska kaaran Modi', 'busted', {
    volume: 0.72,
    maxDurationMs: 3600,
  }),
  clip('losing/memekosh.com_dekh-raha-hai-binod.mp3', 'Dekh raha hai Binod?', 'busted', {
    volume: 0.78,
    maxDurationMs: 6500,
  }),
  clip('losing/memekosh.com_jhoot-bolo-modiji.mp3', 'Jhoot bolo, baar baar jhoot bolo', 'busted', {
    volume: 0.72,
    maxDurationMs: 5200,
  }),
  // defeat (5)
  clip('losing/fat-gai.mp3', 'Fat gai', 'defeat', { volume: 0.7, maxDurationMs: 5500 }),
  clip('losing/gopgopgop.mp3', 'Gop gop gop', 'defeat', { volume: 0.66, maxDurationMs: 5500 }),
  clip('losing/khopdi-tor-salay-ka.mp3', 'Khopdi tod saale ka', 'defeat', {
    volume: 0.68,
    maxDurationMs: 3600,
  }),
  clip('losing/memekosh.com_emotional-damage.mp3', 'Emotional Damage', 'defeat', { volume: 0.8 }),
  clip('losing/rahul-gandhi-khatam-tata-good-bye.mp3', 'Khatam, tata, bye-bye', 'defeat', {
    volume: 0.74,
    maxDurationMs: 6500,
  }),
  // explicit_roast (5 — flagged explicit: true)
  clip('losing/ek-jhaat-bhar-ka-aadmi.mp3', 'Ek jhaat bhar ka aadmi', 'explicit_roast', {
    volume: 0.7,
    maxDurationMs: 6500,
    explicit: true,
  }),
  clip('losing/ma-ka-bhosda-aag.mp3', 'Aag reaction', 'explicit_roast', {
    volume: 0.68,
    explicit: true,
  }),
  clip('losing/modi-ji-bkl.mp3', 'Modi ji reaction', 'explicit_roast', {
    volume: 0.68,
    explicit: true,
  }),
  clip('losing/oh-my-god-bro-oh-hell-nah-man.mp3', 'Oh my god bro, hell nah', 'explicit_roast', {
    volume: 0.68,
    maxDurationMs: 6500,
    explicit: true,
  }),
  clip('losing/teri-gand-mari.mp3', 'Teri g**d mari', 'explicit_roast', {
    volume: 0.68,
    maxDurationMs: 5500,
    explicit: true,
  }),
];

/**
 * Random pool (frontend/public/memes/random/) — 22 unique clips across opener, waiting, sfx, chaos, and explicit_roast.
 * Excludes byte-identical duplicate `random/are-baap-re-yaad-aya (1).mp3` so it isn't double-weighted.
 */
export const RANDOM_MEME_CLIPS: MemeAudioClip[] = [
  // opener (3)
  clip(
    'random/carryminati abhi to ruko climax abhi bake hai.mpeg',
    'Abhi toh ruko, climax abhi baaki hai',
    'opener',
    { volume: 0.72, maxDurationMs: 3600 },
  ),
  clip(
    'random/Chaliye_Shuru_Karte_Hai_Meme_Video_Download_Memes_Download.mp4',
    'Chaliye, shuru karte hain',
    'opener',
    { volume: 0.72 },
  ),
  clip('random/spiderman-meme-song.mp3', 'Spider-Man theme', 'opener', {
    volume: 0.62,
    maxDurationMs: 5500,
  }),
  // waiting (4)
  clip('random/modi-ji-bhojyam.mp3', 'Nyayena rajyam', 'waiting', {
    volume: 0.7,
    maxDurationMs: 6500,
  }),
  clip('random/nana pakadkar laughing.mpeg', 'Nana Patekar laughing', 'waiting', {
    volume: 0.68,
    maxDurationMs: 5500,
  }),
  clip('random/ny-video-online-audio-converter.mp3', 'Wheeze laugh', 'waiting', {
    volume: 0.66,
    maxDurationMs: 5500,
  }),
  clip('random/Tarikh_Pe_Tarikh_Sunny_Deol_Meme_Video_Download.mp4', 'Tarikh pe tarikh', 'waiting', {
    volume: 0.6,
    maxDurationMs: 5500,
  }),
  // sfx (5)
  clip('random/ack.mp3', 'Echoing shock scream', 'sfx', { volume: 0.64, maxDurationMs: 5500 }),
  clip('random/are-baap-re-yaad-aya.mp3', 'Are baap re!', 'sfx', { volume: 0.68 }),
  clip('random/capcut-explosion-sound.mp3', 'Explosion impact', 'sfx', {
    volume: 0.56,
    maxDurationMs: 3600,
  }),
  clip('random/fahhh_KcgAXfs.mp3', 'Fahhh!', 'sfx', { volume: 0.62 }),
  clip('random/movie_1.mp3', 'Bruh', 'sfx', { volume: 0.68 }),
  // chaos (6)
  clip('random/ab-tu-gaya-beta-ab-dekh-tu-puneet.mp3', 'Ab tu gaya beta', 'chaos', {
    volume: 0.68,
    maxDurationMs: 6500,
  }),
  clip('random/arey sale .mpeg', 'Arey saale', 'chaos', { volume: 0.68, maxDurationMs: 6500 }),
  clip('random/iss-sajjan-ko-kya-takleef-hai-bhai.mp3', 'Iss sajjan ko kya takleef hai?', 'chaos', {
    volume: 0.72,
    maxDurationMs: 3600,
  }),
  clip('random/memekosh.com_kya-bak-rahe-ho.mp3', 'Yeh kya bak rahe ho?', 'chaos', {
    volume: 0.78,
    maxDurationMs: 15000,
  }),
  clip('random/mere sath anay hua hai.mpeg', 'Mere saath anyaay hua hai', 'chaos', {
    volume: 0.76,
    maxDurationMs: 6500,
  }),
  clip('random/tmp5f9yp0pe.mp3', 'Paisa hi paisa hoga', 'chaos', {
    volume: 0.72,
    maxDurationMs: 3600,
  }),
  // explicit_roast (4 — flagged explicit: true)
  clip('random/anime-girl-voice.mp3', 'Anime voice', 'explicit_roast', {
    volume: 0.64,
    explicit: true,
  }),
  clip('random/cid.mp3', 'CID reaction', 'explicit_roast', {
    volume: 0.68,
    maxDurationMs: 4600,
    explicit: true,
  }),
  clip('random/cid-le-le-mc.mp3', 'CID le le', 'explicit_roast', {
    volume: 0.68,
    explicit: true,
  }),
  clip('random/ek-gand-pe-repta-mara-n-sarak-pe-hagta-firega.mp3', 'Repta reaction', 'explicit_roast', {
    volume: 0.68,
    maxDurationMs: 5600,
    explicit: true,
  }),
];

export const MEME_POOLS: Record<MemeCategory, MemeAudioClip[]> = {
  winning: WINNING_MEME_CLIPS,
  losing: LOSING_MEME_CLIPS,
  random: RANDOM_MEME_CLIPS,
};

export const MOOD_LABELS: Record<MemeMood, string> = {
  intro: 'Intro',
  celebration: 'Celebration',
  swagger: 'Swagger',
  dramatic_win: 'Dramatic',
  victim: 'Victim',
  busted: 'Busted',
  defeat: 'Defeat',
  opener: 'Opener',
  waiting: 'Waiting',
  sfx: 'SFX',
  chaos: 'Chaos',
  explicit_roast: '18+',
};

function buildSpec(
  key: ReactionKey,
  category: MemeCategory,
  preferredMoods: MemeMood[],
  visualFilename: string,
  primaryClip: MemeAudioClip,
  text: {
    labelHi: string;
    labelRoman: string;
    captionHi: string;
    captionRoman: string;
  },
): MemeAssetSpec {
  const pool = MEME_POOLS[category];
  return {
    key,
    category,
    preferredMoods,
    visualPath: memeUrl(visualFilename),
    visualFilename,
    audioPath: primaryClip.path,
    audioFilename: primaryClip.filename,
    audioTitle: primaryClip.label,
    maxAudioDurationMs: primaryClip.maxDurationMs,
    alternateAudio: pool.filter((item) => item.filename !== primaryClip.filename),
    volume: primaryClip.volume,
    ...text,
  };
}

export const MEME_MAP: Record<ReactionKey, MemeAssetSpec> = {
  court_open: buildSpec(
    'court_open',
    'random',
    ['opener'],
    'court_open.webp',
    RANDOM_MEME_CLIPS.find((c) => c.filename.includes('Chaliye_Shuru_Karte_Hai'))!,
    {
      labelHi: 'अदालत शुरू',
      labelRoman: 'Court Open',
      captionHi: 'चलिए, अदालत शुरू करते हैं!',
      captionRoman: 'Chaliye, adalat shuru karte hain!',
    },
  ),
  valid_point: buildSpec(
    'valid_point',
    'winning',
    ['swagger', 'dramatic_win'],
    'verdict_win.gif',
    WINNING_MEME_CLIPS.find((c) => c.filename.includes('kitne-tejaswi-log-hai'))!,
    {
      labelHi: 'दमदार बयान',
      labelRoman: 'Valid Point',
      captionHi: 'बयान में दम है — रिकॉर्ड में दर्ज!',
      captionRoman: 'Bayaan mein dum hai — court ne valid point note kiya!',
    },
  ),
  poor_me: buildSpec(
    'poor_me',
    'losing',
    ['victim'],
    'poor_me.gif',
    LOSING_MEME_CLIPS.find((c) => c.filename.includes('depression-me-rehta-hu'))!,
    {
      labelHi: 'विक्टिम कार्ड',
      labelRoman: 'Poor Me',
      captionHi: 'इतने इमोशन तो रेंट एग्रीमेंट में भी नहीं थे।',
      captionRoman: 'Itne emotion rent agreement mein bhi nahi the!',
    },
  ),
  weak_excuse: buildSpec(
    'weak_excuse',
    'losing',
    ['defeat', 'busted', 'victim'],
    'weak_excuse.gif',
    LOSING_MEME_CLIPS.find((c) => c.filename.includes('emotional-damage'))!,
    {
      labelHi: 'कमज़ोर बहाना',
      labelRoman: 'Weak Excuse',
      captionHi: 'बहाना सुना। सबूत अभी तक लापता हैं।',
      captionRoman: 'Bayaan kamzor hai — evidence abhi tak missing hai.',
    },
  ),
  contradiction: buildSpec(
    'contradiction',
    'losing',
    ['busted'],
    'contradiction.gif',
    LOSING_MEME_CLIPS.find((c) => c.filename.includes('dekh-raha-hai-binod'))!,
    {
      labelHi: 'विरोधाभास पकड़ा गया',
      labelRoman: 'Contradiction',
      captionHi: 'देख रहा है बिनोद — कहानी में झोल है!',
      captionRoman: 'Dekh raha hai Binod — kahani mein jhol hai!',
    },
  ),
  judge_buffering: buildSpec(
    'judge_buffering',
    'random',
    ['waiting'],
    'judge_buffering.gif',
    RANDOM_MEME_CLIPS.find((c) => c.filename.includes('nana pakadkar'))!,
    {
      labelHi: 'जज बफ़रिंग',
      labelRoman: 'Judge Buffering',
      captionHi: 'कोर्ट को चाय और कॉन्टेक्स्ट दोनों चाहिए।',
      captionRoman: 'Judge sahab hass ke faisla soch rahe hain...',
    },
  ),
  verdict_win: buildSpec(
    'verdict_win',
    'winning',
    ['celebration'],
    'verdict_win.gif',
    WINNING_MEME_CLIPS.find((c) => c.filename.includes('itni-khushi'))!,
    {
      labelHi: 'जीत का जश्न',
      labelRoman: 'Verdict Win',
      captionHi: 'आज के लिए घर में न्याय ज़िंदा है।',
      captionRoman: 'Itni khushi! Aaj ke liye ghar mein nyay zinda hai.',
    },
  ),
  verdict_lose: buildSpec(
    'verdict_lose',
    'losing',
    ['defeat'],
    'verdict_lose.gif',
    LOSING_MEME_CLIPS.find((c) => c.filename.includes('rahul-gandhi-khatam-tata-good-bye'))!,
    {
      labelHi: 'ख़त्म, बाय-बाय',
      labelRoman: 'Verdict Lose',
      captionHi: 'अपील का ऑप्शन: चाय बनाकर देखो।',
      captionRoman: 'Khatam, tata, bye-bye! Appeal ka option: chai bana ke dekho.',
    },
  ),
};

/**
 * Returns auto-play candidate clips for a reaction key, preferring its matched mood sub-pool
 * inside `spec.category` and falling back to the full folder pool if none are available.
 */
export function getPreferredClips(
  spec: MemeAssetSpec,
  available?: Record<string, boolean>,
): MemeAudioClip[] {
  const categoryClips = MEME_POOLS[spec.category].filter(
    (item) => available?.[item.filename] !== false,
  );
  const moodSet = new Set<MemeMood>(spec.preferredMoods);
  const matched = categoryClips.filter((item) => moodSet.has(item.mood));
  return matched.length > 0 ? matched : categoryClips;
}

export const REQUIRED_MEME_FILENAMES: string[] = Array.from(
  new Set([
    JUDGE_INTRO_CLIP.filename,
    ...Object.values(MEME_MAP).flatMap((spec) => [spec.visualFilename, spec.audioFilename]),
  ]),
);

export const BONUS_MEME_FILENAMES: string[] = Array.from(
  new Set(
    [...WINNING_MEME_CLIPS, ...LOSING_MEME_CLIPS, ...RANDOM_MEME_CLIPS].map(
      (item) => item.filename,
    ),
  ),
);

export function getMemeText(spec: MemeAssetSpec, mode: ScriptMode): {
  label: string;
  caption: string;
} {
  return mode === 'roman'
    ? { label: spec.labelRoman, caption: spec.captionRoman }
    : { label: spec.labelHi, caption: spec.captionHi };
}

/**
 * Probes a local asset path under /memes/.
 * Guards against Vite's SPA fallback returning HTTP 200 with text/html for missing files.
 * Also accepts video/mpeg because browsers/Vite often serve MP3 files with .mpeg extension as video/mpeg.
 */
async function checkAssetExists(url: string, expectedKind: 'image' | 'audio'): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
    if (contentType.includes('text/html')) return false;
    if (expectedKind === 'image') {
      return (
        contentType === '' ||
        contentType.startsWith('image/') ||
        contentType.startsWith('video/') ||
        contentType.includes('octet-stream')
      );
    }
    return (
      contentType === '' ||
      contentType.startsWith('audio/') ||
      contentType.startsWith('video/') ||
      contentType.includes('octet-stream')
    );
  } catch {
    return false;
  }
}

export interface MemeAvailabilityReport {
  available: Record<string, boolean>;
  missing: string[];
  totalRequired: number;
  audioReadyCount: number;
  visualReadyCount: number;
}

export async function auditMemeAssets(): Promise<MemeAvailabilityReport> {
  const entries: Array<{
    filename: string;
    path: string;
    kind: 'image' | 'audio';
    required: boolean;
  }> = [
    {
      filename: JUDGE_INTRO_CLIP.filename,
      path: JUDGE_INTRO_CLIP.path,
      kind: 'audio',
      required: true,
    },
  ];

  const seen = new Set<string>([JUDGE_INTRO_CLIP.filename]);
  const addEntry = (filename: string, path: string, kind: 'image' | 'audio', required: boolean) => {
    if (seen.has(filename)) return;
    seen.add(filename);
    entries.push({ filename, path, kind, required });
  };

  for (const spec of Object.values(MEME_MAP)) {
    addEntry(spec.visualFilename, spec.visualPath, 'image', true);
    addEntry(spec.audioFilename, spec.audioPath, 'audio', true);
  }

  for (const audioClip of [...WINNING_MEME_CLIPS, ...LOSING_MEME_CLIPS, ...RANDOM_MEME_CLIPS]) {
    addEntry(audioClip.filename, audioClip.path, 'audio', false);
  }

  const results = await Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      ok: await checkAssetExists(entry.path, entry.kind),
    })),
  );

  const available: Record<string, boolean> = {};
  const missing: string[] = [];
  let totalRequired = 0;
  let audioReadyCount = 0;
  let visualReadyCount = 0;

  for (const result of results) {
    available[result.filename] = result.ok;
    if (result.required) {
      totalRequired += 1;
      if (!result.ok) {
        missing.push(result.filename);
      } else if (result.kind === 'audio') {
        audioReadyCount += 1;
      } else {
        visualReadyCount += 1;
      }
    }
  }

  return { available, missing, totalRequired, audioReadyCount, visualReadyCount };
}

export function preloadMemeAssets(keys: ReactionKey[]): void {
  if (typeof window === 'undefined') return;
  for (const key of keys) {
    const spec = MEME_MAP[key];
    const img = new Image();
    img.src = spec.visualPath;
  }
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioBaseVolume = 1;
let activeAudioSafetyTimer: number | null = null;
let activeAudioGeneration = 0;

const MAX_CLIP_WAIT_MS = 2600;

function clearActiveAudioTimer() {
  if (activeAudioSafetyTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeAudioSafetyTimer);
    activeAudioSafetyTimer = null;
  }
}

export function playMemeAudio(
  path: string,
  volume: number,
  muted: boolean,
  onUnavailable?: () => void,
  onEnded?: () => void,
  maxDurationMs = MAX_CLIP_WAIT_MS,
): void {
  activeAudioGeneration += 1;
  const gen = activeAudioGeneration;
  clearActiveAudioTimer();

  if (muted || typeof window === 'undefined') {
    onEnded?.();
    return;
  }

  let finished = false;
  const finish = () => {
    if (finished || gen !== activeAudioGeneration) return;
    finished = true;
    clearActiveAudioTimer();
    onEnded?.();
  };

  try {
    if (activeAudioEl) {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    }
    const audio = new Audio(path);
    audio.volume = Math.max(0, Math.min(1, volume));
    activeAudioBaseVolume = audio.volume;
    activeAudioEl = audio;

    activeAudioSafetyTimer = window.setTimeout(() => {
      if (gen !== activeAudioGeneration) return;
      audio.pause();
      finish();
    }, Math.max(100, maxDurationMs));

    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener(
      'error',
      () => {
        onUnavailable?.();
        finish();
      },
      { once: true },
    );

    void audio.play().catch(() => {
      // Autoplay restriction or missing file — never block UI/voice flow
      onUnavailable?.();
      finish();
    });
  } catch {
    onUnavailable?.();
    finish();
  }
}

/** Lower meme playback while the judge voice is speaking so the response stays clear. */
export function duckMemeAudio(multiplier = 0.12): void {
  if (!activeAudioEl) return;
  activeAudioEl.volume = Math.max(0, Math.min(1, activeAudioBaseVolume * multiplier));
}

export function stopMemeAudio(): void {
  activeAudioGeneration += 1;
  clearActiveAudioTimer();
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
    activeAudioBaseVolume = 1;
  }
}
