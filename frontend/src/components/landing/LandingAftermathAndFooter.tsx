import { ArrowUp, ClipboardList, Pizza, Scale, Star } from 'lucide-react';
import { CourtLogoMark } from './LandingArtwork';
import type { LandingSectionId } from './LandingNav';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingAftermathAndFooterProps {
  onStartCase: () => void;
}

const AFTERMATH_ITEMS = [
  {
    title: 'THE RECORD',
    desc: 'Shareable judgment cards turn completed disputes into permanent hostel ammunition.',
    Icon: ClipboardList,
    badge: null,
  },
  {
    title: 'THE PUNISHMENT',
    desc: 'Every verdict hands out reversible household fines: chai duty, dishes, or snack refills.',
    Icon: Pizza,
    badge: null,
  },
  {
    title: 'THE POWER-UPS',
    desc: 'Real meme voice drops and cross-examination roasts fuel future courtroom chaos.',
    Icon: Star,
    badge: 'BUILT-IN',
  },
];

const FOOTER_LINKS: Array<{ id: LandingSectionId; label: string }> = [
  { id: 'court', label: 'The Court' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'case-files', label: 'Case Files' },
  { id: 'verdict', label: 'The Verdict' },
];

export function LandingAftermathAndFooter({
  onStartCase,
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
      {/* SECTIONS 7 & 8 — AFTERMATH + FINAL CTA */}
      <section
        ref={aftermathRef}
        className="py-14 sm:py-20 bg-[#141119] border-b border-white/10"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.9fr] gap-10 items-center">
          {/* Section 7 — Aftermath */}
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

          {/* Section 8 — Final CTA */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '180ms' } as React.CSSProperties}
            className={`text-center space-y-4 rounded-xl border border-white/10 bg-[#0A080D]/60 p-6 sm:p-8 ${
              aftermathVisible ? 'is-visible' : ''
            }`}
          >
            <h2 className="brush-highlight px-5 py-3 font-editorial font-extrabold uppercase text-2xl sm:text-3xl leading-[1.02] text-[#0A080D]">
              STOP ARGUING.
              <br />
              START PROSECUTING.
            </h2>

            <p className="text-sm text-[#F8F5F0]/90 font-medium">
              That roommate dispute isn&apos;t going to settle itself.
            </p>

            <div>
              <button
                type="button"
                onClick={onStartCase}
                className="group inline-flex items-center gap-2.5 rounded-md bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>TAKE THEM TO COURT</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>

            <p className="font-mono-label text-[11px] text-[#AAA2B0]">
              Two roommates. One judge. Absolutely zero peace.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 9 — FOOTER */}
      <footer className="relative bg-[#0A080D] py-8">
        {/* Subtle animated yellow divider */}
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
              All roommate crimes are alleged. All kalesh is intentional. For entertainment only.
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
