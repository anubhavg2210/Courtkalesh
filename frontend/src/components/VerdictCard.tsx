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
    <section className="w-full max-w-3xl mx-auto space-y-5 py-2">
      {/* Main Stamped Court Judgment Paper matching Landing Page Section 6 */}
      <div className="relative paper-card border-[3px] border-[#0A080D] p-5 sm:p-7 shadow-[8px_8px_0_#FF3F91] space-y-5">
        {/* Masking tape strip */}
        <span
          aria-hidden="true"
          className="absolute -top-3 left-10 w-20 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 -rotate-2"
        />

        {/* Animated Red WINNER Rubber Stamp */}
        <div className="anim-stamp-slam hidden sm:block absolute top-5 right-5 z-10 border-[3px] border-[#C82333] bg-[#F3E8D2]/95 px-3 py-1 shadow-[2px_2px_0_rgba(182,29,46,0.3)] pointer-events-none">
          <span className="font-editorial text-lg sm:text-xl font-black uppercase tracking-widest text-[#B61D2E]">
            {copy.verdict.winnerLabel}
          </span>
        </div>

        {/* Top Header Bar */}
        <div className="flex items-center justify-between gap-2 sm:pr-28">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded border-2 border-[#0A080D] bg-[#FFD84D] px-2.5 py-1 font-mono-label text-[11px] font-bold uppercase text-[#0A080D] -rotate-1 shadow-[2px_2px_0_#0A080D]">
              <Gavel className="w-3.5 h-3.5" />
              {copy.verdict.badge}
            </span>
            <JudgeStatusLight source={judgeSource} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!muted && onReplayVerdictSpeech && (
              <button
                type="button"
                onClick={onReplayVerdictSpeech}
                className="min-h-[36px] rounded-md border-2 border-[#0A080D] bg-[#22E6FF] px-2.5 flex items-center gap-1.5 font-mono-label text-[11px] font-bold uppercase text-[#0A080D] cursor-pointer shadow-[2px_2px_0_#0A080D] hover:-translate-y-0.5 transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{copy.court.replayVerdictVoice}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`min-h-[36px] min-w-[36px] rounded-md border-2 border-[#0A080D] px-2.5 flex items-center justify-center gap-1 text-xs font-bold cursor-pointer shadow-[2px_2px_0_#0A080D] ${
                muted ? 'bg-[#141119] text-[#AAA2B0]' : 'bg-[#FFD84D] text-[#0A080D]'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Document Heading */}
        <div className="border-b-2 border-[#0A080D]/20 pb-3 sm:pr-24">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-editorial font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[#16111C]">
              {scriptMode === 'devanagari' ? 'अदालत का अंतिम निर्णय।' : 'THE COURT HAS DECIDED.'}
            </h2>
            <span className="sm:hidden shrink-0 border-2 border-[#C82333] bg-[#F3E8D2] px-2 py-0.5 font-editorial text-xs font-black uppercase tracking-wider text-[#B61D2E] -rotate-6">
              {copy.verdict.winnerLabel}
            </span>
          </div>
          <p className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#5A4E63] mt-1">
            CASE: {room.caseText}
          </p>
        </div>

        {/* Winner Spotlight Row */}
        <div className="grid grid-cols-[1fr_auto] gap-4 items-center rounded-lg border-2 border-[#0A080D] bg-[#FAF4E8] p-4 shadow-[4px_4px_0_#0A080D]">
          <div className="flex items-center gap-3.5 min-w-0">
            <PlayerAvatarArt avatarId={winnerAvatar} className="w-24 h-[68px] sm:w-28 sm:h-20" />
            <div className="min-w-0">
              <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#5A4E63]">
                VERDICT ISSUED TO // {copy.verdict.winnerLabel}
              </p>
              <h3 className="font-editorial font-extrabold text-2xl sm:text-4xl uppercase leading-tight text-[#16111C] truncate">
                {winnerName}
              </h3>
            </div>
          </div>

          <div className="rounded-md border-2 border-[#0A080D] bg-[#FFD84D] px-3 py-2 text-center shadow-[3px_3px_0_#FF3F91] shrink-0">
            <Trophy className="w-6 h-6 text-[#0A080D] mx-auto" />
            <p className="font-mono-label text-[9px] font-extrabold uppercase tracking-wider text-[#0A080D] mt-0.5">
              CASE WON
            </p>
            {(() => {
              const winnerSnacks = splitSnacks(samosas[verdict.winner]);
              return (
                <p className="inline-flex items-center justify-center gap-1.5 font-mono-label text-[10px] font-black text-[#0A080D] mt-0.5">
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
        </div>

        {/* Dark Broadcast Reaction Box embedded on the Paper */}
        <div className="rounded-xl border-2 border-[#0A080D] bg-[#0A080D] p-3 space-y-2.5 shadow-[4px_4px_0_#0A080D]">
          <div className="flex items-center justify-between gap-2 px-1">
            <span
              className={`inline-block rounded border border-[#0A080D] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D] ${
                verdictReaction === 'verdict_win' ? 'bg-[#22E6FF]' : 'bg-[#FF3F91]'
              }`}
            >
              {verdictReaction === 'verdict_win'
                ? copy.verdict.winnerLabel
                : copy.verdict.loserLabel}
            </span>
            <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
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

        {/* Court Order (Ruling) & Penalty Warrant (Gharelu Saza) */}
        <div className="space-y-3">
          <div className="rounded-lg border-2 border-[#0A080D] bg-[#FAF4E8] p-4 shadow-[3px_3px_0_#0A080D]">
            <p className="font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#5A4E63] mb-1">
              {copy.verdict.rulingTitle}
            </p>
            <div className="flex items-end justify-between gap-3">
              <p className="text-sm sm:text-base font-bold text-[#16111C] leading-relaxed">
                {verdict.ruling}
              </p>
              <span
                aria-hidden="true"
                className="hidden sm:inline-flex items-center gap-1.5 font-editorial italic font-bold text-sm text-[#16111C]/70 shrink-0"
              >
                <JudgeAvatarArt judgeId={room.judgeId} className="w-8 h-8" />
                <span>— {judgeDisplayName}</span>
              </span>
            </div>
          </div>

          <div className="rounded-lg border-[3px] border-[#0A080D] bg-[#FFD84D] p-4 text-[#0A080D] shadow-[4px_4px_0_#0A080D]">
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <p className="font-mono-label text-[11px] font-extrabold uppercase tracking-wider">
                SENTENCE // {copy.verdict.punishmentTitle}
              </p>
              <span className="rounded border-2 border-[#C82333] bg-[#F3E8D2] px-2 py-0.5 font-mono-label text-[10px] font-black uppercase text-[#B61D2E]">
                GUILTY: {loserName}
              </span>
            </div>
            <p className="text-sm sm:text-base font-extrabold leading-snug">
              {verdict.punishment}
            </p>
          </div>
        </div>

        {/* Final Double Roast / Online Private Roast */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-mono-label text-xs font-extrabold uppercase tracking-wide text-[#16111C]">
              <Sparkles className="w-4 h-4 text-[#B61D2E]" />
              <span>
                {sessionMode === 'online' && localSlot
                  ? copy.court.privateRoastTitle(
                      localSlot === 'player1' ? room.player1Name : room.player2Name
                    )
                  : copy.verdict.finalRoastsTitle}
              </span>
            </div>
            {sessionMode === 'online' && localSlot && (
              <span className="inline-flex items-center gap-1 font-mono-label text-[10px] font-bold text-[#5A4E63]">
                <Lock className="w-3 h-3 text-[#B61D2E]" />
                {copy.court.privateRoastBadge}
              </span>
            )}
          </div>

          {sessionMode === 'online' && localSlot ? (
            <div
              className={`rounded-lg border-2 bg-[#141119] p-3.5 shadow-[4px_4px_0_#0A080D] ${
                localSlot === 'player1' ? 'border-[#FF3F91]' : 'border-[#22E6FF]'
              }`}
            >
              <p
                className={`font-mono-label text-xs font-bold uppercase mb-1 ${
                  localSlot === 'player1' ? 'text-[#FF3F91]' : 'text-[#22E6FF]'
                }`}
              >
                {localSlot === 'player1' ? room.player1Name : room.player2Name}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#F8F5F0] leading-relaxed">
                {localSlot === 'player1' ? p1Roast : p2Roast}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border-2 border-[#FF3F91] bg-[#141119] p-3.5 shadow-[4px_4px_0_#0A080D]">
                <p className="font-mono-label text-xs font-bold uppercase text-[#FF3F91] mb-1">
                  {room.player1Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#F8F5F0] leading-relaxed">
                  {p1Roast}
                </p>
              </div>
              <div className="rounded-lg border-2 border-[#22E6FF] bg-[#141119] p-3.5 shadow-[4px_4px_0_#0A080D]">
                <p className="font-mono-label text-xs font-bold uppercase text-[#22E6FF] mb-1">
                  {room.player2Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#F8F5F0] leading-relaxed">
                  {p2Roast}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Share + Replay Controls */}
        <div className="space-y-2.5 pt-2 border-t-2 border-[#0A080D]/15">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="w-full min-h-[52px] rounded-md border-2 border-[#0A080D] bg-[#22E6FF] px-5 py-3 text-base font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] flex items-center justify-center gap-2 shadow-[4px_4px_0_#0A080D] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#0A080D] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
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

          <div className={`grid grid-cols-1 ${canReplay ? 'sm:grid-cols-2' : ''} gap-2.5`}>
            {canReplay && (
              <button
                type="button"
                onClick={onReplaySameCase}
                className="min-h-[48px] rounded-md border-2 border-[#0A080D] bg-[#FF3F91] px-4 py-2.5 text-sm font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] flex items-center justify-center gap-2 shadow-[4px_4px_0_#0A080D] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{copy.verdict.replaySame}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNewCase}
              className="min-h-[48px] rounded-md border-2 border-[#0A080D] bg-[#141119] px-4 py-2.5 text-sm font-editorial font-extrabold uppercase tracking-wide text-[#F8F5F0] flex items-center justify-center gap-2 shadow-[4px_4px_0_#0A080D] hover:bg-[#1C1721] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#FFD84D]" />
              <span>{copy.verdict.newCase}</span>
            </button>
          </div>
        </div>
      </div>

      <p className="text-center font-mono-label text-xs font-bold uppercase tracking-widest text-[#AAA2B0]">
        {copy.verdict.courtClosed}
      </p>
    </section>
  );
}
