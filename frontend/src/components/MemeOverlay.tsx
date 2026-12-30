import { useEffect, useRef, useState } from 'react';
import {
  Film,
  RotateCw,
  Play,
  Disc3,
  Shuffle,
} from 'lucide-react';
import type { ReactionKey } from '../../../shared/types';
import {
  MEME_MAP,
  MEME_POOLS,
  MOOD_LABELS,
  getMemeText,
  getPreferredClips,
  playMemeAudio,
  type MemeAudioClip,
  type MemeAssetSpec,
  type MemeAvailabilityReport,
  type MemeCategory,
} from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';

interface MemeOverlayProps {
  reactionKey: ReactionKey;
  triggerId: number;
  muted: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  assetReport: MemeAvailabilityReport | null;
  isJudgeSpeaking?: boolean;
  judgeLine?: string;
  compact?: boolean;
  deferAutoPlay?: boolean;
  playSignal?: number;
  onSpeechReady?: (triggerId: number) => void;
}

const CATEGORY_BADGE_STYLES: Record<MemeCategory, string> = {
  winning: 'border-[#6fffb0]/60 bg-[#6fffb0]/15 text-[#9effc7]',
  losing: 'border-[#FF6B8A]/60 bg-[#9B1D2C]/35 text-[#ffc4d0]',
  random: 'border-[#F3C65F]/55 bg-[#E8B84B]/15 text-[#F5D67B]',
};

function getAvailableClips(
  spec: MemeAssetSpec,
  assetReport: MemeAvailabilityReport | null,
) {
  return MEME_POOLS[spec.category].filter(
    (clip) => assetReport?.available[clip.filename] !== false,
  );
}

