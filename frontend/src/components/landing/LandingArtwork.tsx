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

/** Realistic turned-mahogany courtroom gavel & sound block with animated "ORDER!" double-strike. */
export function HeroComicGavel(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 180 150" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="gavelBarrelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9E4A1E" />
          <stop offset="22%" stopColor="#D67C3A" />
          <stop offset="48%" stopColor="#8F4016" />
          <stop offset="78%" stopColor="#5C240B" />
          <stop offset="100%" stopColor="#3B1506" />
        </linearGradient>
        <linearGradient id="gavelFaceGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B85C28" />
          <stop offset="50%" stopColor="#7C3411" />
          <stop offset="100%" stopColor="#431807" />
        </linearGradient>
        <linearGradient id="gavelHandleGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C46C30" />
          <stop offset="32%" stopColor="#E1924E" />
          <stop offset="68%" stopColor="#7A3412" />
          <stop offset="100%" stopColor="#3F1807" />
        </linearGradient>
        <linearGradient id="gavelBrassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4B0" />
          <stop offset="28%" stopColor="#F5C344" />
          <stop offset="62%" stopColor="#C28114" />
          <stop offset="88%" stopColor="#FFE17A" />
          <stop offset="100%" stopColor="#875209" />
        </linearGradient>
        <linearGradient id="soundBlockTop" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D2F12" />
          <stop offset="35%" stopColor="#B56129" />
          <stop offset="68%" stopColor="#8C4218" />
          <stop offset="100%" stopColor="#4E1E09" />
        </linearGradient>
        <linearGradient id="soundBlockSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3A1506" />
          <stop offset="28%" stopColor="#7F3914" />
          <stop offset="58%" stopColor="#5E270C" />
          <stop offset="100%" stopColor="#2B0F04" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow under sound block */}
      <ellipse cx="52" cy="128" rx="44" ry="9" fill="#0A0402" opacity="0.58" />

      {/* Synchronized golden impact shockwave rings */}
      <g
        className="anim-gavel-ring"
        style={{ transformOrigin: '52px 111px', transformBox: 'view-box' }}
      >
        <ellipse cx="52" cy="111" rx="34" ry="9" stroke="#FFE47A" strokeWidth="2.5" opacity="0.9" />
        <ellipse cx="52" cy="111" rx="46" ry="12" stroke="#F5B832" strokeWidth="1.6" opacity="0.6" />
      </g>

      {/* Turned walnut courtroom sound block */}
      <g
        className="anim-gavel-block"
        style={{ transformOrigin: '52px 116px', transformBox: 'view-box' }}
      >
        {/* Lower stepped rim */}
        <path
          d="M12 117 C12 111 92 111 92 117 L95 123 C95 131 9 131 9 123 Z"
          fill="url(#soundBlockSide)"
          stroke="#190B05"
          strokeWidth="2.6"
        />
        {/* Upper cylinder wall */}
        <path
          d="M17 109 L87 109 L89 117 C89 123 15 123 15 117 Z"
          fill="url(#soundBlockSide)"
          stroke="#190B05"
          strokeWidth="2.4"
        />
        {/* Polished top surface */}
        <ellipse
          cx="52"
          cy="109"
          rx="35"
          ry="8.5"
          fill="url(#soundBlockTop)"
          stroke="#190B05"
          strokeWidth="2.4"
        />
        {/* Recessed center ring on top */}
        <ellipse
          cx="52"
          cy="109"
          rx="23"
          ry="5"
          fill="none"
          stroke="#4B1D0A"
          strokeWidth="1.4"
          opacity="0.7"
        />
        {/* Brass trim ring */}
        <ellipse
          cx="52"
          cy="115"
          rx="36"
          ry="7.5"
          fill="none"
          stroke="#E5B03B"
          strokeWidth="1.4"
          opacity="0.55"
        />
        {/* Front highlight */}
        <path d="M26 106 Q52 101 77 106" stroke="#F0B173" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
      </g>

      {/* Comic / golden strike lines bursting outward from striking face */}
      <g
        className="anim-gavel-burst"
        style={{ transformOrigin: '50px 104px', transformBox: 'view-box' }}
      >
        <path d="M19 98 L7 91" stroke="#FFF0A8" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 106 L4 107" stroke="#FFD046" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M86 96 L100 88" stroke="#FFF0A8" strokeWidth="3" strokeLinecap="round" />
        <path d="M31 89 L23 76" stroke="#FFD046" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Articulated real courtroom hammer pivoting from grip end (154, 86) */}
      <g
        className="anim-gavel-strike"
        style={{ transformOrigin: '154px 86px', transformBox: 'view-box' }}
      >
        {/* Long slender turned mahogany handle */}
        <path
          d="M57 54 L144 82 C148 80 154 79 158 82 C164 85 164 93 158 96 C153 98 147 96 143 92 L54 64 Z"
          fill="url(#gavelHandleGrad)"
          stroke="#1A0B05"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Subtle turned lathe grooves & neck rings on handle */}
        <path d="M74 59.5 L72 69" stroke="#3B1506" strokeWidth="1.6" opacity="0.65" />
        <path d="M126 76 L124 85" stroke="#3B1506" strokeWidth="1.6" opacity="0.6" />
        <path d="M138 79.5 L136 89.5" stroke="#E5B03B" strokeWidth="2.2" opacity="0.7" />
        {/* Specular highlight along top of handle */}
        <path d="M62 56.5 L146 83.5" stroke="#FFE0B2" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

        {/* Brass ferrule collar where handle joins head */}
        <g transform="rotate(17.5 60 59)">
          <rect x="52" y="51" width="14" height="16" rx="2" fill="url(#gavelBrassGrad)" stroke="#1A0B05" strokeWidth="2.2" />
        </g>

        {/* Gavel Head (hourglass-turned mallet perpendicular to handle) */}
        <g transform="rotate(17.5 56 58)">
          {/* Stepped bottom striking base */}
          <path
            d="M36 87 C36 82 76 82 76 87 L78 96 C78 103 34 103 34 96 Z"
            fill="url(#gavelBarrelGrad)"
            stroke="#1A0B05"
            strokeWidth="2.8"
          />
          <ellipse cx="56" cy="96" rx="22" ry="6.2" fill="url(#gavelFaceGrad)" stroke="#1A0B05" strokeWidth="2.4" />
          <ellipse cx="56" cy="96" rx="14" ry="3.4" fill="none" stroke="#341205" strokeWidth="1.2" opacity="0.65" />

          {/* Lower brass ferrule band */}
          <rect x="35.5" y="79.5" width="41" height="8" rx="2.5" fill="url(#gavelBrassGrad)" stroke="#1A0B05" strokeWidth="2.4" />
          <path d="M40 82 H62" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

          {/* Hourglass-turned central barrel */}
          <path
            d="M36.5 34 Q42 57 36.5 80 L75.5 80 Q70 57 75.5 34 Z"
            fill="url(#gavelBarrelGrad)"
            stroke="#1A0B05"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Turned waist detail + wood grain highlights */}
          <path d="M44 37 Q48 57 44 77" stroke="#F0AE73" strokeWidth="2.4" strokeLinecap="round" opacity="0.38" />
          <path d="M52 38 Q54 57 52 76" stroke="#3B1506" strokeWidth="1.3" opacity="0.35" />
          <path d="M64 38 Q61 57 64 76" stroke="#2D0F04" strokeWidth="1.8" opacity="0.4" />

          {/* Subtle center brass inlay band */}
          <path d="M39.5 55 Q56 58 72.5 55" stroke="url(#gavelBrassGrad)" strokeWidth="3.8" strokeLinecap="round" />

          {/* Upper brass ferrule band */}
          <rect x="35.5" y="27.5" width="41" height="8" rx="2.5" fill="url(#gavelBrassGrad)" stroke="#1A0B05" strokeWidth="2.4" />
          <path d="M40 30 H62" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />

          {/* Stepped top face */}
          <path
            d="M34 21 C34 14 78 14 78 21 L76 28 C76 32 36 32 36 28 Z"
            fill="url(#gavelBarrelGrad)"
            stroke="#1A0B05"
            strokeWidth="2.8"
          />
          <ellipse cx="56" cy="20" rx="22" ry="6.2" fill="url(#gavelFaceGrad)" stroke="#1A0B05" strokeWidth="2.4" />
          <ellipse cx="56" cy="20" rx="14" ry="3.4" fill="none" stroke="#E8A972" strokeWidth="1.2" opacity="0.45" />
        </g>
      </g>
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
