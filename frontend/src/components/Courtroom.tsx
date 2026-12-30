import { useState } from 'react';
import {
  Gavel,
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
  Flame,
} from 'lucide-react';
import type {
  JudgeSource,
  PlayerRoast,
  PlayerSlot,
  ReactionKey,
  Room,
  SamosaAward,
  SlapEventPayload,
  Turn,
} from '../../../shared/types';
import {
  SAMOSA_TO_CHAI,
  SLAP_COST_CHAI,
  splitSnacks,
} from '../../../shared/types';
import { ChaiIcon, SamosaIcon } from './SnackIcons';
import { DEFAULT_P1_AVATAR, DEFAULT_P2_AVATAR } from '../../../shared/avatars';
import { getJudgePersona } from '../../../shared/judges';
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { JudgeAvatarArt, PlayerAvatarArt } from './CourtAvatars';
import { MemeOverlay } from './MemeOverlay';
import { TurnInput } from './TurnInput';
import { JudgeStatusLight } from './JudgeStatusLight';

const MAX_DEBATE_TURNS = 8;

interface CourtroomProps {
  room: Room;
  turns: Turn[];
  isBuffering: boolean;
  isJudgeSpeaking?: boolean;
  isListening: boolean;
  activeReaction: ReactionKey;
  reactionTriggerId: number;
  activeJudgeLine: string;
  judgeSource: JudgeSource | null;
  muted: boolean;
  ttsEnabled: boolean;
  ttsSupported: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  assetReport: MemeAvailabilityReport | null;
  sessionMode?: 'local' | 'online';
  localSlot?: PlayerSlot | null;
  partnerConnected?: boolean;
  deferMemeAutoPlay?: boolean;
  memePlaySignal?: number;
  samosas?: Record<PlayerSlot, number>;
  lastSamosaAward?: { player: PlayerSlot; amount: SamosaAward; at: string } | null;
  slapAlert?: SlapEventPayload | null;
  onToggleMute: () => void;
  onToggleTts: () => void;
  onListeningChange: (listening: boolean) => void;
  onSpeechReady?: (triggerId: number) => void;
  onReplayJudgeSpeech?: () => void;
  onSubmitTurn: (transcript: string, voiceInput: boolean, voiceAlternatives: string[]) => void;
  onSlapOpponent?: (attacker: PlayerSlot) => void;
  onRequestVerdict: () => void;
  onReset: () => void;
}

