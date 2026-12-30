import { ArrowUp, ClipboardList, Pizza, Scale, Star, Users } from 'lucide-react';
import { CourtLogoMark } from './LandingArtwork';
import type { LandingSectionId } from './LandingNav';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingAftermathAndFooterProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const AFTERMATH_ITEMS = [
  {
    title: 'SHAREABLE VERDICT',
    desc: 'Copy or share the final court ruling card with your flatmates right away.',
    Icon: ClipboardList,
    badge: null,
  },
  {
    title: 'HOUSEHOLD PENALTY',
    desc: 'Every verdict assigns a harmless, reversible fine: chai duty, dishes, or snacks.',
    Icon: Pizza,
    badge: null,
  },
  {
    title: 'MEME & VOICE DROPS',
    desc: 'Indian neural judge voices and classic meme reactions play during every turn.',
    Icon: Star,
    badge: 'BUILT-IN',
  },
];

const FOOTER_LINKS: Array<{ id: LandingSectionId; label: string }> = [
  { id: 'court', label: 'Home' },
  { id: 'case-files', label: 'Case Examples' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'verdict', label: 'Sample Verdict' },
];

export function LandingAftermathAndFooter({
  onStartCase,
  onJoinCase,
}: LandingAftermathAndFooterProps) {
  const [aftermathRef, aftermathVisible] = useRevealOnScroll<HTMLElement>(0.15);

  const scrollToSection = (id: LandingSectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* AFTERMATH + FINAL CTA */}
      <section
        ref={aftermathRef}
        className="py-14 sm:py-20 bg-[#141119] border-b border-white/10"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] gap-10 items-center">
          {/* Aftermath Highlights */}
          <div className="space-y-6">
            <div
              data-reveal="mask"
              className={`space-y-3 ${aftermathVisible ? 'is-visible' : ''}`}
            >
              <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D]">
                JUSTICE MUST BE SERVED
              </span>
              <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-[1.04] tracking-tight text-[#F8F5F0]">
                Win the case.
                <br />
                <span className="relative inline-block italic text-[#FFD84D]">
                  Never let them forget.
                  <span
                    aria-hidden="true"
                    className="brush-underline block h-1.5 bg-[#FF3F91] mt-1 rounded-full"
                  />
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {AFTERMATH_ITEMS.map((item, idx) => {
                const { Icon } = item;
                return (
                  <div
                    key={item.title}
                    data-reveal=""
                    style={{ '--reveal-delay': `${idx * 95}ms` } as React.CSSProperties}
                    className={`rounded-lg border border-white/10 bg-[#1C1721] p-4 space-y-2 hover:border-[#FFD84D]/50 transition-colors ${
                      aftermathVisible ? 'is-visible' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className="w-5 h-5 text-[#FFD84D]" />
                      {item.badge && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-label text-[9px] font-semibold uppercase text-[#AAA2B0]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial font-bold text-sm uppercase tracking-wide text-[#FFD84D]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#AAA2B0] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final CTA */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '180ms' } as React.CSSProperties}
            className={`text-center space-y-4 rounded-xl border border-white/10 bg-[#0A080D]/70 p-6 sm:p-8 ${
              aftermathVisible ? 'is-visible' : ''
            }`}
          >
            <h2 className="brush-highlight px-5 py-3 font-editorial font-extrabold uppercase text-2xl sm:text-3xl leading-[1.06] text-[#0A080D]">
              READY TO SETTLE
              <br />
              SOME KALESH?
            </h2>

            <p className="text-sm text-[#F8F5F0]/90 font-medium">
              Start a courtroom on one phone or invite your roommate from another device.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartCase}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-md bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>Start a Case</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={onJoinCase}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-bold text-[#22E6FF] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22E6FF] rounded"
              >
                <Users className="w-4 h-4" />
                <span>Join a Friend&apos;s Case</span>
              </button>
            </div>

            <p className="font-mono-label text-[11px] text-[#AAA2B0]">
              Two roommates. One AI Judge. Zero login required.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative bg-[#0A080D] py-8">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#FFD84D]/70 to-transparent mb-7"
        />

        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="inline-flex items-center gap-2">
              <CourtLogoMark className="w-8 h-8" />
              <span className="font-editorial font-bold uppercase leading-none">
                <span className="block text-[10px] text-[#FFD84D] tracking-[0.16em]">COURT</span>
                <span className="block text-sm text-[#F8F5F0]">KALESH</span>
              </span>
            </div>

            <p className="text-xs text-[#AAA2B0] max-w-xs">
              All roommate crimes are alleged. All drama is lighthearted. For entertainment only.
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#AAA2B0]">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className="hover:text-[#FFD84D] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4 font-mono-label text-xs text-[#AAA2B0]">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 hover:text-[#FFD84D] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <span>© 2026 Court Kalesh</span>
          </div>
        </div>
      </footer>
    </>
  );
}
