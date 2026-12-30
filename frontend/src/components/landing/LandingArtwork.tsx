import type { SVGProps } from 'react';

export function CourtLogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <g transform="rotate(-24 20 20)">
        <rect
          x="10"
          y="7"
          width="20"
          height="10"
          rx="2.5"
          fill="#FFD84D"
          stroke="#0A080D"
          strokeWidth="2.5"
        />
        <rect
          x="7.5"
          y="8.5"
          width="3.5"
          height="7"
          rx="1"
          fill="#FF3F91"
          stroke="#0A080D"
          strokeWidth="2"
        />
        <rect
          x="29"
          y="8.5"
          width="3.5"
          height="7"
          rx="1"
          fill="#FF3F91"
          stroke="#0A080D"
          strokeWidth="2"
        />
        <rect
          x="17.5"
          y="17"
          width="5"
          height="16"
          rx="2"
          fill="#FFD84D"
          stroke="#0A080D"
          strokeWidth="2.5"
        />
      </g>
      <rect
        x="6"
        y="32"
        width="28"
        height="4.5"
        rx="2"
        fill="#FFD84D"
        stroke="#0A080D"
        strokeWidth="2"
      />
    </svg>
  );
}

/** Circular golden seal with wooden gavel matching the top-left navbar badge. */
export function HeroLogoBadge(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="21" fill="url(#ckBadgeGold)" stroke="#1B0E08" strokeWidth="3" />
      <circle cx="24" cy="24" r="17" stroke="#7A4414" strokeWidth="1.2" opacity="0.55" />
      <g transform="rotate(-32 24 23)">
        <rect x="13" y="13" width="19" height="9" rx="2.5" fill="#C97B2E" stroke="#1B0E08" strokeWidth="2.4" />
        <rect x="11" y="14" width="3.5" height="7" rx="1" fill="#FFE06A" stroke="#1B0E08" strokeWidth="1.8" />
        <rect x="30.5" y="14" width="3.5" height="7" rx="1" fill="#FFE06A" stroke="#1B0E08" strokeWidth="1.8" />
        <rect x="20.5" y="22" width="4.5" height="14" rx="1.8" fill="#B56522" stroke="#1B0E08" strokeWidth="2.2" />
      </g>
      <ellipse cx="26" cy="34.5" rx="9" ry="2.6" fill="#8B4817" stroke="#1B0E08" strokeWidth="2.1" />
      <defs>
        <linearGradient id="ckBadgeGold" x1="24" y1="3" x2="24" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE98A" />
          <stop offset="0.55" stopColor="#F4B933" />
          <stop offset="1" stopColor="#D6831B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Richly inked wooden courtroom gavel positioned beside the stacked hero title. */
export function HeroComicGavel(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" {...props}>
      {/* Motion accent lines */}
      <path d="M18 38 L28 42" stroke="#FFE9A3" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
      <path d="M26 22 L34 31" stroke="#FFE9A3" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
      {/* Gavel handle */}
      <g transform="rotate(-12 62 56)">
        <path
          d="M58 56 L68 56 L74 104 C74 108 69 111 63 111 C57 111 52 108 52 104 L58 56 Z"
          fill="url(#gavelHandle)"
          stroke="#1B0E08"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <ellipse cx="63" cy="104" rx="10" ry="3.5" fill="#7A3E14" stroke="#1B0E08" strokeWidth="2.5" />
      </g>
      {/* Sound block resting underneath */}
      <path
        d="M56 106 L104 106 C106 106 107 109 105 112 L55 112 C53 109 54 106 56 106 Z"
        fill="#753915"
        stroke="#1B0E08"
        strokeWidth="3"
      />
      {/* Gavel head tilted diagonally */}
      <g transform="rotate(34 56 44)">
        <rect
          x="26"
          y="24"
          width="60"
          height="38"
          rx="9"
          fill="url(#gavelWood)"
          stroke="#1B0E08"
          strokeWidth="4"
        />
        {/* Brass rings */}
        <rect x="33" y="23" width="8" height="40" rx="2" fill="url(#gavelBrass)" stroke="#1B0E08" strokeWidth="3" />
        <rect x="71" y="23" width="8" height="40" rx="2" fill="url(#gavelBrass)" stroke="#1B0E08" strokeWidth="3" />
        {/* Top glossy highlight */}
        <path d="M44 31 H67" stroke="#FFD699" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        {/* Left/right end caps */}
        <ellipse cx="26" cy="43" rx="6" ry="16" fill="#C97B2E" stroke="#1B0E08" strokeWidth="3.5" />
        <ellipse cx="86" cy="43" rx="6" ry="16" fill="#8C4818" stroke="#1B0E08" strokeWidth="3.5" />
      </g>
      <defs>
        <linearGradient id="gavelWood" x1="56" y1="24" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E18D3C" />
          <stop offset="0.55" stopColor="#A9581C" />
          <stop offset="1" stopColor="#692F0E" />
        </linearGradient>
        <linearGradient id="gavelHandle" x1="52" y1="82" x2="74" y2="82" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C9762C" />
          <stop offset="0.5" stopColor="#944B16" />
          <stop offset="1" stopColor="#5E290C" />
        </linearGradient>
        <linearGradient id="gavelBrass" x1="0" y1="23" x2="0" y2="63" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF099" />
          <stop offset="0.5" stopColor="#E8A92C" />
          <stop offset="1" stopColor="#A36610" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function MaggiPacketArt() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-20 mx-auto drop-shadow-[2px_3px_0_rgba(10,8,13,0.28)]" aria-hidden="true">
      {/* Crinkled yellow noodle pack */}
      <path
        d="M28 12 L92 12 L88 22 L90 70 L94 79 L26 79 L30 70 L32 22 Z"
        fill="#FFD84D"
        stroke="#16111C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M28 16 L92 16" stroke="#16111C" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M28 75 L92 75" stroke="#16111C" strokeWidth="2" strokeDasharray="3 3" />
      {/* Red masala band */}
      <rect x="33" y="24" width="54" height="22" rx="3" fill="#D92638" stroke="#16111C" strokeWidth="2.5" />
      <text x="60" y="39" textAnchor="middle" fill="#FFD84D" fontSize="11" fontWeight="900" fontFamily="Space Grotesk, sans-serif">
        NOODLES
      </text>
      {/* Bowl of noodles preview */}
      <ellipse cx="60" cy="59" rx="19" ry="7" fill="#FFFDF7" stroke="#16111C" strokeWidth="2.2" />
      <path d="M46 57 Q52 52 58 57 T70 57 T75 56" fill="none" stroke="#E89C14" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M48 60 Q55 55 62 60 T73 59" fill="none" stroke="#D92638" strokeWidth="1.8" strokeLinecap="round" />
      {/* Question mark */}
      <circle cx="94" cy="20" r="9" fill="#FF3F91" stroke="#16111C" strokeWidth="2" />
      <text x="94" y="24" textAnchor="middle" fill="#0A080D" fontSize="12" fontWeight="900">?</text>
    </svg>
  );
}

