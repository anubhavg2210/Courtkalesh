import { ArrowUp, Play, Users } from 'lucide-react';
import { HeroLogoBadge } from './LandingArtwork';
import type { LandingSectionId } from './LandingNav';

interface LandingAftermathAndFooterProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const FOOTER_LINKS: Array<{ id: LandingSectionId; label: string }> = [
  { id: 'court', label: 'Home' },
  { id: 'case-files', label: 'Disputes' },
  { id: 'how-it-works', label: 'How It Works' },
];

export function LandingAftermathAndFooter({
  onStartCase,
  onJoinCase,
}: LandingAftermathAndFooterProps) {
  const scrollToSection = (id: LandingSectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Concise Final CTA */}
      <section className="py-12 sm:py-16 bg-[#140D0B] border-b border-white/10">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="font-condensed-punch font-extrabold italic uppercase text-3xl sm:text-5xl tracking-wide text-[#FFF8EA]">
            READY TO SETTLE SOME KALESH?
          </h2>
          <p className="text-sm sm:text-base text-[#D6C7BE] max-w-xl mx-auto">
            Set up on one phone in Pass &amp; Play or share a room code with your roommate on two
            separate phones.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartCase}
              className="hero-pill-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm sm:text-base font-extrabold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>Start a Case</span>
            </button>

            <button
              type="button"
              onClick={onJoinCase}
              className="hero-pill-outline w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm sm:text-base font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Join a Friend&apos;s Case</span>
            </button>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="bg-[#0F0908] py-8">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="inline-flex items-center gap-2">
              <HeroLogoBadge className="w-8 h-8" />
              <span className="font-comic-title uppercase leading-[0.86] -rotate-2">
                <span className="block text-[13px] text-[#FFF8EA] tracking-wide">COURT</span>
                <span className="block text-[13px] text-[#FFCF3E] tracking-wide">KALESH</span>
              </span>
            </div>
            <p className="text-xs text-[#BFB0A6]">
              For entertainment only. Zero legal authority.
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#BFB0A6]">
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

          <div className="flex items-center gap-4 font-mono-label text-xs text-[#BFB0A6]">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 hover:text-[#FFD84D] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <span>© 2026 Court Kalesh</span>
          </div>
        </div>
      </footer>
    </>
  );
}
