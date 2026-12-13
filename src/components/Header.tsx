import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function getTimeContext(date: Date): { label: string; clock: string } {
  const hour = date.getHours();
  let label = 'Good evening';
  if (hour >= 5 && hour < 12) label = 'Good morning';
  else if (hour >= 12 && hour < 17) label = 'Good afternoon';
  else if (hour >= 17 && hour < 22) label = 'Good evening';
  else label = 'Quiet night';

  const clock = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return { label, clock };
}

export function Header({ soundEnabled, onToggleSound }: HeaderProps) {
  const [timeInfo, setTimeInfo] = useState(() => getTimeContext(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeInfo(getTimeContext(new Date()));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DFD3]/80 bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <a
          href="#top"
          className="group inline-flex items-baseline gap-0.5 text-3xl leading-none tracking-tight text-[#1C1917] transition-opacity hover:opacity-80"
          aria-label="hi. home"
        >
          <span className="font-serif-editorial italic">hi</span>
          <span className="font-serif-editorial text-[#D95D39] transition-transform duration-300 group-hover:scale-125">
            .
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#5E574F] md:flex"
        >
          <a href="#top" className="transition-colors hover:text-[#1C1917]">
            Say Hi
          </a>
          <a href="#studio" className="transition-colors hover:text-[#1C1917]">
            Postcard Studio
          </a>
          <a href="#atlas" className="transition-colors hover:text-[#1C1917]">
            24 Languages
          </a>
          <a href="#wall" className="transition-colors hover:text-[#1C1917]">
            Greeting Wall
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#E7DFD3] bg-[#FFFDF8] px-3 py-1.5 text-xs text-[#6B645B] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2B5B4E]" aria-hidden="true" />
            <span>{timeInfo.label}</span>
            <span className="text-[#CFC5B7]">·</span>
            <span className="font-mono-archival text-[11px] text-[#1C1917]">
              {timeInfo.clock}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD3] bg-[#FFFDF8] text-[#5E574F] transition-colors hover:border-[#CFC5B7] hover:text-[#1C1917] cursor-pointer"
            aria-label={soundEnabled ? 'Mute tactile chimes' : 'Enable tactile chimes'}
            title={soundEnabled ? 'Chimes on' : 'Chimes muted'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
