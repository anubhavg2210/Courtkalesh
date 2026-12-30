import { useState } from 'react';
import { SAMPLE_CASES } from '../../../../shared/mockJudge';
import {
  CeilingFanArt,
  DishesStackArt,
  MaggiPacketArt,
  WifiRouterArt,
} from './LandingArtwork';

interface LandingCaseFilesProps {
  onSelectCase: (prefillCaseText: string) => void;
}

interface CaseFileItem {
  id: string;
  caseNo: string;
  title: string;
  description: string;
  prefillText: string;
  Art: () => React.JSX.Element;
}

const CASE_FILES: CaseFileItem[] = [
  {
    id: 'last-maggi',
    caseNo: 'CASE #01',
    title: 'The Missing Maggi',
    description: 'One 2 AM packet vanished. Two hungry roommates. Zero confessions.',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'last-maggi')?.textRoman ??
      'Raat 2 baje aakhiri Maggi ka packet kiske pet mein aur kiske paap mein gaya?',
    Art: MaggiPacketArt,
  },
  {
    id: 'ac-temp',
    caseNo: 'CASE #02',
    title: 'The AC Temperature War',
    description: '18°C Siberia vs 24°C desert mode. Nobody gets peaceful sleep.',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'ac-temp')?.textRoman ??
      'AC 18°C par chalega ya 24°C par — room Shimla bane ya Sahara?',
    Art: CeilingFanArt,
  },
  {
    id: 'sink-dishes',
    caseNo: 'CASE #03',
    title: 'The Dirty Dishes Dispute',
    description: 'Three days of "soaking in the sink" has become hostel archaeology.',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'sink-dishes')?.textRoman ??
      'Sink mein 3 din se rakhe bartan "bheeg rahe hain" ya itihas ban rahe hain?',
    Art: DishesStackArt,
  },
  {
    id: 'wifi-bill',
    caseNo: 'CASE #04',
    title: 'The Wi-Fi Bill Split',
    description: 'One streams 4K all night while the other only joins work calls.',
    prefillText:
      SAMPLE_CASES.find((c) => c.id === 'wifi-bill')?.textRoman ??
      'Wi-Fi bill aadha-aadha kyun ho jab ek banda 4K reels aur doosra sirf meeting chalaye?',
    Art: WifiRouterArt,
  },
];

export function LandingCaseFiles({ onSelectCase }: LandingCaseFilesProps) {
  const [selectedId, setSelectedId] = useState<string>(CASE_FILES[0].id);

  return (
    <section
      id="case-files"
      className="scroll-mt-20 py-10 sm:py-14 border-b border-white/10 bg-[#140D0B]"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="font-condensed-punch font-extrabold italic text-3xl sm:text-4xl uppercase tracking-wide text-[#FFF8EA]">
              WHAT ARE WE FIGHTING ABOUT TODAY?
            </h2>
            <p className="text-sm text-[#D6C7BE]">
              Pick an example dispute to pre-fill setup, or type your own custom argument inside.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CASE_FILES.map((item) => {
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
                className={`group text-left paper-card rounded-xl border-2 p-4 transition-all duration-150 cursor-pointer hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${
                  isSelected
                    ? 'border-[#E8B84B] shadow-[0_10px_24px_rgba(0,0,0,0.45)]'
                    : 'border-[#0A080D] shadow-[0_4px_12px_rgba(0,0,0,0.3)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#6A5A4F]">
                    {item.caseNo}
                  </span>
                  <span
                    className={`font-mono-label text-[10px] font-bold uppercase tracking-wider ${
                      isSelected ? 'text-[#7A1C2E]' : 'text-[#5A4E63] opacity-75 group-hover:opacity-100'
                    }`}
                  >
                    Use Case →
                  </span>
                </div>

                <div className="my-2">
                  <Art />
                </div>

                <h3 className="font-editorial font-extrabold text-base text-[#1B1210] mt-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#43352E] leading-relaxed mt-1">{item.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
