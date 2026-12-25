import type { ReactionKey } from '../../../shared/types';
import type { ScriptMode } from './copy';

export interface MemeAudioClip {
  filename: string;
  path: string;
  label: string;
  volume: number;
}

export interface MemeAssetSpec {
  key: ReactionKey;
  visualPath: string;
  visualFilename: string;
  audioPath: string;
  audioFilename: string;
  audioTitle: string;
  alternateAudio?: MemeAudioClip[];
  labelHi: string;
  labelRoman: string;
  captionHi: string;
  captionRoman: string;
  volume: number;
}

function memeUrl(filename: string): string {
  return `/memes/${encodeURIComponent(filename)}`;
}

export const GAVEL_AUDIO = {
  path: memeUrl('gavel.mp3'),
  filename: 'gavel.mp3',
  volume: 0.72,
} as const;

export const MEME_MAP: Record<ReactionKey, MemeAssetSpec> = {
  court_open: {
    key: 'court_open',
    visualPath: memeUrl('court_open.webp'),
    visualFilename: 'court_open.webp',
    audioPath: memeUrl('carryminati abhi to ruko climax abhi bake hai.mpeg'),
    audioFilename: 'carryminati abhi to ruko climax abhi bake hai.mpeg',
    audioTitle: 'Abhi toh ruko, climax abhi baaki hai',
    labelHi: 'अदालत शुरू',
    labelRoman: 'Court Open',
    captionHi: 'अभी तो रुको, क्लाइमैक्स अभी बाकी है!',
    captionRoman: 'Abhi toh ruko, climax abhi baaki hai!',
    volume: 0.78,
  },
  poor_me: {
    key: 'poor_me',
    visualPath: memeUrl('poor_me.gif'),
    visualFilename: 'poor_me.gif',
    audioPath: memeUrl('mere sath anay hua hai.mpeg'),
    audioFilename: 'mere sath anay hua hai.mpeg',
    audioTitle: 'Mere saath anyaay hua hai',
    alternateAudio: [
      {
        filename: 'memekosh.com_depression-me-rehta-hu.mp3',
        path: memeUrl('memekosh.com_depression-me-rehta-hu.mp3'),
        label: 'Depression mein rehta hu',
        volume: 0.75,
      },
    ],
    labelHi: 'विक्टिम कार्ड',
    labelRoman: 'Poor Me',
    captionHi: 'इतने इमोशन तो रेंट एग्रीमेंट में भी नहीं थे।',
    captionRoman: 'Mere saath anyaay hua hai — itne emotion rent agreement mein bhi nahi the!',
    volume: 0.76,
  },
  weak_excuse: {
    key: 'weak_excuse',
    visualPath: memeUrl('weak_excuse.gif'),
    visualFilename: 'weak_excuse.gif',
    audioPath: memeUrl('memekosh.com_kya-bak-rahe-ho.mp3'),
    audioFilename: 'memekosh.com_kya-bak-rahe-ho.mp3',
    audioTitle: 'Yeh kya bak rahe ho?',
    alternateAudio: [
      {
        filename: 'arey sale .mpeg',
        path: memeUrl('arey sale .mpeg'),
        label: 'Arey saale!',
        volume: 0.74,
      },
    ],
    labelHi: 'कमज़ोर बहाना',
    labelRoman: 'Weak Excuse',
    captionHi: 'बहाना सुना। सबूत अभी तक लापता हैं।',
    captionRoman: 'Yeh kya bak rahe ho? Evidence abhi tak missing hai.',
    volume: 0.78,
  },
  contradiction: {
    key: 'contradiction',
    visualPath: memeUrl('contradiction.gif'),
    visualFilename: 'contradiction.gif',
    audioPath: memeUrl('memekosh.com_dekh-raha-hai-binod.mp3'),
    audioFilename: 'memekosh.com_dekh-raha-hai-binod.mp3',
    audioTitle: 'Dekh raha hai Binod?',
    alternateAudio: [
      {
        filename: 'arey sale .mpeg',
        path: memeUrl('arey sale .mpeg'),
        label: 'Arey saale!',
        volume: 0.74,
      },
    ],
    labelHi: 'विरोधाभास पकड़ा गया',
    labelRoman: 'Contradiction',
    captionHi: 'देख रहा है बिनोद — कहानी में झोल है!',
    captionRoman: 'Dekh raha hai Binod — kahani mein jhol hai!',
    volume: 0.78,
  },
  judge_buffering: {
    key: 'judge_buffering',
    visualPath: memeUrl('judge_buffering.gif'),
    visualFilename: 'judge_buffering.gif',
    audioPath: memeUrl('nana pakadkar laughing.mpeg'),
    audioFilename: 'nana pakadkar laughing.mpeg',
    audioTitle: 'Nana Patekar laughing',
    labelHi: 'जज बफ़रिंग',
    labelRoman: 'Judge Buffering',
    captionHi: 'कोर्ट को चाय और कॉन्टेक्स्ट दोनों चाहिए।',
    captionRoman: 'Judge sahab hass ke faisla soch rahe hain...',
    volume: 0.68,
  },
  verdict_win: {
    key: 'verdict_win',
    visualPath: memeUrl('verdict_win.gif'),
    visualFilename: 'verdict_win.gif',
    audioPath: memeUrl('memekosh.com_itni-khushi.mp3'),
    audioFilename: 'memekosh.com_itni-khushi.mp3',
    audioTitle: 'Itni khushi mujhe aaj tak nahi hui',
    labelHi: 'जीत का जश्न',
    labelRoman: 'Verdict Win',
    captionHi: 'आज के लिए घर में न्याय ज़िंदा है।',
    captionRoman: 'Itni khushi! Aaj ke liye ghar mein nyay zinda hai.',
    volume: 0.78,
  },
  verdict_lose: {
    key: 'verdict_lose',
    visualPath: memeUrl('verdict_lose.gif'),
    visualFilename: 'verdict_lose.gif',
    audioPath: memeUrl('memekosh.com_emotional-damage.mp3'),
    audioFilename: 'memekosh.com_emotional-damage.mp3',
    audioTitle: 'Emotional Damage',
    alternateAudio: [
      {
        filename: 'memekosh.com_depression-me-rehta-hu.mp3',
        path: memeUrl('memekosh.com_depression-me-rehta-hu.mp3'),
        label: 'Depression mein rehta hu',
        volume: 0.75,
      },
    ],
    labelHi: 'ख़त्म, बाय-बाय',
    labelRoman: 'Verdict Lose',
    captionHi: 'अपील का ऑप्शन: चाय बनाकर देखो।',
    captionRoman: 'Emotional damage! Appeal ka option: chai bana ke dekho.',
    volume: 0.8,
  },
};

