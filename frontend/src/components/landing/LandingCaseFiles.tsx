import { useState } from 'react';
import { SAMPLE_CASES } from '../../../../shared/mockJudge';
import {
  CeilingFanArt,
  DishesStackArt,
  MaggiPacketArt,
  WifiRouterArt,
} from './LandingArtwork';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingCaseFilesProps {
  onSelectCase: (prefillCaseText: string) => void;
}

interface CaseFileItem {
  id: string;
  caseNo: string;
  title: string;
  description: string;
  stamp: string;
  tiltClass: string;
  prefillText: string;
  Art: () => React.JSX.Element;
}

const CASE_FILES: CaseFileItem[] = [
  {
    id: 'last-maggi',
    caseNo: 'CASE #001',
    title: 'THE MISSING MAGGI',
    description: 'One 2 AM noodle packet. Two hungry roommates. Zero confessions.',
    stamp: 'LAST SEEN: 02:14 AM',
    tiltClass: '-rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'last-maggi')?.textRoman ??
      'Raat 2 baje aakhiri Maggi ka packet kiske pet mein aur kiske paap mein gaya?',
    Art: MaggiPacketArt,
  },
  {
    id: 'sink-dishes',
    caseNo: 'CASE #002',
    title: 'THE DIRTY DISHES DISPUTE',
    description: 'Three days of "soaking in the sink" has become hostel history.',
    stamp: 'SOAKING SINCE MONDAY',
    tiltClass: 'rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'sink-dishes')?.textRoman ??
      'Sink mein 3 din se rakhe bartan "bheeg rahe hain" ya itihas ban rahe hain?',
    Art: DishesStackArt,
  },
  {
    id: 'ac-temp',
    caseNo: 'CASE #003',
    title: 'THE AC TEMPERATURE WAR',
    description: 'One wants 18°C Siberia. The other wants 24°C. Nobody sleeps.',
    stamp: 'REMOTE DISPUTED',
    tiltClass: '-rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'ac-temp')?.textRoman ??
      'AC 18°C par chalega ya 24°C par — room Shimla bane ya Sahara?',
    Art: CeilingFanArt,
  },
  {
    id: 'wifi-bill',
    caseNo: 'CASE #004',
    title: 'THE WI-FI BILL SPLIT',
    description: 'One streams 4K reels all night. The other just takes calls.',
    stamp: '50-50 CHALLENGED',
    tiltClass: 'rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'wifi-bill')?.textRoman ??
      'Wi-Fi bill aadha-aadha kyun ho jab ek banda 4K reels aur doosra sirf meeting chalaye?',
    Art: WifiRouterArt,
  },
];

export function LandingCaseFiles({ onSelectCase }: LandingCaseFilesProps) {
  const [sectionRef, visible] = useRevealOnScroll<HTMLElement>(0.12);
  const [selectedId, setSelectedId] = useState<string>(CASE_FILES[0].id);

  return (
    <section
      id="case-files"
      ref={sectionRef}
      className="scroll-mt-20 py-12 sm:py-16 border-b border-white/10 bg-[#0D0A12]"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 space-y-7">
        {/* Centered Compact Section Header */}
        <div
          data-reveal="mask"
          className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D] shadow-[3px_3px_0_#0A080D]">
              QUICK EXAMPLE DISPUTES
            </span>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl uppercase leading-tight tracking-tight text-[#F8F5F0]">
              WHAT ARE WE FIGHTING ABOUT TODAY?
            </h2>
          </div>

          <p className="text-sm text-[#AAA2B0] max-w-md leading-relaxed">
            Tap any classic dispute below to launch setup pre-filled with that case—or write any
            custom roommate fight inside setup.
          </p>
        </div>

        {/* 4 Predefined Supported Scenario Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CASE_FILES.map((item, idx) => {
            const { Art } = item;
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.caseNo}
                type="button"
                aria-pressed={isSelected}
                onMouseEnter={() => setSelectedId(item.id)}
                onFocus={() => setSelectedId(item.id)}
                onClick={() => {
                  setSelectedId(item.id);
                  onSelectCase(item.prefillText);
                }}
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 75}ms` } as React.CSSProperties}
                className={`group relative text-left paper-card border-[3px] p-4 transition-all duration-200 cursor-pointer hover:-translate-y-1.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${
                  item.tiltClass
                } ${
                  isSelected
                    ? 'border-[#FFD84D] shadow-[6px_6px_0_#FF3F91]'
                    : 'border-[#0A080D] shadow-[5px_5px_0_#0A080D]'
                } ${visible ? 'is-visible' : ''}`}
              >
                {/* Masking tape strip */}
                <span
                  aria-hidden="true"
                  className="block w-12 h-3 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-5 mb-2.5 rotate-1"
                />

                <span
                  className={`absolute top-2.5 right-2.5 rounded px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase tracking-wider transition-opacity ${
                    isSelected
                      ? 'bg-[#0A080D] text-[#FFD84D] opacity-100'
                      : 'bg-[#0A080D] text-[#FFD84D] opacity-0 group-hover:opacity-100'
                  }`}
                >
                  USE CASE →
                </span>

                <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#5A4E63] text-center">
                  {item.caseNo}
                </p>
                <h3 className="font-editorial font-extrabold text-base uppercase tracking-tight text-[#16111C] text-center leading-tight mt-0.5 mb-2">
                  {item.title}
                </h3>

                <div className="my-2 transition-transform duration-200 group-hover:scale-105">
                  <Art />
                </div>

                <p className="text-xs font-medium text-[#362E3E] text-center leading-snug min-h-[34px] mb-3">
                  {item.description}
                </p>

                <div className="border-2 border-[#C82333] bg-[#C82333]/10 px-2 py-1 text-center">
                  <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#B61D2E]">
                    {item.stamp}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
