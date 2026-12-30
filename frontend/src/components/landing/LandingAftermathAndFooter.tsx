import { ArrowUp, Scale, Users } from 'lucide-react';
import { CourtLogoMark } from './LandingArtwork';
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
          <h2 className="font-editorial font-extrabold uppercase text-2xl sm:text-4xl text-[#FAF4E8]">
            READY TO SETTLE SOME KALESH?
          </h2>
          <p className="text-sm sm:text-base text-[#BFB0A6] max-w-xl mx-auto">
            Set up on one phone in Pass &amp; Play or share a room code with your roommate on two
            separate phones.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartCase}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-6 py-3.5 text-sm sm:text-base font-bold text-[#140B09] border border-[#0A080D] shadow-[0_4px_0_#0A080D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span>Start a Case</span>
            </button>

            <button
              type="button"
              onClick={onJoinCase}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#E8B84B] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded"
            >
              <Users className="w-4 h-4" />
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
              <CourtLogoMark className="w-8 h-8" />
              <span className="font-editorial font-bold uppercase leading-none">
                <span className="block text-[10px] text-[#FFD84D] tracking-[0.16em]">COURT</span>
                <span className="block text-sm text-[#FAF4E8]">KALESH</span>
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
