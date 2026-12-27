interface SnackIconProps {
  className?: string;
}

/**
 * Hand-crafted comic-ink Indian samosa icon (golden crispy pyramid triangle,
 * crimped crest, flaky fold seam, and toasted crust speckles).
 */
export function SamosaIcon({ className = 'w-4 h-4' }: SnackIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`inline-block shrink-0 align-middle ${className}`}
    >
      <defs>
        <linearGradient id="ck-samosa-fill" x1="6" y1="6" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Main crispy pyramid body */}
      <path
        d="M15.4 4.2c.6-.7 1.7-.7 2.2.1l9.9 15.8c1 1.6.4 3.7-1.4 4.5-3.4 1.5-7 2.3-10.6 2.3-3.7 0-7.2-.8-10.2-2.2-1.8-.8-2.4-3-1.4-4.7L15.4 4.2Z"
        fill="url(#ck-samosa-fill)"
        stroke="#0A080D"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Shadowed folded side ridge */}
      <path
        d="M16.4 5.2c1.1 5.6 1 12.1-1.3 20.4 3.6.1 7.1-.6 10.2-2 1.2-.5 1.6-2 .9-3.1L16.4 5.2Z"
        fill="#D97706"
        opacity="0.48"
      />
      {/* Flaky center seam */}
      <path
        d="M16.3 5.5c.8 6.1.3 12.7-1.9 20.1"
        stroke="#0A080D"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Warm crust highlight on left face */}
      <path
        d="M12.6 11.2 7.5 19.6c-.4.7-.1 1.5.6 1.8 1.5.6 3.1 1.1 4.8 1.4"
        stroke="#FFF3C4"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.82"
      />
      {/* Crimped top edge accent */}
      <path
        d="M14.2 7.3c1.3-.5 2.7-.5 4 0"
        stroke="#92400E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Toasted crispy bubbles */}
      <circle cx="11.2" cy="18.2" r="1.15" fill="#92400E" opacity="0.7" />
      <circle cx="19.8" cy="17.1" r="1.05" fill="#78350F" opacity="0.68" />
      <circle cx="21.9" cy="21.1" r="0.95" fill="#78350F" opacity="0.65" />
    </svg>
  );
}

/**
 * Steaming cutting-chai glass icon matching the same comic-ink stroke weight.
 */
export function ChaiIcon({ className = 'w-4 h-4' }: SnackIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`inline-block shrink-0 align-middle ${className}`}
    >
      {/* Steam wisps */}
      <path
        d="M12.5 8.5c0-1.6 1.6-1.8 1.6-3.4M18 8.5c0-1.6 1.6-1.8 1.6-3.4"
        stroke="#F8F5F0"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Glass body */}
      <path
        d="M8.5 11.5h15l-2 15.2a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8l-2-15.2Z"
        fill="#2B1D1A"
        stroke="#0A080D"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Masala chai liquid */}
      <path
        d="M10.1 15h11.8l-1.3 11.1a1.2 1.2 0 0 1-1.2 1.1h-6.8a1.2 1.2 0 0 1-1.2-1.1L10.1 15Z"
        fill="#C26D2D"
      />
      {/* Creamy froth top */}
      <path
        d="M9.9 14.8c2-.9 4 .9 6.1 0s4.1.9 6.1 0"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Glass rim */}
      <rect
        x="7.6"
        y="10.4"
        width="16.8"
        height="2.8"
        rx="1.2"
        fill="#E5E7EB"
        stroke="#0A080D"
        strokeWidth="2"
      />
      {/* Shine stripe */}
      <path
        d="M12 17.5 13 24.5"
        stroke="#FDE68A"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
