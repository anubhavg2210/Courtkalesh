import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Flame,
  Gavel,
  MessageSquare,
  Mic,
  Scale,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { JudgeFallbackSvg, RoommateAvatarArt } from './LandingArtwork';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingHowAndJudgeVerdictProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const VALUE_PROPS = [
  {
    num: '01',
    title: 'Pick a Fight',
    desc: 'Choose a preset dispute or write your own custom roommate fight in setup.',
    Icon: Flame,
    accent: 'text-[#FFD84D]',
  },
  {
    num: '02',
    title: 'Defend Your Side',
    desc: 'Take alternating turns presenting your argument by text or voice.',
    Icon: MessageSquare,
    accent: 'text-[#22E6FF]',
  },
  {
    num: '03',
    title: 'Get the Verdict',
    desc: 'Let Judge Kalesh name the winner and hand out a funny household penalty.',
    Icon: Gavel,
    accent: 'text-[#FF3F91]',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 'STEP 01',
    title: 'Start or Join',
    desc: 'Play together on one phone (Pass & Play) or open a 2-phone Online Room using a 4-digit room code or invite link.',
    Icon: Users,
  },
  {
    step: 'STEP 02',
    title: 'Choose the Dispute',
    desc: 'Enter player names, pick your character avatars, choose 1 of 5 AI Judges, and pick a preset case or write your own.',
    Icon: Scale,
  },
  {
    step: 'STEP 03',
    title: 'Present Your Side',
    desc: 'Type up to 220 characters or use Hindi/Hinglish voice input—cleaned automatically with a 12-second editable countdown.',
    Icon: Mic,
  },
  {
    step: 'STEP 04',
    title: 'Let Your Opponent Respond',
    desc: 'Take alternating turns (2 to 8 turns). Each turn triggers private roasts, Chai/Samosa points, meme clips, and a follow-up question.',
    Icon: MessageSquare,
  },
  {
    step: 'STEP 05',
    title: 'Meet Judge Kalesh',
    desc: 'Your selected Judge reacts in Hinglish or Hindi with neural voice playback, keeps the drama fair, and never allows a tie.',
    Icon: Sparkles,
  },
  {
    step: 'STEP 06',
    title: 'Enjoy the Verdict',
    desc: 'View the stamped judgment card with winner, ruling, and safe household penalty ("gharelu saza")—then share or replay.',
    Icon: Trophy,
  },
];

const JUDGE_QUOTES = [
  {
    hinglish: 'ORDER! ORDER! Dono roommates guilty of wasting my processing power.',
    subtitle: 'Translation: Order! Both roommates are guilty of wasting the court’s time.',
  },
  {
    hinglish: 'Your Honour has heard enough. Excuses are weaker than hostel Wi-Fi.',
    subtitle: 'Judge Kalesh calls out weak claims with zero mercy.',
  },
  {
    hinglish: 'Saboot ke mutabik Maggi apne aap gayab nahi hui.',
    subtitle: 'Translation: Evidence proves the Maggi did not vanish on its own.',
  },
];

const FAQS = [
  {
    q: 'Do both players need accounts or logins?',
    a: 'No sign-up or login is required. Play immediately on one device or connect two phones with a temporary 4-digit room code.',
  },
  {
    q: 'Can non-Hindi speakers still play and understand everything?',
    a: 'Yes! Buttons, instructions, status banners, and gameplay flow are in English, while Judge Kalesh brings Indian humor (and switches between Roman Hinglish and Hindi anytime).',
  },
  {
    q: 'Is audio or dispute history stored permanently?',
    a: 'No permanent accounts or history databases are created—trials run live in the browser session and shareable verdict text is copied only when you choose to share.',
  },
];

