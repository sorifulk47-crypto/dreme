interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export function BrandLogo({ compact = false, showTagline = true }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 text-left">
      {/* Golden shopping bag icon matching approved Dream Shop design */}
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 42 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 sm:w-[38px] sm:h-[38px]"
      >
        <defs>
          <linearGradient id="dsBagGold" x1="8" y1="6" x2="34" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFE98A" />
            <stop offset="0.5" stopColor="#F2B933" />
            <stop offset="1" stopColor="#C98A16" />
          </linearGradient>
        </defs>
        <path
          d="M15 14V11.5C15 8.186 17.686 5.5 21 5.5C24.314 5.5 27 8.186 27 11.5V14"
          stroke="url(#dsBagGold)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M9.5 14H32.5L35 33.5C35.25 35.4 33.76 37 31.85 37H10.15C8.24 37 6.75 35.4 7 33.5L9.5 14Z"
          fill="url(#dsBagGold)"
        />
        <path
          d="M16.5 22C17.2 24.4 19 25.8 21 25.8C23 25.8 24.8 24.4 25.5 22"
          stroke="#0A0A0C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif font-bold tracking-tight gold-text-gradient ${
            compact ? 'text-lg sm:text-xl' : 'text-[19px] sm:text-[26px]'
          }`}
        >
          Dream Shop
        </span>
        {showTagline && (
          <span className="hidden sm:block text-[10px] sm:text-[11px] text-[#E5C76B]/85 tracking-wide -mt-0.5">
            Everything You Love, One Place
          </span>
        )}
      </span>
    </span>
  );
}
