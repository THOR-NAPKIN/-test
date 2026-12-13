import { useEffect, useState } from 'react';
import {
  GREETINGS,
  INITIAL_WALL_NOTES,
  type Greeting,
  type WallNote,
} from './data/greetings';
import { Header } from './components/Header';
import { HeroGreeting } from './components/HeroGreeting';
import { PostcardStudio } from './components/PostcardStudio';
import { WorldAtlas } from './components/WorldAtlas';
import { GreetingWall } from './components/GreetingWall';

const WALL_STORAGE_KEY = 'hi-studio-wall-v1';
const WAVES_STORAGE_KEY = 'hi-studio-waves-v1';

function loadWallNotes(): WallNote[] {
  try {
    const raw = window.localStorage.getItem(WALL_STORAGE_KEY);
    if (!raw) return INITIAL_WALL_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_WALL_NOTES;
  } catch {
    return INITIAL_WALL_NOTES;
  }
}

function loadWaveCount(): number {
  try {
    const raw = window.localStorage.getItem(WAVES_STORAGE_KEY);
    const num = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(num) && num >= 0 ? num : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [studioGreeting, setStudioGreeting] = useState<Greeting>(GREETINGS[0]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalWaves, setTotalWaves] = useState<number>(() => loadWaveCount());
  const [wallNotes, setWallNotes] = useState<WallNote[]>(() => loadWallNotes());
  const [toast, setToast] = useState<{ text: string; actionHref?: string } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(WALL_STORAGE_KEY, JSON.stringify(wallNotes));
    } catch {
      // ignore storage quota errors
    }
  }, [wallNotes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WAVES_STORAGE_KEY, String(totalWaves));
    } catch {
      // ignore storage quota errors
    }
  }, [totalWaves]);

  // Subtle Left/Right keyboard navigation when not focused in a form field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % GREETINGS.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + GREETINGS.length) % GREETINGS.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (text: string, actionHref?: string) => {
    setToast({ text, actionHref });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 3600);
  };

  const handleUseInPostcard = (greeting: Greeting) => {
    const idx = GREETINGS.findIndex((g) => g.id === greeting.id);
    if (idx !== -1) setActiveIndex(idx);
    setStudioGreeting(greeting);
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePinToWall = (draft: Omit<WallNote, 'id' | 'waves' | 'createdAt'>) => {
    const created: WallNote = {
      ...draft,
      id: `note-${Date.now()}`,
      waves: 1,
      wavedByMe: true,
      createdAt: 'Just now',
    };
    setWallNotes((prev) => [created, ...prev]);
    showToast('Your postcard is pinned to the Greeting Wall.', '#wall');
  };

  const handleWaveNote = (id: string) => {
    setWallNotes((prev) =>
      prev.map((note) => {
        if (note.id !== id) return note;
        const nextWaved = !note.wavedByMe;
        return {
          ...note,
          wavedByMe: nextWaved,
          waves: Math.max(0, note.waves + (nextWaved ? 1 : -1)),
        };
      })
    );
  };

  return (
    <div className="paper-grain min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Header
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <main>
        <HeroGreeting
          greetings={GREETINGS}
          activeIndex={activeIndex}
          onSelectIndex={setActiveIndex}
          onUseInPostcard={handleUseInPostcard}
          soundEnabled={soundEnabled}
          totalWaves={totalWaves}
          onWave={() => setTotalWaves((prev) => prev + 1)}
        />

        <PostcardStudio
          selectedGreeting={studioGreeting}
          soundEnabled={soundEnabled}
          onPinToWall={handlePinToWall}
        />

        <WorldAtlas
          greetings={GREETINGS}
          activeGreetingId={GREETINGS[activeIndex].id}
          soundEnabled={soundEnabled}
          onSelectHero={setActiveIndex}
          onUseInPostcard={handleUseInPostcard}
        />

        <GreetingWall
          notes={wallNotes}
          soundEnabled={soundEnabled}
          onWaveNote={handleWaveNote}
          onAddQuickNote={handlePinToWall}
        />
      </main>

      <footer className="border-t border-[#E7DFD3] bg-[#FAF7F2] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif-editorial text-2xl italic leading-none text-[#1C1917]">
              hi<span className="not-italic text-[#D95D39]">.</span>
            </span>
            <span className="text-xs text-[#7E756B]">
              A small studio for warm hellos across 24 languages.
            </span>
          </div>

          <p className="font-mono-archival text-[11px] text-[#8C8377]">
            Tip: Use ← and → arrow keys to browse greetings
          </p>
        </div>
      </footer>

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-[#312C28] bg-[#1C1917] px-4 py-2.5 text-sm text-[#FAF7F2] shadow-lg"
        >
          <span>{toast.text}</span>
          {toast.actionHref && (
            <a
              href={toast.actionHref}
              onClick={() => setToast(null)}
              className="font-medium text-[#F3B59B] underline underline-offset-4 hover:text-white"
            >
              View
            </a>
          )}
        </div>
      )}
    </div>
  );
}
