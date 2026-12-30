import { useState } from 'react';
import { DEFAULT_P1_AVATAR, getPlayerAvatar, type PlayerAvatarId } from '../../../shared/avatars';
import { DEFAULT_JUDGE_ID, type JudgePersonaId } from '../../../shared/judges';

interface PlayerAvatarArtProps {
  avatarId?: PlayerAvatarId | string | null;
  className?: string;
  framed?: boolean;
}

export function PlayerAvatarArt({
  avatarId = DEFAULT_P1_AVATAR,
  className = 'w-12 h-12',
  framed = true,
}: PlayerAvatarArtProps) {
  const meta = getPlayerAvatar(avatarId);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = failedSrc === meta.imagePath;

  return (
    <div
      className={`${className} shrink-0 ${
        framed ? 'rounded-lg border-2 border-[#0A080D]' : ''
      } overflow-hidden select-none bg-[#F6EFE0] flex items-center justify-center`}
      title={`${meta.labelRoman} — ${meta.taglineRoman}`}
    >
      {!showFallback ? (
        <img
          src={meta.imagePath}
          alt={meta.labelRoman}
          onError={() => setFailedSrc(meta.imagePath)}
          className="w-full h-full object-contain select-none"
        />
      ) : (
        <span className="font-editorial text-sm font-black uppercase text-[#0A080D]">
          {meta.labelRoman.slice(0, 2)}
        </span>
      )}
    </div>
  );
}

const JUDGE_IMAGE_MAP: Record<JudgePersonaId, { src: string; alt: string; initials: string }> = {
  kalesh: { src: '/judges/kalesh.jpg', alt: 'Judge Kalesh portrait', initials: 'JK' },
  nyayadhish: { src: '/judges/nyayadhish.jpg', alt: 'Maha-Nyayadhish portrait', initials: 'MN' },
  mantri: { src: '/judges/mantri.jpg', alt: 'Chai-Pe-Charcha Judge portrait', initials: 'CP' },
  surma: { src: '/judges/surma.jpg', alt: 'Surma Bhopali portrait', initials: 'SB' },
  mama: { src: '/judges/mama.jpg', alt: 'Filmi Mama portrait', initials: 'FM' },
};

interface JudgeAvatarArtProps {
  judgeId?: JudgePersonaId | string | null;
  className?: string;
}

export function JudgeAvatarArt({
  judgeId = DEFAULT_JUDGE_ID,
  className = 'w-16 h-16',
}: JudgeAvatarArtProps) {
  const id: JudgePersonaId =
    judgeId === 'nyayadhish' ||
    judgeId === 'mantri' ||
    judgeId === 'surma' ||
    judgeId === 'mama' ||
    judgeId === 'kalesh'
      ? judgeId
      : DEFAULT_JUDGE_ID;

  const meta = JUDGE_IMAGE_MAP[id];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = failedSrc === meta.src;

  return (
    <div
      className={`${className} shrink-0 rounded-xl border-2 border-[#0A080D] overflow-hidden select-none bg-[#1B120F] flex items-center justify-center`}
    >
      {!showFallback ? (
        <img
          src={meta.src}
          alt={meta.alt}
          onError={() => setFailedSrc(meta.src)}
          className="w-full h-full object-cover object-top select-none"
        />
      ) : (
        <span className="font-editorial text-sm font-black uppercase text-[#FFD84D]">
          {meta.initials}
        </span>
      )}
    </div>
  );
}
