// Short "correct" / "wrong" beeps made with the Web Audio API (no audio files, no library), as in the prototype: a
// sine tone that fades out in a quarter of a second. Higher for correct, lower for wrong.

export type SoundEffect = 'correct' | 'wrong';

/** Pitch of each effect in Hz (prototype: 880 Hz correct, 220 Hz wrong). */
export const SOUND_FREQUENCIES_HZ: Record<SoundEffect, number> = {
  correct: 880,
  wrong: 220,
};

export const SOUND_DURATION_SECONDS = 0.25;
// Quiet start volume, then an exponential fade (an exponential ramp cannot reach 0, so it ends just above it).
export const SOUND_START_GAIN = 0.08;
export const SOUND_END_GAIN = 0.0001;

/** Makes the AudioContext, or `null` when the browser has no Web Audio. Injected so tests can pass a fake. */
export type AudioContextFactory = () => AudioContext | null;

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

/** Default factory: the standard AudioContext, or the prefixed one of older Safari. */
export function createBrowserAudioContext(): AudioContext | null {
  const AudioContextClass =
    (window.AudioContext as typeof AudioContext | undefined) ??
    (window as WindowWithWebkitAudio).webkitAudioContext;
  return AudioContextClass ? new AudioContextClass() : null;
}

export type SoundPlayer = {
  /** Plays one effect. Never throws: a page must not break because sound is not available. */
  play: (effect: SoundEffect) => void;
};

/**
 * Player that creates its AudioContext on the first play (browsers only allow sound after a click or key press, so
 * creating it earlier would start it suspended) and reuses it after that.
 */
export function createSoundPlayer(
  createContext: AudioContextFactory = createBrowserAudioContext,
): SoundPlayer {
  let context: AudioContext | null = null;
  let isUnavailable = false;

  return {
    play(effect) {
      if (isUnavailable) {
        return;
      }
      try {
        context ??= createContext();
        if (!context) {
          isUnavailable = true;
          return;
        }
        // A context made before any user gesture starts suspended; play() runs from a click, so it may resume.
        if (context.state === 'suspended') {
          void context.resume();
        }

        const startTime = context.currentTime;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = SOUND_FREQUENCIES_HZ[effect];
        gain.gain.setValueAtTime(SOUND_START_GAIN, startTime);
        gain.gain.exponentialRampToValueAtTime(SOUND_END_GAIN, startTime + SOUND_DURATION_SECONDS);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startTime);
        oscillator.stop(startTime + SOUND_DURATION_SECONDS);
      } catch {
        // Audio blocked or broken (privacy settings, no output device): stay silent instead of breaking the page.
        isUnavailable = true;
      }
    },
  };
}
