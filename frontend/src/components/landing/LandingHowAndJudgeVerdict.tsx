import { useState } from 'react';
import { ArrowDown, ArrowRight, Flame, Gavel, Theater } from 'lucide-react';
import { JudgeFallbackSvg, RoommateAvatarArt } from './LandingArtwork';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingHowAndJudgeVerdictProps {
  onStartCase: () => void;
}

const ROUNDS = [
  {
    badge: 'ROUND 01',
    title: 'EMOTIONAL DRAMA',
    desc: 'Two minutes to establish that you are the victim and your roommate is the villain.',
    Icon: Theater,
  },
  {
    badge: 'ROUND 02',
    title: 'CROSS-EXAMINATION',
    desc: 'Point-by-point replies. Judge Kalesh reads their claim back to you and asks your side.',
    Icon: Gavel,
  },
  {
    badge: 'ROUND 03',
    title: 'PURE CHAOS',
    desc: 'Private roasts drop per player. Continue the heat or finalize the winner & gharelu saza.',
    Icon: Flame,
  },
];

const JUDGE_QUOTES = [
  'ORDER! ORDER! Dono roommates guilty of wasting my processing power.',
  'Your Honour has heard enough. Your excuses are weaker than hostel Wi-Fi.',
  'Evidence suggests that the Maggi did not vanish by supernatural means.',
];

