import { useEffect, useState } from 'react';
import { Menu, Play, Users, X } from 'lucide-react';
import { CourtLogoMark } from './LandingArtwork';

export type LandingSectionId = 'court' | 'case-files' | 'how-it-works' | 'verdict';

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
      setScrolled(window.scrollY > 20);

      const offset = 140;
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
      className={`sticky top-0 z-50 w-full transition-colors duration-300 anim-hero-nav ${
        scrolled
          ? 'bg-[#0A080D]/95 border-b border-white/15 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
          : 'bg-[#0A080D]/70 border-b border-white/5 backdrop-blur-sm'
      }`}
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <a
          href="#court"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('court');
          }}
          className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md shrink-0"
        >
          <CourtLogoMark className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:-rotate-6" />
          <span className="leading-none font-editorial font-bold tracking-tight uppercase">
            <span className="block text-[11px] text-[#FFD84D] tracking-[0.16em]">COURT</span>
            <span className="block text-base sm:text-lg text-[#F8F5F0] -mt-0.5">KALESH</span>
          </span>
        </a>

        {/* Minimal Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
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
                className={`relative py-1 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded ${
                  isActive ? 'text-[#FFD84D]' : 'text-[#AAA2B0] hover:text-[#F8F5F0]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#FFD84D] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Action Buttons + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onJoinCase}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-[#141119] px-3 py-2 text-xs sm:text-sm font-bold text-[#F8F5F0] hover:border-[#22E6FF] hover:text-[#22E6FF] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22E6FF]"
          >
            <Users className="w-3.5 h-3.5 text-[#22E6FF]" />
            <span>Join a Friend&apos;s Case</span>
          </button>

          <button
            type="button"
            onClick={onStartCase}
            className="inline-flex items-center gap-2 rounded-md bg-[#FFD84D] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[3px_3px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[4px_4px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F91]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start a Case</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 bg-[#141119] text-[#F8F5F0] hover:border-[#FFD84D]/60 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out border-t border-white/10 bg-[#141119] ${
          mobileOpen ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0 border-t-transparent'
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
                className={`px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#FFD84D]/15 text-[#FFD84D]'
                    : 'text-[#AAA2B0] hover:bg-white/5 hover:text-[#F8F5F0]'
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
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-md border border-[#22E6FF]/50 bg-[#0A080D] px-3 py-2.5 text-sm font-bold text-[#22E6FF] hover:bg-[#22E6FF]/10 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Join a Friend&apos;s Case</span>
          </button>
        </div>
      </div>
    </header>
  );
}