export function DishesStackArt() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-20 mx-auto drop-shadow-[2px_3px_0_rgba(10,8,13,0.25)]" aria-hidden="true">
      {/* Stink waves */}
      <path d="M42 18 Q38 12 43 7" fill="none" stroke="#D92638" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M60 15 Q56 9 61 4" fill="none" stroke="#D92638" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M78 18 Q74 12 79 7" fill="none" stroke="#D92638" strokeWidth="2.2" strokeLinecap="round" />
      {/* Base stack of plates */}
      <ellipse cx="60" cy="72" rx="34" ry="8" fill="#E5DEC9" stroke="#16111C" strokeWidth="2.6" />
      <ellipse cx="58" cy="63" rx="31" ry="7.5" fill="#FAF6EB" stroke="#16111C" strokeWidth="2.6" />
      <ellipse cx="62" cy="54" rx="28" ry="7" fill="#E5DEC9" stroke="#16111C" strokeWidth="2.6" />
      {/* Top tilted bowl */}
      <g transform="rotate(-7 60 40)">
        <path
          d="M36 37 Q60 44 84 37 L78 50 Q60 56 42 50 Z"
          fill="#FAF6EB"
          stroke="#16111C"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <ellipse cx="60" cy="37" rx="24" ry="6" fill="#C9C0AA" stroke="#16111C" strokeWidth="2.4" />
        {/* Spoon sticking out */}
        <path d="M70 36 L88 18" stroke="#16111C" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 36 L88 18" stroke="#9AA3B0" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Mystery stain spots */}
      <circle cx="48" cy="64" r="2.2" fill="#C77B2B" />
      <circle cx="71" cy="72" r="2.5" fill="#C77B2B" />
    </svg>
  );
}

