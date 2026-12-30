import { useState } from 'react';
import {
  Trophy,
  Gavel,
  Share2,
  Copy,
  RotateCcw,
  PlusCircle,
  Check,
  Sparkles,
  Volume2,
  VolumeX,
  Lock,
} from 'lucide-react';
import type { JudgeSource, PlayerSlot, Room, Verdict } from '../../../shared/types';
import { DEFAULT_P1_AVATAR, DEFAULT_P2_AVATAR } from '../../../shared/avatars';
import { getJudgePersona } from '../../../shared/judges';
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { JudgeAvatarArt, PlayerAvatarArt } from './CourtAvatars';
import { MemeOverlay } from './MemeOverlay';
import { JudgeStatusLight } from './JudgeStatusLight';
import { ChaiIcon, SamosaIcon } from './SnackIcons';
import { splitSnacks } from '../../../shared/types';

interface VerdictCardProps {
  room: Room;
  verdict: Verdict;
  muted: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  assetReport: MemeAvailabilityReport | null;
  judgeSource: JudgeSource | null;
  canReplay?: boolean;
  sessionMode?: 'local' | 'online';
  localSlot?: PlayerSlot | null;
  deferMemeAutoPlay?: boolean;
  memePlaySignal?: number;
  samosas?: Record<PlayerSlot, number>;
  isJudgeSpeaking?: boolean;
  onSpeechReady?: (triggerId: number) => void;
  onReplayVerdictSpeech?: () => void;
  onToggleMute: () => void;
  onReplaySameCase: () => void;
  onNewCase: () => void;
}

