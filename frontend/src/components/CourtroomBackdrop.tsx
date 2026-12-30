/**
 * Layered architectural courtroom hall backdrop (mahogany wood columns,
 * burgundy velvet side drapes, warm brass sconces, and candlelit bench depth)
 * shared across the Landing Hero, Mode Select, Setup, Join, and Courtroom screens.
 */
export function CourtroomBackdrop({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${
        subtle ? 'opacity-55' : 'opacity-90'
      }`}
    >
      {/* Warm central candlelight glow + mahogany wainscoting gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 52% 38%, rgba(232,184,75,0.16) 0%, rgba(110,48,26,0.18) 45%, rgba(14,8,7,0.92) 85%)',
        }}
      />

      {/* Left & Right Burgundy Velvet Drapes + Wood Columns */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="hidden sm:block absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="woodCol" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1D100C" />
            <stop offset="35%" stopColor="#381E15" />
            <stop offset="65%" stopColor="#2A1610" />
            <stop offset="100%" stopColor="#150B08" />
          </linearGradient>
          <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2B070E" />
            <stop offset="50%" stopColor="#631524" />
            <stop offset="100%" stopColor="#3A0A14" />
          </linearGradient>
          <radialGradient id="sconceGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#E8A23B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#E8A23B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Left Burgundy Drape & Column */}
        <path d="M0 0 H155 Q115 240 132 520 L150 800 H0 Z" fill="url(#curtain)" opacity="0.88" />
        <path d="M0 0 H78 Q62 280 72 800 H0 Z" fill="#410C16" opacity="0.7" />
        <rect x="148" y="0" width="54" height="800" fill="url(#woodCol)" opacity="0.92" />
        <line x1="163" y1="0" x2="163" y2="800" stroke="#120907" strokeWidth="3" opacity="0.6" />
        <line x1="186" y1="0" x2="186" y2="800" stroke="#4D2A1E" strokeWidth="2" opacity="0.45" />

        {/* Right Burgundy Drape & Column */}
        <path d="M1440 0 H1285 Q1325 240 1308 520 L1290 800 H1440 Z" fill="url(#curtain)" opacity="0.88" />
        <path d="M1440 0 H1362 Q1378 280 1368 800 H1440 Z" fill="#410C16" opacity="0.7" />
        <rect x="1238" y="0" width="54" height="800" fill="url(#woodCol)" opacity="0.92" />
        <line x1="1253" y1="0" x2="1253" y2="800" stroke="#120907" strokeWidth="3" opacity="0.6" />
        <line x1="1276" y1="0" x2="1276" y2="800" stroke="#4D2A1E" strokeWidth="2" opacity="0.45" />

        {/* Left & Right Brass Sconces */}
        <circle cx="242" cy="235" r="115" fill="url(#sconceGlow)" />
        <rect x="234" y="218" width="16" height="32" rx="7" fill="#FFD84D" opacity="0.65" />
        <circle cx="1198" cy="235" r="115" fill="url(#sconceGlow)" />
        <rect x="1190" y="218" width="16" height="32" rx="7" fill="#FFD84D" opacity="0.65" />

        {/* Subtle Lower Wood Wainscoting Horizon */}
        <rect x="0" y="640" width="1440" height="160" fill="#1C100C" opacity="0.58" />
        <line x1="0" y1="640" x2="1440" y2="640" stroke="#E8B84B" strokeOpacity="0.16" strokeWidth="2" />
      </svg>
    </div>
  );
}
