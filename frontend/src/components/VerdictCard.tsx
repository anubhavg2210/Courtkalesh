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
import type { PlayerSlot, ReactionKey, Room, Verdict } from '../../../shared/types';
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { MemeOverlay } from './MemeOverlay';

interface VerdictCardProps {
  room: Room;
  verdict: Verdict;
  muted: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  assetReport: MemeAvailabilityReport | null;
  usedFallbackLast: boolean;
  canReplay?: boolean;
  sessionMode?: 'local' | 'online';
  localSlot?: PlayerSlot | null;
  isJudgeSpeaking?: boolean;
  onSpeechReady?: (triggerId: number) => void;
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
  usedFallbackLast,
  canReplay = true,
  sessionMode = 'local',
  localSlot = null,
  isJudgeSpeaking = false,
  onSpeechReady,
  onToggleMute,
  onReplaySameCase,
  onNewCase,
}: VerdictCardProps) {
  const [selectedMeme, setSelectedMeme] = useState<'verdict_win' | 'verdict_lose'>(
    verdict.reactionKey
  );
  const [triggerId, setTriggerId] = useState(1);
  const [copied, setCopied] = useState(false);

  const winnerName = verdict.winner === 'player1' ? room.player1Name : room.player2Name;
  const loserName = verdict.winner === 'player1' ? room.player2Name : room.player1Name;
  const p1Roast = verdict.roasts.find((r) => r.player === 'player1')?.line ?? '';
  const p2Roast = verdict.roasts.find((r) => r.player === 'player2')?.line ?? '';

  const shareText = [
    `⚖️ ${copy.verdict.shareHeader}`,
    `${scriptMode === 'devanagari' ? 'केस' : 'Case'}: ${room.caseText}`,
    `🏆 ${copy.verdict.winnerLabel}: ${winnerName}`,
    `🔨 ${copy.verdict.punishmentTitle} (${loserName}): ${verdict.punishment}`,
    ...(sessionMode === 'online' && localSlot
      ? [`• ${localSlot === 'player1' ? room.player1Name : room.player2Name}: ${localSlot === 'player1' ? p1Roast : p2Roast}`]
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

  const switchReaction = (key: 'verdict_win' | 'verdict_lose') => {
    setSelectedMeme(key);
    setTriggerId((prev) => prev + 1);
  };

  return (
    <section className="w-full max-w-2xl mx-auto space-y-4">
      {/* Main Verdict Poster */}
      <div className="rounded-3xl border-[3px] border-[#0b0410] bg-gradient-to-b from-[#2f113c] via-[#1e0d28] to-[#16081e] p-4 sm:p-6 shadow-[7px_7px_0_#0b0410] space-y-5">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0b0410] bg-[#ffd21f] px-3 py-1 text-xs font-extrabold uppercase text-[#120718] -rotate-2 shadow-[2px_2px_0_#0b0410]">
              <Gavel className="w-3.5 h-3.5" />
              {copy.verdict.badge}
            </span>
            {usedFallbackLast && (
              <span className="inline-block rounded-md border border-[#3a1d4c] bg-[#120718] px-2 py-0.5 text-[10px] font-bold text-[#c7b3d6]">
                {copy.court.fallbackBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className={`min-h-[38px] min-w-[38px] rounded-xl border-2 border-[#0b0410] px-2.5 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer shadow-[2px_2px_0_#0b0410] ${
              muted ? 'bg-[#3a1d4c] text-[#d4c2e2]' : 'bg-[#ffd21f] text-[#120718]'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Winner Spotlight */}
        <div className="text-center rounded-2xl border-[3px] border-[#ffd21f] bg-[#120718] p-4 shadow-[4px_4px_0_#0b0410]">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border-[3px] border-[#0b0410] bg-[#ffd21f] text-[#120718] mb-2 shadow-[3px_3px_0_#0b0410]">
            <Trophy className="w-7 h-7" />
          </div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#ffd21f]">
            {copy.verdict.winnerLabel}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#fff6e5] mt-1">
            {winnerName}
          </h2>
          <p className="text-xs font-semibold text-[#c7b3d6] mt-1.5">{room.caseText}</p>
        </div>

        {/* Winner / Loser Real Meme Reaction Switch */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {(['verdict_win', 'verdict_lose'] as const).map((key: ReactionKey) => {
              const active = selectedMeme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchReaction(key as 'verdict_win' | 'verdict_lose')}
                  className={`min-h-[38px] rounded-xl border-2 border-[#0b0410] text-xs font-extrabold cursor-pointer shadow-[2px_2px_0_#0b0410] active:translate-y-0.5 active:shadow-none ${
                    active
                      ? key === 'verdict_win'
                        ? 'bg-[#22e6ff] text-[#120718]'
                        : 'bg-[#ff2e88] text-[#120718]'
                      : 'bg-[#2c143a] text-[#e5d6ee]'
                  }`}
                >
                  {key === 'verdict_win' ? copy.verdict.winnerLabel : copy.verdict.loserLabel}
                </button>
              );
            })}
          </div>

          <MemeOverlay
            reactionKey={selectedMeme}
            triggerId={triggerId}
            muted={muted}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            isJudgeSpeaking={isJudgeSpeaking}
            onSpeechReady={onSpeechReady}
          />
        </div>

        {/* Ruling & Punishment */}
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-[#0b0410] bg-[#2a1238] p-3.5 shadow-[3px_3px_0_#0b0410]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#22e6ff] mb-1">
              {copy.verdict.rulingTitle}
            </p>
            <p className="text-sm sm:text-base font-bold text-[#fff6e5] leading-relaxed">
              {verdict.ruling}
            </p>
          </div>

          <div className="rounded-2xl border-[3px] border-[#0b0410] bg-[#ffd21f] p-3.5 text-[#120718] shadow-[4px_4px_0_#0b0410]">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider">
                {copy.verdict.punishmentTitle}
              </p>
              <span className="rounded-md bg-[#120718] px-2 py-0.5 text-[10px] font-extrabold text-[#ffd21f]">
                {loserName}
              </span>
            </div>
            <p className="text-sm sm:text-base font-extrabold leading-snug">
              {verdict.punishment}
            </p>
          </div>
        </div>

        {/* Private Roast on Online 2-phone mode; Final Roast summary in Pass & Play */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#ffd21f]">
              <Sparkles className="w-4 h-4" />
              <span>
                {sessionMode === 'online' && localSlot
                  ? copy.court.privateRoastTitle(
                      localSlot === 'player1' ? room.player1Name : room.player2Name
                    )
                  : copy.verdict.finalRoastsTitle}
              </span>
            </div>
            {sessionMode === 'online' && localSlot && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#d4c2e2]">
                <Lock className="w-3 h-3 text-[#ffd21f]" />
                {copy.court.privateRoastBadge}
              </span>
            )}
          </div>
          {sessionMode === 'online' && localSlot ? (
            <div
              className={`rounded-2xl border-2 p-3 ${
                localSlot === 'player1'
                  ? 'border-[#ff2e88] bg-[#2a1030]'
                  : 'border-[#22e6ff] bg-[#102436]'
              }`}
            >
              <p
                className={`text-xs font-extrabold mb-1 ${
                  localSlot === 'player1' ? 'text-[#ff70ae]' : 'text-[#5ceeff]'
                }`}
              >
                {localSlot === 'player1' ? room.player1Name : room.player2Name}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#fff6e5] leading-relaxed">
                {localSlot === 'player1' ? p1Roast : p2Roast}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-2xl border-2 border-[#ff2e88] bg-[#2a1030] p-3">
                <p className="text-xs font-extrabold text-[#ff70ae] mb-1">{room.player1Name}</p>
                <p className="text-xs sm:text-sm font-semibold text-[#fff6e5] leading-relaxed">
                  {p1Roast}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#22e6ff] bg-[#102436] p-3">
                <p className="text-xs font-extrabold text-[#5ceeff] mb-1">{room.player2Name}</p>
                <p className="text-xs sm:text-sm font-semibold text-[#fff6e5] leading-relaxed">
                  {p2Roast}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Share + Replay Actions */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="w-full min-h-[52px] rounded-2xl border-[3px] border-[#0b0410] bg-gradient-to-r from-[#22e6ff] to-[#6fffb0] px-5 py-3 text-base font-display font-extrabold text-[#120718] flex items-center justify-center gap-2 shadow-[4px_4px_0_#0b0410] hover:brightness-105 active:translate-y-0.5 active:shadow-none transition cursor-pointer"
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
                className="min-h-[48px] rounded-2xl border-2 border-[#0b0410] bg-[#ff2e88] px-4 py-2.5 text-sm font-display font-extrabold text-[#120718] flex items-center justify-center gap-2 shadow-[3px_3px_0_#0b0410] hover:brightness-105 active:translate-y-0.5 active:shadow-none transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{copy.verdict.replaySame}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNewCase}
              className="min-h-[48px] rounded-2xl border-2 border-[#0b0410] bg-[#2c143a] px-4 py-2.5 text-sm font-display font-extrabold text-[#fff6e5] flex items-center justify-center gap-2 shadow-[3px_3px_0_#0b0410] hover:bg-[#3c1c4e] active:translate-y-0.5 active:shadow-none transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{copy.verdict.newCase}</span>
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs font-extrabold uppercase tracking-widest text-[#b9a2ca]">
        {copy.verdict.courtClosed}
      </p>
    </section>
  );
}
