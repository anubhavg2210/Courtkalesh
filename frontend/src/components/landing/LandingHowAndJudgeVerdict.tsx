import {
  ArrowRight,
  Gavel,
  MessageSquare,
  Mic,
  Scale,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { JudgeFallbackSvg, RoommateAvatarArt } from './LandingArtwork';
import { useState } from 'react';

interface LandingHowAndJudgeVerdictProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const VALUE_STEPS = [
  {
    num: '1',
    title: 'Pick a Fight',
    desc: 'Choose a preset roommate dispute or enter your own case.',
  },
  {
    num: '2',
    title: 'Defend Your Side',
    desc: 'Take alternating turns presenting your argument by text or voice.',
  },
  {
    num: '3',
    title: 'Get the Verdict',
    desc: 'See what Judge Kalesh decides and who gets household punishment.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Step 1',
    title: 'Start or Join',
    desc: 'Choose Pass & Play on one device, host a 2-phone room, or enter a friend’s room code.',
    Icon: Users,
  },
  {
    step: 'Step 2',
    title: 'Choose Your Setup',
    desc: 'Enter your player name, pick your avatar, and choose one of the supported AI Judges.',
    Icon: Scale,
  },
  {
    step: 'Step 3',
    title: 'Pick a Dispute',
    desc: 'Start with a classic roommate scenario or write your own custom dispute.',
    Icon: Sparkles,
  },
  {
    step: 'Step 4',
    title: 'Present Your Side',
    desc: 'Submit your argument by typing (up to 220 characters) or using voice dictation.',
    Icon: Mic,
  },
  {
    step: 'Step 5',
    title: 'Let the Judge Decide',
    desc: 'Judge Kalesh roasts both players, asks a follow-up question, and evaluates both sides.',
    Icon: Gavel,
  },
  {
    step: 'Step 6',
    title: 'Get the Verdict',
    desc: 'View the winner, court order, and harmless household fine, then replay or start a new case.',
    Icon: Trophy,
  },
];

export function LandingHowAndJudgeVerdict({
  onStartCase,
  onJoinCase,
}: LandingHowAndJudgeVerdictProps) {
  const [menaceImgFailed, setMenaceImgFailed] = useState(false);

  return (
    <>
      {/* SIMPLE 3-POINT OVERVIEW */}
      <section className="py-10 sm:py-12 border-b border-white/10 bg-[#18100E]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {VALUE_STEPS.map((item) => (
            <div
              key={item.num}
              className="rounded-xl border border-white/10 bg-[#120B0A] p-5 flex items-start gap-3.5"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#E8B84B] text-[#140B09] font-editorial font-extrabold text-sm shrink-0">
                {item.num}
              </span>
              <div className="space-y-1">
                <h3 className="font-editorial font-bold text-base text-[#FAF4E8]">{item.title}</h3>
                <p className="text-sm text-[#BFB0A6] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS — 6 SHORT PLAIN-ENGLISH STEPS */}
      <section
        id="how-it-works"
        className="scroll-mt-20 py-12 sm:py-16 border-b border-white/10 bg-[#120B0A]"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-mono-label text-xs font-bold uppercase tracking-widest text-[#E8B84B]">
                HOW IT WORKS
              </p>
              <h2 className="font-editorial font-bold text-2xl sm:text-3xl text-[#FAF4E8]">
                Six steps from roommate beef to courtroom verdict
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#BFB0A6] max-w-sm">
              English controls throughout, with Hindi/Hinglish judge humor you can toggle anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const { Icon } = item;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-white/12 bg-[#1A110E] p-4 sm:p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#E8B84B]">
                      {item.step}
                    </span>
                    <Icon className="w-4 h-4 text-[#E8B84B]" />
                  </div>
                  <h3 className="font-editorial font-bold text-base text-[#FAF4E8]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#BFB0A6] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E8B84B]/30 bg-[#1B110F] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2 rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-6 py-3 text-sm sm:text-base font-bold text-[#140B09] border border-[#0A080D] shadow-[0_3px_0_#0A080D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <span>Got It — Start Playing</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#120B0A] hover:border-[#E8B84B] px-4 py-3 text-xs sm:text-sm font-semibold text-[#FAF4E8] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <Users className="w-4 h-4 text-[#E8B84B]" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            <span className="font-mono-label text-xs text-[#BFB0A6]">
              No login required · Works on mobile &amp; desktop
            </span>
          </div>
        </div>
      </section>

      {/* CONCISE SAMPLE JUDGE QUOTE + SAMPLE VERDICT PAPER */}
      <section className="py-12 sm:py-16 border-b border-white/10 bg-[#160E0C]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 items-center">
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-start gap-5">
            <div className="w-40 sm:w-44 shrink-0 rounded-xl border border-[#E8B84B]/30 bg-[#1E1310] p-1.5">
              {!menaceImgFailed ? (
                <img
                  src="/landing/judge-menace.jpg"
                  alt="Judge Kalesh looking skeptical behind sunglasses"
                  onError={() => setMenaceImgFailed(true)}
                  className="w-full h-auto rounded-lg object-cover select-none"
                />
              ) : (
                <JudgeFallbackSvg compact />
              )}
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <p className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#E8B84B]">
                MEET JUDGE KALESH
              </p>
              <blockquote className="text-base sm:text-lg font-bold text-[#FAF4E8] leading-snug">
                &ldquo;Order! Saboot ke mutabik Maggi apne aap gayab nahi hui.&rdquo;
              </blockquote>
              <p className="text-xs text-[#BFB0A6]">
                <MessageSquare className="w-3.5 h-3.5 inline mr-1 text-[#E8B84B]" />
                English translation: &ldquo;Order! According to evidence, the Maggi did not vanish
                on its own.&rdquo;
              </p>
            </div>
          </div>

          <div className="paper-card rounded-xl border-2 border-[#0A080D] p-5 sm:p-6 shadow-[0_12px_28px_rgba(0,0,0,0.45)] space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-[#0A080D]/20 pb-3">
              <div>
                <h3 className="font-editorial font-extrabold text-xl uppercase tracking-tight text-[#1B1210]">
                  SAMPLE VERDICT: THE MISSING MAGGI
                </h3>
                <p className="font-mono-label text-[11px] font-semibold uppercase text-[#6A5A4F]">
                  EXAMPLE CASE RULING
                </p>
              </div>
              <span className="border-2 border-[#9B1D2C] px-2.5 py-0.5 font-editorial text-xs font-black uppercase text-[#9B1D2C]">
                GUILTY
              </span>
            </div>

            <div className="flex items-center gap-3">
              <RoommateAvatarArt />
              <div>
                <p className="font-mono-label text-[10px] font-bold uppercase text-[#6A5A4F]">
                  CASE WINNER
                </p>
                <p className="font-editorial font-extrabold text-xl text-[#1B1210]">ROOMMATE A</p>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#0A080D]/20 pt-3 text-xs sm:text-sm text-[#2A1F1B]">
              <p>
                <strong className="uppercase">Ruling:</strong> Roommate B claimed innocence while
                still holding a fork at 2:14 AM.
              </p>
              <p>
                <strong className="uppercase">Household Penalty:</strong> Buy the next 3 Maggi
                packets and make chai for both.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
