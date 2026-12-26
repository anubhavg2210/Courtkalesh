import { useEffect, useRef, useState } from 'react';
import {
  Film,
  Volume2,
  RotateCw,
  Play,
  Disc3,
} from 'lucide-react';
import type { ReactionKey } from '../../../shared/types';
import {
  MEME_MAP,
  getMemeText,
  playMemeAudio,
  type MemeAudioClip,
  type MemeAssetSpec,
  type MemeAvailabilityReport,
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
  onSpeechReady?: (triggerId: number) => void;
}

function getAvailableAlternates(
  spec: MemeAssetSpec,
  assetReport: MemeAvailabilityReport | null
) {
  return (spec.alternateAudio ?? []).filter(
    (clip) => assetReport?.available[clip.filename] !== false
  );
}

function getAvailableClips(
  spec: MemeAssetSpec,
  assetReport: MemeAvailabilityReport | null,
) {
  return [
    {
      filename: spec.audioFilename,
      path: spec.audioPath,
      label: spec.audioTitle,
      volume: spec.volume,
      maxDurationMs: spec.maxAudioDurationMs,
    },
    ...(spec.alternateAudio ?? []),
  ].filter((clip) => assetReport?.available[clip.filename] !== false);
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
  onSpeechReady,
}: MemeOverlayProps) {
  const spec = MEME_MAP[reactionKey];
  const { label, caption } = getMemeText(spec, scriptMode);
  const selectionRef = useRef({ lastTriggerId: -1 });
  const [cycleSelection, setCycleSelection] = useState<{
    triggerId: number;
    clip: MemeAudioClip | null;
  }>({ triggerId: 0, clip: null });
  const triggerClip = cycleSelection.triggerId === triggerId ? cycleSelection.clip : null;

  const [visualFailed, setVisualFailed] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [lastPlayedTitle, setLastPlayedTitle] = useState(spec.audioTitle);

  const onSpeechReadyRef = useRef(onSpeechReady);
  onSpeechReadyRef.current = onSpeechReady;

  const reportKnowsVisual = assetReport?.available[spec.visualFilename];
  const reportKnowsAudio = triggerClip !== null;
  const isVisualMissing = reportKnowsVisual === false || visualFailed;
  const isAudioMissing = !reportKnowsAudio || audioFailed;
  const alternateClips = getAvailableAlternates(spec, assetReport);

  useEffect(() => {
    if (triggerId <= 0 || selectionRef.current.lastTriggerId === triggerId) return;
    const options = getAvailableClips(spec, assetReport);
    selectionRef.current.lastTriggerId = triggerId;
    const seedText = `${reactionKey}:${triggerId}`;
    let seed = 0;
    for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    seed ^= seed >>> 16;
    seed = Math.imul(seed, 0x7feb352d);
    seed ^= seed >>> 15;
    setCycleSelection({
      triggerId,
      clip: options.length > 0 ? options[(seed >>> 0) % options.length] : null,
    });
  }, [triggerId, reactionKey, assetReport, spec]);

  useEffect(() => {
    setVisualFailed(false);
    setAudioFailed(false);
    setLastPlayedTitle(triggerClip?.label ?? spec.audioTitle);
  }, [reactionKey, triggerId, spec.audioTitle, triggerClip?.label]);

  useEffect(() => {
    if (triggerId <= 0) return;
    if (cycleSelection.triggerId !== triggerId) return;

    let notified = false;
    const notifySpeechReady = () => {
      if (notified) return;
      notified = true;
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
    reactionKey,
    cycleSelection.triggerId,
    cycleSelection.clip?.path,
    cycleSelection.clip?.volume,
    muted,
    triggerClip?.path,
    triggerClip?.volume,
  ]);

  const handlePlayPrimary = () => {
    if (muted || isAudioMissing) return;
    if (!triggerClip) return;
    setLastPlayedTitle(triggerClip.label);
    playMemeAudio(
      triggerClip.path,
      triggerClip.volume,
      muted,
      () => setAudioFailed(true),
      undefined,
      triggerClip.maxDurationMs,
    );
  };

  const handlePlayAlternate = (path: string, volume: number, title: string) => {
    if (muted) return;
    setLastPlayedTitle(title);
    playMemeAudio(path, volume, muted);
  };

  return (
    <div
      className={`rounded-xl border border-white/15 bg-[#141119] shadow-[5px_5px_0_#0A080D] overflow-hidden ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      {/* Top Broadcast Tag Bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-3.5 h-3.5 text-[#FFD84D] shrink-0" />
          <span className="inline-block rounded border border-[#0A080D] bg-[#FFD84D] px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D] truncate">
            {label}
          </span>
        </div>

        {!isAudioMissing && !muted && !isJudgeSpeaking && (
          <button
            type="button"
            onClick={handlePlayPrimary}
            className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#1C1721] px-2 py-1 font-mono-label text-[10px] font-bold uppercase text-[#22E6FF] hover:border-[#22E6FF] active:translate-y-px transition cursor-pointer shrink-0"
            title={copy.court.playClip}
          >
            <RotateCw className="w-3 h-3" />
            <span className="hidden sm:inline">{copy.court.playClip}</span>
          </button>
        )}
      </div>

      {/* Live Meme Audio Console */}
      {!isAudioMissing && (
        <div className="mb-2 rounded-lg border border-[#22E6FF]/45 bg-[#0A080D] px-2.5 py-2 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Disc3
                className={`w-4 h-4 text-[#22E6FF] shrink-0 ${
                  muted ? '' : 'animate-spin'
                }`}
                style={{ animationDuration: '4s' }}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#F8F5F0] truncate">
                  {lastPlayedTitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={muted || isJudgeSpeaking}
              onClick={handlePlayPrimary}
              className="inline-flex items-center gap-1 rounded border border-[#0A080D] bg-[#22E6FF] px-2.5 py-1 font-mono-label text-[10px] font-extrabold uppercase text-[#0A080D] hover:brightness-105 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed shadow-[2px_2px_0_#0A080D]"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Play</span>
            </button>
          </div>

          {alternateClips.length > 0 && (
            <div className="flex items-center flex-wrap gap-1.5 pt-1.5 border-t border-white/10">
              <span className="font-mono-label text-[9px] font-bold uppercase tracking-wider text-[#AAA2B0]">
                Bonus clip:
              </span>
              {alternateClips.map((clip) => (
                <button
                  key={clip.filename}
                  type="button"
                  disabled={muted || isJudgeSpeaking}
                  onClick={() => handlePlayAlternate(clip.path, clip.volume, clip.label)}
                  className="inline-flex items-center gap-1 rounded border border-[#FF3F91]/60 bg-[#FF3F91]/15 px-2 py-0.5 text-[10px] font-bold text-[#ffb0d0] hover:bg-[#FF3F91]/25 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Volume2 className="w-2.5 h-2.5" />
                  <span>{clip.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Actual meme visual frame — never substitutes emoji or fake art */}
      {!isVisualMissing && (
        <div className="relative rounded-lg border-2 border-[#0A080D] bg-[#0A080D] overflow-hidden">
          <img
            src={spec.visualPath}
            alt={label}
            onError={() => setVisualFailed(true)}
            className={`w-full object-cover ${compact ? 'max-h-40' : 'max-h-56'} block`}
          />
          {reactionKey === 'judge_buffering' && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#0A080D] overflow-hidden">
              <div className="h-full w-1/2 bg-[#FFD84D] animate-pulse" />
            </div>
          )}
        </div>
      )}

      {/* Comic Caption / Judge Line */}
      <div className="mt-2.5 pl-2.5 border-l-2 border-[#FF3F91]">
        <p className="text-xs font-semibold text-[#F8F5F0] leading-snug">
          “{judgeLine || caption}”
        </p>
      </div>
    </div>
  );
}