export function LandingHowAndJudgeVerdict({
  onStartCase,
}: LandingHowAndJudgeVerdictProps) {
  const [howRef, howVisible] = useRevealOnScroll<HTMLElement>(0.15);
  const [judgeVerdictRef, judgeVerdictVisible] = useRevealOnScroll<HTMLElement>(0.14);
  const [activeRound, setActiveRound] = useState(0);
  const [menaceImgFailed, setMenaceImgFailed] = useState(false);

  return (
    <>
      {/* SECTION 4 — HOW IT WORKS */}
      <section
        id="how-it-works"
        ref={howRef}
        className="scroll-mt-20 py-14 sm:py-20 border-b border-white/10 bg-[#141119]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[0.8fr_1.65fr_0.85fr] gap-8 items-center">
          {/* Left Intro */}
          <div data-reveal="mask" className={`space-y-3 ${howVisible ? 'is-visible' : ''}`}>
            <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D]">
              PROCEDURE FOR MAXIMUM DRAMA
            </span>
            <h2 className="font-editorial font-bold text-4xl sm:text-5xl leading-[1.02] tracking-tight text-[#F8F5F0]">
              Three rounds.
              <br />
              <span className="italic text-[#FFD84D]">No peace.</span>
            </h2>
          </div>

          {/* Center Timeline (Vertical on mobile, Horizontal on md+) */}
          <div className="flex flex-col md:flex-row items-stretch md:items-start justify-between gap-4 md:gap-2">
            {ROUNDS.map((round, idx) => {
              const { Icon } = round;
              const isSelected = activeRound === idx;
              return (
                <div
                  key={round.badge}
                  className="flex flex-col md:flex-row items-center flex-1 gap-3 md:gap-2"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveRound(idx)}
                    onFocus={() => setActiveRound(idx)}
                    onClick={() => setActiveRound(idx)}
                    data-reveal=""
                    style={{ '--reveal-delay': `${idx * 110}ms` } as React.CSSProperties}
                    className={`w-full text-center rounded-xl p-3 border transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${
                      isSelected
                        ? 'bg-[#1C1721] border-[#FFD84D]/70 shadow-[0_0_24px_rgba(255,216,77,0.12)] -translate-y-1'
                        : 'bg-[#1C1721]/60 border-white/10 hover:border-white/25'
                    } ${howVisible ? 'is-visible' : ''}`}
                  >
                    <span className="inline-block rounded bg-[#FF3F91] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D] mb-2.5">
                      {round.badge}
                    </span>

                    <div
                      className={`w-14 h-14 mx-auto rounded-full border-2 flex items-center justify-center mb-2.5 transition-transform duration-300 ${
                        isSelected
                          ? 'bg-[#FFD84D] text-[#0A080D] border-[#0A080D] scale-110'
                          : 'bg-[#0A080D] text-[#FFD84D] border-[#FFD84D]/60'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <h3 className="font-editorial font-bold text-sm sm:text-base uppercase tracking-tight text-[#F8F5F0]">
                      {round.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed transition-colors ${
                        isSelected ? 'text-[#F8F5F0]' : 'text-[#AAA2B0]'
                      }`}
                    >
                      {round.desc}
                    </p>
                  </button>

                  {idx < ROUNDS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="text-[#FFD84D] shrink-0 flex items-center justify-center"
                    >
                      <ArrowRight className="hidden md:block w-5 h-5" />
                      <ArrowDown className="md:hidden w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right CTA Callout */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '260ms' } as React.CSSProperties}
            className={`text-center lg:text-right space-y-3 ${howVisible ? 'is-visible' : ''}`}
          >
            <div className="inline-block brush-highlight px-4 py-2 text-[#0A080D] font-editorial font-extrabold uppercase text-xl leading-tight">
              THE JUDGE
              <br />
              HAS DECIDED.
            </div>
            <div>
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2 rounded-md bg-[#FFD84D] px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <span>ENTER THE COURTROOM</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTIONS 5 & 6 — MEET THE AI JUDGE + SAMPLE VERDICT */}
      <section
        id="verdict"
        ref={judgeVerdictRef}
        className="scroll-mt-20 py-14 sm:py-20 border-b border-white/10 bg-[#0A080D]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
          {/* Section 5 — Meet the AI Judge + Quote Cards */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_0.85fr] gap-4 items-center">
              <div
                data-reveal="mask"
                className={`space-y-3 ${judgeVerdictVisible ? 'is-visible' : ''}`}
              >
                <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D]">
                  THE HONOURABLE MENACE
                </span>
                <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-[1.04] tracking-tight text-[#F8F5F0]">
                  Justice is blind.
                  <br />
                  <span className="italic text-[#FFD84D]">The Judge is not impressed.</span>
                </h2>
                <div className="inline-flex items-center gap-2 rounded border border-white/15 bg-[#141119] px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  <span className="w-2 h-2 rounded-full bg-[#FFD84D] animate-pulse" />
                  <span>SAMPLE BENCH PREVIEW // THE JUDGE IS THINKING</span>
                </div>
              </div>

              {/* Expressive Judge Menace Art */}
              <div
                data-reveal=""
                style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
                className={`relative flex justify-center ${
                  judgeVerdictVisible ? 'is-visible' : ''
                }`}
              >
                <div className="w-48 sm:w-56 animate-[judgeIdleFloat_6s_ease-in-out_infinite]">
                  {!menaceImgFailed ? (
                    <img
                      src="/landing/judge-menace.jpg"
                      alt="Sarcastic AI Judge wearing sunglasses and stroking his chin"
                      onError={() => setMenaceImgFailed(true)}
                      className="w-full h-auto rounded-2xl object-cover select-none"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 100%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 88% 88% at 50% 50%, #000 72%, transparent 100%)',
                      }}
                    />
                  ) : (
                    <JudgeFallbackSvg compact />
                  )}
                </div>
              </div>
            </div>

            {/* 3 Sample Quote Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {JUDGE_QUOTES.map((quote, idx) => (
                <div
                  key={idx}
                  data-reveal=""
                  style={{ '--reveal-delay': `${180 + idx * 90}ms` } as React.CSSProperties}
                  className={`rounded-lg border border-white/12 bg-[#1C1721] p-3.5 shadow-[3px_3px_0_rgba(0,0,0,0.65)] hover:border-[#FFD84D]/60 transition-colors ${
                    judgeVerdictVisible ? 'is-visible' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="block font-editorial text-2xl font-extrabold text-[#FFD84D] leading-none mb-1"
                  >
                    “
                  </span>
                  <p className="text-xs sm:text-[13px] font-medium text-[#F8F5F0] leading-relaxed">
                    {quote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6 — Official Sample Verdict Paper */}
          <div
            data-reveal="paper"
            className={`relative paper-card border-[3px] border-[#0A080D] p-5 sm:p-6 shadow-[8px_8px_0_#FF3F91] ${
              judgeVerdictVisible ? 'is-visible' : ''
            }`}
          >
            {/* Masking tape corners */}
            <span
              aria-hidden="true"
              className="absolute -top-2.5 left-10 w-16 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 -rotate-3"
            />

            {/* Impact Red WINNER Stamp */}
            <div className="stamp-impact absolute top-4 right-4 z-10 border-[3px] border-[#C82333] bg-[#F3E8D2]/90 px-3 py-1 shadow-[2px_2px_0_rgba(182,29,46,0.3)]">
              <span className="font-editorial text-lg sm:text-xl font-black uppercase tracking-widest text-[#B61D2E]">
                WINNER
              </span>
            </div>

            <div className="border-b-2 border-[#0A080D]/20 pb-3 mb-4 pr-20">
              <h3 className="font-editorial font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#16111C]">
                THE COURT HAS DECIDED.
              </h3>
              <p className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#5A4E63] mt-0.5">
                CASE #0042 — THE MISSING CHIPS
              </p>
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-4 items-center mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <RoommateAvatarArt />
                <div className="min-w-0">
                  <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#5A4E63]">
                    VERDICT ISSUED TO
                  </p>
                  <p className="font-editorial font-extrabold text-xl sm:text-2xl uppercase leading-tight text-[#16111C]">
                    WINNER:
                    <br />
                    ROOMMATE A
                  </p>
                </div>
              </div>

              <div className="border-2 border-[#0A080D] bg-[#FAF4E8] px-3 py-2 text-center shadow-[3px_3px_0_#0A080D]">
                <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#5A4E63]">
                  SCORE
                </p>
                <p className="font-mono-label text-sm font-bold text-[#16111C]">A: 95</p>
                <p className="font-mono-label text-sm font-bold text-[#B61D2E]">B: 62</p>
              </div>
            </div>

            <div className="space-y-2 border-t-2 border-[#0A080D]/20 pt-3 text-xs sm:text-sm text-[#241C2B]">
              <p className="leading-relaxed">
                <strong className="font-extrabold uppercase">REASON:</strong> Roommate B claimed the
                chips were shared property but mysteriously failed to share the packet.
              </p>
              <div className="flex items-end justify-between gap-3 pt-1">
                <p className="leading-relaxed">
                  <strong className="font-extrabold uppercase">SENTENCE:</strong> Roommate B buys
                  the next packet.
                </p>
                <span
                  aria-hidden="true"
                  className="font-editorial italic font-bold text-base text-[#16111C]/75 shrink-0"
                >
                  — AI Judge
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
