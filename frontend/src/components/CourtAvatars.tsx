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

  const bgColors: Record<JudgePersonaId, string> = {
    kalesh: '#FF3F91',
    nyayadhish: '#5B3DF5',
    mantri: '#FF9E44',
    surma: '#C82333',
    mama: '#22E6FF',
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} shrink-0 rounded-xl border-2 border-[#0A080D] select-none`}
      style={{ backgroundColor: '#16111C' }}
      aria-hidden="true"
    >
      {/* Stylized starburst badge behind each Judge */}
      <circle cx="50" cy="50" r="42" fill={bgColors[id]} opacity="0.28" />
      <circle cx="50" cy="50" r="35" fill={bgColors[id]} opacity="0.22" />

      {id === 'kalesh' && (
        <>
          {/* White Judge Wig + Robe + Sunglasses + Gavel */}
          <path d="M26 42 Q20 52 27 60 Q32 63 36 56 L64 56 Q68 63 73 60 Q80 52 74 42 Q76 22 50 18 Q24 22 26 42 Z" fill="#F4EFE6" stroke="#0A080D" strokeWidth="3" />
          <path d="M20 96 Q25 65 50 65 Q75 65 80 96 Z" fill="#1E1826" stroke="#0A080D" strokeWidth="3" />
          <path d="M44 65 L56 65 L53 84 L47 84 Z" fill="#F8F5F0" stroke="#0A080D" strokeWidth="2.2" />
          <ellipse cx="50" cy="43" rx="16" ry="18" fill="#D89265" stroke="#0A080D" strokeWidth="2.8" />
          <rect x="35" y="36" width="13" height="9" rx="2" fill="#0A080D" />
          <rect x="52" y="36" width="13" height="9" rx="2" fill="#0A080D" />
          <path d="M48 39 L52 39" stroke="#0A080D" strokeWidth="2.5" />
          <path d="M40 52 Q50 47 60 52 Q54 56 50 53 Q46 56 40 52 Z" fill="#1A141E" />
          {/* Gavel badge bottom-right */}
          <g transform="translate(65, 62) rotate(-25 14 14)">
            <rect x="5" y="4" width="18" height="9" rx="2" fill="#FFD84D" stroke="#0A080D" strokeWidth="2.2" />
            <rect x="12" y="13" width="4" height="17" rx="1.5" fill="#B5652A" stroke="#0A080D" strokeWidth="2" />
          </g>
        </>
      )}

      {id === 'nyayadhish' && (
        <>
          {/* Deep Baritone Quiz-Show Crown Host */}
          <path d="M19 96 Q24 64 50 64 Q76 64 81 96 Z" fill="#2A1F47" stroke="#0A080D" strokeWidth="3" />
          <path d="M35 64 L50 82 L65 64" fill="none" stroke="#FFD84D" strokeWidth="3" />
          <path d="M32 38 Q30 16 50 15 Q70 16 68 38 Z" fill="#E6E1EB" stroke="#0A080D" strokeWidth="2.8" />
          <ellipse cx="50" cy="44" rx="16" ry="18" fill="#D49166" stroke="#0A080D" strokeWidth="2.8" />
          {/* Silver French Beard */}
          <path d="M37 48 Q50 67 63 48 Q56 55 50 55 Q44 55 37 48 Z" fill="#E6E1EB" stroke="#0A080D" strokeWidth="2.2" />
          <rect x="37" y="37" width="10" height="7" rx="1.5" fill="none" stroke="#FFD84D" strokeWidth="2.2" />
          <rect x="53" y="37" width="10" height="7" rx="1.5" fill="none" stroke="#FFD84D" strokeWidth="2.2" />
          <circle cx="42" cy="40.5" r="1.8" fill="#0A080D" />
          <circle cx="58" cy="40.5" r="1.8" fill="#0A080D" />
          {/* Host headset mic + LOCK badge */}
          <path d="M32 42 L29 53 L41 56" fill="none" stroke="#22E6FF" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="61" y="72" width="28" height="14" rx="3" fill="#FFD84D" stroke="#0A080D" strokeWidth="2" />
          <text x="75" y="82" textAnchor="middle" fill="#0A080D" fontSize="8" fontWeight="900">LOCK</text>
        </>
      )}

      {id === 'mantri' && (
        <>
          {/* Chai-Pe-Charcha Orator + Kurta Jacket + Chai + Mic */}
          <path d="M20 96 Q24 65 50 65 Q76 65 80 96 Z" fill="#FAF4E8" stroke="#0A080D" strokeWidth="3" />
          <path d="M28 96 L35 66 L50 76 L65 66 L72 96 Z" fill="#FF9E44" stroke="#0A080D" strokeWidth="2.5" />
          <path d="M33 36 Q34 15 50 15 Q66 15 67 36 Z" fill="#DCD6E2" stroke="#0A080D" strokeWidth="2.8" />
          <ellipse cx="50" cy="42" rx="15.5" ry="17.5" fill="#DDA074" stroke="#0A080D" strokeWidth="2.8" />
          {/* Silver mustache & beard trim */}
          <path d="M35 45 Q50 62 65 45 L62 56 Q50 65 38 56 Z" fill="#ECE8F0" stroke="#0A080D" strokeWidth="2" />
          <rect x="38" y="34" width="10" height="7" rx="2" fill="#FFFDF7" fillOpacity="0.35" stroke="#0A080D" strokeWidth="2" />
          <rect x="52" y="34" width="10" height="7" rx="2" fill="#FFFDF7" fillOpacity="0.35" stroke="#0A080D" strokeWidth="2" />
          <circle cx="43" cy="37.5" r="1.7" fill="#0A080D" />
          <circle cx="57" cy="37.5" r="1.7" fill="#0A080D" />
          {/* Steaming Kulhad + Podium Mic */}
          <path d="M16 74 L28 74 L26 91 L18 91 Z" fill="#B55B33" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M21 69 Q19 64 22 61" fill="none" stroke="#FFD84D" strokeWidth="2" strokeLinecap="round" />
          <rect x="74" y="64" width="7" height="12" rx="3" fill="#22E6FF" stroke="#0A080D" strokeWidth="2" />
          <path d="M77.5 76 L77.5 92" stroke="#0A080D" strokeWidth="2.6" />
        </>
      )}

      {id === 'surma' && (
        <>
          {/* Surma Bhopali + Crimson Topi + Waistcoat + Twirled Mustache + BHOPAL Badge */}
          <path d="M19 96 Q24 65 50 65 Q76 65 81 96 Z" fill="#FAF4E8" stroke="#0A080D" strokeWidth="3" />
          <path d="M27 96 L35 66 L50 78 L65 66 L73 96 Z" fill="#C82333" stroke="#0A080D" strokeWidth="2.5" />
          <path d="M45 69 L50 88 L55 69" fill="none" stroke="#FFD84D" strokeWidth="2" />
          <ellipse cx="50" cy="44" rx="15.5" ry="17" fill="#D89265" stroke="#0A080D" strokeWidth="2.8" />
          {/* Classic Bhopali Topi Cap */}
          <path d="M32 32 L68 32 L65 18 Q50 13 35 18 Z" fill="#C82333" stroke="#0A080D" strokeWidth="2.6" />
          <path d="M32 28 H68" stroke="#FFD84D" strokeWidth="2.6" />
          {/* Raised Comic Brows + Round Glasses */}
          <path d="M36 35 Q41 32 46 36" fill="none" stroke="#0A080D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M54 36 Q59 31 64 35" fill="none" stroke="#0A080D" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="42" cy="41.5" r="5" fill="#FFFDF7" fillOpacity="0.25" stroke="#0A080D" strokeWidth="2" />
          <circle cx="58" cy="41.5" r="5" fill="#FFFDF7" fillOpacity="0.25" stroke="#0A080D" strokeWidth="2" />
          <path d="M47 41.5 H53" stroke="#0A080D" strokeWidth="2" />
          <circle cx="42" cy="41.5" r="1.8" fill="#0A080D" />
          <circle cx="58" cy="41.5" r="1.8" fill="#0A080D" />
          {/* Twirled Bhopali Handlebar Mustache */}
          <path d="M33 50 Q38 56 50 51 Q62 56 67 50 Q62 50 50 47 Q38 50 33 50 Z" fill="#181220" stroke="#0A080D" strokeWidth="1.5" />
          <path d="M44 55 Q50 59 56 55" fill="none" stroke="#0A080D" strokeWidth="2" strokeLinecap="round" />
          {/* Gold BHOPAL Stamp */}
          <rect x="57" y="72" width="32" height="14" rx="3" fill="#FFD84D" stroke="#0A080D" strokeWidth="2" />
          <text x="73" y="81.5" textAnchor="middle" fill="#0A080D" fontSize="6.8" fontWeight="900">BHOPAL</text>
        </>
      )}

      {id === 'mama' && (
        <>
          {/* Filmi Mama + Retro Hair + Aviators + Clapperboard */}
          <path d="M18 96 Q24 65 50 65 Q76 65 82 96 Z" fill="#FF3F91" stroke="#0A080D" strokeWidth="3" />
          <path d="M39 65 L50 86 L61 65 Z" fill="#FFD84D" stroke="#0A080D" strokeWidth="2.4" />
          {/* Dramatic Pompadour */}
          <path d="M29 36 Q24 12 52 12 Q74 14 70 36 Q60 27 48 29 Q36 30 29 36 Z" fill="#181220" stroke="#0A080D" strokeWidth="2.6" />
          <ellipse cx="50" cy="44" rx="15.5" ry="17" fill="#E3A578" stroke="#0A080D" strokeWidth="2.8" />
          {/* Aviator shades */}
          <path d="M35 37 H48 L46 47 Q40 49 35 45 Z" fill="#22E6FF" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M52 37 H65 L65 45 Q60 49 54 47 Z" fill="#22E6FF" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M48 39 L52 39" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M41 53 Q50 59 60 51" fill="none" stroke="#0A080D" strokeWidth="2.5" strokeLinecap="round" />
          {/* Bollywood Clapperboard */}
          <g transform="translate(62, 65) rotate(-10 15 12)">
            <rect x="0" y="6" width="28" height="20" rx="2" fill="#181220" stroke="#0A080D" strokeWidth="2.2" />
            <rect x="0" y="0" width="28" height="7" rx="1.5" fill="#FFD84D" stroke="#0A080D" strokeWidth="2.2" />
            <path d="M6 0 L10 7 M15 0 L19 7 M23 0 L27 7" stroke="#0A080D" strokeWidth="2" />
          </g>
        </>
      )}
    </svg>
  );
}
