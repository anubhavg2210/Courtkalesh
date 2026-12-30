import { useState } from 'react';
import { ArrowDown, ArrowRight, Play, Users } from 'lucide-react';
import { CourtroomBackdrop } from '../CourtroomBackdrop';
import { CourtLogoMark, JudgeFallbackSvg } from './LandingArtwork';

interface LandingHeroAndTickerProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const TICKER_ITEMS = [
  { text: 'OBJECTION!', highlight: false },
  { text: 'DIRTY DISHES DISPUTE', highlight: false },
  { text: 'AC TEMPERATURE WAR', highlight: true },
  { text: 'THE MISSING MAGGI', highlight: false },
  { text: 'WI-FI BILL SPLIT', highlight: false },
  { text: 'ORDER! ORDER!', highlight: false },
];

export function LandingHeroAndTicker({ onStartCase, onJoinCase }: LandingHeroAndTickerProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section
        id="court"
        className="relative scroll-mt-20 overflow-hidden border-b border-[#E8B84B]/25 pt-7 pb-10 sm:pt-11 sm:pb-14 bg-[#140B0A]"
      >
        <CourtroomBackdrop />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-6 items-center">
          {/* Left Column — Cinematic Gold/Cream Title & Direct Actions matching Reference Panel 1 */}
          <div className="space-y-4 text-center lg:text-left">
            <div className="inline-block rounded-full border border-[#E8B84B]/50 bg-[#1B100D]/90 px-4 py-1 font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FFD84D]">
              THE ROOMMATE COURT IS NOW IN SESSION
            </div>

            {/* Stacked Display Wordmark + Gavel + Punchy Subheading */}
            <div className="space-y-1">
              <div className="inline-flex items-center justify-center lg:justify-start gap-2.5">
                <span className="font-display font-black uppercase tracking-tight leading-[0.86] text-5xl sm:text-6xl text-[#FAF4E8] drop-shadow-[0_4px_0_#140B09]">
                  COURT
                </span>
                <CourtLogoMark className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 -rotate-12" />
              </div>
              <div className="font-display font-black uppercase tracking-tight leading-[0.86] text-5xl sm:text-6xl bg-gradient-to-b from-[#FFE680] to-[#E6A325] bg-clip-text text-transparent drop-shadow-[0_4px_0_rgba(20,11,9,0.9)]">
                KALESH
              </div>

              <h1 className="pt-2 font-editorial font-extrabold uppercase tracking-[-0.02em] leading-tight text-2xl sm:text-4xl text-[#FAF4E8]">
                <span className="block">ROOMMATE KA KAAND.</span>
                <span className="block text-[#FFD84D]">JUDGE KA FAISLA.</span>
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[#E6D9D0] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Turn everyday roommate fights into hilarious courtroom battles. Present your side,
              challenge your opponent, and let Judge Kalesh decide who&apos;s guilty.
            </p>

            {/* Primary & Secondary Action Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={onStartCase}
                className="court-gold-btn group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-bold hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Start a Case</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8B84B]/50 bg-[#1B110E]/90 hover:bg-[#2A1A15] hover:border-[#FFD84D] px-5 py-3.5 text-sm sm:text-base font-semibold text-[#FAF4E8] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Users className="w-4 h-4 text-[#E8B84B] shrink-0" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 text-xs text-[#C7B6AC]">
              <span>Pick a dispute. Defend your side. Face the verdict.</span>
              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="inline-flex items-center gap-1 font-semibold text-[#FFD84D] hover:underline cursor-pointer"
              >
                <span>How It Works</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column — Existing Judge Hero Bench Artwork integrated into Courtroom Backdrop */}
          <div className="relative flex flex-col items-center lg:items-end">
            <div className="relative w-full max-w-[460px]">
              <div className="court-wood-panel rounded-2xl p-2">
                {!heroImgFailed ? (
                  <img
                    src="/landing/judge-hero.jpg"
                    alt="Judge Kalesh presiding behind the wooden courtroom bench"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-auto rounded-xl object-cover select-none"
                  />
                ) : (
                  <JudgeFallbackSvg />
                )}
              </div>

              <div className="hidden sm:inline-flex items-center gap-2 mt-2.5 px-3 py-1 rounded-md border border-[#E8B84B]/35 bg-[#1C110E] font-mono-label text-[11px] font-bold text-[#E8B84B] float-right">
                COURT KALESH // LIVE BENCH
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courtroom Disputes Ticker */}
      <div
        className="ticker-wrapper w-full bg-[#E8B84B] text-[#140B09] border-b border-[#0A080D] py-2 overflow-hidden select-none"
        aria-label="Common roommate disputes"
      >
        <div className="ticker-track font-editorial font-extrabold uppercase tracking-wider text-xs sm:text-sm">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center shrink-0" aria-hidden={dupIdx === 1}>
              {TICKER_ITEMS.map((item, idx) => (
                <span key={`${dupIdx}-${idx}`} className="inline-flex items-center">
                  <span
                    className={`px-4 sm:px-5 ${
                      item.highlight ? 'text-[#7A1C2E] italic' : 'text-[#140B09]'
                    }`}
                  >
                    {item.text}
                  </span>
                  <span className="text-[#7A1C2E] text-sm" aria-hidden="true">
                    •
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
