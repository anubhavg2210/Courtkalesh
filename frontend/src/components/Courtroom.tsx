import { useState } from 'react';
import {
  Gavel,
  Scale,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  MessageSquareQuote,
  Mic,
  Copy,
  Check,
  Radio,
  Hourglass,
  Lock,
  MessageCircleQuestion,
} from 'lucide-react';
import type { PlayerRoast, PlayerSlot, ReactionKey, Room, Turn } from '../../../shared/types';
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { MemeOverlay } from './MemeOverlay';
import { TurnInput } from './TurnInput';

const MAX_DEBATE_TURNS = 6;

interface CourtroomProps {
  room: Room;
  turns: Turn[];
  isBuffering: boolean;
  isJudgeSpeaking?: boolean;
  isListening: boolean;
  activeReaction: ReactionKey;
  reactionTriggerId: number;
  activeJudgeLine: string;
  usedFallbackLast: boolean;
  muted: boolean;
  ttsEnabled: boolean;
  ttsSupported: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  assetReport: MemeAvailabilityReport | null;
  sessionMode?: 'local' | 'online';
  localSlot?: PlayerSlot | null;
  partnerConnected?: boolean;
  onToggleMute: () => void;
  onToggleTts: () => void;
  onListeningChange: (listening: boolean) => void;
  onSpeechReady?: (triggerId: number) => void;
  onSubmitTurn: (transcript: string, voiceInput: boolean, voiceAlternatives: string[]) => void;
  onRequestVerdict: () => void;
  onReset: () => void;
}

function getRoastForPlayer(roasts: PlayerRoast[], slot: PlayerSlot): string {
  return roasts.find((r) => r.player === slot)?.line ?? '';
}

