import { ArrowRight, Home, Languages, Lock, Users } from 'lucide-react';
import type { ScriptMode } from '../lib/copy';
import { HeroLogoBadge } from './landing/LandingArtwork';

interface ModeSelectScreenProps {
  prefilledCaseText?: string | null;
  realtimeAvailable: boolean;
  scriptMode?: ScriptMode;
  onChangeScriptMode?: (mode: ScriptMode) => void;
  onSelectPassAndPlay: () => void;
  onSelectEnterCode: () => void;
  onCreateOnlineRoom: () => void;
  onBack: () => void;
}

function HeadingRays({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 84 36"
      fill="none"
      aria-hidden="true"
      className={`hidden sm:block w-14 md:w-20 h-8 shrink-0 text-[#F4C44E] ${flip ? '-scale-x-100' : ''}`}
    >
      <path d="M80 18 L18 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
      <path d="M80 13 L8 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
      <path d="M80 23 L26 32" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
    </svg>
  );
}

export function ModeSelectScreen({
  prefilledCaseText,
  realtimeAvailable,
  scriptMode = 'roman',
  onChangeScriptMode,
  onSelectPassAndPlay,
  onSelectEnterCode,
  onCreateOnlineRoom,
  onBack,
}: ModeSelectScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-[#120B09] text-[#FAF4E8]">
      {/* Full-bleed warmly blurred courtroom interior matching the reference */}
      <img
        src="/landing/mode-courtroom-bg.jpg"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover object-center blur-[2.5px] scale-[1.04] pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_46%,rgba(26,13,9,0.22)_0%,rgba(10,5,4,0.72)_100%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-gradient-to-b from-[#0E0706]/65 via-transparent to-[#0D0605]/70"
      />

      {/* Minimal Floating Top Bar matching reference: Left Logo + Right Home Icon */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md"
          aria-label="Return to Court Kalesh home"
        >
          <HeroLogoBadge className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:-rotate-6 drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]" />
          <span className="leading-[0.86] font-comic-title uppercase -rotate-2 drop-shadow-[0_2px_0_#1B0E08] text-left">
            <span className="block text-[16px] sm:text-[18px] tracking-wide text-[#FFF8EA]">
              COURT
            </span>
            <span className="block text-[16px] sm:text-[18px] tracking-wide text-[#FFCF3E]">
              KALESH
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2.5 shrink-0">
          {onChangeScriptMode && (
            <div className="inline-flex items-center rounded-full border border-[#E8B84B]/40 bg-[#180E0B]/80 backdrop-blur-sm p-0.5">
              <Languages className="w-3.5 h-3.5 text-[#E8B84B] mx-1.5 hidden sm:block" />
              <button
                type="button"
                onClick={() => onChangeScriptMode('roman')}
                className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-bold uppercase transition cursor-pointer ${
                  scriptMode === 'roman'
                    ? 'bg-[#E8B84B] text-[#140B09]'
                    : 'text-[#D6C7BE] hover:text-[#FAF4E8]'
                }`}
              >
                EN/HI
              </button>
              <button
                type="button"
                onClick={() => onChangeScriptMode('devanagari')}
                className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  scriptMode === 'devanagari'
                    ? 'bg-[#E8B84B] text-[#140B09]'
                    : 'text-[#D6C7BE] hover:text-[#FAF4E8]'
                }`}
              >
                हिन्दी
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            aria-label="Home"
            title="Back to Home"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 border-[#2A160B] bg-[#FAF4E8] hover:bg-[#FFFDF7] text-[#1A0F0A] flex items-center justify-center shadow-[0_4px_0_rgba(18,9,5,0.75)] hover:-translate-y-0.5 active:translate-y-0 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <Home className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>
      </header>

      {/* Center Stage: Heading + Two Iconic Illustrated Cards */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col items-center justify-center gap-6 sm:gap-8">
        {/* Heading flanked by golden comic burst rays */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <HeadingRays />
            <h1 className="font-condensed-punch font-extrabold italic uppercase tracking-[0.02em] text-3xl sm:text-5xl text-[#FFF8EA] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
              HOW DO YOU WANT TO PLAY?
            </h1>
            <HeadingRays flip />
          </div>

          {prefilledCaseText && (
            <div className="rounded-full border border-[#E8B84B]/45 bg-[#1B110D]/85 backdrop-blur-sm px-4 py-1 text-xs text-[#F5E8D8] max-w-lg truncate">
              <span className="font-mono-label font-bold uppercase text-[#FFCF3E] mr-1.5">
                Case:
              </span>
              <span>{prefilledCaseText}</span>
            </div>
          )}
        </div>

        {/* Two Side-by-Side Illustrated Hero Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-8 w-full max-w-[780px] items-stretch pt-2">
          {/* Card A — PASS & PLAY (Golden Illustrated Card) */}
          <button
            type="button"
            onClick={onSelectPassAndPlay}
            className="group relative flex flex-col text-center rounded-[24px] border-[3px] border-[#3B200B] bg-gradient-to-b from-[#FFE685] via-[#FFCB44] to-[#F3B125] shadow-[0_20px_46px_rgba(0,0,0,0.68),inset_0_2px_0_rgba(255,255,255,0.55)] hover:-translate-y-1.5 hover:shadow-[0_26px_54px_rgba(0,0,0,0.75)] active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD84D]"
          >
            {/* Full-bleed Comic Roommates Illustration */}
            <div className="w-full aspect-[4/3] rounded-t-[21px] overflow-hidden bg-[#FDE49B]">
              <img
                src="/landing/pass-play-card.jpg"
                alt="Two laughing roommates debating on a couch while sharing one phone"
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] select-none"
              />
            </div>

            {/* Overlapping Golden Title Ribbon + Subtitle */}
            <div className="relative z-10 -mt-5 px-4 pb-5 flex flex-col items-center gap-2 flex-1 justify-between">
              <div className="w-full rounded-xl border-2 border-[#CE8D18] bg-gradient-to-b from-[#FFEA94] to-[#F7BD34] py-2 px-3 shadow-[0_4px_0_rgba(74,40,10,0.22)]">
                <h2 className="font-condensed-punch font-extrabold uppercase tracking-[0.02em] text-2xl sm:text-[2rem] leading-none text-[#1A0E06]">
                  PASS &amp; PLAY
                </h2>
              </div>

              <p className="text-sm sm:text-[15px] font-bold text-[#2F1B0B] leading-snug max-w-[240px]">
                Play on the same device
                <br />
                with a friend
              </p>
            </div>
          </button>

          {/* Card B — ENTER CODE (Periwinkle Blue Phone + Warm Cream Bottom) */}
          <button
            type="button"
            onClick={onSelectEnterCode}
            className="group relative flex flex-col text-center rounded-[24px] border-[3px] border-[#3B200B] bg-gradient-to-b from-[#FAF1DE] to-[#E9D7B4] shadow-[0_20px_46px_rgba(0,0,0,0.68),inset_0_2px_0_rgba(255,255,255,0.6)] hover:-translate-y-1.5 hover:border-[#FFD84D] hover:shadow-[0_26px_54px_rgba(0,0,0,0.75)] active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD84D]"
          >
            {/* Full-bleed Comic Hand Holding Phone Illustration + Razor-Crisp "1234" Screen Text */}
            <div className="relative w-full aspect-[4/3] rounded-t-[21px] overflow-hidden bg-[#6C88E2]">
              <img
                src="/landing/enter-code-card.jpg"
                alt="Hand holding a smartphone showing a 4-digit room code and QR code"
                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03] select-none"
              />
              <span
                aria-hidden="true"
                className="absolute top-[33%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-condensed-punch font-extrabold tracking-[0.14em] text-[1.6rem] sm:text-[1.85rem] text-white drop-shadow-[0_2px_4px_rgba(10,20,60,0.45)] pointer-events-none select-none transition-transform duration-300 group-hover:scale-[1.04]"
              >
                1234
              </span>
            </div>

            {/* Overlapping Golden Title Ribbon + Subtitle */}
            <div className="relative z-10 -mt-5 px-4 pb-5 flex flex-col items-center gap-2 flex-1 justify-between">
              <div className="w-full rounded-xl border-2 border-[#D29524] bg-gradient-to-b from-[#FFEA94] to-[#F7BD34] py-2 px-3 shadow-[0_4px_0_rgba(74,40,10,0.18)]">
                <h2 className="font-condensed-punch font-extrabold uppercase tracking-[0.02em] text-2xl sm:text-[2rem] leading-none text-[#1A0E06]">
                  ENTER CODE
                </h2>
              </div>

              <p className="text-sm sm:text-[15px] font-bold text-[#2F1B0B] leading-snug max-w-[240px]">
                Join a friend&apos;s case
                <br />
                using room code
              </p>
            </div>
          </button>
        </div>
      </main>

      {/* Subtle Bottom Online Host Bar preserving existing 2-phone room creation */}
      <footer className="relative z-10 w-full max-w-4xl mx-auto px-4 pb-5 flex justify-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#E8B84B]/30 bg-[#180E0B]/82 backdrop-blur-sm px-4 py-2 text-xs sm:text-sm text-[#E8D8CA] shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          {realtimeAvailable ? (
            <>
              <Users className="w-4 h-4 text-[#FFCF3E] shrink-0" />
              <span>Playing on two phones? Host a live 4-digit room code.</span>
              <button
                type="button"
                onClick={onCreateOnlineRoom}
                className="inline-flex items-center gap-1 rounded-full bg-[#E8B84B]/20 hover:bg-[#E8B84B] text-[#FFE07A] hover:text-[#1A0F0A] border border-[#E8B84B]/50 px-3 py-1 font-bold text-xs transition cursor-pointer"
              >
                <span>Create Online Room</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-[#BFB0A6] shrink-0" />
              <span className="text-[#CBB8AC]">
                Online 2-phone rooms need Supabase env config — Pass &amp; Play works offline.
              </span>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
