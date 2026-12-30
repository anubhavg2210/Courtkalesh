import { useState } from 'react';
import {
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
import type { MemeAvailabilityReport } from '../lib/memeMap';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { PlayerAvatarArt } from './CourtAvatars';
import { HeroLogoBadge } from './landing/LandingArtwork';
import { MemeOverlay } from './MemeOverlay';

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
  isJudgeSpeaking?: boolean;
  onSpeechReady?: (triggerId: number) => void;
  onReplayVerdictSpeech?: () => void;
  onToggleMute: () => void;
  onReplaySameCase: () => void;
  onNewCase: () => void;
}

const CONFETTI_PIECES = [
  { left: '4%', top: '16%', color: '#FF9F2E', rot: '-28deg', w: 12, h: 18 },
  { left: '8%', top: '42%', color: '#E04826', rot: '18deg', w: 10, h: 14 },
  { left: '5%', top: '76%', color: '#FFD84D', rot: '35deg', w: 13, h: 9 },
  { left: '13%', top: '88%', color: '#F07126', rot: '-16deg', w: 11, h: 16 },
  { left: '22%', top: '11%', color: '#FFD84D', rot: '22deg', w: 8, h: 12 },
  { left: '72%', top: '14%', color: '#FF9F2E', rot: '-32deg', w: 11, h: 15 },
  { left: '82%', top: '82%', color: '#E04826', rot: '24deg', w: 12, h: 17 },
  { left: '91%', top: '26%', color: '#FFD84D', rot: '-14deg', w: 10, h: 14 },
  { left: '94%', top: '68%', color: '#FF9F2E', rot: '38deg', w: 12, h: 10 },
];

/** Golden laurel wreath & turned wooden gavel seal matching the verdict scroll emblem. */
function VerdictLaurelSeal() {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="w-28 h-28 sm:w-32 sm:h-32">
      {/* Left laurel branch */}
      <path d="M46 96 C22 86 16 54 32 28" stroke="#9C6B20" strokeWidth="2.8" strokeLinecap="round" />
      {[
        { cx: 24, cy: 76, r: -48 },
        { cx: 20, cy: 61, r: -26 },
        { cx: 22, cy: 45, r: -2 },
        { cx: 29, cy: 32, r: 22 },
        { cx: 36, cy: 88, r: -68 },
      ].map((leaf, i) => (
        <ellipse
          key={`l-${i}`}
          cx={leaf.cx}
          cy={leaf.cy}
          rx="8"
          ry="3.6"
          transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
          fill="#C9963A"
          stroke="#6A4412"
          strokeWidth="1.2"
        />
      ))}
      {/* Right laurel branch */}
      <path d="M74 96 C98 86 104 54 88 28" stroke="#9C6B20" strokeWidth="2.8" strokeLinecap="round" />
      {[
        { cx: 96, cy: 76, r: 48 },
        { cx: 100, cy: 61, r: 26 },
        { cx: 98, cy: 45, r: 2 },
        { cx: 91, cy: 32, r: -22 },
        { cx: 84, cy: 88, r: 68 },
      ].map((leaf, i) => (
        <ellipse
          key={`r-${i}`}
          cx={leaf.cx}
          cy={leaf.cy}
          rx="8"
          ry="3.6"
          transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
          fill="#C9963A"
          stroke="#6A4412"
          strokeWidth="1.2"
        />
      ))}
      {/* Top tiny crown leaf */}
      <circle cx="60" cy="21" r="2.8" fill="#B57E22" />
      {/* Sound block */}
      <ellipse cx="60" cy="80" rx="18" ry="4.5" fill="#7D3E18" stroke="#2D1406" strokeWidth="2" />
      <rect x="42" y="75" width="36" height="6" rx="2" fill="#5D2B0E" stroke="#2D1406" strokeWidth="1.8" />
      {/* Tilted Wooden Gavel */}
      <g transform="rotate(-34 59 58)">
        <rect x="55" y="56" width="8" height="32" rx="3" fill="#9E5220" stroke="#2D1406" strokeWidth="2.2" />
        <rect x="39" y="39" width="40" height="20" rx="5" fill="#8B4316" stroke="#2D1406" strokeWidth="2.4" />
        <rect x="43" y="38.5" width="5.5" height="21" rx="1" fill="#E8B84B" stroke="#2D1406" strokeWidth="1.6" />
        <rect x="69.5" y="38.5" width="5.5" height="21" rx="1" fill="#E8B84B" stroke="#2D1406" strokeWidth="1.6" />
        <path d="M51 44 H67" stroke="#F0AE73" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
      </g>
    </svg>
  );
}

