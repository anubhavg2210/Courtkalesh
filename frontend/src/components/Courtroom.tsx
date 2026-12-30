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
    <section className="w-full max-w-6xl mx-auto space-y-4">
      {/* Top Panel 5 Header: Centered Case Title Pill + Right Turn Pill + Utility Controls */}
      <div className="court-wood-panel rounded-2xl p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          {/* Status + Judge Source + Online Room Code */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8B84B]/35 bg-[#120B0A] px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#F5D67B]">
              <span className="w-2 h-2 rounded-full bg-[#FF5A7A] animate-pulse" />
              <span>LIVE TRIAL</span>
            </span>
            <JudgeStatusLight source={judgeSource} />
            {sessionMode === 'online' && (
              <>
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#22E6FF]/50 bg-[#120B0A] px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase text-[#8beeff] hover:border-[#22E6FF] cursor-pointer"
                >
                  {copiedInvite ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>
                    {room.roomTag ? `${room.roomTag} · ` : ''}
                    {copy.court.roomCodeLabel}: {room.joinCode} ·{' '}
                    {copiedInvite ? copy.court.copiedRoomCode : copy.court.copyRoomCode}
                  </span>
                </button>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase ${
                    partnerConnected
                      ? 'border-[#6fffb0]/50 bg-[#1B7F4B]/20 text-[#9effc7]'
                      : 'border-[#E8B84B]/45 bg-[#E8B84B]/10 text-[#F5D67B]'
                  }`}
                >
                  <Radio className="w-3 h-3" />
                  {partnerConnected ? copy.court.partnerLive : copy.court.partnerWaiting}
                </span>
              </>
            )}
          </div>

          {/* Right Round / Turn Pill matching Panel 5 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center rounded-full border border-[#E8B84B]/50 bg-[#120B0A] px-3.5 py-1 font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#F5D67B]">
              {copy.court.roundProgress(progressStep)} / {MAX_DEBATE_TURNS}
            </span>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`min-h-[34px] min-w-[34px] rounded-full border px-2.5 flex items-center justify-center gap-1.5 font-mono-label text-[11px] font-bold uppercase cursor-pointer transition ${
                muted
                  ? 'border-white/20 bg-[#120B0A] text-[#BFB0A6]'
                  : 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">
                {muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              </span>
            </button>

            {ttsSupported && (
              <button
                type="button"
                onClick={onToggleTts}
                title={ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
                className={`min-h-[34px] rounded-full border px-2.5 font-mono-label text-[11px] font-bold uppercase cursor-pointer transition ${
                  ttsEnabled
                    ? 'border-[#22E6FF]/60 bg-[#16282E] text-[#8beeff]'
                    : 'border-white/20 bg-[#120B0A] text-[#BFB0A6]'
                }`}
              >
                {ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
              </button>
            )}

            <button
              type="button"
              aria-pressed={turnTimerEnabled}
              onClick={() => setTurnTimerEnabled((enabled) => !enabled)}
              className={`min-h-[34px] rounded-full border px-2.5 font-mono-label text-[10px] font-bold uppercase cursor-pointer transition ${
                turnTimerEnabled
                  ? 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
                  : 'border-white/20 bg-[#120B0A] text-[#BFB0A6] hover:text-[#FAF4E8]'
              }`}
            >
              {copy.court.turnTimerLabel}: {turnTimerEnabled ? copy.court.turnTimerOn : copy.court.turnTimerOff}
            </button>

            <button
              type="button"
              onClick={onReset}
              title={copy.court.resetGame}
              className="min-h-[34px] rounded-full border border-white/20 bg-[#120B0A] px-2.5 text-[#FAF4E8] flex items-center justify-center gap-1 hover:border-[#E8B84B] hover:text-[#FFD84D] cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline font-mono-label text-[10px] font-bold uppercase">
                {copy.court.resetGame}
              </span>
            </button>
          </div>
        </div>

        {/* Centered Wooden Case Banner matching Panel 5 ("THE MISSING MAGGI") */}
        <div className="rounded-xl border border-[#E8B84B]/35 bg-[#120B0A]/90 px-4 py-2.5 text-center space-y-1">
          <span className="block font-mono-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8B84B]">
            {copy.court.caseBanner}
          </span>
          <h2 className="font-editorial text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#FAF4E8] leading-snug break-words">
            “{room.caseText}”
          </h2>
        </div>

        {/* Drama Meter + Progress Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#120B0A] px-3 py-1 shrink-0">
            <Flame className="w-3.5 h-3.5 text-[#FF6B8A] shrink-0" />
            <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#BFB0A6]">
              {scriptMode === 'devanagari' ? 'कलेश:' : 'DRAMA:'}
            </span>
            <div className="w-20 h-2 rounded-full bg-[#241613] overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#E8B84B] to-[#C82333] transition-all duration-500"
                style={{ width: `${heat.pct}%` }}
              />
            </div>
            <span className="font-mono-label text-[10px] font-bold uppercase text-[#F5D67B]">
              {heat.label}
            </span>
          </div>

          <ol
            aria-label={copy.court.progressLabel}
            className="grid grid-cols-4 gap-2 flex-1"
          >
            {progressStages.map((stage, index) => (
              <li
                key={`${index}-${stage.label}`}
                aria-current={stage.active ? 'step' : undefined}
                className="min-w-0 space-y-1"
              >
                <div
                  className={`h-1.5 rounded-full ${
                    stage.active
                      ? index === 1
                        ? 'bg-[#F3C65F] animate-pulse'
                        : index === 2
                          ? 'bg-[#22E6FF] animate-pulse'
                          : 'bg-[#E8B84B] animate-pulse'
                      : stage.done
                        ? index === 1
                          ? 'bg-[#F3C65F]'
                          : index === 2
                            ? 'bg-[#22E6FF]'
                            : 'bg-[#E8B84B]'
                        : stage.ready
                          ? 'bg-[#E8B84B]/65'
                          : 'bg-[#120B0A]'
                  }`}
                />
                <span
                  className={`block truncate font-mono-label text-[9px] font-bold uppercase tracking-wider ${
                    stage.active || stage.ready ? 'text-[#FAF4E8]' : 'text-[#A69288]'
                  }`}
                  title={stage.label}
                >
                  {stage.label}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* CENTER JUDGE BENCH + COMIC SPEECH BUBBLE + REACTION CONSOLE (Panel 5 centerpiece) */}
      <div className="court-wood-panel rounded-2xl p-4 sm:p-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/3 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(243,198,95,0.16)_0%,transparent_70%)]"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4 items-center">
          {/* Judge on the Bench + Cream Comic Speech Bubble */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="relative shrink-0 flex flex-col items-center">
              <div className="relative rounded-2xl border-2 border-[#E8B84B]/65 bg-[#120B0A] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.6)]">
                <JudgeAvatarArt
                  judgeId={room.judgeId}
                  className={`w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-300 ${
                    isBuffering ? 'scale-105' : ''
                  }`}
                />
                {isBuffering && (
                  <div className="absolute inset-0 rounded-2xl bg-[#0A080D]/50 flex items-center justify-center">
                    <Gavel className="w-7 h-7 text-[#F3C65F] animate-bounce" />
                  </div>
                )}
              </div>
              {/* Mahogany Judge Desk Nameplate */}
              <div className="-mt-2.5 z-10 rounded-full border border-[#F3C65F]/70 bg-[#3B1E14] px-3 py-0.5 shadow-md text-center">
                <span className="block font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#F5D67B]">
                  {judgeDisplayName}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {/* Cream Speech Bubble matching Panel 5 */}
              <div className="court-speech-bubble px-4 py-3.5 sm:px-5 sm:py-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#9B1D2C]">
                    {latestTurn?.handoffPrompt && canContinueDebate
                      ? copy.court.handoffBannerTitle
                      : judgeBadge}
                  </span>
                  {isJudgeSpeaking && (
                    <span className="inline-flex items-center gap-1 font-mono-label text-[10px] font-bold uppercase text-[#9B1D2C]">
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-full bg-[#9B1D2C] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                        <span className="w-0.5 h-full bg-[#D89427] anim-eq-bar" style={{ animationDelay: '160ms' }} />
                        <span className="w-0.5 h-full bg-[#9B1D2C] anim-eq-bar" style={{ animationDelay: '320ms' }} />
                      </span>
                      <span>SPEAKING</span>
                    </span>
                  )}
                </div>

                <p className="font-editorial text-base sm:text-lg font-extrabold text-[#1B1210] leading-snug">
                  “
                  {latestTurn?.handoffPrompt && canContinueDebate && !isBuffering
                    ? latestTurn.handoffPrompt
                    : activeJudgeLine || judgeStatusText}
                  ”
                </p>

                <p className="text-xs font-semibold text-[#6A5A4F]">
                  {judgeStatusText}
                </p>
              </div>

              {!isBuffering && ttsEnabled && !muted && onReplayJudgeSpeech && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={onReplayJudgeSpeech}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E8B84B]/45 bg-[#2A1B17] px-3 py-1 font-mono-label text-[10px] font-bold uppercase text-[#F5D67B] hover:border-[#F3C65F] transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{copy.court.replayJudgeVoice}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right side of bench: Live Reaction Meme Console + Confidential Roast */}
          <div className="space-y-3">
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

            {latestTurn && !isBuffering && visibleRoastLine && (
              <div
                className={`rounded-xl border p-3 space-y-1 ${
                  visibleRoastSlot === 'player1'
                    ? 'border-[#E8B84B]/55 bg-[#120B0A]/90'
                    : 'border-[#22E6FF]/55 bg-[#120B0A]/90'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#F3C65F]" />
                    <h3 className="font-mono-label text-[11px] font-extrabold uppercase tracking-wide text-[#F5D67B]">
                      {copy.court.privateRoastTitle(visibleRoastName)}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#9B1D2C]/60 bg-[#9B1D2C]/25 px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#ffc4d0]">
                    <Lock className="w-2.5 h-2.5" />
                    <span>{copy.court.privateRoastBadge}</span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-snug">
                  {visibleRoastLine}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {slapAlert && (
        <div className="rounded-2xl border border-[#FF6B8A] bg-[#9B1D2C] px-4 py-3 text-center text-[#FAF4E8] shadow-[0_10px_28px_rgba(155,29,44,0.45)]">
          <p className="font-editorial text-sm sm:text-base font-black uppercase tracking-wide">
            {scriptMode === 'devanagari'
              ? `थप्पड़! ${slapAlert.attacker === 'player1' ? room.player1Name : room.player2Name} ने 1 समोसा + 3 चाय खर्च करके ${slapAlert.victim === 'player1' ? room.player1Name : room.player2Name} को बेहोश कर दिया — बारी स्किप!`
              : `SLAP! ${slapAlert.attacker === 'player1' ? room.player1Name : room.player2Name} spent 1 samosa + 3 chai to knock ${slapAlert.victim === 'player1' ? room.player1Name : room.player2Name} unconscious — turn skipped!`}
          </p>
        </div>
      )}

      {/* BOTTOM PANEL 5 DOCK: Left Accuser / Center Statement Input / Right Defendant */}
      <div className="grid grid-cols-2 lg:grid-cols-[0.78fr_1.44fr_0.78fr] gap-4 items-stretch">
        {/* Player 1 Card (The Accuser) */}
        <div
          className={`court-wood-panel rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-all ${
            slapAlert?.victim === 'player1'
              ? 'border-[#EF4444] bg-[#241118] anim-slap-shake'
              : canContinueDebate && activeSlot === 'player1'
                ? 'border-[#F3C65F] shadow-[0_0_24px_rgba(243,198,95,0.28)] -translate-y-0.5'
                : 'border-[#E8B84B]/20'
          }`}
        >
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <PlayerAvatarArt
              avatarId={room.player1Avatar ?? DEFAULT_P1_AVATAR}
              className="w-20 h-16 sm:w-24 sm:h-[68px]"
            />
            {slapAlert?.victim === 'player1' ? (
              <span className="inline-block rounded-full bg-[#DC2626] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold text-white uppercase">
                {scriptMode === 'devanagari' ? 'बेहोश' : 'K.O.'}
              </span>
            ) : canContinueDebate && activeSlot === 'player1' ? (
              <span className="inline-block rounded-full bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold text-[#140B09] uppercase">
                {copy.court.activeSpeaker}
              </span>
            ) : p1Done ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B84B]/15 border border-[#E8B84B]/40 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#F5D67B]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded-full bg-[#120B0A] border border-white/10 px-2.5 py-0.5 font-mono-label text-[10px] font-bold text-[#BFB0A6]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>

          <div className="mt-3 space-y-2">
            <div className="space-y-0.5">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#F3C65F]">
                The Accuser · P1{localSlot === 'player1' ? ' (YOU)' : ''}
              </p>
              <p className="font-editorial text-lg sm:text-xl font-extrabold text-[#FAF4E8] truncate">
                {room.player1Name}
              </p>
              <p className="font-mono-label text-[10px] text-[#BFB0A6]">
                {p1TurnsCount} {p1TurnsCount === 1 ? 'statement' : 'statements'} filed
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#120B0A]/90 px-2.5 py-2 space-y-1.5">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="inline-flex items-center gap-2 font-mono-label text-[11px] font-extrabold">
                  <span className="inline-flex items-center gap-1 text-[#F3C65F]" title="Samosas (1 samosa = 5 chai)">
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
              <div className="h-1.5 w-full rounded-full bg-[#241613] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    samosas.player1 >= SLAP_COST_CHAI ? 'bg-[#EF4444]' : 'bg-[#E8B84B]'
                  }`}
                  style={{
                    width: `${Math.min(100, (samosas.player1 / SLAP_COST_CHAI) * 100)}%`,
                  }}
                />
              </div>
              <p className="font-mono-label text-[9px] text-[#BFB0A6]">
                1 samosa = {SAMOSA_TO_CHAI} chai · Slap: 1 <SamosaIcon className="w-3 h-3" /> + 3 <ChaiIcon className="w-3 h-3" />
              </p>
              {canP1Slap && (
                <button
                  type="button"
                  onClick={() => onSlapOpponent?.('player1')}
                  className="w-full inline-flex items-center justify-center gap-1 flex-wrap rounded-full border border-[#FF7BB0]/40 bg-[#9B1D2C] px-2.5 py-1.5 font-mono-label text-[10px] font-black uppercase text-white hover:bg-[#B61D2E] cursor-pointer"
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

        {/* Center Dock: Turn Input / Waiting + Verdict CTA */}
        <div className="col-span-2 lg:col-span-1 order-3 lg:order-2 flex flex-col justify-between gap-3">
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
              <div className="court-wood-panel rounded-2xl p-5 text-center space-y-2.5 flex-1 flex flex-col items-center justify-center">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#F3C65F]/50 bg-[#2A1B17] text-[#F5D67B]">
                  <Hourglass className="w-5 h-5 animate-pulse" />
                </div>
                <p className="font-editorial text-sm sm:text-base font-bold text-[#FAF4E8]">
                  {copy.court.waitingForOpponentTurn(activeName)}
                </p>
              </div>
            )
          ) : (
            <div className="court-wood-panel rounded-2xl border-2 border-[#E8B84B]/55 p-4 text-center flex items-center justify-center">
              <p className="font-editorial text-sm sm:text-base font-extrabold uppercase text-[#F5D67B]">
                {copy.court.maxTurnsReached}
              </p>
            </div>
          )}

          {canFinalize && (
            <div className="rounded-2xl border border-[#F3C65F]/45 bg-[#1B110E]/95 p-3.5 text-center space-y-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
              <p className="text-xs font-semibold text-[#D6C7BE]">
                {canContinueDebate ? copy.court.continueHint : copy.court.judgeVerdictPrep}
              </p>
              <button
                type="button"
                disabled={isBuffering}
                onClick={onRequestVerdict}
                className="court-gold-btn group w-full min-h-[48px] rounded-full px-5 py-2.5 text-sm sm:text-base font-editorial font-extrabold uppercase tracking-wide text-[#1A0F0A] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Gavel className="w-4 h-4" />
                <span>{isBuffering ? copy.court.submitting : copy.court.verdictTrigger}</span>
                <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          )}
        </div>

        {/* Player 2 Card (The Defendant) */}
        <div
          className={`order-2 lg:order-3 court-wood-panel rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-all ${
            slapAlert?.victim === 'player2'
              ? 'border-[#EF4444] bg-[#241118] anim-slap-shake'
              : canContinueDebate && activeSlot === 'player2'
                ? 'border-[#22E6FF] shadow-[0_0_24px_rgba(34,230,255,0.25)] -translate-y-0.5'
                : 'border-[#E8B84B]/20'
          }`}
        >
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <PlayerAvatarArt
              avatarId={room.player2Avatar ?? DEFAULT_P2_AVATAR}
              className="w-20 h-16 sm:w-24 sm:h-[68px]"
            />
            {slapAlert?.victim === 'player2' ? (
              <span className="inline-block rounded-full bg-[#DC2626] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold text-white uppercase">
                {scriptMode === 'devanagari' ? 'बेहोश' : 'K.O.'}
              </span>
            ) : canContinueDebate && activeSlot === 'player2' ? (
              <span className="inline-block rounded-full bg-[#22E6FF] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold text-[#140B09] uppercase">
                {copy.court.activeSpeaker}
              </span>
            ) : p2Done ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#22E6FF]/15 border border-[#22E6FF]/40 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#8beeff]">
                <CheckCircle2 className="w-3 h-3" />
                {copy.court.doneTurn}
              </span>
            ) : (
              <span className="inline-block rounded-full bg-[#120B0A] border border-white/10 px-2.5 py-0.5 font-mono-label text-[10px] font-bold text-[#BFB0A6]">
                {copy.court.waitingTurn}
              </span>
            )}
          </div>

          <div className="mt-3 space-y-2">
            <div className="space-y-0.5">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#8beeff]">
                The Defendant · P2{localSlot === 'player2' ? ' (YOU)' : ''}
              </p>
              <p className="font-editorial text-lg sm:text-xl font-extrabold text-[#FAF4E8] truncate">
                {room.player2Name}
              </p>
              <p className="font-mono-label text-[10px] text-[#BFB0A6]">
                {p2TurnsCount} {p2TurnsCount === 1 ? 'statement' : 'statements'} filed
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#120B0A]/90 px-2.5 py-2 space-y-1.5">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="inline-flex items-center gap-2 font-mono-label text-[11px] font-extrabold">
                  <span className="inline-flex items-center gap-1 text-[#F3C65F]" title="Samosas (1 samosa = 5 chai)">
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
              <div className="h-1.5 w-full rounded-full bg-[#241613] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    samosas.player2 >= SLAP_COST_CHAI ? 'bg-[#EF4444]' : 'bg-[#E8B84B]'
                  }`}
                  style={{
                    width: `${Math.min(100, (samosas.player2 / SLAP_COST_CHAI) * 100)}%`,
                  }}
                />
              </div>
              <p className="font-mono-label text-[9px] text-[#BFB0A6]">
                1 samosa = {SAMOSA_TO_CHAI} chai · Slap: 1 <SamosaIcon className="w-3 h-3" /> + 3 <ChaiIcon className="w-3 h-3" />
              </p>
              {canP2Slap && (
                <button
                  type="button"
                  onClick={() => onSlapOpponent?.('player2')}
                  className="w-full inline-flex items-center justify-center gap-1 flex-wrap rounded-full border border-[#FF7BB0]/40 bg-[#9B1D2C] px-2.5 py-1.5 font-mono-label text-[10px] font-black uppercase text-white hover:bg-[#B61D2E] cursor-pointer"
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

      {/* Transcript Timeline (Exhibit Log — Statements Only) */}
      {turns.length > 0 && (
        <div className="court-wood-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#F5D67B]">
              <MessageSquareQuote className="w-4 h-4 text-[#E8B84B]" />
              <span>{copy.court.timelineTitle}</span>
            </div>
            <span className="font-mono-label text-[10px] uppercase text-[#BFB0A6]">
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
                  className={`rounded-xl border border-white/10 border-l-4 bg-[#120B0A]/90 p-3 ${
                    isP1Turn ? 'border-l-[#E8B84B]' : 'border-l-[#22E6FF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`font-mono-label text-[11px] font-bold uppercase ${
                        isP1Turn ? 'text-[#F5D67B]' : 'text-[#8beeff]'
                      }`}
                    >
                      EXHIBIT #{idx + 1} · {speakerName} {copy.court.statementLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {turn.samosaAward && <SnackAwardBadge amount={turn.samosaAward} />}
                      <span className="inline-flex items-center gap-1 font-mono-label text-[10px] rounded-full bg-[#1B120F] px-2 py-0.5 text-[#E8B84B] border border-white/10">
                        <Mic className="w-2.5 h-2.5" />
                        <code>{turn.reactionKey}</code>
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#FAF4E8] font-medium leading-relaxed">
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
