import React from 'react';

interface WorkitLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  suffix?: string;
}

export const WorkitLogo: React.FC<WorkitLogoProps> = ({
  size = 'md',
  inverted = false,
  suffix,
}) => {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={inverted ? '#FFFFFF' : '#064C32'}
        />
        {/* Basket base */}
        <path
          d="M9.5 19H30.5L28 29.2C27.7 30.3 26.7 31 25.6 31H14.4C13.3 31 12.3 30.3 12 29.2L9.5 19Z"
          fill={inverted ? '#064C32' : '#087A48'}
        />
        {/* Basket rim */}
        <path
          d="M8 18.5C8 17.7 8.7 17 9.5 17H30.5C31.3 17 32 17.7 32 18.5C32 19.3 31.3 20 30.5 20H9.5C8.7 20 8 19.3 8 18.5Z"
          fill={inverted ? '#087A48' : '#E8F3E9'}
        />
        {/* Signature Orange Checkmark rising out of basket */}
        <path
          d="M14 14.5L18.4 18.8L27.5 9.5"
          stroke="#F47721"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Basket weave accent lines */}
        <path
          d="M16 23V27.5M20 23V27.5M24 23V27.5"
          stroke={inverted ? '#E8F3E9' : '#FFF9EF'}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight ${textSize} ${
          inverted ? 'text-white' : 'text-[#064C32]'
        }`}
      >
        WORK<span className="text-[#F47721]">IT</span>
      </span>
      {suffix && (
        <span
          className={`text-xs font-semibold tracking-tight ${
            inverted ? 'text-white/80' : 'text-[#69756E]'
          }`}
        >
          {suffix}
        </span>
      )}
    </span>
  );
};