export function VerdictCard({
  room,
  verdict,
  muted,
  scriptMode,
  copy,
  assetReport,
  canReplay = true,
  sessionMode = 'local',
  localSlot = null,
  deferMemeAutoPlay = false,
  memePlaySignal = 0,
  isJudgeSpeaking = false,
  onSpeechReady,
  onReplayVerdictSpeech,
  onToggleMute,
  onReplaySameCase,
  onNewCase,
}: VerdictCardProps) {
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
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#120B09] text-[#FAF4E8] flex flex-col">
      {/* Full-bleed warm courtroom interior backdrop */}
      <img
        src="/landing/mode-courtroom-bg.jpg"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover object-center blur-[2.5px] scale-[1.04] pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_45%_45%,rgba(34,18,12,0.22)_0%,rgba(10,5,4,0.78)_100%)]"
      />

      {/* Celebratory static confetti accents matching reference */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        {CONFETTI_PIECES.map((c, idx) => (
          <span
            key={idx}
            className="hidden sm:block absolute rounded-[2px] opacity-85 shadow-sm"
            style={{
              left: c.left,
              top: c.top,
              width: `${c.w}px`,
              height: `${c.h}px`,
              backgroundColor: c.color,
              transform: `rotate(${c.rot})`,
            }}
          />
        ))}
      </div>

      {/* FIRST VIEWPORT: Pure simple rolled parchment verdict scroll + buttons */}
      <div className="relative z-10 min-h-screen w-full flex flex-col">
        {/* Ultra-minimal top bar: Logo left + subtle audio controls right */}
        <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-1 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onNewCase}
            className="inline-flex items-center gap-2 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md"
            title={copy.verdict.newCase}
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

          <div className="flex items-center gap-2">
            {!muted && onReplayVerdictSpeech && (
              <button
                type="button"
                onClick={onReplayVerdictSpeech}
                className="h-9 rounded-full border border-[#E8B84B]/45 bg-[#1B100C]/85 hover:border-[#FFD84D] px-3 flex items-center gap-1.5 font-mono-label text-[10px] font-bold uppercase text-[#FFE484] transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              aria-label={muted ? copy.court.unmuteAudio : copy.court.muteAudio}
              className={`h-9 w-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
                muted
                  ? 'border-white/20 bg-[#1B100C]/85 text-[#BFB0A6]'
                  : 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Centered Scroll + Right Action Buttons */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8">
          {/* Rolled Ancient Parchment Scroll */}
          <div className="relative w-full max-w-[660px] flex items-stretch">
            {/* Left cylindrical scroll rod */}
            <div
              aria-hidden="true"
              className="scroll-rod-left -my-3 w-6 sm:w-8 rounded-full shrink-0 z-10"
            />

            {/* Main Parchment Sheet */}
            <div className="verdict-scroll-sheet relative flex-1 -mx-1 px-5 sm:px-9 py-6 sm:py-8 text-[#1E120A] flex flex-col items-center text-center gap-4">
              {/* Top overlapping golden ribbon */}
              <div className="-mt-10 sm:-mt-12 rounded-md border-2 border-[#6E4412] bg-gradient-to-b from-[#FFE37A] to-[#F1B22C] px-5 sm:px-7 py-1 shadow-[0_6px_14px_rgba(0,0,0,0.45)]">
                <span className="font-condensed-punch font-extrabold italic uppercase tracking-[0.08em] text-xs sm:text-sm text-[#1C0F06]">
                  THE PEOPLE VS. {loserName.toUpperCase()}
                </span>
              </div>

              {/* Laurel + Gavel Seal (left) and Verdict Headline + Ruling (right) */}
              <div className="w-full flex flex-col sm:flex-row items-center gap-4 sm:gap-6 pt-1">
                <div className="shrink-0 flex flex-col items-center gap-1">
                  <VerdictLaurelSeal />
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8A5E2C]/55 bg-[#FBF1DA]/85 pl-1 pr-2.5 py-0.5">
                    <PlayerAvatarArt
                      avatarId={winnerAvatar}
                      framed={false}
                      className="w-6 h-5 rounded-full overflow-hidden"
                    />
                    <span className="font-mono-label text-[10px] font-extrabold uppercase text-[#3C220E]">
                      {winnerName} wins
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 min-w-0">
                  <h1 className="font-condensed-punch font-extrabold uppercase leading-[0.95] tracking-[0.01em] text-3xl sm:text-[2.6rem] text-[#8E1B16]">
                    {scriptMode === 'devanagari'
                      ? `${loserName} दोषी करार। ${winnerName} जीते!`
                      : `GUILTY! ${winnerName.toUpperCase()} WINS.`}
                  </h1>

                  <p className="text-sm sm:text-[15px] font-semibold italic text-[#382315] leading-snug max-w-md mx-auto">
                    “{verdict.ruling}”
                  </p>
                </div>
              </div>

              {/* Simple SENTENCE Divider + Outlined Punishment Box */}
              <div className="w-full space-y-2 pt-1">
                <div className="flex items-center gap-3">
                  <div className="h-[1.5px] flex-1 bg-[#B3864C]/75" />
                  <span className="font-condensed-punch font-extrabold italic uppercase tracking-[0.12em] text-sm sm:text-base text-[#8E1B16]">
                    SENTENCE
                  </span>
                  <div className="h-[1.5px] flex-1 bg-[#B3864C]/75" />
                </div>

                <div className="rounded-lg border-2 border-[#B3864C]/80 bg-[#F9ECD2]/45 px-4 py-3">
                  <p className="font-editorial text-base sm:text-xl font-extrabold text-[#1E120A] leading-snug">
                    {verdict.punishment}
                  </p>
                </div>
              </div>

              <p className="font-condensed-punch font-extrabold uppercase tracking-[0.12em] text-xs sm:text-sm text-[#341E0F] pt-0.5">
                {scriptMode === 'devanagari'
                  ? 'इंसाफ़ हो गया। शायद।'
                  : 'JUSTICE HAS BEEN SERVED. PROBABLY.'}
              </p>
            </div>

            {/* Right cylindrical scroll rod */}
            <div
              aria-hidden="true"
              className="scroll-rod-right -my-3 w-6 sm:w-8 rounded-full shrink-0 z-10"
            />
          </div>

          {/* Clean Right Action Pills matching reference: Play Again (Gold) / Share Verdict (Outlined Dark) */}
          <div className="flex flex-col gap-3 w-full max-w-[230px] shrink-0">
            {canReplay && (
              <button
                type="button"
                onClick={onReplaySameCase}
                className="hero-pill-gold w-full min-h-[54px] rounded-full px-6 py-3 text-base font-editorial font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={2.6} />
                <span>Play Again</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleShare()}
              className="hero-pill-outline w-full min-h-[54px] rounded-full px-6 py-3 text-base font-editorial font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#FFE484]" />
                  <span>{copy.verdict.copiedToast}</span>
                </>
              ) : typeof navigator !== 'undefined' && 'share' in navigator ? (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Share Verdict</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Share Verdict</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNewCase}
              className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E8D8C8]/85 hover:text-[#FFE484] transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{copy.verdict.newCase}</span>
            </button>
          </div>
        </main>
      </div>

      {/* BELOW THE FOLD: Winner/Loser Meme Audio & Final Roasts (always mounted so audio plays automatically) */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-8 pt-2 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="court-wood-panel rounded-2xl p-3.5">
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

        <div className="court-wood-panel rounded-2xl p-4 space-y-2.5">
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
              className={`rounded-xl border p-3.5 bg-[#120B0A]/90 ${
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
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[#E8B84B]/40 bg-[#120B0A]/90 p-3">
                <p className="font-mono-label text-[11px] font-bold uppercase text-[#F5D67B] mb-0.5">
                  {room.player1Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                  {p1Roast}
                </p>
              </div>
              <div className="rounded-xl border border-[#22E6FF]/40 bg-[#120B0A]/90 p-3">
                <p className="font-mono-label text-[11px] font-bold uppercase text-[#8beeff] mb-0.5">
                  {room.player2Name}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#FAF4E8] leading-relaxed">
                  {p2Roast}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
