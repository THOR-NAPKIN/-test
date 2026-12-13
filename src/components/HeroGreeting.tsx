import { useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Hand,
  Mail,
  Shuffle,
  Volume2,
} from 'lucide-react';
import type { Greeting } from '../data/greetings';
import { playWarmChime, speakGreeting } from '../utils/audio';

interface FloatingStamp {
  id: number;
  text: string;
  xOffset: number;
  rotation: number;
  color: string;
}

interface HeroGreetingProps {
  greetings: Greeting[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onUseInPostcard: (greeting: Greeting) => void;
  soundEnabled: boolean;
  totalWaves: number;
  onWave: () => void;
}

const FEATURED_IDS = ['en', 'ja', 'fr', 'zu', 'ko', 'mi'];

export function HeroGreeting({
  greetings,
  activeIndex,
  onSelectIndex,
  onUseInPostcard,
  soundEnabled,
  totalWaves,
  onWave,
}: HeroGreetingProps) {
  const active = greetings[activeIndex];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [floatingStamps, setFloatingStamps] = useState<FloatingStamp[]>([]);

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + greetings.length) % greetings.length;
    onSelectIndex(nextIdx);
    playWarmChime(soundEnabled, 'stamp');
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % greetings.length;
    onSelectIndex(nextIdx);
    playWarmChime(soundEnabled, 'stamp');
  };

  const handleShuffle = () => {
    let nextIdx = activeIndex;
    while (nextIdx === activeIndex && greetings.length > 1) {
      nextIdx = Math.floor(Math.random() * greetings.length);
    }
    onSelectIndex(nextIdx);
    playWarmChime(soundEnabled, 'stamp');
  };

  const handleListen = useCallback(() => {
    speakGreeting(active.word, active.locale, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      fallbackChime: soundEnabled,
    });
  }, [active.word, active.locale, soundEnabled]);

  const handleWaveClick = () => {
    onWave();
    playWarmChime(soundEnabled, 'wave');
    setIsWaving(true);
    window.setTimeout(() => setIsWaving(false), 780);

    const stampId = Date.now() + Math.random();
    const xOffset = Math.round((Math.random() - 0.5) * 110);
    const rotation = Math.round((Math.random() - 0.5) * 18);

    setFloatingStamps((prev) => [
      ...prev.slice(-6),
      {
        id: stampId,
        text: active.word,
        xOffset,
        rotation,
        color: active.accentColor,
      },
    ]);

    window.setTimeout(() => {
      setFloatingStamps((prev) => prev.filter((item) => item.id !== stampId));
    }, 1600);
  };

  const indexLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    greetings.length
  ).padStart(2, '0')}`;

  return (
    <section id="top" className="relative overflow-x-clip px-5 pb-16 pt-10 sm:px-8 sm:pt-14 md:pb-24">
      <div className="mx-auto max-w-5xl">
        {/* Conversational Editorial Opener */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="mb-2.5 font-mono-archival text-xs uppercase tracking-[0.18em] text-[#D95D39]">
              You said hi — welcome in
            </p>
            <h1 className="font-serif-editorial text-4xl leading-[1.06] tracking-tight text-[#1C1917] sm:text-5xl">
              Hi right back. Every good moment begins with one small hello.
            </h1>
          </div>

          <p className="max-w-xs text-sm leading-relaxed text-[#6B645B]">
            Hear how the world says hello in 24 languages, send a letterpress postcard, or leave a
            friendly wave on the wall.
          </p>
        </div>

        {/* Main Tactile Archival Greeting Stage */}
        <div className="relative rounded-3xl border border-[#E7DFD3] bg-[#FFFDF8] p-6 shadow-[0_18px_50px_-28px_rgba(28,25,23,0.18)] sm:p-10 md:p-12">
          {/* Stage Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-5">
            <div className="flex items-center gap-3">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full transition-colors duration-300"
                style={{ backgroundColor: active.accentColor }}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#1C1917]">{active.language}</span>
              <span className="text-[#CFC5B7]">·</span>
              <span className="font-mono-archival text-xs text-[#6B645B]">
                {active.city}, {active.region}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-2 font-mono-archival text-xs text-[#8C8377]">{indexLabel}</span>
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD3] bg-[#FAF7F2] text-[#4A443D] transition-colors hover:border-[#CFC5B7] hover:bg-white hover:text-[#1C1917] cursor-pointer"
                aria-label="Previous greeting"
                title="Previous greeting"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD3] bg-[#FAF7F2] text-[#4A443D] transition-colors hover:border-[#CFC5B7] hover:bg-white hover:text-[#1C1917] cursor-pointer"
                aria-label="Random greeting"
                title="Surprise me"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD3] bg-[#FAF7F2] text-[#4A443D] transition-colors hover:border-[#CFC5B7] hover:bg-white hover:text-[#1C1917] cursor-pointer"
                aria-label="Next greeting"
                title="Next greeting"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Monumental Greeting Display */}
          <div className="grid gap-8 py-8 sm:py-11 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={handleListen}
                  className="group text-left focus:outline-none cursor-pointer"
                  title="Click to hear pronunciation"
                >
                  <span className="font-serif-editorial block text-6xl leading-[1.02] tracking-tight text-[#1C1917] transition-opacity group-hover:opacity-80 sm:text-7xl md:text-[5.5rem]">
                    {active.word}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-[#F4EFE6] px-2.5 py-1 font-mono-archival text-xs text-[#5A524A]">
                  / {active.phonetic} /
                </span>
                <span className="text-sm font-medium text-[#5A524A]">
                  Literally: <span className="text-[#1C1917]">“{active.meaning}”</span>
                </span>
              </div>
            </div>

            {/* Cultural Meaning & Warm Reply */}
            <div className="space-y-4 border-t border-[#EFE8DC] pt-6 md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <p className="text-sm leading-relaxed text-[#4F4840]">{active.culturalNote}</p>
              <div className="rounded-xl border border-[#ECE4D8] bg-[#FAF7F2] px-4 py-3">
                <p className="mb-1 font-mono-archival text-[10px] uppercase tracking-[0.16em] text-[#8C8377]">
                  Warm Reply
                </p>
                <p className="text-sm font-medium text-[#1C1917]">{active.reply}</p>
              </div>
            </div>
          </div>

          {/* Primary Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE8DC] pt-6">
            <div className="relative flex flex-wrap items-center gap-3">
              {/* Floating wave stamps */}
              <div className="pointer-events-none absolute -top-4 left-12 z-20">
                {floatingStamps.map((stamp) => (
                  <span
                    key={stamp.id}
                    className="animate-float-stamp absolute whitespace-nowrap rounded-full border bg-[#FFFDF8] px-3 py-1 font-serif-editorial text-lg shadow-sm"
                    style={{
                      left: `${stamp.xOffset}px`,
                      borderColor: stamp.color,
                      color: stamp.color,
                      ['--rot' as string]: `${stamp.rotation}deg`,
                    }}
                  >
                    {stamp.text}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={handleWaveClick}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#1C1917] px-5 py-3 text-sm font-medium text-[#FAF7F2] shadow-sm transition-all hover:bg-[#312C28] active:scale-[0.98] cursor-pointer"
              >
                <Hand className={`h-4 w-4 text-[#F3B59B] ${isWaving ? 'animate-wave-hand' : ''}`} />
                <span>Wave Back</span>
                {totalWaves > 0 && (
                  <span className="ml-0.5 rounded-full bg-[#FAF7F2]/15 px-2 py-0.5 font-mono-archival text-xs text-[#FAF7F2]">
                    {totalWaves}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleListen}
                className="inline-flex items-center gap-2 rounded-full border border-[#DDD3C4] bg-[#FAF7F2] px-4 py-3 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#C2B6A4] hover:bg-white cursor-pointer"
              >
                {isSpeaking ? (
                  <span className="inline-flex h-4 items-center gap-0.5" aria-hidden="true">
                    <span className="animate-sound-bar h-3 w-0.5 rounded-full bg-[#D95D39]" />
                    <span
                      className="animate-sound-bar h-4 w-0.5 rounded-full bg-[#D95D39]"
                      style={{ animationDelay: '0.15s' }}
                    />
                    <span
                      className="animate-sound-bar h-2.5 w-0.5 rounded-full bg-[#D95D39]"
                      style={{ animationDelay: '0.3s' }}
                    />
                  </span>
                ) : (
                  <Volume2 className="h-4 w-4 text-[#6B645B]" />
                )}
                <span>{isSpeaking ? 'Speaking…' : 'Hear Pronunciation'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onUseInPostcard(active)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[#D95D39] transition-colors hover:bg-[#D95D39]/8 cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              <span>Craft a “{active.word}” Postcard</span>
            </button>
          </div>
        </div>

        {/* Quick Language Ribbon */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#8C8377]">
              Quick try:
            </span>
            {FEATURED_IDS.map((id) => {
              const idx = greetings.findIndex((g) => g.id === id);
              if (idx === -1) return null;
              const item = greetings[idx];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectIndex(idx);
                    playWarmChime(soundEnabled, 'stamp');
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FAF7F2]'
                      : 'border border-[#E7DFD3] bg-[#FFFDF8] text-[#5A524A] hover:border-[#C9BDAE] hover:text-[#1C1917]'
                  }`}
                >
                  {item.word} <span className="opacity-65">· {item.language}</span>
                </button>
              );
            })}
          </div>

          <a
            href="#atlas"
            className="font-mono-archival text-xs text-[#6B645B] underline decoration-[#D4C9B8] underline-offset-4 transition-colors hover:text-[#1C1917]"
          >
            Explore all 24 →
          </a>
        </div>
      </div>
    </section>
  );
}
