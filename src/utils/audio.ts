let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

const PENTATONIC_NOTES = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
let noteCursor = 0;

/**
 * Plays a gentle warm acoustic marimba-like chime.
 */
export function playWarmChime(enabled: boolean, kind: 'wave' | 'stamp' | 'card' = 'wave') {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (kind === 'wave') {
    const baseFreq = PENTATONIC_NOTES[noteCursor % PENTATONIC_NOTES.length];
    noteCursor += 1;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.58);
    osc2.stop(now + 0.58);
  } else if (kind === 'stamp') {
    // Tactile soft wooden ink-stamp thump + tiny overtone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } else {
    // Two-note gentle chord for pinning / saving a postcard
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.075;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }
}

/**
 * Pronounces a greeting via Web Speech API if available.
 */
export function speakGreeting(
  text: string,
  locale: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    fallbackChime?: boolean;
  }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (callbacks?.fallbackChime) playWarmChime(true, 'wave');
    callbacks?.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = 0.88;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = locale.split('-')[0].toLowerCase();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) {
      utterance.voice = matched;
    }

    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        callbacks?.onEnd?.();
      }
    };

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    callbacks?.onStart?.();
    window.speechSynthesis.speak(utterance);

    // Safety timer in case some browsers omit onend
    window.setTimeout(finish, 3200);
    return true;
  } catch {
    if (callbacks?.fallbackChime) playWarmChime(true, 'wave');
    callbacks?.onEnd?.();
    return false;
  }
}