function SnackAwardBadge({ amount }: { amount: SamosaAward }) {
  if (amount >= SAMOSA_TO_CHAI) {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-[#FFD84D]/20 border border-[#FFD84D]/60 px-1.5 py-0.5 font-mono-label text-[9px] font-black text-[#FFD84D]">
        +1 <SamosaIcon className="w-3.5 h-3.5" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-[#C26D2D]/25 border border-[#F59E0B]/50 px-1.5 py-0.5 font-mono-label text-[9px] font-black text-[#FDE68A]">
      +{amount} <ChaiIcon className="w-3.5 h-3.5" />
    </span>
  );
}

function getRoastForPlayer(roasts: PlayerRoast[], slot: PlayerSlot): string {
  return roasts.find((r) => r.player === slot)?.line ?? '';
}

function getKaleshHeatLevel(turnsCount: number, isBuffering: boolean, mode: ScriptMode) {
  if (isBuffering) {
    return {
      pct: Math.min(100, Math.max(30, turnsCount * 16 + 24)),
      label: mode === 'devanagari' ? 'जज सोच रहे हैं...' : 'DELIBERATING',
    };
  }
  if (turnsCount === 0) {
    return {
      pct: 18,
      label: mode === 'devanagari' ? 'शुरुआत' : 'WARMING UP',
    };
  }
  if (turnsCount === 1) {
    return {
      pct: 42,
      label: mode === 'devanagari' ? 'तीखी बहस' : 'SPICY BEEF',
    };
  }
  if (turnsCount < 4) {
    return {
      pct: 72,
      label: mode === 'devanagari' ? 'फुल कलेश' : 'HEATED DRAMA',
    };
  }
  return {
    pct: 100,
    label: mode === 'devanagari' ? 'महा-कलेश!' : 'PURE CHAOS',
  };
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
  judgeSource,
  muted,
  ttsEnabled,
  ttsSupported,
  scriptMode,
  copy,
  assetReport,
  sessionMode = 'local',
  localSlot = null,
  partnerConnected = false,
  deferMemeAutoPlay = false,
  memePlaySignal = 0,
  samosas = { player1: 0, player2: 0 },
  lastSamosaAward = null,
  slapAlert = null,
  onToggleMute,
  onToggleTts,
  onListeningChange,
  onSpeechReady,
  onReplayJudgeSpeech,
  onSubmitTurn,
  onSlapOpponent,
  onRequestVerdict,
  onReset,
}: CourtroomProps) {
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [turnTimerEnabled, setTurnTimerEnabled] = useState(false);

  const p1TurnsCount = turns.filter((t) => t.player === 'player1').length;
  const p2TurnsCount = turns.filter((t) => t.player === 'player2').length;
  const p1Done = p1TurnsCount > 0;
  const p2Done = p2TurnsCount > 0;
  const canFinalize = turns.length >= 2;
  const canContinueDebate = turns.length < MAX_DEBATE_TURNS;
  const activeSlot: PlayerSlot = room.currentTurn;
  const p1Snacks = splitSnacks(samosas.player1);
  const p2Snacks = splitSnacks(samosas.player2);
  const canP1Slap =
    Boolean(onSlapOpponent) &&
    canContinueDebate &&
    !isBuffering &&
    samosas.player1 >= SLAP_COST_CHAI &&
    activeSlot === 'player2' &&
    (sessionMode === 'local' || localSlot === 'player1');
  const canP2Slap =
    Boolean(onSlapOpponent) &&
    canContinueDebate &&
    !isBuffering &&
    samosas.player2 >= SLAP_COST_CHAI &&
    activeSlot === 'player1' &&
    (sessionMode === 'local' || localSlot === 'player2');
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

  const heat = getKaleshHeatLevel(turns.length, isBuffering, scriptMode);
  const judgePersona = getJudgePersona(room.judgeId);
  const judgeDisplayName =
    scriptMode === 'devanagari' ? judgePersona.nameHi : judgePersona.nameRoman;
  const judgeBadge =
    scriptMode === 'devanagari'
      ? judgePersona.archetypeBadgeHi
      : judgePersona.archetypeBadgeRoman;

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
    ? copy.court.judgeBufferingNamed(judgeDisplayName)
    : isJudgeSpeaking
      ? copy.court.judgeSpeakingNamed(judgeDisplayName)
      : isListening
        ? copy.court.judgeListening
        : canFinalize
          ? copy.court.judgeVerdictPrep
          : latestTurn
            ? copy.court.judgeRoastDone
            : copy.court.judgeReady;

  return (
    <section className="w-full space-y-5">
      {/* Top Trial Docket HUD */}
      <div className="rounded-xl border border-white/15 bg-[#141119] p-3.5 sm:p-4 shadow-[6px_6px_0_#0A080D] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1C1721] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#F8F5F0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF3F91] animate-pulse" />
                <span>TRIAL LIVE</span>
              </span>
              <span className="inline-block rounded border border-[#0A080D] bg-[#FF3F91] px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#0A080D]">
                {copy.court.caseBanner}
              </span>
              <span className="inline-block rounded border border-[#0A080D] bg-[#FFD84D] px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#0A080D]">
                {copy.court.roundProgress(progressStep)} / {MAX_DEBATE_TURNS}
              </span>
              <JudgeStatusLight source={judgeSource} />
              {sessionMode === 'online' && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCopyInvite()}
                    className="inline-flex items-center gap-1 rounded border border-[#0A080D] bg-[#22E6FF] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#0A080D] cursor-pointer"
                  >
                    {copiedInvite ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>
                      {room.roomTag ? `${room.roomTag} · ` : ''}
                      {copy.court.roomCodeLabel}: {room.joinCode} ·{' '}
                      {copiedInvite ? copy.court.copiedRoomCode : copy.court.copyRoomCode}
                    </span>
                  </button>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase ${
                      partnerConnected
                        ? 'border-[#6fffb0]/50 bg-[#6fffb0]/15 text-[#8affc1]'
                        : 'border-[#FFD84D]/50 bg-[#FFD84D]/10 text-[#FFD84D]'
                    }`}
                  >
                    <Radio className="w-3 h-3" />
                    {partnerConnected ? copy.court.partnerLive : copy.court.partnerWaiting}
                  </span>
                </>
              )}
            </div>

            <h2 className="font-editorial text-base sm:text-xl font-bold text-[#F8F5F0] leading-snug break-words">
              “{room.caseText}”
            </h2>
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-2 shrink-0 self-start">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`min-h-[36px] min-w-[36px] rounded-md border-2 border-[#0A080D] px-2.5 flex items-center justify-center gap-1.5 font-mono-label text-[11px] font-bold uppercase cursor-pointer shadow-[2px_2px_0_#0A080D] active:translate-y-0.5 active:shadow-none ${
                muted
                  ? 'bg-[#1C1721] text-[#AAA2B0] border-white/15'
                  : 'bg-[#FFD84D] text-[#0A080D]'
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
                className={`min-h-[36px] rounded-md border-2 border-[#0A080D] px-2.5 font-mono-label text-[11px] font-bold uppercase cursor-pointer shadow-[2px_2px_0_#0A080D] active:translate-y-0.5 active:shadow-none ${
                  ttsEnabled
                    ? 'bg-[#22E6FF] text-[#0A080D]'
                    : 'bg-[#1C1721] text-[#AAA2B0] border-white/15'
                }`}
              >
                {ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              title={copy.court.resetGame}
              className="min-h-[36px] min-w-[36px] rounded-md border border-white/20 bg-[#1C1721] px-2.5 text-[#F8F5F0] flex items-center justify-center gap-1.5 hover:border-[#FF3F91] hover:text-[#FF3F91] cursor-pointer shadow-[2px_2px_0_#0A080D] active:translate-y-0.5 active:shadow-none"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline font-mono-label text-[10px] font-bold uppercase">
                {copy.court.resetGame}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
          {/* Kalesh Heat Gauge */}
          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-[#0A080D] px-2.5 py-1">
            <Flame className="w-3.5 h-3.5 text-[#FF3F91] shrink-0" />
            <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#AAA2B0]">
              {scriptMode === 'devanagari' ? 'कलेश:' : 'DRAMA:'}
            </span>
            <div className="w-20 h-2 rounded-full bg-[#1C1721] overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#FFD84D] to-[#FF3F91] transition-all duration-500"
                style={{ width: `${heat.pct}%` }}
              />
            </div>
            <span className="font-mono-label text-[10px] font-bold uppercase text-[#FFD84D]">
              {heat.label}
            </span>
          </div>

          <button
            type="button"
            aria-pressed={turnTimerEnabled}
            onClick={() => setTurnTimerEnabled((enabled) => !enabled)}
            className={`rounded-md border border-[#0A080D] px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase cursor-pointer shadow-[2px_2px_0_#0A080D] transition ${
              turnTimerEnabled
                ? 'bg-[#FFD84D] text-[#0A080D]'
                : 'bg-[#1C1721] text-[#AAA2B0] border-white/15 hover:text-[#F8F5F0]'
            }`}
          >
            {copy.court.turnTimerLabel}: {turnTimerEnabled ? copy.court.turnTimerOn : copy.court.turnTimerOff}
          </button>
        </div>

        {/* Named progress stages keep the active turn and final step clear. */}
        <ol
          aria-label={copy.court.progressLabel}
          className="grid grid-cols-4 gap-2"
        >
          {progressStages.map((stage, index) => (
            <li
              key={`${index}-${stage.label}`}
              aria-current={stage.active ? 'step' : undefined}
              className="min-w-0 space-y-1"
            >
              <div
                className={`h-2 rounded-sm border border-[#0A080D] ${
                  stage.active
                    ? index === 1
                      ? 'bg-[#FF3F91] animate-pulse'
                      : index === 2
                        ? 'bg-[#22E6FF] animate-pulse'
                        : 'bg-[#FFD84D] animate-pulse'
                    : stage.done
                      ? index === 1
                        ? 'bg-[#FF3F91]'
                        : index === 2
                          ? 'bg-[#22E6FF]'
                          : 'bg-[#FFD84D]'
                      : stage.ready
                        ? 'bg-[#FFD84D]/70'
                        : 'bg-[#0A080D]'
                }`}
              />
              <span
                className={`block truncate font-mono-label text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
                  stage.active || stage.ready ? 'text-[#F8F5F0]' : 'text-[#AAA2B0]'
                }`}
                title={stage.label}
              >
                {stage.label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Courtroom Trial Stage: Left Litigant / Center Judge Bench / Right Litigant */}
      <div className="grid grid-cols-2 lg:grid-cols-[0.9fr_1.45fr_0.9fr] gap-4 items-stretch">
        {/* Player 1 Card (Plaintiff) */}
        <div
          className={`rounded-xl border-2 p-3.5 flex flex-col justify-between transition-all shadow-[5px_5px_0_#0A080D] ${
            slapAlert?.victim === 'player1'
              ? 'border-[#EF4444] bg-[#241118] anim-slap-shake'
              : canContinueDebate && activeSlot === 'player1'
                ? 'border-[#FF3F91] bg-[#1C1721] shadow-[5px_5px_0_#FF3F91] -translate-y-0.5'
                : 'border-white/15 bg-[#141119]'
          }`}
        >
          <div className="flex items-start justify-between gap-1.5 flex-wrap">
            <PlayerAvatarArt
              avatarId={room.player1Avatar ?? DEFAULT_P1_AVATAR}
              className="w-24 h-[68px] shadow-[2px_2px_0_#0A080D]"
            />
            {slapAlert?.victim === 'player1' ? (
              <span className="inline-block rounded bg-[#DC2626] px-2 py-0.5 font-mono-label text-[10px] font-extrabold text-white uppercase -rotate-2">
                {scriptMode === 'devanagari' ? 'बेहोश · स्किप' : 'K.O. · SKIPPED'}
              </span>
            ) : canContinueDebate && activeSlot === 'player1' ? (
              <span className="inline-block rounded bg-[#FF3F91] px-2 py-0.5 font-mono-label text-[10px] font-extrabold text-[#0A080D] uppercase -rotate-2">
                {copy.court.activeSpeaker}
              </span>
            ) : p1Done ? (
              <span className="inline-flex items-center gap-1 rounded bg-[#FF3F91]/15 border border-[#FF3F91]/40 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#ffb0d0]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded bg-[#0A080D] border border-white/10 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#AAA2B0]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <div className="space-y-0.5">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#FF3F91]">
                PLAINTIFF · P1{localSlot === 'player1' ? ' (YOU)' : ''}
              </p>
              <p className="font-editorial text-xl font-extrabold text-[#F8F5F0] truncate">
                {room.player1Name}
              </p>
              <p className="font-mono-label text-[10px] text-[#AAA2B0]">
                {p1TurnsCount} {p1TurnsCount === 1 ? 'statement' : 'statements'} filed
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0A080D] px-2.5 py-2 space-y-1.5">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="inline-flex items-center gap-2 font-mono-label text-[11px] font-extrabold">
                  <span className="inline-flex items-center gap-1 text-[#FFD84D]" title="Samosas (1 samosa = 5 chai)">
                    <SamosaIcon className="w-4 h-4" />
                    <span>{p1Snacks.samosas}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FDE68A]" title="Chai">
                    <ChaiIcon className="w-4 h-4" />
                    <span>{p1Snacks.chai}</span>
                  </span>
                </div>
                {lastSamosaAward?.player === 'player1' && (
                  <SnackAwardBadge amount={lastSamosaAward.amount} />
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1C1721] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    samosas.player1 >= SLAP_COST_CHAI ? 'bg-[#EF4444]' : 'bg-[#FFD84D]'
                  }`}
                  style={{
                    width: `${Math.min(100, (samosas.player1 / SLAP_COST_CHAI) * 100)}%`,
                  }}
                />
              </div>
              <p className="font-mono-label text-[9px] text-[#AAA2B0]">
                1 samosa = {SAMOSA_TO_CHAI} chai · Slap: 1 <SamosaIcon className="w-3 h-3" /> + 3 <ChaiIcon className="w-3 h-3" />
              </p>
              {canP1Slap && (
                <button
                  type="button"
                  onClick={() => onSlapOpponent?.('player1')}
                  className="w-full inline-flex items-center justify-center gap-1 flex-wrap rounded border-2 border-[#0A080D] bg-[#DC2626] px-2 py-1.5 font-mono-label text-[10px] font-black uppercase text-white shadow-[2px_2px_0_#0A080D] hover:bg-[#EF4444] active:translate-y-px cursor-pointer"
                >
                  <span>👋 SLAP {room.player2Name} (-1</span>
                  <SamosaIcon className="w-3.5 h-3.5" />
                  <span>3</span>
                  <ChaiIcon className="w-3.5 h-3.5" />
                  <span>)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Center Judge Bench + Live Reaction Monitor */}
        <div className="col-span-2 lg:col-span-1 order-3 lg:order-2 space-y-3">
          <div className="relative rounded-xl border-2 border-[#FFD84D]/80 bg-[#141119] p-3.5 shadow-[6px_6px_0_#0A080D] overflow-hidden">
            <div className="flex items-center gap-3.5">
              <div className="relative rounded-xl border-2 border-[#0A080D] bg-[#1C1721] overflow-hidden shrink-0 shadow-[3px_3px_0_#FF3F91]">
                <JudgeAvatarArt
                  judgeId={room.judgeId}
                  className={`w-24 h-20 sm:w-24 sm:h-24 transition-transform duration-300 ${
                    isBuffering ? 'scale-105' : ''
                  }`}
                />

                {isBuffering && (
                  <div className="absolute inset-0 bg-[#0A080D]/45 flex items-center justify-center">
                    <Gavel className="w-6 h-6 text-[#FFD84D] animate-bounce" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-block rounded bg-[#FFD84D] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#0A080D]">
                      {judgeDisplayName}
                    </span>
                    <span className="font-mono-label text-[9px] uppercase tracking-wider text-[#AAA2B0]">
                      {judgeBadge}
                    </span>
                  </div>

                  {isJudgeSpeaking && (
                    <span className="inline-flex items-center gap-1 font-mono-label text-[10px] font-bold uppercase text-[#22E6FF]">
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-full bg-[#22E6FF] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                        <span className="w-0.5 h-full bg-[#FFD84D] anim-eq-bar" style={{ animationDelay: '160ms' }} />
                        <span className="w-0.5 h-full bg-[#FF3F91] anim-eq-bar" style={{ animationDelay: '320ms' }} />
                      </span>
                      <span>SPEAKING</span>
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#F8F5F0] leading-snug">
                  {judgeStatusText}
                </p>

                {!isBuffering && ttsEnabled && !muted && onReplayJudgeSpeech && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={onReplayJudgeSpeech}
                      className="inline-flex items-center gap-1 rounded border border-[#22E6FF]/50 bg-[#0A080D] px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#22E6FF] hover:border-[#FFD84D] hover:text-[#FFD84D] transition cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{copy.court.replayJudgeVoice}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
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
            deferAutoPlay={deferMemeAutoPlay}
            playSignal={memePlaySignal}
            onSpeechReady={onSpeechReady}
          />
        </div>

        {/* Player 2 Card (Defendant) */}
        <div
          className={`order-2 lg:order-3 rounded-xl border-2 p-3.5 flex flex-col justify-between transition-all shadow-[5px_5px_0_#0A080D] ${
            slapAlert?.victim === 'player2'
              ? 'border-[#EF4444] bg-[#241118] anim-slap-shake'
              : canContinueDebate && activeSlot === 'player2'
                ? 'border-[#22E6FF] bg-[#1C1721] shadow-[5px_5px_0_#22E6FF] -translate-y-0.5'
                : 'border-white/15 bg-[#141119]'
          }`}
        >
          <div className="flex items-start justify-between gap-1.5 flex-wrap">
            <PlayerAvatarArt
              avatarId={room.player2Avatar ?? DEFAULT_P2_AVATAR}
              className="w-24 h-[68px] shadow-[2px_2px_0_#0A080D]"
            />
            {slapAlert?.victim === 'player2' ? (
              <span className="inline-block rounded bg-[#DC2626] px-2 py-0.5 font-mono-label text-[10px] font-extrabold text-white uppercase -rotate-2">
                {scriptMode === 'devanagari' ? 'बेहोश · स्किप' : 'K.O. · SKIPPED'}
              </span>
            ) : canContinueDebate && activeSlot === 'player2' ? (
              <span className="inline-block rounded bg-[#22E6FF] px-2 py-0.5 font-mono-label text-[10px] font-extrabold text-[#0A080D] uppercase -rotate-2">
                {copy.court.activeSpeaker}
              </span>
            ) : p2Done ? (
              <span className="inline-flex items-center gap-1 rounded bg-[#22E6FF]/15 border border-[#22E6FF]/40 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#8beeff]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded bg-[#0A080D] border border-white/10 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#AAA2B0]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <div className="space-y-0.5">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#22E6FF]">
                DEFENDANT · P2{localSlot === 'player2' ? ' (YOU)' : ''}
              </p>
              <p className="font-editorial text-xl font-extrabold text-[#F8F5F0] truncate">
                {room.player2Name}
              </p>
              <p className="font-mono-label text-[10px] text-[#AAA2B0]">
                {p2TurnsCount} {p2TurnsCount === 1 ? 'statement' : 'statements'} filed
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0A080D] px-2.5 py-2 space-y-1.5">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="inline-flex items-center gap-2 font-mono-label text-[11px] font-extrabold">
                  <span className="inline-flex items-center gap-1 text-[#FFD84D]" title="Samosas (1 samosa = 5 chai)">
                    <SamosaIcon className="w-4 h-4" />
                    <span>{p2Snacks.samosas}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FDE68A]" title="Chai">
                    <ChaiIcon className="w-4 h-4" />
                    <span>{p2Snacks.chai}</span>
                  </span>
                </div>
                {lastSamosaAward?.player === 'player2' && (
                  <SnackAwardBadge amount={lastSamosaAward.amount} />
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1C1721] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    samosas.player2 >= SLAP_COST_CHAI ? 'bg-[#EF4444]' : 'bg-[#FFD84D]'
                  }`}
                  style={{
                    width: `${Math.min(100, (samosas.player2 / SLAP_COST_CHAI) * 100)}%`,
                  }}
                />
              </div>
              <p className="font-mono-label text-[9px] text-[#AAA2B0]">
                1 samosa = {SAMOSA_TO_CHAI} chai · Slap: 1 <SamosaIcon className="w-3 h-3" /> + 3 <ChaiIcon className="w-3 h-3" />
              </p>
              {canP2Slap && (
                <button
                  type="button"
                  onClick={() => onSlapOpponent?.('player2')}
                  className="w-full inline-flex items-center justify-center gap-1 flex-wrap rounded border-2 border-[#0A080D] bg-[#DC2626] px-2 py-1.5 font-mono-label text-[10px] font-black uppercase text-white shadow-[2px_2px_0_#0A080D] hover:bg-[#EF4444] active:translate-y-px cursor-pointer"
                >
                  <span>👋 SLAP {room.player1Name} (-1</span>
                  <SamosaIcon className="w-3.5 h-3.5" />
                  <span>3</span>
                  <ChaiIcon className="w-3.5 h-3.5" />
                  <span>)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {slapAlert && (
        <div className="rounded-xl border-2 border-[#0A080D] bg-[#DC2626] px-4 py-3 text-center text-white shadow-[5px_5px_0_#FFD84D]">
          <p className="font-editorial text-sm sm:text-base font-black uppercase tracking-wide">
            {scriptMode === 'devanagari'
              ? `थप्पड़! ${slapAlert.attacker === 'player1' ? room.player1Name : room.player2Name} ने 1 समोसा + 3 चाय खर्च करके ${slapAlert.victim === 'player1' ? room.player1Name : room.player2Name} को बेहोश कर दिया — बारी स्किप!`
              : `SLAP! ${slapAlert.attacker === 'player1' ? room.player1Name : room.player2Name} spent 1 samosa + 3 chai to knock ${slapAlert.victim === 'player1' ? room.player1Name : room.player2Name} unconscious — turn skipped!`}
          </p>
        </div>
      )}

      {/* Private Roast Confidential Memo + Torn-Paper Judge Handoff Question */}
      {latestTurn && !isBuffering && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {visibleRoastLine && (
            <div
              className={`rounded-xl border-2 p-4 shadow-[5px_5px_0_#0A080D] space-y-2 ${
                visibleRoastSlot === 'player1'
                  ? 'border-[#FF3F91] bg-[#1C1721]'
                  : 'border-[#22E6FF] bg-[#1C1721]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FFD84D]" />
                  <h3 className="font-editorial text-sm sm:text-base font-extrabold uppercase tracking-tight text-[#FFD84D]">
                    {copy.court.privateRoastTitle(visibleRoastName)}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-[#C82333]/60 bg-[#C82333]/15 px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#ffb0d0]">
                  <Lock className="w-3 h-3 text-[#FF3F91]" />
                  <span>{copy.court.privateRoastBadge}</span>
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#F8F5F0] leading-relaxed">
                {visibleRoastLine}
              </p>
            </div>
          )}

          {latestTurn.handoffPrompt && canContinueDebate && (
            <div className="relative paper-card border-2 border-[#0A080D] p-4 shadow-[5px_5px_0_#FFD84D] flex items-start gap-3">
              <div className="rounded-md border-2 border-[#0A080D] bg-[#FFD84D] p-2 text-[#0A080D] shrink-0 shadow-[2px_2px_0_#0A080D]">
                <MessageCircleQuestion className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#B61D2E]">
                    {copy.court.handoffBannerTitle}
                  </p>
                  <span className="border border-[#C82333] bg-[#C82333]/10 px-1.5 py-0.5 font-mono-label text-[9px] font-black uppercase text-[#B61D2E] -rotate-2">
                    CROSS-EXAM
                  </span>
                </div>
                <p className="text-sm font-bold text-[#16111C] leading-snug mt-1">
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
          <div className="rounded-xl border border-white/15 bg-[#141119] p-5 shadow-[5px_5px_0_#0A080D] text-center space-y-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg border-2 border-[#0A080D] bg-[#FFD84D] text-[#0A080D] shadow-[3px_3px_0_#FF3F91]">
              <Hourglass className="w-5 h-5 animate-pulse" />
            </div>
            <p className="font-editorial text-sm sm:text-base font-bold text-[#F8F5F0]">
              {copy.court.waitingForOpponentTurn(activeName)}
            </p>
          </div>
        )
      ) : (
        <div className="rounded-xl border-2 border-[#FF3F91] bg-[#1C1721] p-4 text-center shadow-[4px_4px_0_#0A080D]">
          <p className="font-editorial text-sm sm:text-base font-extrabold uppercase text-[#FFD84D]">
            {copy.court.maxTurnsReached}
          </p>
        </div>
      )}

      {/* Finalize Verdict CTA Once Both Spoke */}
      {canFinalize && (
        <div className="rounded-xl border-2 border-[#FFD84D] bg-[#141119] p-4 sm:p-5 shadow-[6px_6px_0_#FF3F91] text-center space-y-3">
          <p className="text-xs sm:text-sm font-semibold text-[#F8F5F0]">
            {canContinueDebate ? copy.court.continueHint : copy.court.judgeVerdictPrep}
          </p>
          <button
            type="button"
            disabled={isBuffering}
            onClick={onRequestVerdict}
            className="group w-full min-h-[54px] rounded-md bg-[#FFD84D] px-6 py-3 text-base sm:text-lg font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Gavel className="w-5 h-5" />
            <span>{isBuffering ? copy.court.submitting : copy.court.verdictTrigger}</span>
            <ChevronRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      )}

      {/* Transcript Timeline (Exhibit Log — Statements Only) */}
      {turns.length > 0 && (
        <div className="rounded-xl border border-white/15 bg-[#141119] p-4 shadow-[5px_5px_0_#0A080D] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#AAA2B0]">
              <MessageSquareQuote className="w-4 h-4 text-[#FFD84D]" />
              <span>{copy.court.timelineTitle}</span>
            </div>
            <span className="font-mono-label text-[10px] uppercase text-[#AAA2B0]">
              {turns.length} EXHIBITS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {turns.map((turn, idx) => {
              const isP1Turn = turn.player === 'player1';
              const speakerName = isP1Turn ? room.player1Name : room.player2Name;
              return (
                <div
                  key={`${turn.player}-${turn.submittedAt}-${idx}`}
                  className={`rounded-lg border border-white/10 border-l-4 bg-[#1C1721] p-3 ${
                    isP1Turn ? 'border-l-[#FF3F91]' : 'border-l-[#22E6FF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`font-mono-label text-[11px] font-bold uppercase ${
                        isP1Turn ? 'text-[#FF3F91]' : 'text-[#22E6FF]'
                      }`}
                    >
                      EXHIBIT #{idx + 1} · {speakerName} {copy.court.statementLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {turn.samosaAward && <SnackAwardBadge amount={turn.samosaAward} />}
                      <span className="inline-flex items-center gap-1 font-mono-label text-[10px] rounded bg-[#0A080D] px-1.5 py-0.5 text-[#FFD84D] border border-white/10">
                        <Mic className="w-2.5 h-2.5" />
                        <code>{turn.reactionKey}</code>
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F8F5F0] font-medium leading-relaxed">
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
