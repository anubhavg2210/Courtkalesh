import { LandingAftermathAndFooter } from './LandingAftermathAndFooter';
import { LandingCaseFiles } from './LandingCaseFiles';
import { LandingHeroAndTicker } from './LandingHeroAndTicker';
import { LandingHowAndJudgeVerdict } from './LandingHowAndJudgeVerdict';
import { LandingNav } from './LandingNav';

interface LandingPageProps {
  onStartCase: (prefillCaseText?: string) => void;
}

export function LandingPage({ onStartCase }: LandingPageProps) {
  return (
    <div className="landing-surface min-h-screen w-full text-[#F8F5F0] overflow-x-hidden flex flex-col">
      <LandingNav onStartCase={() => onStartCase()} />
      <main className="flex-1">
        <LandingHeroAndTicker onStartCase={() => onStartCase()} />
        <LandingCaseFiles onSelectCase={(prefill) => onStartCase(prefill)} />
        <LandingHowAndJudgeVerdict onStartCase={() => onStartCase()} />
        <LandingAftermathAndFooter onStartCase={() => onStartCase()} />
      </main>
    </div>
  );
}