export function Courtroom({
  room,
  turns,
  isBuffering,
  isJudgeSpeaking = false,
  isListening,
  activeReaction,
  reactionTriggerId,
  activeJudgeLine,
  usedFallbackLast,
  muted,
  ttsEnabled,
  ttsSupported,
  scriptMode,
  copy,
  assetReport,
  sessionMode = 'local',
  localSlot = null,
  partnerConnected = false,
  onToggleMute,
  onToggleTts,
  onListeningChange,
  onSpeechReady,
  onSubmitTurn,
  onRequestVerdict,
  onReset,
}: CourtroomProps) {
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [turnTimerEnabled, setTurnTimerEnabled] = useState(false);

  const p1Done = turns.some((t) => t.player === 'player1');
  const p2Done = turns.some((t) => t.player === 'player2');
  const canFinalize = turns.length >= 2;
  const canContinueDebate = turns.length < MAX_DEBATE_TURNS;
  const activeSlot: PlayerSlot = turns.length % 2 === 0 ? 'player1' : 'player2';
  const activeName = activeSlot === 'player1' ? room.player1Name : room.player2Name;
  const canSubmitTurn =
    canContinueDebate && (sessionMode === 'local' || localSlot === activeSlot);
  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  const progressStep = canContinueDebate ? turns.length + 1 : turns.length;
  const progressStages = [
    { label: copy.court.caseStage, done: true, active: false, ready: true },
    {
      label: copy.court.turnStage(room.player1Name),
      done: p1Done,
      active: canContinueDebate && activeSlot === 'player1',
      ready: p1Done,
    },
    {
      label: copy.court.turnStage(room.player2Name),
      done: p2Done,
      active: canContinueDebate && activeSlot === 'player2',
      ready: p2Done,
    },
    {
      label: copy.court.verdictStage,
      done: false,
      active: false,
      ready: canFinalize,
    },
  ];

  // Strict roast privacy: in 2-phone mode only show local player's roast; in 1-phone mode only show current turn speaker's roast.
  const visibleRoastSlot: PlayerSlot | null = latestTurn
    ? sessionMode === 'online' && localSlot
      ? localSlot
      : latestTurn.player
    : null;
  const visibleRoastName =
    visibleRoastSlot === 'player1' ? room.player1Name : room.player2Name;
  const visibleRoastLine =
    latestTurn && visibleRoastSlot
      ? getRoastForPlayer(latestTurn.judgeRoasts, visibleRoastSlot)
      : '';

  const handleCopyInvite = async () => {
    const inviteTarget =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?room=${room.joinCode}`
        : room.joinCode;
    try {
      await navigator.clipboard.writeText(inviteTarget);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      setCopiedInvite(false);
    }
  };

  const judgeStatusText = isBuffering
    ? copy.court.judgeBuffering
    : isJudgeSpeaking
      ? copy.court.judgeSpeaking
      : isListening
        ? copy.court.judgeListening
        : canFinalize
          ? copy.court.judgeVerdictPrep
          : latestTurn
            ? copy.court.judgeRoastDone
            : copy.court.judgeReady;

  return (
    <section className="w-full max-w-4xl mx-auto space-y-4">
      {/* Top Arcade HUD Strip */}
      <div className="rounded-2xl border-[3px] border-[#0b0410] bg-[#1e0d28] p-3 shadow-[4px_4px_0_#0b0410] flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-block rounded-md border border-[#0b0410] bg-[#ff2e88] px-2 py-0.5 text-[11px] font-extrabold uppercase text-[#120718]">
                {copy.court.caseBanner}
              </span>
              <span className="inline-block rounded-md border border-[#0b0410] bg-[#ffd21f] px-2 py-0.5 text-[11px] font-extrabold text-[#120718]">
                {copy.court.roundProgress(progressStep)}
              </span>
              {usedFallbackLast && (
                <span className="inline-block rounded-md border border-[#3a1d4c] bg-[#120718] px-2 py-0.5 text-[10px] font-bold text-[#c7b3d6]">
                  {copy.court.fallbackBadge}
                </span>
              )}
              {sessionMode === 'online' && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCopyInvite()}
                    className="inline-flex items-center gap-1 rounded-md border border-[#0b0410] bg-[#22e6ff] px-2 py-0.5 text-[11px] font-extrabold text-[#120718] cursor-pointer"
                  >
                    {copiedInvite ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>
                      {room.roomTag ? `${room.roomTag} · ` : ''}
                      {copy.court.roomCodeLabel}: {room.joinCode} ·{' '}
                      {copiedInvite ? copy.court.copiedRoomCode : copy.court.copyRoomCode}
                    </span>
                  </button>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                      partnerConnected
                        ? 'border-[#6fffb0]/60 bg-[#6fffb0]/15 text-[#8affc1]'
                        : 'border-[#ff9f1c]/50 bg-[#ff9f1c]/15 text-[#ffd89b]'
                    }`}
                  >
                    <Radio className="w-3 h-3" />
                    {partnerConnected ? copy.court.partnerLive : copy.court.partnerWaiting}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1.5 text-sm sm:text-base font-extrabold text-[#fff6e5] leading-snug break-words">
              {room.caseText}
            </h2>
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`min-h-[38px] min-w-[38px] rounded-xl border-2 border-[#0b0410] px-2 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer shadow-[2px_2px_0_#0b0410] active:translate-y-0.5 active:shadow-none ${
                muted ? 'bg-[#3a1d4c] text-[#d4c2e2]' : 'bg-[#ffd21f] text-[#120718]'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden md:inline">
                {muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              </span>
            </button>

            {ttsSupported && (
              <button
                type="button"
                onClick={onToggleTts}
                title={ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
                className={`min-h-[38px] rounded-xl border-2 border-[#0b0410] px-2 text-[11px] font-extrabold cursor-pointer shadow-[2px_2px_0_#0b0410] active:translate-y-0.5 active:shadow-none ${
                  ttsEnabled ? 'bg-[#22e6ff] text-[#120718]' : 'bg-[#120718] text-[#b9a2ca]'
                }`}
              >
                {ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              title={copy.court.resetGame}
              className="min-h-[38px] min-w-[38px] rounded-xl border-2 border-[#0b0410] bg-[#2c143a] px-2 text-[#fff6e5] flex items-center justify-center hover:bg-[#3c1c4e] cursor-pointer shadow-[2px_2px_0_#0b0410] active:translate-y-0.5 active:shadow-none"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            aria-pressed={turnTimerEnabled}
            onClick={() => setTurnTimerEnabled((enabled) => !enabled)}
            className={`rounded-lg border border-[#0b0410] px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
              turnTimerEnabled
                ? 'bg-[#ffd21f] text-[#120718]'
                : 'bg-[#120718] text-[#c7b3d6]'
            }`}
          >
            {copy.court.turnTimerLabel}: {turnTimerEnabled ? copy.court.turnTimerOn : copy.court.turnTimerOff}
          </button>
        </div>

        {/* Named progress stages keep the active turn and final step clear. */}
        <ol
          aria-label={copy.court.progressLabel}
          className="grid grid-cols-4 gap-1.5"
        >
          {progressStages.map((stage, index) => (
            <li
              key={`${index}-${stage.label}`}
              aria-current={stage.active ? 'step' : undefined}
              className="min-w-0 space-y-1"
            >
              <div
                className={`h-2 rounded-full border border-[#0b0410] ${
                  stage.active
                    ? index === 1
                      ? 'bg-[#ff2e88] animate-pulse'
                      : index === 2
                        ? 'bg-[#22e6ff] animate-pulse'
                        : 'bg-[#ffd21f] animate-pulse'
                    : stage.done
                      ? index === 1
                        ? 'bg-[#ff2e88]'
                        : index === 2
                          ? 'bg-[#22e6ff]'
                          : 'bg-[#ffd21f]'
                      : stage.ready
                        ? 'bg-[#ffd21f]/70'
                        : 'bg-[#120718]'
                }`}
              />
              <span
                className={`block truncate text-[9px] sm:text-[10px] font-bold ${
                  stage.active || stage.ready ? 'text-[#fff6e5]' : 'text-[#987fa9]'
                }`}
                title={stage.label}
              >
                {stage.label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Courtroom Arena: Left Fighter / Center Judge / Right Fighter */}
      <div className="grid grid-cols-2 lg:grid-cols-[1fr_1.45fr_1fr] gap-3 items-stretch">
        {/* Player 1 Card */}
        <div
          className={`rounded-2xl border-[3px] p-3 flex flex-col justify-between transition shadow-[4px_4px_0_#0b0410] ${
            canContinueDebate && activeSlot === 'player1'
              ? 'border-[#ff2e88] bg-[#2f1034] ring-2 ring-[#ff2e88]/40'
              : 'border-[#0b0410] bg-[#1e0d28]'
          }`}
        >
          <div className="flex items-start justify-between gap-1.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#0b0410] bg-[#ff2e88] text-[#120718] font-display text-lg font-extrabold shrink-0">
              {room.player1Name.slice(0, 1).toUpperCase()}
            </span>
            {canContinueDebate && activeSlot === 'player1' ? (
              <span className="inline-block rounded-md bg-[#ff2e88] px-1.5 py-0.5 text-[10px] font-extrabold text-[#120718] uppercase">
                {copy.court.activeSpeaker}
              </span>
            ) : p1Done ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#22e6ff]/15 border border-[#22e6ff]/50 px-1.5 py-0.5 text-[10px] font-bold text-[#7df1ff]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded-md bg-[#120718] border border-[#3a1d4c] px-1.5 py-0.5 text-[10px] font-bold text-[#b9a2ca]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>
          <div className="mt-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff70ae]">
              Player 1{localSlot === 'player1' ? ' (You)' : ''}
            </p>
            <p className="font-display text-lg font-extrabold text-[#fff6e5] truncate">
              {room.player1Name}
            </p>
          </div>
        </div>

        {/* Center Judge Bench + Live Meme Reaction */}
        <div className="col-span-2 lg:col-span-1 order-3 lg:order-2 space-y-2.5">
          <div className="rounded-2xl border-[3px] border-[#0b0410] bg-gradient-to-b from-[#331746] to-[#1e0d28] p-3 text-center shadow-[4px_4px_0_#0b0410]">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border-2 border-[#0b0410] bg-[#ffd21f] text-[#120718] shadow-[2px_2px_0_#0b0410] mb-1.5">
              {isBuffering ? (
                <Scale className="w-6 h-6 animate-bounce" />
              ) : isJudgeSpeaking ? (
                <Volume2 className="w-6 h-6 animate-pulse" />
              ) : (
                <Gavel className="w-6 h-6" />
              )}
            </div>
            <p className="font-display text-base font-extrabold text-[#ffd21f]">
              {copy.court.judgeName}
            </p>
            <p className="text-xs font-bold text-[#f2e4fc] mt-0.5">{judgeStatusText}</p>
          </div>

          <MemeOverlay
            reactionKey={activeReaction}
            triggerId={reactionTriggerId}
            muted={muted}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            isJudgeSpeaking={isJudgeSpeaking}
            judgeLine={activeJudgeLine}
            compact
            onSpeechReady={onSpeechReady}
          />
        </div>

        {/* Player 2 Card */}
        <div
          className={`order-2 lg:order-3 rounded-2xl border-[3px] p-3 flex flex-col justify-between transition shadow-[4px_4px_0_#0b0410] ${
            canContinueDebate && activeSlot === 'player2'
              ? 'border-[#22e6ff] bg-[#10263a] ring-2 ring-[#22e6ff]/40'
              : 'border-[#0b0410] bg-[#1e0d28]'
          }`}
        >
          <div className="flex items-start justify-between gap-1.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#0b0410] bg-[#22e6ff] text-[#120718] font-display text-lg font-extrabold shrink-0">
              {room.player2Name.slice(0, 1).toUpperCase()}
            </span>
            {canContinueDebate && activeSlot === 'player2' ? (
              <span className="inline-block rounded-md bg-[#22e6ff] px-1.5 py-0.5 text-[10px] font-extrabold text-[#120718] uppercase">
                {copy.court.activeSpeaker}
              </span>
            ) : p2Done ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#22e6ff]/15 border border-[#22e6ff]/50 px-1.5 py-0.5 text-[10px] font-bold text-[#7df1ff]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded-md bg-[#120718] border border-[#3a1d4c] px-1.5 py-0.5 text-[10px] font-bold text-[#b9a2ca]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>
          <div className="mt-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5ceeff]">
              Player 2{localSlot === 'player2' ? ' (You)' : ''}
            </p>
            <p className="font-display text-lg font-extrabold text-[#fff6e5] truncate">
              {room.player2Name}
            </p>
          </div>
        </div>
      </div>

      {/* Private Roast Card (NEVER reveals the other player's roast) + Judge Handoff Question */}
      {latestTurn && !isBuffering && (
        <div className="space-y-3">
          {visibleRoastLine && (
            <div
              className={`rounded-3xl border-[3px] p-3.5 sm:p-4 shadow-[5px_5px_0_#0b0410] space-y-2 ${
                visibleRoastSlot === 'player1'
                  ? 'border-[#ff2e88] bg-[#2a1030]'
                  : 'border-[#22e6ff] bg-[#102436]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#ffd21f]" />
                  <h3 className="font-display text-base font-extrabold text-[#ffd21f]">
                    {copy.court.privateRoastTitle(visibleRoastName)}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#3a1d4c] bg-[#120718] px-2 py-0.5 text-[10px] font-bold text-[#d4c2e2]">
                  <Lock className="w-3 h-3 text-[#ffd21f]" />
                  <span>{copy.court.privateRoastBadge}</span>
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#fff6e5] leading-relaxed">
                {visibleRoastLine}
              </p>
            </div>
          )}

          {latestTurn.handoffPrompt && canContinueDebate && (
            <div className="rounded-2xl border-2 border-[#ffd21f] bg-[#231030] p-3.5 shadow-[4px_4px_0_#0b0410] flex items-start gap-2.5">
              <div className="rounded-xl border-2 border-[#0b0410] bg-[#ffd21f] p-2 text-[#120718] shrink-0">
                <MessageCircleQuestion className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#ffd21f]">
                  {copy.court.handoffBannerTitle}
                </p>
                <p className="text-sm font-bold text-[#fff6e5] leading-snug mt-0.5">
                  “{latestTurn.handoffPrompt}”
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active Speaker Turn Input OR Waiting Card */}
      {canContinueDebate ? (
        canSubmitTurn ? (
          <TurnInput
            playerSlot={activeSlot}
            playerName={activeName}
            turnNumber={turns.length + 1}
            timedMode={turnTimerEnabled}
            isSubmitting={isBuffering}
            scriptMode={scriptMode}
            copy={copy}
            onSubmit={onSubmitTurn}
            onListeningChange={onListeningChange}
          />
        ) : (
          <div className="rounded-3xl border-[3px] border-[#3a1d4c] bg-[#1e0d28] p-5 shadow-[5px_5px_0_#0b0410] text-center space-y-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl border-2 border-[#0b0410] bg-[#2c143a] text-[#ffd21f]">
              <Hourglass className="w-5 h-5 animate-pulse" />
            </div>
            <p className="text-sm sm:text-base font-extrabold text-[#fff6e5]">
              {copy.court.waitingForOpponentTurn(activeName)}
            </p>
          </div>
        )
      ) : (
        <div className="rounded-2xl border-2 border-[#ff2e88] bg-[#2a1030] p-3.5 text-center">
          <p className="text-sm font-extrabold text-[#ffd21f]">{copy.court.maxTurnsReached}</p>
        </div>
      )}

      {/* Both Players Can Finalize Winner & Gharelu Saza Once Both Spoke */}
      {canFinalize && (
        <div className="rounded-3xl border-[3px] border-[#ffd21f] bg-[#2a1238] p-4 shadow-[5px_5px_0_#0b0410] text-center space-y-2.5">
          <p className="text-xs sm:text-sm font-bold text-[#f2e4fc]">
            {canContinueDebate ? copy.court.continueHint : copy.court.judgeVerdictPrep}
          </p>
          <button
            type="button"
            disabled={isBuffering}
            onClick={onRequestVerdict}
            className="w-full min-h-[54px] rounded-2xl border-[3px] border-[#0b0410] bg-gradient-to-r from-[#ffd21f] via-[#ff7b00] to-[#ff2e88] px-6 py-3 text-base sm:text-lg font-display font-extrabold text-[#120718] shadow-[5px_5px_0_#0b0410] hover:brightness-105 active:translate-y-1 active:shadow-[1px_1px_0_#0b0410] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Gavel className="w-5 h-5" />
            <span>{isBuffering ? copy.court.submitting : copy.court.verdictTrigger}</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Transcript Timeline (Statements only — keeps private roasts hidden) */}
      {turns.length > 0 && (
        <div className="rounded-2xl border-2 border-[#0b0410] bg-[#180a21] p-3.5 shadow-[3px_3px_0_#0b0410] space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#c7b3d6]">
            <MessageSquareQuote className="w-4 h-4 text-[#ffd21f]" />
            <span>{copy.court.timelineTitle}</span>
          </div>
          <div className="space-y-2">
            {turns.map((turn, idx) => {
              const isP1Turn = turn.player === 'player1';
              const speakerName = isP1Turn ? room.player1Name : room.player2Name;
              return (
                <div
                  key={`${turn.player}-${turn.submittedAt}-${idx}`}
                  className={`rounded-xl border-2 border-[#0b0410] p-2.5 ${
                    isP1Turn ? 'bg-[#2a1030]' : 'bg-[#102436]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-extrabold ${
                        isP1Turn ? 'text-[#ff70ae]' : 'text-[#5ceeff]'
                      }`}
                    >
                      #{idx + 1} · {speakerName} {copy.court.statementLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] rounded bg-[#120718] px-1.5 py-0.5 text-[#ffd21f] border border-[#3a1d4c]">
                      <Mic className="w-2.5 h-2.5" />
                      <code>{turn.reactionKey}</code>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#fff6e5] font-medium">
                    “{turn.transcript}”
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
