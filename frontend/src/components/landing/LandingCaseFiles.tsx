import { SAMPLE_CASES } from '../../../../shared/mockJudge';
import {
  CeilingFanArt,
  ChargerHeistArt,
  DishesStackArt,
  MaggiPacketArt,
} from './LandingArtwork';
import { useRevealOnScroll } from './useRevealOnScroll';

interface LandingCaseFilesProps {
  onSelectCase: (prefillCaseText: string) => void;
}

interface CaseFileItem {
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
    caseNo: 'CASE #001',
    title: 'THE MAGGI MYSTERY',
    description: 'One packet. Two roommates. Zero survivors.',
    stamp: 'LAST SEEN: 02:14 AM',
    tiltClass: '-rotate-2 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'last-maggi')?.textRoman ??
      'Raat 2 baje aakhiri Maggi ka packet kiske pet mein gaya?',
    Art: MaggiPacketArt,
  },
  {
    caseNo: 'CASE #002',
    title: 'THE DISHES SCAM',
    description: 'The sink has witnessed unspeakable crimes.',
    stamp: 'ONGOING SINCE MONDAY',
    tiltClass: 'rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'sink-dishes')?.textRoman ??
      'Sink mein 3 din se rakhe bartan "bheeg rahe hain" ya itihas ban rahe hain?',
    Art: DishesStackArt,
  },
  {
    caseNo: 'CASE #003',
    title: 'THE FAN WAR',
    description: 'One wants AC. The other wants the fan. Nobody wants peace.',
    stamp: 'TEMPERATURE DISPUTED',
    tiltClass: '-rotate-1 hover:rotate-0',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'ac-temp')?.textRoman ??
      'AC 18°C par chalega ya 24°C par — room Shimla bane ya Sahara?',
    Art: CeilingFanArt,
  },
  {
    caseNo: 'CASE #004',
    title: 'THE CHARGER HEIST',
    description: 'Your charger has mysteriously become community property.',
    stamp: 'SUSPECT: ROOMMATE #2',
    tiltClass: 'rotate-2 hover:rotate-0',
    prefillText:
      'Mera phone charger roz gayab hokar roommate ke bag mein milta hai — yeh community property kab bana?',
    Art: ChargerHeistArt,
  },
];

export function LandingCaseFiles({ onSelectCase }: LandingCaseFilesProps) {
  const [sectionRef, visible] = useRevealOnScroll<HTMLElement>(0.12);

  return (
    <section
      id="case-files"
      ref={sectionRef}
      className="scroll-mt-20 py-14 sm:py-20 border-b border-white/10 bg-[#0D0A12]"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[0.85fr_1.45fr] gap-8 lg:gap-10 items-center">
        {/* Left Heading Column */}
        <div
          data-reveal="mask"
          className={`space-y-4 ${visible ? 'is-visible' : ''}`}
        >
          <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D] shadow-[3px_3px_0_#0A080D]">
            EXHIBIT A — DAILY ROOMMATE CRIMES
          </span>

          <h2 className="font-editorial font-bold text-4xl sm:text-5xl leading-[1.02] tracking-tight text-[#F8F5F0]">
            Every hostel has a{' '}
            <span className="relative inline-block italic text-[#FFD84D]">
              criminal.
              <span
                aria-hidden="true"
                className="brush-underline block h-2 bg-[#FFD84D] -mt-1 -rotate-1 rounded-full"
              />
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#AAA2B0] leading-relaxed">
            Tap any evidence file below to drag that exact dispute straight into the courtroom
            setup.
          </p>

          <div
            aria-hidden="true"
            className="hidden lg:block w-28 h-1 bg-[#FF3F91] -rotate-2 rounded-full opacity-80"
          />
        </div>

        {/* Right 4 Evidence File Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {CASE_FILES.map((item, idx) => {
            const { Art } = item;
            return (
              <button
                key={item.caseNo}
                type="button"
                onClick={() => onSelectCase(item.prefillText)}
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 95}ms` } as React.CSSProperties}
                className={`group relative text-left paper-card border-2 border-[#0A080D] p-4 shadow-[5px_5px_0_#0A080D] transition-all duration-300 cursor-pointer hover:-translate-y-2 hover:shadow-[7px_7px_0_#FFD84D] hover:border-[#FFD84D] active:translate-y-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${item.tiltClass} ${
                  visible ? 'is-visible' : ''
                }`}
              >
                {/* Masking tape strip */}
                <span
                  aria-hidden="true"
                  className="block w-12 h-3 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-5 mb-2.5 rotate-1"
                />

                {/* Contextual hover label */}
                <span className="absolute top-2.5 right-2.5 rounded bg-[#0A080D] px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase tracking-wider text-[#FFD84D] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  CASE OPENED →
                </span>

                <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#5A4E63] text-center">
                  {item.caseNo}
                </p>
                <h3 className="font-editorial font-extrabold text-base uppercase tracking-tight text-[#16111C] text-center leading-tight mt-0.5 mb-2">
                  {item.title}
                </h3>

                <div className="my-2 transition-transform duration-300 group-hover:scale-105">
                  <Art />
                </div>

                <p className="text-xs font-medium text-[#362E3E] text-center leading-snug min-h-[34px] mb-3">
                  {item.description}
                </p>

                {/* Red evidence stamp */}
                <div className="border-2 border-[#C82333] bg-[#C82333]/10 px-2 py-1 text-center transform transition-transform duration-200 group-hover:-rotate-2 group-hover:scale-[1.03]">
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
