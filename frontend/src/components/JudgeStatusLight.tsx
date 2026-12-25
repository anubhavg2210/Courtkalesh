import type { JudgeSource } from '../../../shared/types';

interface JudgeStatusLightProps {
  source: JudgeSource | null;
}

export function JudgeStatusLight({ source }: JudgeStatusLightProps) {
  if (!source) return null;

  const isFallback = source === 'fallback';
  const label = isFallback ? 'Fallback response' : 'Live AI response';

  return (
    <span
      role="status"
      aria-label={label}
      title={label}
      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#0b0410] bg-[#120718]"
    >
      <span
        className={`h-2 w-2 rounded-full ${isFallback ? 'bg-[#ff334f]' : 'bg-[#42e879]'}`}
      />
    </span>
  );
}
