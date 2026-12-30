import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Gavel, Scale, Smartphone, Users } from 'lucide-react';
import { JudgeFallbackSvg } from './LandingArtwork';

interface LandingHeroAndTickerProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const TICKER_ITEMS = [
  { text: 'OBJECTION!', highlight: false },
  { text: 'DIRTY DISHES SCAM', highlight: false },
  { text: 'AC & FAN WAR', highlight: true },
  { text: 'MISSING MAGGI', highlight: false },
  { text: 'WI-FI BILL SPLIT', highlight: false },
  { text: 'ORDER! ORDER!', highlight: false },
];

export function LandingHeroAndTicker({ onStartCase, onJoinCase }: LandingHeroAndTickerProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    let frame = 0;
    const onMouseMove = (e: MouseEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 10;
        const ny = (e.clientY / window.innerHeight - 0.5) * 8;
        setParallax({ x: nx, y: ny });
        frame = 0;
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section
        id="court"
        className="relative scroll-mt-20 overflow-hidden pt-6 pb-10 sm:pt-10 sm:pb-14"
      >
        {/* Subtle Ambient Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="anim-spotlight absolute -top-12 right-[-6%] w-[480px] h-[480px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,63,145,0.2) 0%, rgba(255,216,77,0.07) 42%, transparent 72%)',
              transform: `translate3d(${-parallax.x * 0.5}px, ${-parallax.y * 0.5}px, 0)`,
            }}
          />
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-8 lg:gap-8 items-center">
          {/* Left Column — Instant Clarity Headline & Direct Gameplay Actions */}
          <div className="space-y-4">
            {/* Eyebrow */}
            <div className="anim-hero-badge flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD84D]/35 bg-[#1C1721] px-3 py-1 font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
                <span className="w-2 h-2 rounded-full bg-[#FF3F91] animate-pulse" />
                <span>THE ROOMMATE COURT IS NOW IN SESSION</span>
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="font-editorial font-bold uppercase tracking-[-0.03em] leading-[0.95] text-[2.45rem] sm:text-5xl xl:text-[3.85rem] text-[#F8F5F0]">
              <span className="block anim-hero-line-1">ROOMMATE KA KAAND.</span>
              <span className="block anim-hero-line-2 mt-2">
                <span className="brush-highlight text-[#0A080D] italic px-2.5 py-0.5">
                  JUDGE KA FAISLA.
                </span>
              </span>
            </h1>

            {/* Supporting Description */}
            <div className="anim-hero-copy space-y-2 max-w-xl">
              <p className="text-base sm:text-lg text-[#E6E0EC] leading-relaxed font-medium">
                Turn everyday roommate fights into hilarious courtroom battles. Present your side,
                challenge your opponent, and let Judge Kalesh decide who&apos;s guilty.
              </p>
              <p className="font-mono-label text-xs sm:text-[13px] font-semibold text-[#FFD84D]">
                Pick a dispute. Defend your side. Face the verdict.
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="anim-hero-cta flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2.5 rounded-md bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>Start a Case</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center gap-2 rounded-md border-2 border-[#22E6FF]/70 bg-[#141119] px-5 py-3.5 text-sm sm:text-base font-bold text-[#22E6FF] hover:bg-[#22E6FF]/10 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22E6FF]"
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            {/* Supporting Facts + Scroll Shortcut */}
            <div className="anim-hero-meta pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-label text-xs text-[#AAA2B0]">
              <span className="inline-flex items-center gap-1.5 text-[#F8F5F0]">
                <Smartphone className="w-3.5 h-3.5 text-[#FFD84D]" />
                <span>1 or 2 Phones</span>
              </span>
              <span className="text-white/20">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#F8F5F0]">
                <Gavel className="w-3.5 h-3.5 text-[#FF3F91]" />
                <span>5 AI Judges</span>
              </span>
              <span className="text-white/20">·</span>
              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="inline-flex items-center gap-1 text-[#FFD84D] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
              >
                <span>How It Works</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column — Existing Judge Hero Visual */}
          <div className="relative flex flex-col items-center lg:items-end">
            <div
              className="relative w-full max-w-[440px]"
              style={{
                transform: `translate3d(${parallax.x * 0.35}px, ${parallax.y * 0.35}px, 0)`,
              }}
            >
              {/* Torn paper pinned tag */}
              <div className="hidden sm:block absolute -top-2 right-2 z-20 paper-card border-2 border-[#0A080D] px-3 py-1.5 rotate-4 shadow-[4px_4px_0_#0A080D]">
                <div className="w-7 h-1.5 bg-[#FFD84D]/80 mx-auto -mt-2.5 mb-1 border border-[#0A080D]/40" />
                <p className="font-editorial text-[11px] font-extrabold uppercase tracking-wider text-[#B61D2E] leading-tight text-center">
                  ROOMMATE DISPUTE
                  <br />
                  AI PARTY COURT
                </p>
              </div>

              <div className="anim-hero-judge relative">
                {!heroImgFailed ? (
                  <img
                    src="/landing/judge-hero.jpg"
                    alt="Honourable Judge Kalesh raising a gavel behind the courtroom bench"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-auto rounded-2xl object-cover select-none"
                    style={{
                      maskImage:
                        'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 100%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 100%)',
                    }}
                  />
                ) : (
                  <JudgeFallbackSvg />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Courtroom Ticker */}
      <div
        className="ticker-wrapper w-full bg-[#FFD84D] text-[#0A080D] border-y-[3px] border-[#0A080D] py-2.5 overflow-hidden select-none"
        aria-label="Courtroom dispute alerts"
      >
        <div className="ticker-track font-editorial font-extrabold uppercase tracking-wider text-sm sm:text-base">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center shrink-0" aria-hidden={dupIdx === 1}>
              {TICKER_ITEMS.map((item, idx) => (
                <span key={`${dupIdx}-${idx}`} className="inline-flex items-center">
                  <span
                    className={`px-4 sm:px-5 ${
                      item.highlight ? 'text-[#B61D2E] italic' : 'text-[#0A080D]'
                    }`}
                  >
                    {item.text}
                  </span>
                  <span className="text-[#FF3F91] text-base sm:text-lg" aria-hidden="true">
                    ★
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
