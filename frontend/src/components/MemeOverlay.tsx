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
  const [showAllMissing, setShowAllMissing] = useState(false);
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

  const activeMissingFiles: string[] = [];
  if (isVisualMissing) activeMissingFiles.push(spec.visualFilename);
  if (isAudioMissing) activeMissingFiles.push(spec.audioFilename);

  const handlePlayPrimary = () => {
    if (muted || isAudioMissing) return;
    if (!triggerClip) return;
    setLastPlayedTitle(triggerClip.label);
    playMemeAudio(triggerClip.path, triggerClip.volume, muted, () => setAudioFailed(true));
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
      className={`rounded-2xl border-2 border-[#0b0410] bg-[#1e0d28] shadow-[4px_4px_0_#0b0410] overflow-hidden ${
        compact ? 'p-2.5' : 'p-3'
      }`}
    >
      {/* Top tag bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-3.5 h-3.5 text-[#ffd21f] shrink-0" />
          <span className="inline-block rounded-md border border-[#0b0410] bg-[#ffd21f] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#120718] truncate">
            {label}
          </span>
          <code className="hidden sm:inline text-[10px] text-[#c7b3d6] bg-[#120718] px-1.5 py-0.5 rounded border border-[#3a1d4c]">
            {reactionKey}
          </code>
        </div>

        {!isAudioMissing && !muted && !isJudgeSpeaking && (
          <button
            type="button"
            onClick={handlePlayPrimary}
            className="inline-flex items-center gap-1 rounded-lg border border-[#3a1d4c] bg-[#2a1238] px-2 py-1 text-[11px] font-bold text-[#22e6ff] hover:bg-[#3a1d4c] active:translate-y-px transition cursor-pointer shrink-0"
            title={copy.court.playClip}
          >
            <RotateCw className="w-3 h-3" />
            <span className="hidden sm:inline">{copy.court.playClip}</span>
          </button>
        )}
      </div>

      {/* Live real meme audio bar (shown whenever real audio clip is available) */}
      {!isAudioMissing && (
        <div className="mb-2 rounded-xl border-2 border-[#22e6ff]/60 bg-[#0d1f2f] px-2.5 py-2 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Disc3
                className={`w-4 h-4 text-[#22e6ff] shrink-0 ${
                  muted ? '' : 'animate-spin'
                }`}
                style={{ animationDuration: '4s' }}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-[#fff6e5] truncate">
                  {lastPlayedTitle}
                </p>
                <p className="text-[10px] text-[#7dd8e8] truncate">
                  frontend/public/memes/{triggerClip?.filename ?? spec.audioFilename}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={muted || isJudgeSpeaking}
              onClick={handlePlayPrimary}
              className="inline-flex items-center gap-1 rounded-lg border border-[#0b0410] bg-[#22e6ff] px-2.5 py-1 text-[11px] font-extrabold text-[#120718] hover:brightness-105 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Play</span>
            </button>
          </div>

          {alternateClips.length > 0 && (
            <div className="flex items-center flex-wrap gap-1.5 pt-1 border-t border-[#1e3d55]">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#8ec8d6]">
                Bonus clip:
              </span>
              {alternateClips.map((clip) => (
                <button
                  key={clip.filename}
                  type="button"
                  disabled={muted || isJudgeSpeaking}
                  onClick={() => handlePlayAlternate(clip.path, clip.volume, clip.label)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#ff2e88]/60 bg-[#ff2e88]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#ffb0d0] hover:bg-[#ff2e88]/25 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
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
        <div className="relative rounded-xl border-2 border-[#0b0410] bg-[#120718] overflow-hidden">
          <img
            src={spec.visualPath}
            alt={label}
            onError={() => setVisualFailed(true)}
            className={`w-full object-cover ${compact ? 'max-h-40' : 'max-h-56'} block`}
          />
          {reactionKey === 'judge_buffering' && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#120718]/70 overflow-hidden">
              <div className="h-full w-1/2 bg-[#ffd21f] animate-pulse" />
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-[#ff9f1c]/70 bg-[#14081c] p-2.5 text-left">
          <div className="flex items-start gap-2">
            <div className="rounded-lg border border-[#ff9f1c]/60 bg-[#ff9f1c]/15 p-1 shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-[#ff9f1c]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold text-[#ffd21f]">
                {copy.court.missingAssetsTitle}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {activeMissingFiles.map((file) => (
                  <code
                    key={file}
                    className="rounded-md border border-[#ff2e88]/60 bg-[#ff2e88]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ff8fbc]"
                  >
                    frontend/public/memes/{file}
                  </code>
                ))}
              </div>
              {totalMissingCount > activeMissingFiles.length && (
                <button
                  type="button"
                  onClick={() => setShowAllMissing((prev) => !prev)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#22e6ff] hover:underline cursor-pointer"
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
                <div className="mt-1.5 flex flex-wrap gap-1 pt-1.5 border-t border-[#3a1d4c]">
                  {assetReport.missing.map((file) => (
                    <code
                      key={file}
                      className="rounded bg-[#0f0514] px-1.5 py-0.5 text-[10px] text-[#d8c6e6] border border-[#3a1d4c]"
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
      {!isVisualMissing && isAudioMissing && (
        <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#ff9f1c]/50 bg-[#ff9f1c]/10 px-2 py-1 text-[11px] text-[#ffd89b]">
          <Volume2 className="w-3.5 h-3.5 shrink-0 text-[#ff9f1c]" />
          <span className="truncate">
            {copy.court.missingAudio}:{' '}
            {spec.audioFilename}
          </span>
        </div>
      )}

      {/* Caption / judge line */}
      <div className="mt-2 px-1">
        <p className="text-xs font-bold text-[#fff6e5] leading-snug">
          “{judgeLine || caption}”
        </p>
      </div>
    </div>
  );
}
