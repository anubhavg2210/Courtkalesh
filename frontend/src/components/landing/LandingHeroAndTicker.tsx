import { useState } from 'react';
import { ArrowDown, ArrowRight, Play, Users } from 'lucide-react';
import { JudgeFallbackSvg } from './LandingArtwork';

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
        className="courtroom-stage-bg relative scroll-mt-20 overflow-hidden border-b border-[#E8B84B]/20 pt-8 pb-10 sm:pt-12 sm:pb-14"
      >
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-6 items-center">
          {/* Left Column — Concise, Immediate Pitch & Direct CTAs */}
          <div className="space-y-4">
            <p className="inline-block rounded-full border border-[#E8B84B]/40 bg-[#231411] px-3.5 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-widest text-[#E8B84B]">
              THE ROOMMATE COURT IS NOW IN SESSION
            </p>

            <div className="space-y-1.5">
              <p className="font-display font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FFD84D]">
                COURT KALESH
              </p>
              <h1 className="font-editorial font-bold uppercase tracking-[-0.025em] leading-[0.98] text-3xl sm:text-5xl text-[#FAF4E8]">
                <span className="block">ROOMMATE KA KAAND.</span>
                <span className="block mt-1.5 text-[#E8B84B]">JUDGE KA FAISLA.</span>
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[#DDD0C8] max-w-xl leading-relaxed">
              Turn everyday roommate fights into hilarious courtroom battles. Present your side,
              challenge your opponent, and let Judge Kalesh decide who&apos;s guilty.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2 rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold text-[#140B09] border border-[#0A080D] shadow-[0_4px_0_#0A080D] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Start a Case</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E8B84B]/45 bg-[#1F1412]/90 hover:bg-[#2A1B18] hover:border-[#E8B84B] px-5 py-3.5 text-sm sm:text-base font-semibold text-[#FAF4E8] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Users className="w-4 h-4 text-[#E8B84B] shrink-0" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#BFB0A6]">
              <span className="font-medium text-[#E8DFD6]">
                Pick a dispute. Defend your side. Face the verdict.
              </span>
              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="inline-flex items-center gap-1 font-semibold text-[#E8B84B] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
              >
                <span>How It Works</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column — Single Strong Judge Courtroom Visual */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[440px]">
              {/* Subtle warm courtroom bench frame */}
              <div className="rounded-2xl border border-[#E8B84B]/25 bg-[#1A100E] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
                {!heroImgFailed ? (
                  <img
                    src="/landing/judge-hero.jpg"
                    alt="Judge Kalesh seated at the courtroom bench holding a gavel"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-auto rounded-xl object-cover select-none"
                  />
                ) : (
                  <JudgeFallbackSvg />
                )}
              </div>

              <div className="hidden sm:inline-block mt-2.5 px-3 py-1 rounded border border-[#E8B84B]/30 bg-[#1B110F] font-mono-label text-[11px] font-semibold text-[#E8B84B] float-right">
                Bench Plaque // COURT KALESH
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Courtroom Ticker Strip */}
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
