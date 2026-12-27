import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowRight, Gavel, Scale, Star, Users } from 'lucide-react';
import { JudgeFallbackSvg } from './LandingArtwork';

interface LandingHeroAndTickerProps {
  onStartCase: () => void;
}

const TICKER_ITEMS = [
  { text: 'OBJECTION!', highlight: false },
  { text: 'BARTAN SCAM', highlight: false },
  { text: 'FAN WAR', highlight: true },
  { text: 'MAGGI MISSING', highlight: false },
  { text: 'ROOMMATE GUILTY?', highlight: false },
  { text: 'ORDER ORDER!', highlight: false },
];

export function LandingHeroAndTicker({ onStartCase }: LandingHeroAndTickerProps) {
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
        const nx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ny = (e.clientY / window.innerHeight - 0.5) * 10;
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
        className="relative scroll-mt-20 overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16"
      >
        {/* Subtle Animated Background Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Drifting spotlight behind judge */}
          <div
            className="anim-spotlight absolute -top-12 right-[-6%] w-[520px] h-[520px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,63,145,0.22) 0%, rgba(255,216,77,0.08) 42%, transparent 72%)',
              transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0)`,
            }}
          />

          {/* Floating comic scraps & marks */}
          <div
            className="anim-float-scrap absolute top-14 left-[44%] hidden lg:block text-[#FFD84D]/75"
            style={{ animationDelay: '0s' }}
          >
            <svg viewBox="0 0 36 28" className="w-8 h-6" fill="none">
              <path
                d="M4 23 L7 8 L14 15 L18 4 L22 15 L29 8 L32 23 Z"
                stroke="#FFD84D"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            className="anim-float-scrap absolute bottom-20 left-[40%] hidden md:block text-[#FF3F91]/60"
            style={{ animationDelay: '2.1s' }}
          >
            <Star className="w-5 h-5 fill-current" />
          </div>
          <div
            className="anim-float-scrap absolute top-28 right-[4%] hidden sm:block opacity-35"
            style={{ animationDelay: '1.2s' }}
          >
            <div className="w-10 h-12 border border-white/25 bg-[#1C1721] rotate-12 rounded-sm" />
          </div>
        </div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-6 items-center">
          {/* Left Column — Editorial Headline & CTAs */}
          <div className="space-y-5">
            {/* Status Badge Row */}
            <div className="anim-hero-badge flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1C1721] px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-wider text-[#F8F5F0]">
                <span className="w-2 h-2 rounded-full bg-[#FF3F91] animate-pulse" />
                <span>Courtroom Online</span>
              </span>
              <span className="inline-flex items-center rounded border border-white/15 bg-[#141119] px-2.5 py-1 font-mono-label text-[11px] uppercase tracking-wider text-[#AAA2B0]">
                HOSTEL COURT // CASE NO. 0001
              </span>
            </div>

            {/* Staggered Line-by-Line Mask Headline */}
            <h1 className="font-editorial font-bold uppercase tracking-[-0.03em] leading-[0.94] text-[2.75rem] sm:text-6xl xl:text-[4.25rem] text-[#F8F5F0]">
              <span className="block anim-hero-line-1">YOUR ROOMMATE.</span>
              <span className="block anim-hero-line-2 mt-1">YOUR PROBLEM.</span>
              <span className="block anim-hero-line-3 mt-2">
                <span className="brush-highlight text-[#0A080D] italic px-2.5 py-0.5">
                  OUR COURT.
                </span>
              </span>
            </h1>

            {/* Supporting Copy */}
            <div className="anim-hero-copy space-y-2 max-w-xl">
              <p className="text-base sm:text-lg font-bold text-[#F8F5F0]">
                Dirty dishes. Missing Maggi.{' '}
                <span className="line-through decoration-[#FF3F91] decoration-2 text-[#AAA2B0]">
                  Peaceful sleep.
                </span>{' '}
                Fan wars at 2 AM.
              </p>
              <p className="text-sm sm:text-base text-[#AAA2B0] leading-relaxed">
                Bring your roommate beef. Face the AI Judge. Leave with a verdict neither of you
                will shut up about.
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="anim-hero-cta flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2.5 rounded-md bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>START A CASE</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="group inline-flex items-center gap-2 rounded-md border border-white/25 bg-[#141119] px-5 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wide text-[#F8F5F0] hover:border-[#FFD84D] hover:text-[#FFD84D] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <span>SEE HOW IT WORKS</span>
                <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              </button>
            </div>

            {/* Metadata Strip (Last in Stagger) */}
            <div className="anim-hero-meta pt-2 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono-label text-xs font-semibold uppercase tracking-wider text-[#F8F5F0]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#FFD84D]" />
                  <span>2 PLAYERS</span>
                </span>
                <span className="text-white/20">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-[#FF3F91]" />
                  <span>3 ROUNDS</span>
                </span>
                <span className="text-white/20">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <Gavel className="w-3.5 h-3.5 text-[#FFD84D]" />
                  <span>1 QUESTIONABLE JUDGE</span>
                </span>
              </div>
              <p className="font-mono-label text-[11px] italic text-[#AAA2B0]">
                For entertainment only. No actual legal authority. Maximum kalesh.
              </p>
            </div>
          </div>

          {/* Right Column — Illustrated AI Judge + Gavel Impact + Evidence Tag */}
          <div className="relative flex flex-col items-center lg:items-end gap-4">
            <div
              className="relative w-full max-w-[490px]"
              style={{
                transform: `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.45}px, 0)`,
              }}
            >
              {/* Torn paper pinned tag */}
              <div className="hidden sm:block absolute -top-3 right-2 z-20 paper-card border-2 border-[#0A080D] px-3.5 py-2 rotate-6 shadow-[4px_4px_0_#0A080D]">
                <div className="w-8 h-2 bg-[#FFD84D]/80 mx-auto -mt-3 mb-1 border border-[#0A080D]/40" />
                <p className="font-editorial text-xs font-extrabold uppercase tracking-wider text-[#B61D2E] leading-tight text-center">
                  ROOMMATE
                  <br />
                  DISPUTE
                  <br />
                  TRIAL
                </p>
              </div>

              {/* Brief gavel impact flash */}
              <div
                aria-hidden="true"
                className="anim-gavel-flash pointer-events-none absolute top-4 left-4 z-20 w-24 h-24 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,216,77,0.85) 0%, rgba(255,63,145,0.4) 45%, transparent 72%)',
                }}
              />

              {/* Judge Illustration */}
              <div className="anim-hero-judge relative">
                {!heroImgFailed ? (
                  <img
                    src="/landing/judge-hero.jpg"
                    alt="Honourable AI Judge raising a gavel behind the courtroom bench"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-auto rounded-2xl object-cover select-none"
                    style={{
                      maskImage:
                        'radial-gradient(ellipse 88% 88% at 50% 50%, #000 70%, transparent 100%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 88% 88% at 50% 50%, #000 70%, transparent 100%)',
                    }}
                  />
                ) : (
                  <JudgeFallbackSvg />
                )}

                {/* Comic rays accent bottom-right */}
                <svg
                  viewBox="0 0 40 40"
                  aria-hidden="true"
                  className="hidden sm:block absolute bottom-6 -right-3 w-9 h-9 text-[#FFD84D]"
                >
                  <path
                    d="M6 12 L24 6 M8 22 L32 20 M10 32 L26 36"
                    stroke="#FFD84D"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="w-full max-w-[490px] flex justify-center pt-1">
              <div className="relative inline-flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-full bg-[#EF4444]/40 blur-md animate-pulse motion-reduce:animate-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[#FF4D4D]/75 animate-ping motion-reduce:animate-none"
                  style={{ animationDuration: '2.2s' }}
                />
                <div className="relative rounded-full border-[3px] border-[#0A080D] bg-[#1C1721] p-2 shadow-[0_0_32px_rgba(239,68,68,0.6),0_6px_0_#0A080D]">
                  <a
                    href="https://modigame.com/"
                    rel="noopener noreferrer"
                    className="group relative flex flex-col items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-b from-[#FF5252] via-[#DC2626] to-[#991B1B] text-white border-[3px] border-[#0A080D] shadow-[inset_0_5px_12px_rgba(255,255,255,0.42),0_6px_0_#5C0D0D] hover:from-[#FF6B6B] hover:via-[#EF4444] hover:to-[#B91C1C] hover:scale-105 active:translate-y-1.5 active:scale-100 active:shadow-[inset_0_3px_10px_rgba(0,0,0,0.35),0_1px_0_#5C0D0D] transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD84D]"
                  >
                    <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFD84D] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-1 transition-transform duration-200 group-hover:scale-110" />
                    <span className="font-editorial font-black uppercase text-center text-[13px] sm:text-[15px] leading-[1.05] tracking-wider drop-shadow-[0_2px_0_rgba(0,0,0,0.65)] px-2">
                      DO NOT
                      <br />
                      PRESS IT
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Scrolling Yellow Ticker */}
      <div
        className="ticker-wrapper w-full bg-[#FFD84D] text-[#0A080D] border-y-[3px] border-[#0A080D] py-2.5 overflow-hidden select-none"
        aria-label="Courtroom alerts ticker"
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

export function HeroCtaArrow() {
  return <ArrowRight className="w-4 h-4" />;
}
