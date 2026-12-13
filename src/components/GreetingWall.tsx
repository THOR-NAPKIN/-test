import { useState, type FormEvent } from 'react';
import { Hand, Send } from 'lucide-react';
import {
  GREETINGS,
  POSTCARD_THEMES,
  STAMP_OPTIONS,
  type WallNote,
} from '../data/greetings';
import { StampArtwork } from './StampArtwork';
import { playWarmChime } from '../utils/audio';

interface GreetingWallProps {
  notes: WallNote[];
  soundEnabled: boolean;
  onWaveNote: (id: string) => void;
  onAddQuickNote: (note: Omit<WallNote, 'id' | 'waves' | 'createdAt'>) => void;
}

export function GreetingWall({
  notes,
  soundEnabled,
  onWaveNote,
  onAddQuickNote,
}: GreetingWallProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [greetingId, setGreetingId] = useState('en');
  const [justPosted, setJustPosted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const chosen = GREETINGS.find((g) => g.id === greetingId) || GREETINGS[0];
    const theme = POSTCARD_THEMES[notes.length % POSTCARD_THEMES.length];
    const stamp = STAMP_OPTIONS[notes.length % STAMP_OPTIONS.length].id;

    onAddQuickNote({
      headline: chosen.word,
      language: chosen.language,
      from: name.trim() || 'A Friendly Visitor',
      city: city.trim() || 'Somewhere warm',
      message: message.trim(),
      themeId: theme.id,
      stamp,
    });

    playWarmChime(soundEnabled, 'card');
    setMessage('');
    setJustPosted(true);
    window.setTimeout(() => setJustPosted(false), 2400);
  };

  return (
    <section
      id="wall"
      className="border-t border-[#E7DFD3] bg-[#F4EFE6]/65 px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 font-mono-archival text-xs uppercase tracking-[0.18em] text-[#D95D39]">
              Greeting Wall
            </p>
            <h2 className="font-serif-editorial text-4xl leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
              Small hellos from everywhere.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#6B645B]">
            Wave back to a postcard below, or drop a quick hello of your own — your notes stay
            saved right here in your browser.
          </p>
        </div>

        {/* Inline Quick Hi Composer */}
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-2xl border border-[#E7DFD3] bg-[#FFFDF8] p-4 shadow-xs sm:p-5"
        >
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-2">
              <label htmlFor="quick-greeting" className="sr-only">
                Greeting
              </label>
              <select
                id="quick-greeting"
                value={greetingId}
                onChange={(e) => setGreetingId(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#D95D39] focus:bg-white focus:outline-none cursor-pointer"
              >
                {GREETINGS.slice(0, 12).map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.word}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="quick-name" className="sr-only">
                Your name
              </label>
              <input
                id="quick-name"
                type="text"
                value={name}
                maxLength={28}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9A9084] focus:border-[#D95D39] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="quick-city" className="sr-only">
                Your city
              </label>
              <input
                id="quick-city"
                type="text"
                value={city}
                maxLength={28}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9A9084] focus:border-[#D95D39] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="quick-message" className="sr-only">
                Leave a warm note
              </label>
              <input
                id="quick-message"
                type="text"
                value={message}
                maxLength={180}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Say hi to whoever visits next…"
                required
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9A9084] focus:border-[#D95D39] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#312C28] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{justPosted ? 'Posted!' : 'Say Hi'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Pinned Postcards Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const theme =
              POSTCARD_THEMES.find((t) => t.id === note.themeId) || POSTCARD_THEMES[0];

            return (
              <article
                key={note.id}
                className="flex flex-col justify-between rounded-2xl border p-5 shadow-[0_14px_34px_-24px_rgba(28,25,23,0.25)] transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: theme.paperBg,
                  borderColor: theme.borderColor,
                  color: theme.inkColor,
                }}
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p
                        className="font-mono-archival text-[10px] uppercase tracking-[0.16em]"
                        style={{ color: theme.mutedInk }}
                      >
                        {note.language} · {note.createdAt}
                      </p>
                      <h3 className="font-serif-editorial mt-1.5 text-3xl leading-none tracking-tight">
                        {note.headline}
                      </h3>
                    </div>

                    <StampArtwork
                      type={note.stamp}
                      accentColor={theme.accentColor}
                      bgColor={theme.stampBg}
                      borderColor={theme.borderColor}
                      inkColor={theme.mutedInk}
                      size="sm"
                    />
                  </div>

                  <p className="text-sm leading-relaxed opacity-90">{note.message}</p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between border-t pt-3.5"
                  style={{ borderColor: theme.borderColor }}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-semibold">{note.from}</p>
                    <p
                      className="truncate font-mono-archival text-[10px]"
                      style={{ color: theme.mutedInk }}
                    >
                      {note.city}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onWaveNote(note.id);
                      playWarmChime(soundEnabled, 'wave');
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95 cursor-pointer"
                    style={{
                      borderColor: note.wavedByMe ? theme.accentColor : theme.borderColor,
                      backgroundColor: note.wavedByMe ? theme.stampBg : 'transparent',
                      color: note.wavedByMe ? theme.accentColor : theme.inkColor,
                    }}
                    aria-pressed={Boolean(note.wavedByMe)}
                  >
                    <Hand className="h-3.5 w-3.5" />
                    <span className="font-mono-archival">{note.waves}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
