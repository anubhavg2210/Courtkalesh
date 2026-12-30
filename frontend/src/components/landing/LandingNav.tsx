import { useEffect, useState } from 'react';
import { Menu, Play, Users, X } from 'lucide-react';
import { CourtLogoMark } from './LandingArtwork';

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
      setScrolled(window.scrollY > 20);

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
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#120b0a]/95 border-b border-[#E8B84B]/20 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
          : 'bg-[#120b0a]/75 border-b border-white/10 backdrop-blur-sm'
      }`}
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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
            <span className="block text-base sm:text-lg text-[#FAF4E8] -mt-0.5">KALESH</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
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
                  isActive ? 'text-[#FFD84D]' : 'text-[#D6C7BE] hover:text-[#FAF4E8]'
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

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onStartCase}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-[#140B09] border border-[#0A080D] shadow-[0_2px_0_#0A080D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <span>Start a Case</span>
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onJoinCase}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E8B84B]/35 bg-[#221512] hover:border-[#E8B84B]/70 px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF4E8] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <span>Join a Friend&apos;s Case</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-[#1E1310] text-[#FAF4E8] hover:border-[#E8B84B]/60 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-200 border-t border-white/10 bg-[#1A100D] ${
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
                className={`px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#E8B84B]/15 text-[#FFD84D]'
                    : 'text-[#D6C7BE] hover:bg-white/5 hover:text-[#FAF4E8]'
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
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#E8B84B]/35 bg-[#120b0a] px-3 py-2.5 text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#E8B84B]" />
            <span>Join a Friend&apos;s Case</span>
          </button>
        </div>
      </div>
    </header>
  );
}