export function CeilingFanArt() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-20 mx-auto drop-shadow-[2px_3px_0_rgba(10,8,13,0.25)]" aria-hidden="true">
      {/* Downrod */}
      <rect x="57" y="8" width="6" height="24" fill="#3B3145" stroke="#16111C" strokeWidth="2.4" />
      <rect x="50" y="6" width="20" height="5" rx="2" fill="#16111C" />
      {/* Motion arcs */}
      <path d="M18 46 Q25 32 38 30" fill="none" stroke="#FF3F91" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M102 46 Q95 32 82 30" fill="none" stroke="#FF3F91" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
      {/* Left & Right & Front Blades */}
      <path
        d="M52 40 L16 33 Q11 36 16 42 L51 45 Z"
        fill="#705B4E"
        stroke="#16111C"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M68 40 L104 33 Q109 36 104 42 L69 45 Z"
        fill="#705B4E"
        stroke="#16111C"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M57 45 L49 74 Q60 79 71 74 L63 45 Z"
        fill="#8A7162"
        stroke="#16111C"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Motor hub */}
      <ellipse cx="60" cy="41" rx="13" ry="8" fill="#FFD84D" stroke="#16111C" strokeWidth="2.6" />
      {/* Temp conflict badges */}
      <rect x="12" y="57" width="30" height="15" rx="3" fill="#22E6FF" stroke="#16111C" strokeWidth="2" />
      <text x="27" y="68" textAnchor="middle" fill="#0A080D" fontSize="9" fontWeight="900">18°C</text>
      <rect x="78" y="57" width="30" height="15" rx="3" fill="#FF3F91" stroke="#16111C" strokeWidth="2" />
      <text x="93" y="68" textAnchor="middle" fill="#0A080D" fontSize="9" fontWeight="900">FAN</text>
    </svg>
  );
}

export function ChargerHeistArt() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-20 mx-auto drop-shadow-[2px_3px_0_rgba(10,8,13,0.28)]" aria-hidden="true">
      {/* Tangled cord */}
      <path
        d="M68 58 Q92 68 88 45 Q84 26 98 28 Q110 30 98 48 Q86 64 104 75"
        fill="none"
        stroke="#16111C"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Adapter brick */}
      <g transform="rotate(-14 50 48)">
        <rect x="34" y="34" width="32" height="32" rx="6" fill="#25202C" stroke="#16111C" strokeWidth="3" />
        {/* Prongs */}
        <rect x="20" y="42" width="14" height="5" rx="1.5" fill="#B8C0CC" stroke="#16111C" strokeWidth="2" />
        <rect x="20" y="53" width="14" height="5" rx="1.5" fill="#B8C0CC" stroke="#16111C" strokeWidth="2" />
        {/* Lightning bolt */}
        <path
          d="M52 40 L45 50 L51 50 L48 60 L57 48 L51 48 Z"
          fill="#FFD84D"
          stroke="#0A080D"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      {/* Alert spark */}
      <circle cx="96" cy="18" r="8" fill="#FFD84D" stroke="#16111C" strokeWidth="2" />
      <text x="96" y="22" textAnchor="middle" fill="#16111C" fontSize="11" fontWeight="900">!</text>
    </svg>
  );
}

export function WifiRouterArt() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-20 mx-auto drop-shadow-[2px_3px_0_rgba(10,8,13,0.28)]" aria-hidden="true">
      {/* Signal arcs */}
      <path d="M40 24 Q60 8 80 24" fill="none" stroke="#FF3F91" strokeWidth="3" strokeLinecap="round" />
      <path d="M47 32 Q60 20 73 32" fill="none" stroke="#FFD84D" strokeWidth="3" strokeLinecap="round" />
      {/* Antennas */}
      <rect x="34" y="28" width="5" height="24" rx="2" fill="#25202C" stroke="#16111C" strokeWidth="2.2" />
      <rect x="81" y="28" width="5" height="24" rx="2" fill="#25202C" stroke="#16111C" strokeWidth="2.2" />
      {/* Router body */}
      <rect x="20" y="48" width="80" height="22" rx="5" fill="#FAF6EB" stroke="#16111C" strokeWidth="3" />
      <circle cx="34" cy="59" r="3" fill="#22E6FF" stroke="#16111C" strokeWidth="1.5" />
      <circle cx="46" cy="59" r="3" fill="#FFD84D" stroke="#16111C" strokeWidth="1.5" />
      <circle cx="58" cy="59" r="3" fill="#FF3F91" stroke="#16111C" strokeWidth="1.5" />
      {/* 50/50 split tag */}
      <rect x="66" y="53" width="26" height="12" rx="2" fill="#16111C" />
      <text x="79" y="62" textAnchor="middle" fill="#FFD84D" fontSize="8" fontWeight="900">50/50?</text>
    </svg>
  );
}

