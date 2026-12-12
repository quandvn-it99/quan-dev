import { describe, expect, it, vi } from 'vitest';
import {
  createBrowserAudioContext,
  createSoundPlayer,
  SOUND_DURATION_SECONDS,
  SOUND_END_GAIN,
  SOUND_FREQUENCIES_HZ,
  SOUND_START_GAIN,
} from './soundEffects';

// A stand-in for the Web Audio API that records calls (no sound is made): just the parts the player uses.
function createFakeAudioContext(state: AudioContextState = 'running') {
  const oscillator = {
    type: 'square',
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    connect: vi.fn(),
  };
  const context = {
    state,
    currentTime: 10,
    destination: { name: 'speakers' },
    resume: vi.fn(() => Promise.resolve()),
    createOscillator: vi.fn(() => oscillator),
    createGain: vi.fn(() => gain),
  };
  // Only the members above are used by the player; the cast keeps the test free of the 100+ other members.
  return { context, oscillator, gain, asAudioContext: context as unknown as AudioContext };
}

describe('createSoundPlayer', () => {
  it.each([
    ['correct', 880],
    ['wrong', 220],
  ] as const)('plays the %s tone at %i Hz as a short fading sine wave', (effect, frequency) => {
    const fake = createFakeAudioContext();
    const player = createSoundPlayer(() => fake.asAudioContext);

    player.play(effect);

    expect(SOUND_FREQUENCIES_HZ[effect]).toBe(frequency);
    expect(fake.oscillator.type).toBe('sine');
    expect(fake.oscillator.frequency.value).toBe(frequency);
    expect(fake.gain.gain.setValueAtTime).toHaveBeenCalledWith(SOUND_START_GAIN, 10);
    expect(fake.gain.gain.exponentialRampToValueAtTime).toHaveBeenCalledWith(
      SOUND_END_GAIN,
      10 + SOUND_DURATION_SECONDS,
    );
    expect(fake.oscillator.connect).toHaveBeenCalledWith(fake.gain);
    expect(fake.gain.connect).toHaveBeenCalledWith(fake.context.destination);
    expect(fake.oscillator.start).toHaveBeenCalledWith(10);
    expect(fake.oscillator.stop).toHaveBeenCalledWith(10 + SOUND_DURATION_SECONDS);
  });

  it('creates the audio context on the first play only and reuses it', () => {
    const fake = createFakeAudioContext();
    const createContext = vi.fn(() => fake.asAudioContext);
    const player = createSoundPlayer(createContext);

    expect(createContext).not.toHaveBeenCalled();

    player.play('correct');
    player.play('wrong');

    expect(createContext).toHaveBeenCalledTimes(1);
    expect(fake.context.createOscillator).toHaveBeenCalledTimes(2);
  });

  it('resumes a suspended context (made before the first click) and does not resume a running one', () => {
    const suspended = createFakeAudioContext('suspended');
    createSoundPlayer(() => suspended.asAudioContext).play('correct');
    expect(suspended.context.resume).toHaveBeenCalledTimes(1);

    const running = createFakeAudioContext('running');
    createSoundPlayer(() => running.asAudioContext).play('correct');
    expect(running.context.resume).not.toHaveBeenCalled();
  });

  it('stays silent without Web Audio and stops asking for a context', () => {
    const createContext = vi.fn((): AudioContext | null => null);
    const player = createSoundPlayer(createContext);

    expect(() => {
      player.play('correct');
      player.play('wrong');
    }).not.toThrow();
    expect(createContext).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the browser refuses to make sound', () => {
    const createContext = vi.fn((): AudioContext => {
      throw new Error('NotAllowedError');
    });
    const player = createSoundPlayer(createContext);

    expect(() => {
      player.play('wrong');
    }).not.toThrow();
  });
});

describe('createBrowserAudioContext', () => {
  it('returns null when the browser has no AudioContext (jsdom)', () => {
    expect('AudioContext' in window).toBe(false);

    expect(createBrowserAudioContext()).toBeNull();
  });

  it('uses the standard AudioContext when there is one', () => {
    const AudioContextStub = vi.fn(function AudioContextStub() {
      return { state: 'running' };
    });
    vi.stubGlobal('AudioContext', AudioContextStub);

    createBrowserAudioContext();

    expect(AudioContextStub).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