export function VerdictCard({
  room,
  verdict,
  muted,
  scriptMode,
  copy,
  assetReport,
  judgeSource,
  canReplay = true,
  sessionMode = 'local',
  localSlot = null,
  deferMemeAutoPlay = false,
  memePlaySignal = 0,
  samosas = { player1: 0, player2: 0 },
  isJudgeSpeaking = false,
  onSpeechReady,
  onReplayVerdictSpeech,
  onToggleMute,
  onReplaySameCase,
  onNewCase,
}: VerdictCardProps) {
  // Pass-and-play always plays a winning meme; room mode plays winning for the winner and losing for the loser.
  const verdictReaction: 'verdict_win' | 'verdict_lose' =
    sessionMode === 'online' && localSlot && localSlot !== verdict.winner
      ? 'verdict_lose'
      : 'verdict_win';
  const [triggerId] = useState(1);
  const [copied, setCopied] = useState(false);

  const winnerName = verdict.winner === 'player1' ? room.player1Name : room.player2Name;
  const loserName = verdict.winner === 'player1' ? room.player2Name : room.player1Name;
  const winnerAvatar =
    verdict.winner === 'player1'
      ? room.player1Avatar ?? DEFAULT_P1_AVATAR
      : room.player2Avatar ?? DEFAULT_P2_AVATAR;
  const judgePersona = getJudgePersona(room.judgeId);
  const judgeDisplayName =
    scriptMode === 'devanagari' ? judgePersona.nameHi : judgePersona.nameRoman;
  const p1Roast = verdict.roasts.find((r) => r.player === 'player1')?.line ?? '';
  const p2Roast = verdict.roasts.find((r) => r.player === 'player2')?.line ?? '';

  const shareText = [
    `⚖️ ${copy.verdict.shareHeader}`,
    `${scriptMode === 'devanagari' ? 'केस' : 'Case'}: ${room.caseText}`,
    `🏆 ${copy.verdict.winnerLabel}: ${winnerName}`,
    `🔨 ${copy.verdict.punishmentTitle} (${loserName}): ${verdict.punishment}`,
    ...(sessionMode === 'online' && localSlot
      ? [
          `• ${localSlot === 'player1' ? room.player1Name : room.player2Name}: ${
            localSlot === 'player1' ? p1Roast : p2Roast
          }`,
        ]
      : [`• ${room.player1Name}: ${p1Roast}`, `• ${room.player2Name}: ${p2Roast}`]),
  ].join('\n');

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: copy.verdict.shareHeader,
          text: shareText,
        });
        return;
      }
    } catch {
      // User cancelled or share unsupported — fall through to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="w-full max-w-5xl mx-auto space-y-6 py-2">
      {/* Main Panel 6 Spread: Left Cream Parchment Scroll + Right Golden Action Pills */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-5 items-center">
        {/* Rolled Parchment Scroll matching Panel 6 */}
        <div className="relative paper-card rounded-xl border-2 border-[#C7A167] border-l-[10px] border-r-[10px] border-l-[#D9BA84] border-r-[#C8A469] p-5 sm:p-7 shadow-[0_24px_56px_rgba(0,0,0,0.65)] space-y-5">
          {/* Top Golden Header Ribbon ("THE PEOPLE VS. ...") */}
          <div className="flex flex-col items-center gap-2.5 text-center">
            <div className="-mt-8 sm:-mt-10 inline-flex items-center gap-2 rounded-lg border border-[#7A5218] bg-gradient-to-r from-[#D89427] via-[#F3C65F] to-[#D89427] px-5 py-1.5 shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
              <span className="font-editorial text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-[#1A0F0A]">
                THE PEOPLE VS. {loserName.toUpperCase()}
              </span>
            </div>

            <div className="w-full flex items-center justify-between gap-2 flex-wrap pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7A5218]/40 bg-[#E8B84B]/25 px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#3B1E14]">
                  <Gavel className="w-3 h-3" />
                  {copy.verdict.badge}
                </span>
                <JudgeStatusLight source={judgeSource} />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!muted && onReplayVerdictSpeech && (
                  <button
                    type="button"
                    onClick={onReplayVerdictSpeech}
                    className="min-h-[34px] rounded-full border border-[#2C1E19]/30 bg-[#FAF4E8] px-3 flex items-center gap-1.5 font-mono-label text-[10px] font-bold uppercase text-[#2C1E19] cursor-pointer hover:bg-white transition"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#9B1D2C]" />
                    <span className="hidden sm:inline">{copy.court.replayVerdictVoice}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleMute}
                  title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
                  className={`min-h-[34px] min-w-[34px] rounded-full border px-2.5 flex items-center justify-center text-xs font-bold cursor-pointer ${
                    muted
                      ? 'border-[#2C1E19]/25 bg-[#E6D6BC] text-[#5A4E43]'
                      : 'border-[#7A5218] bg-[#E8B84B] text-[#140B09]'
                  }`}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Core Scroll Body: Laurel + Gavel + Winner Avatar + Crimson Headline */}
          <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
            {/* Circular Laurel Wreath + Gavel + Winner Emblem */}
            <div className="relative flex flex-col items-center gap-2 shrink-0">
              <div className="relative w-24 h-24 rounded-full border-2 border-[#C89B4E] bg-[#EFE0C2] flex items-center justify-center shadow-inner">
                <svg
                  viewBox="0 0 80 80"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full text-[#B07E28]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M24 62C12 52 10 34 20 20" strokeLinecap="round" strokeDasharray="3 4" />
                  <path d="M56 62C68 52 70 34 60 20" strokeLinecap="round" strokeDasharray="3 4" />
                </svg>
                <PlayerAvatarArt avatarId={winnerAvatar} className="w-16 h-16 rounded-full" />
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7A5218] bg-[#E8B84B] px-3 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#1A0F0A]">
                <Trophy className="w-3 h-3" />
                <span>{copy.verdict.winnerLabel}: {winnerName}</span>
              </div>

              {(() => {
                const winnerSnacks = splitSnacks(samosas[verdict.winner]);
                return (
                  <p className="inline-flex items-center gap-2 font-mono-label text-[10px] font-black text-[#4A3528]">
                    <span className="inline-flex items-center gap-0.5">
                      <SamosaIcon className="w-3.5 h-3.5" />
                      {winnerSnacks.samosas}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <ChaiIcon className="w-3.5 h-3.5" />
                      {winnerSnacks.chai}
                    </span>
                  </p>
                );
              })()}
            </div>

            {/* Right Proclamation Column */}
            <div className="flex-1 text-center sm:text-left space-y-2.5 min-w-0">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#6A5240]">
                CASE: {room.caseText}
              </p>

              <h2 className="font-editorial font-black text-2xl sm:text-4xl uppercase leading-[1.05] tracking-tight text-[#B61D2E]">
                {scriptMode === 'devanagari'
                  ? `दोषी करार — ${winnerName} जीते!`
                  : `GUILTY! ${winnerName.toUpperCase()} WINS CASE!`}
              </h2>

              <p className="text-sm sm:text-base font-bold italic text-[#2B1D16] leading-relaxed">
                “{verdict.ruling}”
              </p>

              <div className="inline-flex items-center gap-1.5 font-editorial italic font-bold text-xs text-[#5A4537]">
                <JudgeAvatarArt judgeId={room.judgeId} className="w-6 h-6" />
                <span>— {judgeDisplayName}</span>
              </div>
            </div>
          </div>

          {/* Centered Brass-Flanked SENTENCE Divider matching Panel 6 */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center gap-3">
              <div className="h-[1px] flex-1 bg-[#B38E58]" />
              <span className="font-editorial text-xs sm:text-sm font-black uppercase tracking-[0.16em] text-[#B61D2E]">
                SENTENCE // {copy.verdict.punishmentTitle}
              </span>
              <div className="h-[1px] flex-1 bg-[#B38E58]" />
            </div>

            <div className="rounded-xl border border-[#C7A167] bg-[#FAF4E8]/90 px-4 py-3 text-center space-y-1.5">
              <p className="text-base sm:text-lg font-editorial font-extrabold text-[#1B1210] leading-snug">
                {verdict.punishment}
              </p>
              <span className="inline-block rounded-full border border-[#B61D2E]/50 bg-[#B61D2E]/10 px-2.5 py-0.5 font-mono-label text-[10px] font-black uppercase text-[#B61D2E]">
                GUILTY: {loserName}
              </span>
            </div>

            <p className="text-center font-mono-label text-[10px] sm:text-[11px] font-black uppercase tracking-[0.16em] text-[#4A3528] pt-1">
              {copy.verdict.courtClosed}
            </p>
          </div>
        </div>

        {/* Right Action Pill Column matching Panel 6 (Play Again / Share Verdict / New Case) */}
        <div className="flex flex-col gap-3.5 justify-center">
          {canReplay && (
            <button
              type="button"
              onClick={onReplaySameCase}
              className="court-gold-btn w-full min-h-[56px] rounded-full px-6 py-3 text-base font-editorial font-extrabold text-[#1A0F0A] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>{copy.verdict.replaySame}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleShare()}
            className="court-gold-btn w-full min-h-[56px] rounded-full px-6 py-3 text-base font-editorial font-extrabold text-[#1A0F0A] flex items-center justify-center gap-2.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" />
                <span>{copy.verdict.copiedToast}</span>
              </>
            ) : typeof navigator !== 'undefined' && 'share' in navigator ? (
              <>
                <Share2 className="w-5 h-5" />
                <span>{copy.verdict.shareButton}</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                <span>{copy.verdict.shareButton}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNewCase}
            className="w-full min-h-[52px] rounded-full border border-[#E8B84B]/45 bg-[#1B110E]/95 hover:border-[#F3C65F] hover:bg-[#2A1B17] px-6 py-3 text-sm font-editorial font-bold uppercase tracking-wide text-[#FAF4E8] flex items-center justify-center gap-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F3C65F]" />
            <span>{copy.verdict.newCase}</span>
          </button>
        </div>
      </div>

      {/* Preserved Lower Verdict Console: Winner/Loser Meme + Final Double Roast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="court-wood-panel rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#140B09] ${
                verdictReaction === 'verdict_win' ? 'bg-[#E8B84B]' : 'bg-[#FF6B8A]'
              }`}
            >
              {verdictReaction === 'verdict_win'
                ? copy.verdict.winnerLabel
                : copy.verdict.loserLabel}
            </span>
            <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#CBB8AC]">
              {sessionMode === 'online'
                ? verdictReaction === 'verdict_win'
                  ? 'Winner meme'
                  : 'Loser meme'
                : 'Pass & play · Winning meme'}
            </span>
          </div>

          <MemeOverlay
            reactionKey={verdictReaction}
            triggerId={triggerId}
            muted={muted}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            isJudgeSpeaking={isJudgeSpeaking}
            deferAutoPlay={deferMemeAutoPlay}
            playSignal={memePlaySignal}
            onSpeechReady={onSpeechReady}
          />
        </div>

        {/* Final Double Roast / Online Private Roast */}
        <div className="court-wood-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-mono-label text-xs font-extrabold uppercase tracking-wide text-[#F5D67B]">
              <Sparkles className="w-4 h-4 text-[#E8B84B]" />
              <span>
                {sessionMode === 'online' && localSlot
                  ? copy.court.privateRoastTitle(
                      localSlot === 'player1' ? room.player1Name : room.player2Name,
                    )
                  : copy.verdict.finalRoastsTitle}
              </span>
            </div>
            {sessionMode === 'online' && localSlot && (
              <span className="inline-flex items-center gap-1 font-mono-label text-[10px] font-bold text-[#ffc4d0]">
                <Lock className="w-3 h-3 text-[#FF6B8A]" />
                {copy.court.privateRoastBadge}
              </span>
            )}
          </div>

          {sessionMode === 'online' && localSlot ? (
            <div
              className={`rounded-xl border p-4 bg-[#120B0A]/90 ${
                localSlot === 'player1' ? 'border-[#E8B84B]/55' : 'border-[#22E6FF]/55'
              }`}
            >
              <p
                className={`font-mono-label text-xs font-bold uppercase mb-1 ${
                  localSlot === 'player1' ? 'text-[#F5D67B]' : 'text-[#8beeff]'
                }`}
              >
                {localSlot === 'player1' ? room.player1Name : room.player2Name}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                {localSlot === 'player1' ? p1Roast : p2Roast}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#E8B84B]/45 bg-[#120B0A]/90 p-3.5">
                <p className="font-mono-label text-xs font-bold uppercase text-[#F5D67B] mb-1">
                  {room.player1Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                  {p1Roast}
                </p>
              </div>
              <div className="rounded-xl border border-[#22E6FF]/45 bg-[#120B0A]/90 p-3.5">
                <p className="font-mono-label text-xs font-bold uppercase text-[#8beeff] mb-1">
                  {room.player2Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                  {p2Roast}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
