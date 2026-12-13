import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Pin,
  Sparkles,
} from 'lucide-react';
import {
  GREETINGS,
  POSTCARD_THEMES,
  QUICK_NOTE_PROMPTS,
  STAMP_OPTIONS,
  type Greeting,
  type StampType,
  type WallNote,
} from '../data/greetings';
import { StampArtwork } from './StampArtwork';
import { downloadPostcardPng } from '../utils/exportPostcard';
import { playWarmChime } from '../utils/audio';

interface PostcardStudioProps {
  selectedGreeting: Greeting;
  soundEnabled: boolean;
  onPinToWall: (note: Omit<WallNote, 'id' | 'waves' | 'createdAt'>) => void;
}

export function PostcardStudio({
  selectedGreeting,
  soundEnabled,
  onPinToWall,
}: PostcardStudioProps) {
  const [headline, setHeadline] = useState(selectedGreeting.word);
  const [language, setLanguage] = useState(selectedGreeting.language);
  const [to, setTo] = useState('A Kind Friend');
  const [from, setFrom] = useState('Me');
  const [city, setCity] = useState(selectedGreeting.city);
  const [message, setMessage] = useState(QUICK_NOTE_PROMPTS[0]);
  const [themeId, setThemeId] = useState(POSTCARD_THEMES[0].id);
  const [stamp, setStamp] = useState<StampType>('sunburst');

  const [promptCursor, setPromptCursor] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pinned, setPinned] = useState(false);

  // Sync studio when user picks a greeting from Hero or Atlas
  useEffect(() => {
    setHeadline(selectedGreeting.word);
    setLanguage(selectedGreeting.language);
    setCity(selectedGreeting.city);
  }, [selectedGreeting]);

  const activeTheme = useMemo(
    () => POSTCARD_THEMES.find((t) => t.id === themeId) || POSTCARD_THEMES[0],
    [themeId]
  );

  const dateLabel = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }, []);

  const handleCyclePrompt = () => {
    const next = (promptCursor + 1) % QUICK_NOTE_PROMPTS.length;
    setPromptCursor(next);
    setMessage(QUICK_NOTE_PROMPTS[next]);
    playWarmChime(soundEnabled, 'stamp');
  };

  const handleDownload = async () => {
    setDownloading(true);
    playWarmChime(soundEnabled, 'card');
    try {
      await downloadPostcardPng({
        headline: headline.trim() || 'Hi.',
        language: language.trim() || 'Warm Hello',
        to: to.trim() || 'Friend',
        from: from.trim() || 'A Friend',
        city: city.trim() || 'Worldwide',
        message: message.trim() || QUICK_NOTE_PROMPTS[0],
        theme: activeTheme,
        stamp,
        dateLabel,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyText = async () => {
    const formatted = `${headline || 'Hi.'} (${language})\n\nDear ${to || 'Friend'},\n${
      message || QUICK_NOTE_PROMPTS[0]
    }\n\n— ${from || 'A Friend'} from ${city || 'afar'}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      playWarmChime(soundEnabled, 'stamp');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handlePin = () => {
    onPinToWall({
      headline: headline.trim() || 'Hi.',
      language: language.trim() || 'Hello',
      from: from.trim() || 'A Guest',
      city: city.trim() || 'Right here',
      message: message.trim() || QUICK_NOTE_PROMPTS[0],
      themeId: activeTheme.id,
      stamp,
    });
    playWarmChime(soundEnabled, 'card');
    setPinned(true);
    window.setTimeout(() => setPinned(false), 2600);
  };

  return (
    <section
      id="studio"
      className="border-t border-[#E7DFD3] bg-[#F4EFE6]/65 px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 font-mono-archival text-xs uppercase tracking-[0.18em] text-[#D95D39]">
              Postcard Studio
            </p>
            <h2 className="font-serif-editorial text-4xl leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
              Send a warm hi worth keeping.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#6B645B]">
            Customize paper stock, postage artwork, and a short note. Download it as a crisp
            high-resolution PNG or pin it straight to the community wall.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Live Postcard Canvas Preview */}
          <div className="lg:col-span-7">
            <div
              className="relative overflow-hidden rounded-2xl border p-5 shadow-[0_24px_60px_-28px_rgba(28,25,23,0.22)] transition-colors duration-300 sm:p-8"
              style={{
                backgroundColor: activeTheme.paperBg,
                borderColor: activeTheme.borderColor,
                color: activeTheme.inkColor,
              }}
            >
              {/* Inner archival double-hairline frame */}
              <div
                className="relative flex min-h-[380px] flex-col justify-between rounded-lg border p-5 sm:min-h-[430px] sm:p-7"
                style={{ borderColor: activeTheme.borderColor }}
              >
                {/* Top Row: Postcard Eyebrow + Postmark + Stamp */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className="font-mono-archival text-[10px] uppercase tracking-[0.2em]"
                      style={{ color: activeTheme.mutedInk }}
                    >
                      POSTCARD · {language || 'HELLO'}
                    </p>
                    <span
                      className="mt-2.5 block h-2 w-2 rounded-full"
                      style={{ backgroundColor: activeTheme.accentColor }}
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Circular postmark */}
                    <div
                      className="hidden h-16 w-16 -rotate-6 flex-col items-center justify-center rounded-full border text-center font-mono-archival text-[8px] uppercase leading-tight opacity-55 sm:flex"
                      style={{
                        borderColor: activeTheme.mutedInk,
                        color: activeTheme.mutedInk,
                      }}
                      aria-hidden="true"
                    >
                      <span className="max-w-[50px] truncate">{city || 'WORLD'}</span>
                      <span className="mt-0.5 text-[7px]">{dateLabel}</span>
                    </div>

                    <StampArtwork
                      type={stamp}
                      accentColor={activeTheme.accentColor}
                      bgColor={activeTheme.stampBg}
                      borderColor={activeTheme.borderColor}
                      inkColor={activeTheme.mutedInk}
                      size="md"
                    />
                  </div>
                </div>

                {/* Center Display Headline */}
                <div className="my-5">
                  <p className="font-serif-editorial break-words text-5xl leading-[1.03] tracking-tight sm:text-6xl">
                    {headline || 'Hi.'}
                  </p>
                </div>

                {/* Divider */}
                <div
                  className="mb-5 h-px w-full opacity-80"
                  style={{ backgroundColor: activeTheme.borderColor }}
                />

                {/* Bottom Split: Message & Address Lines */}
                <div className="grid gap-6 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <p
                      className="mb-1.5 font-mono-archival text-[10px] uppercase tracking-[0.16em]"
                      style={{ color: activeTheme.mutedInk }}
                    >
                      Dear {to || 'Friend'},
                    </p>
                    <p className="text-sm leading-relaxed sm:text-[15px]">
                      {message || QUICK_NOTE_PROMPTS[0]}
                    </p>
                  </div>

                  <div
                    className="space-y-3 border-t pt-4 sm:col-span-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"
                    style={{ borderColor: activeTheme.borderColor }}
                  >
                    <div>
                      <p
                        className="font-mono-archival text-[9px] uppercase tracking-[0.16em]"
                        style={{ color: activeTheme.mutedInk }}
                      >
                        To
                      </p>
                      <p
                        className="truncate border-b pb-1 text-sm font-medium"
                        style={{ borderColor: activeTheme.borderColor }}
                      >
                        {to || 'A Kind Friend'}
                      </p>
                    </div>

                    <div>
                      <p
                        className="font-mono-archival text-[9px] uppercase tracking-[0.16em]"
                        style={{ color: activeTheme.mutedInk }}
                      >
                        From
                      </p>
                      <p
                        className="truncate border-b pb-1 text-sm font-medium"
                        style={{ borderColor: activeTheme.borderColor }}
                      >
                        {from || 'Me'}
                      </p>
                    </div>

                    <p
                      className="font-mono-archival text-[10px] tracking-wide"
                      style={{ color: activeTheme.accentColor }}
                    >
                      {city || 'Right here'} · {dateLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Export & Share Toolbar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7DFD3] bg-[#FFFDF8] p-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#312C28] disabled:opacity-60 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloading ? 'Preparing PNG…' : 'Download PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5C6] bg-[#FAF7F2] px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#2B5B4E]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#6B645B]" />
                      <span>Copy Note</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handlePin}
                className="inline-flex items-center gap-2 rounded-full border border-[#D95D39]/30 bg-[#D95D39]/10 px-4 py-2.5 text-sm font-medium text-[#B84727] transition-colors hover:bg-[#D95D39]/15 cursor-pointer"
              >
                {pinned ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Pinned to Wall!</span>
                  </>
                ) : (
                  <>
                    <Pin className="h-4 w-4" />
                    <span>Pin to Greeting Wall</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Clean Editor Controls */}
          <div className="space-y-5 rounded-2xl border border-[#E7DFD3] bg-[#FFFDF8] p-5 sm:p-6 lg:col-span-5">
            {/* Language Preset + Editable Headline */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="studio-headline"
                  className="mb-1.5 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
                >
                  Greeting Headline
                </label>
                <input
                  id="studio-headline"
                  type="text"
                  value={headline}
                  maxLength={28}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Hi."
                  className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917] transition-colors focus:border-[#D95D39] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-preset"
                  className="mb-1.5 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
                >
                  Language Preset
                </label>
                <select
                  id="studio-preset"
                  value={
                    GREETINGS.find((g) => g.word === headline)?.id || ''
                  }
                  onChange={(e) => {
                    const match = GREETINGS.find((g) => g.id === e.target.value);
                    if (match) {
                      setHeadline(match.word);
                      setLanguage(match.language);
                      setCity(match.city);
                      playWarmChime(soundEnabled, 'stamp');
                    }
                  }}
                  className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#1C1917] transition-colors focus:border-[#D95D39] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="">Custom greeting…</option>
                  {GREETINGS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.word} — {g.language}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Paper Stock Selector */}
            <div>
              <span className="mb-2 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]">
                Paper Stock
              </span>
              <div className="grid grid-cols-2 gap-2">
                {POSTCARD_THEMES.map((theme) => {
                  const selected = theme.id === activeTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        setThemeId(theme.id);
                        playWarmChime(soundEnabled, 'stamp');
                      }}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] ring-1 ring-[#1C1917]'
                          : 'border-[#E7DFD3] bg-white text-[#5E574F] hover:border-[#C9BDAE]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: theme.swatch }}
                      />
                      <span className="truncate">{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Postage Stamp Selector */}
            <div>
              <span className="mb-2 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]">
                Postage Stamp
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STAMP_OPTIONS.map((opt) => {
                  const selected = opt.id === stamp;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStamp(opt.id);
                        playWarmChime(soundEnabled, 'stamp');
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#1C1917] text-[#FAF7F2]'
                          : 'border border-[#E7DFD3] bg-[#FAF7F2] text-[#5A524A] hover:border-[#C9BDAE]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* To / From / City */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="studio-to"
                  className="mb-1.5 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
                >
                  To
                </label>
                <input
                  id="studio-to"
                  type="text"
                  value={to}
                  maxLength={32}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Alex"
                  className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#D95D39] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="studio-from"
                  className="mb-1.5 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
                >
                  From
                </label>
                <input
                  id="studio-from"
                  type="text"
                  value={from}
                  maxLength={32}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#D95D39] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="studio-city"
                className="mb-1.5 block font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
              >
                Postmark City
              </label>
              <input
                id="studio-city"
                type="text"
                value={city}
                maxLength={28}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lisbon, Tokyo, or Home"
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#D95D39] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Personal Note */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="studio-note"
                  className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[#6B645B]"
                >
                  Personal Note
                </label>
                <button
                  type="button"
                  onClick={handleCyclePrompt}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#D95D39] transition-opacity hover:opacity-80 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Try another warm note</span>
                </button>
              </div>
              <textarea
                id="studio-note"
                rows={3}
                maxLength={210}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a warm hello…"
                className="w-full resize-none rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] focus:border-[#D95D39] focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-right font-mono-archival text-[10px] text-[#9A9084]">
                {message.length} / 210
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
