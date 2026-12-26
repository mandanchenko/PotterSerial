import React from 'react';

interface BrandLogoProps {
  part1?: string;
  part2?: string;
  part3?: string;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  part1 = 'Seriall',
  part2 = 'Harry',
  part3 = '',
  size = 'md',
}) => {
  const iconClass =
    size === 'sm'
      ? 'h-7 w-7'
      : 'h-7 w-7 sm:h-8 sm:w-8 [@media(max-height:520px)]:h-7 [@media(max-height:520px)]:w-7';
  const textClass =
    size === 'sm'
      ? 'text-[15px] sm:text-base'
      : 'text-base sm:text-lg [@media(max-height:520px)]:text-base';

  return (
    <span className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={`${iconClass} shrink-0 text-[#2563EB] dark:text-[#22D3EE] transition-transform duration-500 ease-out group-hover:rotate-45`}
      >
        <circle
          cx="24"
          cy="24"
          r="20.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeOpacity="0.9"
        />
        <circle
          cx="24"
          cy="24"
          r="15.5"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeDasharray="3.5 2.5"
          strokeOpacity="0.65"
        />
        <path
          d="M24 9.5L36.8 31.8H11.2L24 9.5Z"
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle
          cx="24"
          cy="24.4"
          r="6.2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line
          x1="24"
          y1="9.5"
          x2="24"
          y2="31.8"
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="1.5"
        />
        <circle cx="24" cy="3.5" r="1.8" fill="currentColor" />
        <circle cx="24" cy="44.5" r="1.8" fill="currentColor" />
      </svg>

      <span className={`font-display font-extrabold tracking-tight ${textClass} leading-none`}>
        <span className="text-slate-900 dark:text-slate-100">{part1}</span>
        <span className="text-[#2563EB] dark:text-[#22D3EE]">{part2}</span>
        {part3 ? <span className="text-slate-900 dark:text-slate-100">{part3}</span> : null}
      </span>
    </span>
  );
};
