import { useMemo, useState } from 'react';
import { Mail, Search, Volume2 } from 'lucide-react';
import type { Greeting, Region } from '../data/greetings';
import { speakGreeting } from '../utils/audio';

interface WorldAtlasProps {
  greetings: Greeting[];
  activeGreetingId: string;
  soundEnabled: boolean;
  onSelectHero: (index: number) => void;
  onUseInPostcard: (greeting: Greeting) => void;
}

const REGIONS: Region[] = [
  'All',
  'Europe',
  'Asia',
  'Americas',
  'Africa',
  'Oceania & Middle East',
];

export function WorldAtlas({
  greetings,
  activeGreetingId,
  soundEnabled,
  onSelectHero,
  onUseInPostcard,
}: WorldAtlasProps) {
  const [region, setRegion] = useState<Region>('All');
  const [query, setQuery] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return greetings.filter((g) => {
      const matchesRegion = region === 'All' || g.region === region;
      if (!matchesRegion) return false;
      if (!q) return true;
      return (
        g.word.toLowerCase().includes(q) ||
        g.language.toLowerCase().includes(q) ||
        g.phonetic.toLowerCase().includes(q) ||
        g.city.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q)
      );
    });
  }, [greetings, region, query]);

  const handlePlay = (g: Greeting) => {
    speakGreeting(g.word, g.locale, {
      onStart: () => setSpeakingId(g.id),
      onEnd: () => setSpeakingId((curr) => (curr === g.id ? null : curr)),
      fallbackChime: soundEnabled,
    });
  };

  return (
    <section id="atlas" className="border-t border-[#E7DFD3] px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Heading + Search */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-2 font-mono-archival text-xs uppercase tracking-[0.18em] text-[#2B5B4E]">
              Phrase Atlas
            </p>
            <h2 className="font-serif-editorial text-4xl leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
              24 ways to open the door.
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8377]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language, city, meaning…"
              aria-label="Search greetings"
              className="w-full rounded-full border border-[#DFD5C6] bg-[#FFFDF8] py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#9A9084] focus:border-[#D95D39] focus:outline-none"
            />
          </div>
        </div>

        {/* Region Filter Chips */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {REGIONS.map((item) => {
            const active = region === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setRegion(item)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'border border-[#E7DFD3] bg-[#FFFDF8] text-[#5E574F] hover:border-[#C9BDAE] hover:text-[#1C1917]'
                }`}
              >
                {item}
              </button>
            );
          })}
          <span className="ml-auto font-mono-archival text-xs text-[#8C8377]">
            {filtered.length} {filtered.length === 1 ? 'greeting' : 'greetings'}
          </span>
        </div>

        {/* Clean 3-Column Card Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC2] bg-[#FFFDF8] px-6 py-12 text-center">
            <p className="font-serif-editorial text-2xl text-[#1C1917]">No matching hello found.</p>
            <p className="mt-1 text-sm text-[#6B645B]">
              Try clearing your search or switching back to all regions.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegion('All');
              }}
              className="mt-4 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const originalIdx = greetings.findIndex((g) => g.id === item.id);
              const isCurrent = item.id === activeGreetingId;
              const isSpeaking = speakingId === item.id;

              return (
                <article
                  key={item.id}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
                    isCurrent
                      ? 'border-[#1C1917] bg-[#FFFDF8] shadow-sm'
                      : 'border-[#E7DFD3] bg-[#FFFDF8] hover:border-[#C9BDAE] hover:shadow-[0_10px_30px_-20px_rgba(28,25,23,0.2)]'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span className="text-xs font-semibold text-[#1C1917]">
                          {item.language}
                        </span>
                      </div>
                      <span className="font-mono-archival text-[11px] text-[#8C8377]">
                        {item.city}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectHero(originalIdx);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-left focus:outline-none cursor-pointer"
                      title="Feature this greeting at the top"
                    >
                      <h3 className="font-serif-editorial text-4xl leading-none tracking-tight text-[#1C1917] transition-colors group-hover:text-[#D95D39]">
                        {item.word}
                      </h3>
                    </button>

                    <p className="mt-2 font-mono-archival text-xs text-[#7E756B]">
                      / {item.phonetic} /
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#524B43]">
                      “{item.meaning}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F0E9DD] pt-3.5">
                    <button
                      type="button"
                      onClick={() => handlePlay(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A524A] transition-colors hover:text-[#1C1917] cursor-pointer"
                    >
                      <Volume2
                        className={`h-3.5 w-3.5 ${
                          isSpeaking ? 'text-[#D95D39]' : 'text-[#8C8377]'
                        }`}
                      />
                      <span>{isSpeaking ? 'Speaking…' : 'Listen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onUseInPostcard(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D95D39] transition-opacity hover:opacity-80 cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Use on Postcard</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