export const REQUIRED_MEME_FILENAMES: string[] = [
  ...Object.values(MEME_MAP).flatMap((spec) => [spec.visualFilename, spec.audioFilename]),
  GAVEL_AUDIO.filename,
];

export const BONUS_MEME_FILENAMES: string[] = Array.from(
  new Set(
    Object.values(MEME_MAP).flatMap(
      (spec) => spec.alternateAudio?.map((clip) => clip.filename) ?? []
    )
  )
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
      contentType.startsWith('video/mpeg') ||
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
  }> = [];

  for (const spec of Object.values(MEME_MAP)) {
    entries.push({
      filename: spec.visualFilename,
      path: spec.visualPath,
      kind: 'image',
      required: true,
    });
    entries.push({
      filename: spec.audioFilename,
      path: spec.audioPath,
      kind: 'audio',
      required: true,
    });
    for (const alt of spec.alternateAudio ?? []) {
      if (!entries.some((e) => e.filename === alt.filename)) {
        entries.push({
          filename: alt.filename,
          path: alt.path,
          kind: 'audio',
          required: false,
        });
      }
    }
  }
  entries.push({
    filename: GAVEL_AUDIO.filename,
    path: GAVEL_AUDIO.path,
    kind: 'audio',
    required: true,
  });

  const results = await Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      ok: await checkAssetExists(entry.path, entry.kind),
    }))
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
let activeAudioSafetyTimer: number | null = null;
let activeAudioGeneration = 0;

const MAX_CLIP_WAIT_MS = 4500;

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
    activeAudioEl = audio;

    activeAudioSafetyTimer = window.setTimeout(finish, MAX_CLIP_WAIT_MS);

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
  }
}