export function RoommateAvatarArt() {
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0 rounded-md border-2 border-[#16111C] bg-[#CFE8F7]" aria-hidden="true">
      {/* Hair */}
      <path d="M18 32 Q22 10 42 12 Q62 12 63 32 L60 28 L20 28 Z" fill="#1E1826" stroke="#16111C" strokeWidth="2.5" />
      {/* Face */}
      <path d="M22 28 Q22 58 40 60 Q58 58 58 28 Z" fill="#E3A87C" stroke="#16111C" strokeWidth="2.5" />
      {/* Sunglasses */}
      <rect x="23" y="32" width="15" height="10" rx="2" fill="#111" stroke="#16111C" strokeWidth="2" />
      <rect x="42" y="32" width="15" height="10" rx="2" fill="#111" stroke="#16111C" strokeWidth="2" />
      <path d="M38 36 L42 36" stroke="#16111C" strokeWidth="2.5" />
      <path d="M26 35 L31 35" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M45 35 L50 35" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" />
      {/* Smirk */}
      <path d="M33 50 Q41 54 49 48" fill="none" stroke="#16111C" strokeWidth="2.5" strokeLinecap="round" />
      {/* Shirt */}
      <path d="M14 78 Q18 62 40 62 Q62 62 66 78 Z" fill="#FF3F91" stroke="#16111C" strokeWidth="2.5" />
    </svg>
  );
}

export function JudgeFallbackSvg({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 360 320"
      className={compact ? 'w-64 h-56 mx-auto' : 'w-full max-w-md mx-auto'}
      aria-label="Honourable AI Judge illustration"
    >
      {/* Pink burst rays */}
      <polygon
        points="180,14 205,74 265,36 244,98 314,96 266,144 328,176 262,190 278,242 216,214 180,262 144,214 82,242 98,190 32,176 94,144 46,96 116,98 95,36 155,74"
        fill="#FF3F91"
        opacity="0.88"
      />
      {/* Wig */}
      <path
        d="M112 114 Q96 146 112 174 Q124 184 140 164 L220 164 Q236 184 248 174 Q264 146 248 114 Q256 64 218 48 Q180 34 142 48 Q104 64 112 114 Z"
        fill="#F4EFE6"
        stroke="#0A080D"
        strokeWidth="5"
      />
      {/* Robe */}
      <path d="M88 265 Q102 176 180 176 Q258 176 272 265 Z" fill="#18131E" stroke="#0A080D" strokeWidth="5" />
      {/* White jabot */}
      <path d="M164 176 L196 176 L188 228 L172 228 Z" fill="#F8F5F0" stroke="#0A080D" strokeWidth="4" />
      {/* Face */}
      <ellipse cx="180" cy="122" rx="46" ry="52" fill="#D89265" stroke="#0A080D" strokeWidth="5" />
      {/* Sunglasses */}
      <rect x="139" y="102" width="36" height="22" rx="4" fill="#0A080D" />
      <rect x="185" y="102" width="36" height="22" rx="4" fill="#0A080D" />
      <path d="M175 110 L185 110" stroke="#0A080D" strokeWidth="5" />
      {/* Mustache */}
      <path d="M150 144 Q180 132 210 144 Q195 154 180 147 Q165 154 150 144 Z" fill="#1A141E" />
      {/* Gavel */}
      <g transform="translate(46, 86) rotate(-25 40 40)">
        <rect x="12" y="10" width="54" height="26" rx="6" fill="#B5652A" stroke="#0A080D" strokeWidth="5" />
        <rect x="33" y="36" width="12" height="58" rx="4" fill="#9E521F" stroke="#0A080D" strokeWidth="5" />
      </g>
      {/* Bench */}
      <rect x="36" y="236" width="288" height="72" rx="8" fill="#8C4B20" stroke="#0A080D" strokeWidth="5" />
      <rect x="94" y="254" width="172" height="36" rx="4" fill="#C4783A" stroke="#0A080D" strokeWidth="4" />
      <text x="180" y="278" textAnchor="middle" fill="#0A080D" fontSize="15" fontWeight="900" fontFamily="Space Grotesk, sans-serif">
        HONOURABLE AI JUDGE
      </text>
    </svg>
  );
}
