import { LandingAftermathAndFooter } from './LandingAftermathAndFooter';
import { LandingCaseFiles } from './LandingCaseFiles';
import { LandingHeroAndTicker } from './LandingHeroAndTicker';
import { LandingHowAndJudgeVerdict } from './LandingHowAndJudgeVerdict';
import { LandingNav } from './LandingNav';

interface LandingPageProps {
  onStartCase: (prefillCaseText?: string) => void;
  onJoinCase: () => void;
}

export function LandingPage({ onStartCase, onJoinCase }: LandingPageProps) {
  return (
    <div className="landing-surface min-h-screen w-full text-[#F8F5F0] overflow-x-hidden flex flex-col">
      <LandingNav onStartCase={() => onStartCase()} onJoinCase={onJoinCase} />
      <main className="flex-1">
        <LandingHeroAndTicker onStartCase={() => onStartCase()} onJoinCase={onJoinCase} />
        <LandingCaseFiles onSelectCase={(prefill) => onStartCase(prefill)} />
        <LandingHowAndJudgeVerdict onStartCase={() => onStartCase()} onJoinCase={onJoinCase} />
        <LandingAftermathAndFooter onStartCase={() => onStartCase()} onJoinCase={onJoinCase} />
      </main>
    </div>
  );
}
