import { useEffect, useState } from 'react';
import { Menu, Play, Users, X } from 'lucide-react';
import { HeroLogoBadge } from './LandingArtwork';

export type LandingSectionId = 'court' | 'case-files' | 'how-it-works';

interface LandingNavProps {
  onStartCase: () => void;
  onJoinCase: () => void;
}

const NAV_LINKS: Array<{ id: LandingSectionId; label: string }> = [
  { id: 'court', label: 'Home' },
  { id: 'how-it-works', label: 'How It Works' },
];

export function LandingNav({ onStartCase, onJoinCase }: LandingNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<LandingSectionId>('court');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const offset = 150;
      let current: LandingSectionId = 'court';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const scrollToSection = (id: LandingSectionId) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-[#120B09]/95 border-b border-[#E8B84B]/25 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.55)]'
          : 'bg-gradient-to-b from-[#0E0806]/90 via-[#120A08]/60 to-transparent border-b border-transparent'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        <a
          href="#court"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('court');
          }}
          className="inline-flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md shrink-0"
        >
          <HeroLogoBadge className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:-rotate-6 drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)]" />
          <span className="leading-[0.86] font-comic-title uppercase -rotate-2 drop-shadow-[0_2px_0_#1B0E08]">
            <span className="block text-[16px] sm:text-[18px] tracking-wide text-[#FFF8EA]">
              COURT
            </span>
            <span className="block text-[16px] sm:text-[18px] tracking-wide text-[#FFCF3E]">
              KALESH
            </span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className={`relative py-1 text-sm font-bold tracking-wide transition-colors drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded ${
                  isActive ? 'text-[#FFF8EA]' : 'text-[#EADFD5]/90 hover:text-[#FFD84D]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[3px] rounded-full bg-[#FFCF3E] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onStartCase}
            className="hero-pill-gold inline-flex items-center gap-1.5 rounded-full px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <span>Start a Case</span>
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onJoinCase}
            className="hero-pill-outline hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <span>Join a Friend&apos;s Case</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E8B84B]/50 bg-[#1B110D]/90 text-[#FAF4E8] hover:border-[#FFD84D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-200 border-t border-white/10 bg-[#160E0B]/98 backdrop-blur-md ${
          mobileOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0 border-t-transparent'
        }`}
      >
        <div className="px-4 py-3 flex flex-col gap-1.5">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#E8B84B]/18 text-[#FFD84D]'
                    : 'text-[#EADFD5] hover:bg-white/5 hover:text-[#FAF4E8]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJoinCase();
            }}
            className="hero-pill-outline mt-1 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#FFCF3E]" />
            <span>Join a Friend&apos;s Case</span>
          </button>
        </div>
      </div>
    </header>
  );
}
