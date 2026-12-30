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
  Clock,
} from 'lucide-react';
import type {
  JudgeSource,
  PlayerRoast,
  PlayerSlot,
  ReactionKey,
  Room,
  Turn,
} from '../../../shared/types';
import { DEFAULT_P1_AVATAR, DEFAULT_P2_AVATAR } from '../../../shared/avatars';
import { getJudgePersona } from '../../../shared/judges';
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { JudgeAvatarArt, PlayerAvatarArt } from './CourtAvatars';
import { HeroLogoBadge } from './landing/LandingArtwork';
import { MemeOverlay } from './MemeOverlay';
import { TurnInput } from './TurnInput';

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
  onToggleMute: () => void;
  onToggleTts: () => void;
  onListeningChange: (listening: boolean) => void;
  onSpeechReady?: (triggerId: number) => void;
  onReplayJudgeSpeech?: () => void;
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
  onToggleMute,
  onToggleTts,
  onListeningChange,
  onSpeechReady,
  onReplayJudgeSpeech,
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
  const activeSlot: PlayerSlot = room.currentTurn;
  const activeName = activeSlot === 'player1' ? room.player1Name : room.player2Name;
  const canSubmitTurn =
    canContinueDebate && (sessionMode === 'local' || localSlot === activeSlot);
  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  const progressStep = canContinueDebate ? turns.length + 1 : turns.length;

  const judgePersona = getJudgePersona(room.judgeId);
  const judgeDisplayName =
    scriptMode === 'devanagari' ? judgePersona.nameHi : judgePersona.nameRoman;

  // Strict roast privacy: online mode shows only local player's roast; pass-and-play shows current speaker's roast.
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

  // Single concise line for the Judge speech bubble (zero duplicated status text!)
  const bubbleLine = isBuffering
    ? copy.court.judgeBufferingNamed(judgeDisplayName)
    : latestTurn?.handoffPrompt && canContinueDebate
      ? latestTurn.handoffPrompt
      : activeJudgeLine
        ? activeJudgeLine
        : isListening
          ? copy.court.judgeListening
          : scriptMode === 'devanagari'
            ? 'अदालत की कार्यवाही शुरू! पहले अपना बयान रखें।'
            : 'Court is in session! Present your side.';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#120B09] text-[#FAF4E8] flex flex-col">
      {/* Full-bleed warm courtroom hall backdrop */}
      <img
        src="/landing/mode-courtroom-bg.jpg"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover object-center blur-[1.5px] scale-[1.03] pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_40%,rgba(28,14,10,0.16)_0%,rgba(10,5,4,0.72)_100%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-gradient-to-b from-[#0E0706]/70 via-transparent to-[#0D0605]/85"
      />

      {/* FIRST VIEWPORT: Ultra-clean theatrical courtroom stage matching reference */}
      <div className="relative z-10 min-h-screen w-full flex flex-col justify-between">
        {/* Minimal Floating Top Bar: Logo | Centered Case Pill | Turn Pill + Compact Icon Controls */}
        <header className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2.5 flex-wrap md:flex-nowrap">
          {/* Left Brand */}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md shrink-0"
            title={copy.court.resetGame}
          >
            <HeroLogoBadge className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 transition-transform duration-200 group-hover:-rotate-6 drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]" />
            <span className="leading-[0.86] font-comic-title uppercase -rotate-2 drop-shadow-[0_2px_0_#1B0E08] text-left">
              <span className="block text-[14px] sm:text-[16px] tracking-wide text-[#FFF8EA]">
                COURT
              </span>
              <span className="block text-[14px] sm:text-[16px] tracking-wide text-[#FFCF3E]">
                KALESH
              </span>
            </span>
          </button>

          {/* Center Case Title Pill */}
          <div className="order-3 md:order-2 w-full md:w-auto flex flex-col items-center gap-1 min-w-0">
            <div
              title={room.caseText}
              className="rounded-full border-2 border-[#E8B84B]/55 bg-[#20120E]/90 backdrop-blur-sm px-5 sm:px-7 py-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.55)] max-w-full md:max-w-[540px]"
            >
              <p className="font-condensed-punch font-extrabold uppercase tracking-wide text-sm sm:text-lg text-[#FFF8EA] truncate text-center">
                {room.caseText}
              </p>
            </div>

            {sessionMode === 'online' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#22E6FF]/45 bg-[#120B0A]/85 px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#8beeff] hover:border-[#22E6FF] cursor-pointer"
                >
                  {copiedInvite ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                  <span>
                    {room.joinCode} · {copiedInvite ? copy.court.copiedRoomCode : 'Copy Invite'}
                  </span>
                </button>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase ${
                    partnerConnected
                      ? 'bg-[#1B7F4B]/30 text-[#9effc7] border border-[#6fffb0]/40'
                      : 'bg-[#E8B84B]/20 text-[#F5D67B] border border-[#E8B84B]/40'
                  }`}
                >
                  <Radio className="w-2.5 h-2.5" />
                  {partnerConnected ? 'Live' : 'Waiting'}
                </span>
              </div>
            )}
          </div>

          {/* Right Turn Pill + Sleek Icon Utility Controls */}
          <div className="order-2 md:order-3 flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center rounded-full border border-[#E8B84B]/55 bg-[#1B100C]/90 backdrop-blur-sm px-3 py-1 font-condensed-punch font-extrabold tracking-wide text-xs sm:text-sm text-[#FFF8EA] shadow">
              {copy.court.roundProgress(progressStep)} / {MAX_DEBATE_TURNS}
            </span>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              aria-label={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`h-8 w-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
                muted
                  ? 'border-white/20 bg-[#1B100C]/85 text-[#BFB0A6]'
                  : 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {ttsSupported && (
              <button
                type="button"
                onClick={onToggleTts}
                title={ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
                aria-label={ttsEnabled ? copy.court.ttsOn : copy.court.ttsOff}
                className={`h-8 px-2 rounded-full border font-mono-label text-[9px] font-extrabold uppercase transition cursor-pointer ${
                  ttsEnabled
                    ? 'border-[#22E6FF]/60 bg-[#15282F]/90 text-[#8beeff]'
                    : 'border-white/20 bg-[#1B100C]/85 text-[#BFB0A6]'
                }`}
              >
                TTS
              </button>
            )}

            <button
              type="button"
              aria-pressed={turnTimerEnabled}
              onClick={() => setTurnTimerEnabled((enabled) => !enabled)}
              title={`${copy.court.turnTimerLabel}: ${turnTimerEnabled ? copy.court.turnTimerOn : copy.court.turnTimerOff}`}
              aria-label={copy.court.turnTimerLabel}
              className={`h-8 w-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
                turnTimerEnabled
                  ? 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
                  : 'border-white/20 bg-[#1B100C]/85 text-[#BFB0A6] hover:text-[#FAF4E8]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onReset}
              title={copy.court.resetGame}
              aria-label={copy.court.resetGame}
              className="h-8 w-8 rounded-full border border-white/20 bg-[#1B100C]/85 text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] flex items-center justify-center transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* CENTER JUDGE BENCH + COMIC SPEECH BUBBLE */}
        <section className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 sm:py-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          {/* Judge Portrait behind Wooden Bench Rim */}
          <div className="relative shrink-0 flex flex-col items-center">
            <div className="relative rounded-2xl border-[3px] border-[#E8B84B]/80 bg-[#160D0A] p-1 shadow-[0_18px_40px_rgba(0,0,0,0.72),0_0_32px_rgba(243,198,95,0.22)]">
              <JudgeAvatarArt
                judgeId={room.judgeId}
                className={`w-36 h-36 sm:w-44 sm:h-44 rounded-xl transition-transform duration-300 ${
                  isBuffering ? 'scale-[1.03]' : ''
                }`}
              />
              {isBuffering && (
                <div className="absolute inset-0 rounded-2xl bg-[#0A080D]/45 flex items-center justify-center">
                  <Gavel className="w-9 h-9 text-[#F3C65F] animate-bounce" />
                </div>
              )}
            </div>
            {/* Mahogany Bench Nameplate */}
            <div className="-mt-3 z-10 rounded-full border-2 border-[#E8B84B]/70 bg-[#3B1E14] px-4 py-0.5 shadow-lg">
              <span className="font-condensed-punch font-extrabold uppercase tracking-wider text-xs sm:text-sm text-[#FFE484]">
                {judgeDisplayName}
              </span>
            </div>
          </div>

          {/* Clean Cream Comic Speech Bubble with Pointer Tail */}
          <div className="relative w-full max-w-md">
            {/* Left-pointing tail on desktop */}
            <svg
              viewBox="0 0 18 22"
              aria-hidden="true"
              className="hidden sm:block absolute -left-4 top-8 w-5 h-6 text-[#FFF9EC] drop-shadow-[-3px_2px_2px_rgba(0,0,0,0.35)]"
            >
              <path d="M18 0 L0 11 L18 22 Z" fill="currentColor" stroke="#2B1A14" strokeWidth="2.5" strokeLinejoin="round" />
              <rect x="15" y="1" width="4" height="20" fill="currentColor" />
            </svg>

            <div className="court-speech-bubble rounded-2xl px-5 py-4 sm:px-6 sm:py-5 text-center sm:text-left space-y-2">
              <p className="font-editorial text-lg sm:text-2xl font-extrabold text-[#1A0E08] leading-snug">
                {bubbleLine}
              </p>

              {(isJudgeSpeaking || (!isBuffering && ttsEnabled && !muted && onReplayJudgeSpeech)) && (
                <div className="flex items-center justify-center sm:justify-between gap-2 pt-0.5">
                  {isJudgeSpeaking ? (
                    <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] font-bold uppercase text-[#9B1D2C]">
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-full bg-[#9B1D2C] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                        <span className="w-0.5 h-full bg-[#D89427] anim-eq-bar" style={{ animationDelay: '160ms' }} />
                        <span className="w-0.5 h-full bg-[#9B1D2C] anim-eq-bar" style={{ animationDelay: '320ms' }} />
                      </span>
                      <span>Speaking...</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  {!isBuffering && ttsEnabled && !muted && onReplayJudgeSpeech && (
                    <button
                      type="button"
                      onClick={onReplayJudgeSpeech}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2B1A14]/25 bg-[#2B1A14]/8 hover:bg-[#2B1A14]/15 px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#3B1E14] cursor-pointer transition"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Replay</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BOTTOM 3-COLUMN DOCK matching reference: Left Accuser | Center Statement Box | Right Defendant */}
        <section className="w-full max-w-6xl mx-auto px-3 sm:px-6 pb-4 sm:pb-6">
          <div className="grid grid-cols-2 lg:grid-cols-[0.72fr_1.56fr_0.72fr] gap-3 sm:gap-4 items-end">
            {/* Player 1 Card — Left Compact Horizontal */}
            <div
              className={`rounded-2xl border-2 p-2.5 sm:p-3 flex items-center gap-2.5 sm:gap-3 backdrop-blur-sm transition-all ${
                canContinueDebate && activeSlot === 'player1'
                  ? 'border-[#F3C65F] bg-[#21130E]/92 shadow-[0_0_24px_rgba(243,198,95,0.32)] -translate-y-0.5'
                  : 'border-[#E8B84B]/28 bg-[#180E0B]/88'
              }`}
            >
              <div
                className={`rounded-xl border-2 overflow-hidden shrink-0 ${
                  canContinueDebate && activeSlot === 'player1'
                    ? 'border-[#F3C65F]'
                    : 'border-white/15'
                }`}
              >
                <PlayerAvatarArt
                  avatarId={room.player1Avatar ?? DEFAULT_P1_AVATAR}
                  framed={false}
                  className="w-16 aspect-[7/5] sm:w-[76px]"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-editorial text-sm sm:text-base font-extrabold text-[#FFF8EA] truncate leading-none">
                  {room.player1Name}
                </p>
                <p className="text-[11px] font-semibold text-[#CBB8AC] leading-none">
                  The Accuser
                </p>
                <div className="pt-0.5">
                  {canContinueDebate && activeSlot === 'player1' ? (
                    <span className="inline-block rounded-full bg-gradient-to-b from-[#FFE275] to-[#E9A625] px-2.5 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-black uppercase text-[#1A0E06]">
                      {copy.court.activeSpeaker}
                    </span>
                  ) : p1Done ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B84B]/15 border border-[#E8B84B]/40 px-2 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-bold text-[#F5D67B]">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {copy.court.doneTurn}
                    </span>
                  ) : (
                    <span className="inline-block rounded-full bg-[#110908] border border-white/15 px-2.5 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-bold text-[#BFB0A6]">
                      {copy.court.waitingTurn}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Center Witness Stand Statement Box + Verdict Button */}
            <div className="col-span-2 lg:col-span-1 order-3 lg:order-2 space-y-2.5">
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
                  <div className="rounded-2xl border-2 border-[#E8B84B]/30 bg-[#1A0F0C]/92 p-5 text-center space-y-2 shadow-[0_14px_32px_rgba(0,0,0,0.55)]">
                    <Hourglass className="w-6 h-6 text-[#F5D67B] animate-pulse mx-auto" />
                    <p className="font-editorial text-sm sm:text-base font-bold text-[#FAF4E8]">
                      {copy.court.waitingForOpponentTurn(activeName)}
                    </p>
                  </div>
                )
              ) : (
                <div className="rounded-2xl border-2 border-[#F3C65F] bg-[#1A0F0C]/92 p-4 text-center">
                  <p className="font-editorial text-sm sm:text-base font-extrabold uppercase text-[#F5D67B]">
                    {copy.court.maxTurnsReached}
                  </p>
                </div>
              )}

              {canFinalize && (
                <button
                  type="button"
                  disabled={isBuffering}
                  onClick={onRequestVerdict}
                  className="w-full min-h-[44px] rounded-full border-2 border-[#F3C65F] bg-[#2C1812]/95 hover:bg-[#3F2218] px-5 py-2 text-sm font-editorial font-extrabold uppercase tracking-wide text-[#FFE484] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(0,0,0,0.48)] transition cursor-pointer disabled:opacity-60"
                >
                  <Gavel className="w-4 h-4" />
                  <span>{isBuffering ? copy.court.submitting : copy.court.verdictTrigger}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Player 2 Card — Right Compact Horizontal (Mirrored) */}
            <div
              className={`order-2 lg:order-3 rounded-2xl border-2 p-2.5 sm:p-3 flex items-center gap-2.5 sm:gap-3 backdrop-blur-sm transition-all ${
                canContinueDebate && activeSlot === 'player2'
                  ? 'border-[#22E6FF] bg-[#152024]/92 shadow-[0_0_24px_rgba(34,230,255,0.28)] -translate-y-0.5'
                  : 'border-[#E8B84B]/28 bg-[#180E0B]/88'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1 text-right">
                <p className="font-editorial text-sm sm:text-base font-extrabold text-[#FFF8EA] truncate leading-none">
                  {room.player2Name}
                </p>
                <p className="text-[11px] font-semibold text-[#CBB8AC] leading-none">
                  The Defendant
                </p>
                <div className="pt-0.5 flex justify-end">
                  {canContinueDebate && activeSlot === 'player2' ? (
                    <span className="inline-block rounded-full bg-[#22E6FF] px-2.5 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-black uppercase text-[#140B09]">
                      {copy.court.activeSpeaker}
                    </span>
                  ) : p2Done ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#22E6FF]/15 border border-[#22E6FF]/40 px-2 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-bold text-[#8beeff]">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {copy.court.doneTurn}
                    </span>
                  ) : (
                    <span className="inline-block rounded-full bg-[#110908] border border-white/15 px-2.5 py-0.5 font-mono-label text-[9px] sm:text-[10px] font-bold text-[#BFB0A6]">
                      {copy.court.waitingTurn}
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`rounded-xl border-2 overflow-hidden shrink-0 ${
                  canContinueDebate && activeSlot === 'player2'
                    ? 'border-[#22E6FF]'
                    : 'border-white/15'
                }`}
              >
                <PlayerAvatarArt
                  avatarId={room.player2Avatar ?? DEFAULT_P2_AVATAR}
                  framed={false}
                  className="w-16 aspect-[7/5] sm:w-[76px]"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* BELOW THE FOLD: Confidential Roast, Compact Reaction Sound Console, and Statement Log */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-6 pb-8 pt-2 space-y-4">
        <div
          className={`grid grid-cols-1 ${
            latestTurn && !isBuffering && visibleRoastLine ? 'lg:grid-cols-2' : ''
          } gap-4 items-start`}
        >
          {latestTurn && !isBuffering && visibleRoastLine && (
            <div
              className={`court-wood-panel rounded-2xl border-2 p-4 space-y-1.5 ${
                visibleRoastSlot === 'player1' ? 'border-[#E8B84B]/55' : 'border-[#22E6FF]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#F3C65F]" />
                  <h3 className="font-mono-label text-xs font-extrabold uppercase tracking-wide text-[#F5D67B]">
                    {copy.court.privateRoastTitle(visibleRoastName)}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#9B1D2C]/60 bg-[#9B1D2C]/25 px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#ffc4d0]">
                  <Lock className="w-2.5 h-2.5" />
                  <span>{copy.court.privateRoastBadge}</span>
                </span>
              </div>
              <p className="text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                {visibleRoastLine}
              </p>
            </div>
          )}

          {/* Always mounted so meme audio auto-play, ducking, and onSpeechReady triggers keep working cleanly */}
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

        {turns.length > 0 && (
          <div className="court-wood-panel rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#F5D67B]">
                <MessageSquareQuote className="w-4 h-4 text-[#E8B84B]" />
                <span>{copy.court.timelineTitle}</span>
              </div>
              <span className="font-mono-label text-[10px] uppercase text-[#BFB0A6]">
                {turns.length} {turns.length === 1 ? 'statement' : 'statements'}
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
                        #{idx + 1} · {speakerName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-label text-[10px] rounded-full bg-[#1B120F] px-2 py-0.5 text-[#E8B84B] border border-white/10">
                        <Mic className="w-2.5 h-2.5" />
                        <code>{turn.reactionKey}</code>
                      </span>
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
      </div>
    </div>
  );
}