export function LandingHowAndJudgeVerdict({
  onStartCase,
  onJoinCase,
}: LandingHowAndJudgeVerdictProps) {
  const [valueRef, valueVisible] = useRevealOnScroll<HTMLElement>(0.15);
  const [howRef, howVisible] = useRevealOnScroll<HTMLElement>(0.06);
  const [judgeVerdictRef, judgeVerdictVisible] = useRevealOnScroll<HTMLElement>(0.14);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [menaceImgFailed, setMenaceImgFailed] = useState(false);

  return (
    <>
      {/* SIMPLE 3-POINT VALUE PROPOSITION */}
      <section
        ref={valueRef}
        className="py-10 sm:py-12 border-b border-white/10 bg-[#141119]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {VALUE_PROPS.map((item, idx) => {
            const { Icon } = item;
            return (
              <div
                key={item.num}
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 80}ms` } as React.CSSProperties}
                className={`rounded-xl border border-white/12 bg-[#1C1721] p-5 shadow-[4px_4px_0_#0A080D] space-y-2 ${
                  valueVisible ? 'is-visible' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-label text-xs font-bold text-[#AAA2B0]">
                    {item.num}
                  </span>
                  <Icon className={`w-5 h-5 ${item.accent}`} />
                </div>
                <h3 className="font-editorial font-bold text-lg uppercase tracking-tight text-[#F8F5F0]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#AAA2B0] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS — 6 COMPACT STEPS IN PLAIN ENGLISH */}
      <section
        id="how-it-works"
        ref={howRef}
        className="scroll-mt-20 py-14 sm:py-20 border-b border-white/10 bg-[#0D0A12]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div
            data-reveal="mask"
            className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${
              howVisible ? 'is-visible' : ''
            }`}
          >
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-block bg-[#22E6FF] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D] shadow-[3px_3px_0_#0A080D]">
                HOW IT WORKS
              </span>
              <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-tight tracking-tight text-[#F8F5F0]">
                From roommate argument to verdict{' '}
                <span className="italic text-[#FFD84D]">in under 2 minutes.</span>
              </h2>
            </div>

            <p className="text-sm text-[#AAA2B0] max-w-md leading-relaxed">
              No downloads, no sign-ups, and no confusing menus—follow six quick steps inside the
              courtroom.
            </p>
          </div>

          {/* 6 Compact Step Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const { Icon } = step;
              return (
                <div
                  key={step.step}
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 65}ms` } as React.CSSProperties}
                  className={`rounded-xl border border-white/15 bg-[#141119] p-5 shadow-[4px_4px_0_#0A080D] flex flex-col gap-2.5 hover:border-[#FFD84D]/50 transition-colors ${
                    howVisible ? 'is-visible' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded bg-[#FF3F91] px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D]">
                      {step.step}
                    </span>
                    <div className="w-9 h-9 rounded-full border border-[#FFD84D]/50 bg-[#1C1721] flex items-center justify-center text-[#FFD84D]">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-editorial font-bold text-base sm:text-lg text-[#F8F5F0]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#AAA2B0] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Visible Got It CTA + Optional Compact FAQ */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#FFD84D]/35 bg-[#141119] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2 rounded-md bg-[#FFD84D] px-6 py-3 text-sm sm:text-base font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] active:translate-y-0.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <span>Got It — Start Playing</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-[#1C1721] px-4 py-3 text-xs sm:text-sm font-bold text-[#22E6FF] hover:border-[#22E6FF] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22E6FF]"
              >
                <Users className="w-4 h-4" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            <p className="font-mono-label text-xs text-[#AAA2B0] text-center sm:text-right">
              Supports text typing or voice dictation · English &amp; Hindi friendly
            </p>
          </div>

          {/* Compact 3-question FAQ for real clarity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-lg border border-white/10 bg-[#141119] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-bold text-[#F8F5F0] hover:text-[#FFD84D] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#FFD84D]' : 'text-[#AAA2B0]'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-4 pb-3 text-xs text-[#AAA2B0] leading-relaxed border-t border-white/5 pt-2">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MEET THE AI JUDGE + SAMPLE VERDICT PREVIEW */}
      <section
        id="verdict"
        ref={judgeVerdictRef}
        className="scroll-mt-20 py-14 sm:py-20 border-b border-white/10 bg-[#0A080D]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
          {/* Meet the AI Judge + Quote Cards with English translations */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_0.85fr] gap-4 items-center">
              <div
                data-reveal="mask"
                className={`space-y-3 ${judgeVerdictVisible ? 'is-visible' : ''}`}
              >
                <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D]">
                  MEET JUDGE KALESH
                </span>
                <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-[1.04] tracking-tight text-[#F8F5F0]">
                  Justice is blind.
                  <br />
                  <span className="italic text-[#FFD84D]">The Judge is not impressed.</span>
                </h2>
                <div className="inline-flex items-center gap-2 rounded border border-white/15 bg-[#141119] px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  <span className="w-2 h-2 rounded-full bg-[#FFD84D] animate-pulse" />
                  <span>SAMPLE BENCH PREVIEW // 5 AI JUDGES AVAILABLE</span>
                </div>
              </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {JUDGE_QUOTES.map((quote, idx) => (
                <div
                  key={idx}
                  data-reveal=""
                  style={{ '--reveal-delay': `${180 + idx * 90}ms` } as React.CSSProperties}
                  className={`rounded-lg border border-white/12 bg-[#1C1721] p-3.5 shadow-[3px_3px_0_rgba(0,0,0,0.65)] hover:border-[#FFD84D]/60 transition-colors space-y-1.5 ${
                    judgeVerdictVisible ? 'is-visible' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="block font-editorial text-2xl font-extrabold text-[#FFD84D] leading-none"
                  >
                    “
                  </span>
                  <p className="text-xs font-bold text-[#F8F5F0] leading-snug">
                    {quote.hinglish}
                  </p>
                  <p className="text-[11px] text-[#AAA2B0] leading-snug">{quote.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Official Sample Verdict Paper */}
          <div
            data-reveal="paper"
            className={`relative paper-card border-[3px] border-[#0A080D] p-5 sm:p-6 shadow-[8px_8px_0_#FF3F91] ${
              judgeVerdictVisible ? 'is-visible' : ''
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute -top-2.5 left-10 w-16 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 -rotate-3"
            />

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
                SAMPLE VERDICT — THE MISSING MAGGI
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
                  SNACKS
                </p>
                <p className="font-mono-label text-sm font-bold text-[#16111C]">A: 10</p>
                <p className="font-mono-label text-sm font-bold text-[#B61D2E]">B: 4</p>
              </div>
            </div>

            <div className="space-y-2 border-t-2 border-[#0A080D]/20 pt-3 text-xs sm:text-sm text-[#241C2B]">
              <p className="leading-relaxed">
                <strong className="font-extrabold uppercase">RULING:</strong> Roommate B claimed the
                Maggi vanished on its own while still holding a fork at 2:14 AM.
              </p>
              <div className="flex items-end justify-between gap-3 pt-1">
                <p className="leading-relaxed">
                  <strong className="font-extrabold uppercase">PENALTY (GHARELU SAZA):</strong>{' '}
                  Roommate B makes ginger chai for both and restocks the noodles.
                </p>
                <span
                  aria-hidden="true"
                  className="font-editorial italic font-bold text-base text-[#16111C]/75 shrink-0"
                >
                  — Judge Kalesh
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
