import { useState } from 'react';
import { Play, Users } from 'lucide-react';
import { CourtroomBackdrop } from '../CourtroomBackdrop';
import { HeroComicGavel } from './LandingArtwork';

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
  const [sceneFailed, setSceneFailed] = useState(false);

  return (
    <>
      <section
        id="court"
        className="relative scroll-mt-20 overflow-hidden bg-[#120B09] border-b border-[#E8B84B]/25 min-h-[580px] sm:min-h-[640px] lg:min-h-[min(94vh,730px)] flex items-center pt-20 pb-8 sm:pt-24 sm:pb-10"
      >
        {/* Full-bleed illustrated Indian courtroom & pointing Judge Kalesh */}
        {!sceneFailed ? (
          <img
            src="/landing/hero-courtroom.jpg"
            alt="Judge Kalesh pointing forward from behind a mahogany courtroom bench"
            onError={() => setSceneFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-[76%_24%] lg:object-[center_20%] select-none pointer-events-none"
          />
        ) : (
          <CourtroomBackdrop />
        )}

        {/* Balanced atmospheric scrim: keeps Judge bright on right while text pops on left */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#0E0706]/88 via-[#140B08]/60 via-[48%] to-[#0E0706]/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0E0806]/65 via-transparent via-[24%] to-[#0D0706]/55 lg:to-[#0D0706]/25"
        />
        {/* Extra readability veil on compact portrait screens where judge sits behind text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[#120A08]/45 lg:hidden"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center lg:items-center">
          {/* Left-side centered comic title stack matching the target landing page */}
          <div className="w-full lg:w-[54%] max-w-[590px] mx-auto lg:mx-0 flex flex-col items-center text-center space-y-3 sm:space-y-3.5">
            {/* Tilted golden eyebrow ribbon */}
            <div className="anim-hero-badge -rotate-1 hero-ribbon-banner rounded-sm px-4 sm:px-6 py-1 sm:py-1.5">
              <span className="font-condensed-punch font-extrabold uppercase tracking-[0.08em] text-xs sm:text-sm md:text-[15px] leading-none">
                THE ROOMMATE COURT IS NOW IN SESSION
              </span>
            </div>

            {/* Giant stacked comic wordmark + animated courtroom gavel */}
            <div className="relative select-none pt-0.5 pb-1 pr-14 sm:pr-24 xl:pr-28">
              <div className="anim-hero-line-1 -rotate-2 origin-center">
                <span className="relative inline-block font-comic-title uppercase tracking-[0.02em] leading-[0.84] text-[3.8rem] sm:text-[5.4rem] xl:text-[6.2rem]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 text-[#1B0E08] [text-shadow:0_5px_0_#1B0E08,0_12px_24px_rgba(0,0,0,0.78)]"
                    style={{ WebkitTextStroke: '10px #1B0E08' }}
                  >
                    COURT
                  </span>
                  <span className="relative block text-[#FFF8EA]">COURT</span>
                </span>
              </div>
              <div className="anim-hero-line-2 -rotate-2 origin-center -mt-2 sm:-mt-3">
                <span className="relative inline-block font-comic-title uppercase tracking-[0.02em] leading-[0.84] text-[4rem] sm:text-[5.7rem] xl:text-[6.5rem]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 text-[#1B0E08] [text-shadow:0_6px_0_#1B0E08,0_14px_26px_rgba(0,0,0,0.82)]"
                    style={{ WebkitTextStroke: '10px #1B0E08' }}
                  >
                    KALESH
                  </span>
                  <span className="relative block bg-gradient-to-b from-[#FFF199] via-[#FFCE3A] to-[#EA8E12] bg-clip-text text-transparent">
                    KALESH
                  </span>
                </span>
              </div>

              <HeroComicGavel className="absolute -top-2 -right-3 sm:-right-4 xl:-right-6 w-28 h-24 sm:w-40 sm:h-36 xl:w-44 xl:h-36 pointer-events-none drop-shadow-[0_12px_22px_rgba(0,0,0,0.7)]" />
            </div>

            {/* Condensed bold italic tagline */}
            <h1 className="anim-hero-line-3 font-condensed-punch font-extrabold italic uppercase tracking-[0.01em] leading-[0.95] text-[2rem] sm:text-[2.75rem] xl:text-[3.15rem] drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
              <span className="block text-[#FFF8EA]">ROOMMATE KA KAAND.</span>
              <span className="block text-[#FFCF3E]">JUDGE KA FAISLA.</span>
            </h1>

            {/* Crisp supporting description */}
            <p className="anim-hero-copy text-xs sm:text-[15px] font-semibold text-[#F6ECE0] max-w-lg leading-snug sm:leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              Turn everyday roommate fights into hilarious courtroom battles.
              <br className="hidden sm:block" /> Present your side, challenge your opponent, and let
              Judge Kalesh decide who&apos;s guilty.
            </p>

            {/* Primary & Secondary Action Pills */}
            <div className="anim-hero-cta flex flex-wrap items-center justify-center gap-3 pt-1.5 w-full">
              <button
                type="button"
                onClick={onStartCase}
                className="hero-pill-gold inline-flex items-center justify-center gap-2 rounded-full px-7 sm:px-8 py-3 sm:py-3.5 text-sm sm:text-base font-extrabold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Start a Case</span>
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="hero-pill-outline inline-flex items-center justify-center gap-2 rounded-full px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Users className="w-4 h-4 text-[#FFF8EA] shrink-0" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            {/* Subtle rule-flanked line */}
            <div className="anim-hero-meta pt-2 flex items-center justify-center gap-3 w-full max-w-md">
              <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E8B84B]/55" />
              <p className="text-[11px] sm:text-xs font-semibold text-[#EADCD0] whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                Pick a dispute. Defend your side. Face the verdict.
              </p>
              <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E8B84B]/55" />
            </div>
          </div>
        </div>
      </section>

      {/* Subtle warm dark-mahogany disputes ticker below the opening fold */}
      <div
        className="ticker-wrapper w-full bg-[#170E0B] text-[#F5D67B] border-b border-[#E8B84B]/20 py-2.5 overflow-hidden select-none"
        aria-label="Common roommate disputes"
      >
        <div className="ticker-track font-condensed-punch font-extrabold uppercase tracking-[0.1em] text-xs sm:text-sm">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center shrink-0" aria-hidden={dupIdx === 1}>
              {TICKER_ITEMS.map((item, idx) => (
                <span key={`${dupIdx}-${idx}`} className="inline-flex items-center">
                  <span
                    className={`px-4 sm:px-6 ${
                      item.highlight ? 'text-[#FFE27A] italic' : 'text-[#EADCD0]'
                    }`}
                  >
                    {item.text}
                  </span>
                  <span className="text-[#E8B84B]" aria-hidden="true">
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
