import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Film,
  Volume2,
  RotateCw,
  ChevronDown,
  ChevronUp,
  Play,
  Disc3,
} from 'lucide-react';
import type { ReactionKey } from '../../../shared/types';
import {
  GAVEL_AUDIO,
  MEME_MAP,
  getMemeText,
  playMemeAudio,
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
  playGavel?: boolean;
  judgeLine?: string;
  compact?: boolean;
  onClipEnded?: (triggerId: number) => void;
}

function getAvailableAlternates(
  spec: MemeAssetSpec,
  assetReport: MemeAvailabilityReport | null
) {
  return (spec.alternateAudio ?? []).filter(
    (clip) => assetReport?.available[clip.filename] !== false
  );
}

export function MemeOverlay({
  reactionKey,
  triggerId,
  muted,
  scriptMode,
  copy,
  assetReport,
  playGavel = false,
  judgeLine,
  compact = false,
  onClipEnded,
}: MemeOverlayProps) {
  const spec = MEME_MAP[reactionKey];
  const { label, caption } = getMemeText(spec, scriptMode);

  const [visualFailed, setVisualFailed] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [showAllMissing, setShowAllMissing] = useState(false);
  const [lastPlayedTitle, setLastPlayedTitle] = useState(spec.audioTitle);

  const onClipEndedRef = useRef(onClipEnded);
  onClipEndedRef.current = onClipEnded;

  const reportKnowsVisual = assetReport?.available[spec.visualFilename];
  const reportKnowsAudio = assetReport?.available[spec.audioFilename];
  const reportKnowsGavel = assetReport?.available[GAVEL_AUDIO.filename];

  const isVisualMissing = reportKnowsVisual === false || visualFailed;
  const isAudioMissing = reportKnowsAudio === false || audioFailed;
  const isGavelMissing = playGavel && reportKnowsGavel === false;
  const alternateClips = getAvailableAlternates(spec, assetReport);

  useEffect(() => {
    setVisualFailed(false);
    setAudioFailed(false);
    setLastPlayedTitle(spec.audioTitle);
  }, [reactionKey, triggerId, spec.audioTitle]);

  useEffect(() => {
    if (triggerId <= 0) return;

    const notifyEnded = () => onClipEndedRef.current?.(triggerId);

    if (muted) {
      const t = window.setTimeout(notifyEnded, 60);
      return () => window.clearTimeout(t);
    }

    const shouldPlayGavel = playGavel && reportKnowsGavel !== false;
    const shouldPlayClip = reportKnowsAudio !== false;

    if (shouldPlayGavel) {
      playMemeAudio(GAVEL_AUDIO.path, GAVEL_AUDIO.volume, muted);
      if (shouldPlayClip) {
        const timer = window.setTimeout(() => {
          playMemeAudio(
            spec.audioPath,
            spec.volume,
            muted,
            () => setAudioFailed(true),
            notifyEnded,
          );
        }, 420);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(notifyEnded, 600);
      return () => window.clearTimeout(timer);
    }

    if (shouldPlayClip) {
      playMemeAudio(
        spec.audioPath,
        spec.volume,
        muted,
        () => setAudioFailed(true),
        notifyEnded,
      );
      return;
    }

    const timer = window.setTimeout(notifyEnded, 200);
    return () => window.clearTimeout(timer);
  }, [
    triggerId,
    reactionKey,
    muted,
    playGavel,
    reportKnowsAudio,
    reportKnowsGavel,
    spec.audioPath,
    spec.volume,
  ]);

  const activeMissingFiles: string[] = [];
  if (isVisualMissing) activeMissingFiles.push(spec.visualFilename);
  if (isAudioMissing) activeMissingFiles.push(spec.audioFilename);
  if (isGavelMissing) activeMissingFiles.push(GAVEL_AUDIO.filename);

  const handlePlayPrimary = () => {
    if (muted || isAudioMissing) return;
    setLastPlayedTitle(spec.audioTitle);
    playMemeAudio(spec.audioPath, spec.volume, muted, () => setAudioFailed(true));
  };

  const handlePlayAlternate = (path: string, volume: number, title: string) => {
    if (muted) return;
    setLastPlayedTitle(title);
    playMemeAudio(path, volume, muted);
  };

  const totalMissingCount = assetReport?.missing.length ?? 0;
  const totalRequiredCount = assetReport?.totalRequired ?? 15;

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
          <code className="hidden sm:inline font-mono-label text-[10px] text-[#AAA2B0] bg-[#0A080D] px-1.5 py-0.5 rounded border border-white/10">
            {reactionKey}
          </code>
        </div>

        {!isAudioMissing && !muted && (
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
                <p className="font-mono-label text-[10px] text-[#7dd8e8] truncate">
                  /memes/{spec.audioFilename}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={muted}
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
                  disabled={muted}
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
      {!isVisualMissing ? (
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
      ) : (
        <div className="rounded-lg border border-dashed border-[#FFD84D]/50 bg-[#0A080D]/80 p-2.5 text-left">
          <div className="flex items-start gap-2">
            <div className="rounded border border-[#FFD84D]/50 bg-[#FFD84D]/10 p-1 shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-[#FFD84D]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#FFD84D]">
                {copy.court.missingAssetsTitle}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {activeMissingFiles.map((file) => (
                  <code
                    key={file}
                    className="rounded border border-[#FF3F91]/40 bg-[#FF3F91]/10 px-1.5 py-0.5 font-mono-label text-[10px] text-[#ffb0d0]"
                  >
                    frontend/public/memes/{file}
                  </code>
                ))}
              </div>
              {totalMissingCount > activeMissingFiles.length && (
                <button
                  type="button"
                  onClick={() => setShowAllMissing((prev) => !prev)}
                  className="mt-1.5 inline-flex items-center gap-1 font-mono-label text-[10px] font-bold text-[#22E6FF] hover:underline cursor-pointer"
                >
                  {showAllMissing ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                  {totalMissingCount} / {totalRequiredCount} missing files
                </button>
              )}
              {showAllMissing && assetReport && (
                <div className="mt-1.5 flex flex-wrap gap-1 pt-1.5 border-t border-white/10">
                  {assetReport.missing.map((file) => (
                    <code
                      key={file}
                      className="rounded bg-[#141119] px-1.5 py-0.5 font-mono-label text-[10px] text-[#AAA2B0] border border-white/10"
                    >
                      {file}
                    </code>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* If visual exists but audio is missing, still report audio filename explicitly */}
      {!isVisualMissing && (isAudioMissing || isGavelMissing) && (
        <div className="mt-2 flex items-center gap-1.5 rounded border border-[#FFD84D]/40 bg-[#FFD84D]/10 px-2 py-1 text-[11px] text-[#FFD84D]">
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {copy.court.missingAudio}:{' '}
            {[
              isAudioMissing ? spec.audioFilename : null,
              isGavelMissing ? GAVEL_AUDIO.filename : null,
            ]
              .filter(Boolean)
              .join(', ')}
          </span>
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
