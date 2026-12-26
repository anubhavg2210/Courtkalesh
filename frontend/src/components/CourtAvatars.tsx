import { DEFAULT_P1_AVATAR, getPlayerAvatar, type PlayerAvatarId } from '../../../shared/avatars';
import { DEFAULT_JUDGE_ID, type JudgePersonaId } from '../../../shared/judges';

interface PlayerAvatarArtProps {
  avatarId?: PlayerAvatarId | string | null;
  className?: string;
}

export function PlayerAvatarArt({
  avatarId = DEFAULT_P1_AVATAR,
  className = 'w-12 h-12',
}: PlayerAvatarArtProps) {
  const meta = getPlayerAvatar(avatarId);

  return (
    <svg
      viewBox="0 0 80 80"
      className={`${className} shrink-0 rounded-lg border-2 border-[#0A080D] select-none`}
      style={{ backgroundColor: '#FAF4E8' }}
      aria-hidden="true"
    >
      {/* Accent burst backdrop */}
      <circle cx="40" cy="40" r="34" fill={meta.accentHex} opacity="0.22" />

      {meta.id === 'chai_addict' && (
        <>
          <path d="M18 32 Q22 12 40 12 Q58 12 62 32 L57 28 L23 28 Z" fill="#1D1624" stroke="#0A080D" strokeWidth="2.4" />
          <path d="M24 27 Q24 54 40 55 Q56 54 56 27 Z" fill="#E3A578" stroke="#0A080D" strokeWidth="2.4" />
          <circle cx="33" cy="36" r="5" fill="#FFF" stroke="#0A080D" strokeWidth="2" />
          <circle cx="47" cy="36" r="5" fill="#FFF" stroke="#0A080D" strokeWidth="2" />
          <circle cx="33" cy="36" r="1.7" fill="#0A080D" />
          <circle cx="47" cy="36" r="1.7" fill="#0A080D" />
          <path d="M38 36 L42 36" stroke="#0A080D" strokeWidth="2" />
          <path d="M34 46 Q40 49 46 46" fill="none" stroke="#0A080D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 76 Q20 57 40 57 Q60 57 64 76 Z" fill="#FFD84D" stroke="#0A080D" strokeWidth="2.4" />
          {/* Steaming Kulhad */}
          <path d="M51 50 L64 50 L61 68 L54 68 Z" fill="#B55B33" stroke="#0A080D" strokeWidth="2" />
          <path d="M55 46 Q53 41 56 38" fill="none" stroke="#8C4B20" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M60 46 Q58 41 61 38" fill="none" stroke="#8C4B20" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {meta.id === 'maggi_chor' && (
        <>
          <path d="M15 76 Q17 20 40 16 Q63 20 65 76 Z" fill="#231B2E" stroke="#0A080D" strokeWidth="2.4" />
          <path d="M24 28 Q24 54 40 55 Q56 54 56 28 Z" fill="#DDA074" stroke="#0A080D" strokeWidth="2.2" />
          {/* Sneaky eye mask */}
          <rect x="24" y="30" width="32" height="10" rx="4" fill="#141119" stroke="#0A080D" strokeWidth="2" />
          <circle cx="33" cy="35" r="2.2" fill="#FFD84D" />
          <circle cx="47" cy="35" r="2.2" fill="#FFD84D" />
          <path d="M33 47 Q40 52 48 45" fill="none" stroke="#0A080D" strokeWidth="2.2" strokeLinecap="round" />
          {/* Fork with noodles */}
          <path d="M54 70 L66 44" stroke="#8D99AE" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M58 44 Q64 38 69 44 Q73 50 65 53 Q58 55 58 44 Z" fill="#FFD84D" stroke="#0A080D" strokeWidth="2" />
          <path d="M60 45 Q64 43 67 48" fill="none" stroke="#D92638" strokeWidth="1.6" />
        </>
      )}

      {meta.id === 'ac_boss' && (
        <>
          {/* Winter monkey cap */}
          <path d="M20 34 Q22 10 40 10 Q58 10 60 34 Z" fill="#22E6FF" stroke="#0A080D" strokeWidth="2.4" />
          <circle cx="40" cy="10" r="4.5" fill="#FFD84D" stroke="#0A080D" strokeWidth="2" />
          <path d="M25 28 Q25 53 40 54 Q55 53 55 28 Z" fill="#E3A578" stroke="#0A080D" strokeWidth="2.2" />
          <rect x="27" y="33" width="11" height="7" rx="2" fill="#0A080D" />
          <rect x="42" y="33" width="11" height="7" rx="2" fill="#0A080D" />
          <path d="M38 36 L42 36" stroke="#0A080D" strokeWidth="2" />
          <path d="M35 46 Q40 48 45 46" fill="none" stroke="#0A080D" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 76 Q20 56 40 56 Q60 56 64 76 Z" fill="#1D1624" stroke="#0A080D" strokeWidth="2.4" />
          {/* 18C Remote */}
          <rect x="52" y="45" width="16" height="25" rx="3" fill="#FFF" stroke="#0A080D" strokeWidth="2" />
          <rect x="55" y="48" width="10" height="7" rx="1" fill="#22E6FF" stroke="#0A080D" strokeWidth="1.2" />
          <text x="60" y="54" textAnchor="middle" fill="#0A080D" fontSize="6" fontWeight="900">18</text>
          <circle cx="60" cy="61" r="2" fill="#FF3F91" />
        </>
      )}

      {meta.id === 'bartan_dodger' && (
        <>
          <path d="M20 30 Q24 12 40 12 Q56 12 60 30 Z" fill="#2D223A" stroke="#0A080D" strokeWidth="2.4" />
          <path d="M24 27 Q24 54 40 55 Q56 54 56 27 Z" fill="#D8986B" stroke="#0A080D" strokeWidth="2.2" />
          {/* Nervous sweat drop */}
          <path d="M58 26 Q62 32 58 35 Q54 32 58 26 Z" fill="#22E6FF" stroke="#0A080D" strokeWidth="1.4" />
          <circle cx="33" cy="36" r="2.3" fill="#0A080D" />
          <circle cx="47" cy="36" r="2.3" fill="#0A080D" />
          <path d="M33 47 Q40 43 47 47" fill="none" stroke="#0A080D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 76 Q20 57 40 57 Q60 57 64 76 Z" fill="#FF9E44" stroke="#0A080D" strokeWidth="2.4" />
          {/* Stacked dirty plate */}
          <ellipse cx="58" cy="63" rx="14" ry="5" fill="#F4EFE6" stroke="#0A080D" strokeWidth="2" />
          <ellipse cx="58" cy="58" rx="12" ry="4" fill="#E5DEC9" stroke="#0A080D" strokeWidth="1.8" />
          <circle cx="19" cy="54" r="4" fill="#22E6FF" opacity="0.7" stroke="#0A080D" strokeWidth="1.4" />
        </>
      )}

      {meta.id === 'night_owl' && (
        <>
          {/* Giant headphones */}
          <path d="M18 42 Q18 12 40 12 Q62 12 62 42" fill="none" stroke="#B68CFF" strokeWidth="5" strokeLinecap="round" />
          <rect x="14" y="32" width="8" height="16" rx="3" fill="#B68CFF" stroke="#0A080D" strokeWidth="2" />
          <rect x="58" y="32" width="8" height="16" rx="3" fill="#B68CFF" stroke="#0A080D" strokeWidth="2" />
          <path d="M24 27 Q24 54 40 55 Q56 54 56 27 Z" fill="#DDA074" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M24 27 Q32 16 54 24 L56 27 Z" fill="#1D1624" stroke="#0A080D" strokeWidth="2" />
          {/* Dark sleep circles + wide owl eyes */}
          <ellipse cx="33" cy="38" rx="5.5" ry="4.5" fill="#5A4E63" opacity="0.45" />
          <ellipse cx="47" cy="38" rx="5.5" ry="4.5" fill="#5A4E63" opacity="0.45" />
          <circle cx="33" cy="37" r="3" fill="#FFF" stroke="#0A080D" strokeWidth="1.5" />
          <circle cx="47" cy="37" r="3" fill="#FFF" stroke="#0A080D" strokeWidth="1.5" />
          <circle cx="33" cy="37" r="1.4" fill="#0A080D" />
          <circle cx="47" cy="37" r="1.4" fill="#0A080D" />
          <path d="M16 76 Q20 57 40 57 Q60 57 64 76 Z" fill="#312447" stroke="#0A080D" strokeWidth="2.4" />
          <rect x="52" y="52" width="14" height="20" rx="2.5" fill="#22E6FF" stroke="#0A080D" strokeWidth="2" />
          <text x="59" y="64" textAnchor="middle" fill="#0A080D" fontSize="6" fontWeight="900">2AM</text>
        </>
      )}

      {meta.id === 'wifi_moocher' && (
        <>
          <path d="M20 30 Q22 12 40 12 Q58 12 60 30 Z" fill="#1A141E" stroke="#0A080D" strokeWidth="2.4" />
          <path d="M24 27 Q24 54 40 55 Q56 54 56 27 Z" fill="#E3A578" stroke="#0A080D" strokeWidth="2.2" />
          <path d="M28 35 Q33 32 37 35" fill="none" stroke="#0A080D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M43 35 Q47 32 52 35" fill="none" stroke="#0A080D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M33 46 Q41 51 49 45" fill="none" stroke="#0A080D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 76 Q20 57 40 57 Q60 57 64 76 Z" fill="#6FFFB0" stroke="#0A080D" strokeWidth="2.4" />
          {/* Wi-Fi Signal Arcs */}
          <path d="M52 24 Q60 16 68 24" fill="none" stroke="#0A080D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M55 28 Q60 22 65 28" fill="none" stroke="#0A080D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="60" cy="31" r="2" fill="#0A080D" />
        </>
      )}
    </svg>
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
    judgeId === 'warden' ||
    judgeId === 'mama' ||
    judgeId === 'kalesh'
      ? judgeId
      : DEFAULT_JUDGE_ID;

  const bgColors: Record<JudgePersonaId, string> = {
    kalesh: '#FF3F91',
    nyayadhish: '#5B3DF5',
    mantri: '#FF9E44',
    warden: '#C82333',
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

      {id === 'warden' && (
        <>
          {/* Strict Curfew Warden + Peaked Cap + Whistle + 11PM Notice */}
          <path d="M20 96 Q24 65 50 65 Q76 65 80 96 Z" fill="#3E4C5E" stroke="#0A080D" strokeWidth="3" />
          <ellipse cx="50" cy="44" rx="15.5" ry="17" fill="#CE8B5E" stroke="#0A080D" strokeWidth="2.8" />
          {/* Stern Peaked Cap */}
          <path d="M28 31 L72 31 L66 15 Q50 11 34 15 Z" fill="#1F2733" stroke="#0A080D" strokeWidth="2.6" />
          <rect x="25" y="30" width="50" height="5.5" rx="2" fill="#0A080D" />
          <circle cx="50" cy="22" r="3.5" fill="#FFD84D" stroke="#0A080D" strokeWidth="1.5" />
          {/* Angry slanted brows */}
          <path d="M36 37 L46 40" stroke="#0A080D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M64 37 L54 40" stroke="#0A080D" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="42" cy="43" r="2" fill="#0A080D" />
          <circle cx="58" cy="43" r="2" fill="#0A080D" />
          <path d="M40 53 L60 53" stroke="#0A080D" strokeWidth="2.6" strokeLinecap="round" />
          {/* Whistle + 11PM Stamp */}
          <circle cx="34" cy="79" r="5" fill="#FFD84D" stroke="#0A080D" strokeWidth="2" />
          <rect x="34" y="75" width="9" height="4" fill="#FFD84D" stroke="#0A080D" strokeWidth="1.8" />
          <rect x="59" y="71" width="28" height="14" rx="3" fill="#FF3F91" stroke="#0A080D" strokeWidth="2" />
          <text x="73" y="81" textAnchor="middle" fill="#0A080D" fontSize="8" fontWeight="900">11PM</text>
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