export function MemeOverlay({
  reactionKey,
  triggerId,
  muted,
  scriptMode,
  copy,
  assetReport,
  isJudgeSpeaking = false,
  judgeLine,
  compact = false,
  deferAutoPlay = false,
  playSignal = 0,
  onSpeechReady,
}: MemeOverlayProps) {
  const spec = MEME_MAP[reactionKey];
  const { label, caption } = getMemeText(spec, scriptMode);
  const selectionRef = useRef({ lastKey: '' });
  const notifiedSelectionKeyRef = useRef('');
  const lastPlaySignalRef = useRef(playSignal);
  const [cycleSelection, setCycleSelection] = useState<{
    selectionKey: string;
    clip: MemeAudioClip | null;
  }>({ selectionKey: '', clip: null });
  const currentSelectionKey = `${reactionKey}:${triggerId}`;
  const triggerClip =
    cycleSelection.selectionKey === currentSelectionKey ? cycleSelection.clip : null;

  const [visualFailed, setVisualFailed] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [lastPlayedTitle, setLastPlayedTitle] = useState(spec.audioTitle);

  const onSpeechReadyRef = useRef(onSpeechReady);
  onSpeechReadyRef.current = onSpeechReady;

  const reportKnowsVisual = assetReport?.available[spec.visualFilename];
  const reportKnowsAudio = triggerClip !== null;
  const isVisualMissing = reportKnowsVisual === false || visualFailed;
  const isAudioMissing = !reportKnowsAudio || audioFailed;
  const poolClips = getAvailableClips(spec, assetReport);

  useEffect(() => {
    if (triggerId <= 0 || selectionRef.current.lastKey === currentSelectionKey) return;
    const options = getPreferredClips(spec, assetReport?.available);
    selectionRef.current.lastKey = currentSelectionKey;
    const seedText = currentSelectionKey;
    let seed = 0;
    for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    seed ^= seed >>> 16;
    seed = Math.imul(seed, 0x7feb352d);
    seed ^= seed >>> 15;
    setCycleSelection({
      selectionKey: currentSelectionKey,
      clip: options.length > 0 ? options[(seed >>> 0) % options.length] : null,
    });
  }, [triggerId, currentSelectionKey, assetReport, spec]);

  useEffect(() => {
    setVisualFailed(false);
    setAudioFailed(false);
    setLastPlayedTitle(triggerClip?.label ?? spec.audioTitle);
  }, [reactionKey, triggerId, spec.audioTitle, triggerClip?.label]);

  useEffect(() => {
    if (triggerId <= 0) return;
    if (cycleSelection.selectionKey !== currentSelectionKey) return;
    if (deferAutoPlay) return;

    const notifySpeechReady = () => {
      if (notifiedSelectionKeyRef.current === currentSelectionKey) return;
      notifiedSelectionKeyRef.current = currentSelectionKey;
      onSpeechReadyRef.current?.(triggerId);
    };

    if (muted) {
      const t = window.setTimeout(notifySpeechReady, 60);
      return () => window.clearTimeout(t);
    }

    const shouldPlayClip = Boolean(triggerClip);

    if (shouldPlayClip) {
      playMemeAudio(
        triggerClip!.path,
        triggerClip!.volume,
        muted,
        () => setAudioFailed(true),
        notifySpeechReady,
        triggerClip!.maxDurationMs,
      );
      return;
    }

    const timer = window.setTimeout(notifySpeechReady, 180);
    return () => window.clearTimeout(timer);
  }, [
    triggerId,
    currentSelectionKey,
    cycleSelection.selectionKey,
    cycleSelection.clip?.path,
    cycleSelection.clip?.volume,
    muted,
    deferAutoPlay,
    triggerClip?.path,
    triggerClip?.volume,
  ]);

  useEffect(() => {
    if (playSignal <= 0 || playSignal === lastPlaySignalRef.current) return;
    lastPlaySignalRef.current = playSignal;
    if (muted || !triggerClip) return;
    playMemeAudio(
      triggerClip.path,
      triggerClip.volume,
      muted,
      () => setAudioFailed(true),
      undefined,
      triggerClip.maxDurationMs,
    );
  }, [playSignal, muted, triggerClip]);

  const notifyPendingSpeechIfNeeded = () => {
    if (deferAutoPlay || triggerId <= 0 || notifiedSelectionKeyRef.current === currentSelectionKey) {
      return;
    }
    notifiedSelectionKeyRef.current = currentSelectionKey;
    onSpeechReadyRef.current?.(triggerId);
  };

  const handlePlayPrimary = () => {
    if (muted || isAudioMissing) return;
    if (!triggerClip) return;
    setLastPlayedTitle(triggerClip.label);
    playMemeAudio(
      triggerClip.path,
      triggerClip.volume,
      muted,
      () => setAudioFailed(true),
      notifiedSelectionKeyRef.current === currentSelectionKey
        ? undefined
        : notifyPendingSpeechIfNeeded,
      triggerClip.maxDurationMs,
    );
  };

  const handleShuffleClip = () => {
    if (muted || poolClips.length <= 1) return;
    const others = poolClips.filter((item) => item.filename !== triggerClip?.filename);
    const candidates = others.length > 0 ? others : poolClips;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setCycleSelection({ selectionKey: currentSelectionKey, clip: next });
    setLastPlayedTitle(next.label);
    playMemeAudio(
      next.path,
      next.volume,
      muted,
      () => setAudioFailed(true),
      notifiedSelectionKeyRef.current === currentSelectionKey
        ? undefined
        : notifyPendingSpeechIfNeeded,
      next.maxDurationMs,
    );
  };

  return (
    <div
      className={`rounded-2xl border border-[#E8B84B]/28 bg-[#180E0C]/95 shadow-[0_12px_28px_rgba(0,0,0,0.45)] overflow-hidden ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      {/* Top Broadcast Tag Bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-3.5 h-3.5 text-[#F3C65F] shrink-0" />
          <span className="inline-block rounded-full border border-[#F3C65F]/50 bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#140B09] truncate">
            {label}
          </span>
          <span
            className={`inline-block rounded-full border px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase tracking-wider shrink-0 ${CATEGORY_BADGE_STYLES[spec.category]}`}
          >
            {spec.category}
          </span>
        </div>

        {!isAudioMissing && !muted && !isJudgeSpeaking && (
          <button
            type="button"
            onClick={handlePlayPrimary}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8B84B]/40 bg-[#2A1B17] px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase text-[#F5D67B] hover:border-[#F3C65F] active:translate-y-px transition cursor-pointer shrink-0"
            title={copy.court.playClip}
          >
            <RotateCw className="w-3 h-3" />
            <span className="hidden sm:inline">{copy.court.playClip}</span>
          </button>
        )}
      </div>

      {/* Live Meme Audio Console */}
      {!isAudioMissing && (
        <div className="mb-2 rounded-xl border border-[#E8B84B]/30 bg-[#110908] px-3 py-2 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Disc3
                className={`w-4 h-4 text-[#F3C65F] shrink-0 ${
                  muted ? '' : 'animate-spin'
                }`}
                style={{ animationDuration: '4s' }}
              />
              <div className="min-w-0 flex items-center gap-1.5">
                <p className="text-[11px] font-bold text-[#FAF4E8] truncate">
                  {lastPlayedTitle}
                </p>
                {triggerClip && (
                  <span
                    className={`rounded-full border px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                      triggerClip.explicit
                        ? 'border-[#FF6B8A]/60 bg-[#9B1D2C]/30 text-[#ffc4d0]'
                        : 'border-white/15 bg-white/5 text-[#CBB8AC]'
                    }`}
                  >
                    {triggerClip.explicit ? '18+' : MOOD_LABELS[triggerClip.mood]}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={muted || isJudgeSpeaking}
              onClick={handlePlayPrimary}
              className="court-gold-btn inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-label text-[10px] font-extrabold uppercase text-[#1A0F0A] cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Play</span>
            </button>
          </div>

          {poolClips.length > 1 && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
              <span className="font-mono-label text-[9px] font-bold uppercase tracking-wider text-[#BFB0A6]">
                {spec.category} pool · {poolClips.length} clips
              </span>
              <button
                type="button"
                disabled={muted || isJudgeSpeaking}
                onClick={handleShuffleClip}
                className="inline-flex items-center gap-1 rounded-full border border-[#E8B84B]/35 bg-[#2A1B17] px-2.5 py-0.5 text-[10px] font-bold text-[#F5D67B] hover:border-[#F3C65F] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Shuffle className="w-2.5 h-2.5" />
                <span>Next {spec.category}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Actual meme visual frame — never substitutes emoji or fake art */}
      {!isVisualMissing && (
        <div className="relative rounded-xl border border-[#E8B84B]/30 bg-[#0A080D] overflow-hidden">
          <img
            src={spec.visualPath}
            alt={label}
            onError={() => setVisualFailed(true)}
            className={`w-full object-cover ${compact ? 'max-h-40' : 'max-h-56'} block`}
          />
          {reactionKey === 'judge_buffering' && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#140B09] overflow-hidden">
              <div className="h-full w-1/2 bg-[#F3C65F] animate-pulse" />
            </div>
          )}
        </div>
      )}

      {/* Comic Caption / Judge Line */}
      <div className="mt-2.5 pl-2.5 border-l-2 border-[#E8B84B]">
        <p className="text-xs font-semibold text-[#FAF4E8] leading-snug">
          “{judgeLine || caption}”
        </p>
      </div>
    </div>
  );
}
