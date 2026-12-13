import type { StampType } from '../data/greetings';

interface StampArtworkProps {
  type: StampType;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  inkColor: string;
  size?: 'sm' | 'md' | 'lg';
}

const VALUE_MAP: Record<StampType, string> = {
  sunburst: '01¢',
  olive: '05¢',
  coffee: '12¢',
  wave: '24¢',
  crescent: '48¢',
};

export function StampArtwork({
  type,
  accentColor,
  bgColor,
  borderColor,
  inkColor,
  size = 'md',
}: StampArtworkProps) {
  const dimensions =
    size === 'sm'
      ? 'w-12 h-14 p-1.5'
      : size === 'lg'
        ? 'w-20 h-24 p-2.5'
        : 'w-16 h-20 p-2';

  const iconSize = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  return (
    <div
      className={`relative select-none flex flex-col items-center justify-between rounded-[3px] border border-dashed transition-colors ${dimensions}`}
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        color: inkColor,
      }}
      aria-hidden="true"
    >
      <div className="w-full flex items-center justify-between font-mono-archival text-[8px] leading-none tracking-wider opacity-75">
        <span>HI</span>
        <span>{VALUE_MAP[type]}</span>
      </div>

      <svg
        viewBox="0 0 48 48"
        fill="none"
        className={iconSize}
        xmlns="http://www.w3.org/2000/svg"
      >
        {type === 'sunburst' && (
          <g stroke={accentColor} strokeWidth="2.1" strokeLinecap="round">
            <circle cx="24" cy="24" r="8" fill={accentColor} fillOpacity="0.16" />
            <line x1="24" y1="6" x2="24" y2="11" />
            <line x1="24" y1="37" x2="24" y2="42" />
            <line x1="6" y1="24" x2="11" y2="24" />
            <line x1="37" y1="24" x2="42" y2="24" />
            <line x1="11.3" y1="11.3" x2="14.9" y2="14.9" />
            <line x1="33.1" y1="33.1" x2="36.7" y2="36.7" />
            <line x1="36.7" y1="11.3" x2="33.1" y2="14.9" />
            <line x1="14.9" y1="33.1" x2="11.3" y2="36.7" />
          </g>
        )}

        {type === 'olive' && (
          <g stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 38C18 30 25 22 35 11" />
            <path
              d="M22 26C16 24 13 19 14 14C19 15 23 19 22 26Z"
              fill={accentColor}
              fillOpacity="0.16"
            />
            <path
              d="M28 19C34 20 38 17 39 12C34 11 29 14 28 19Z"
              fill={accentColor}
              fillOpacity="0.16"
            />
            <path
              d="M25 29C31 30 35 28 37 24C32 23 27 25 25 29Z"
              fill={accentColor}
              fillOpacity="0.16"
            />
          </g>
        )}

        {type === 'coffee' && (
          <g stroke={accentColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M11 21H31V29C31 34 27 37 21 37C15 37 11 34 11 29V21Z"
              fill={accentColor}
              fillOpacity="0.16"
            />
            <path d="M31 23H35C37.2 23 38.5 24.5 38.5 26.5C38.5 28.5 37.2 30 35 30H31" />
            <path d="M16 15C16 13 18 12.5 18 10.5" />
            <path d="M22 15C22 13 24 12.5 24 10.5" />
            <path d="M28 15C28 13 30 12.5 30 10.5" />
            <line x1="12" y1="41" x2="31" y2="41" />
          </g>
        )}

        {type === 'wave' && (
          <g stroke={accentColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 21C11 16 15 16 19 21C23 26 27 26 31 21C35 16 39 16 41 19" />
            <path d="M7 29C11 24 15 24 19 29C23 34 27 34 31 29C35 24 39 24 41 27" />
            <path d="M10 36C14 33 18 33 22 36C26 39 30 39 34 36" opacity="0.65" />
            <circle cx="33" cy="12" r="3" fill={accentColor} fillOpacity="0.22" />
          </g>
        )}

        {type === 'crescent' && (
          <g stroke={accentColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M31 32.5C23.5 32.5 17.5 26.5 17.5 19C17.5 15.8 18.6 12.9 20.5 10.6C14.4 11.7 9.8 17 9.8 23.4C9.8 30.6 15.6 36.4 22.8 36.4C27.5 36.4 31.6 33.9 33.9 30.2C33 31.6 32.1 32.5 31 32.5Z"
              fill={accentColor}
              fillOpacity="0.18"
            />
            <path d="M33 11V16M30.5 13.5H35.5" />
            <circle cx="37" cy="22" r="1.4" fill={accentColor} />
          </g>
        )}
      </svg>

      <div className="w-full text-center font-mono-archival text-[7px] uppercase tracking-[0.14em] opacity-65">
        AIR MAIL
      </div>
    </div>
  );
}
