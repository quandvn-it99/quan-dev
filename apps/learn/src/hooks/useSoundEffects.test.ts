import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SoundPlayer } from '../lib/soundEffects';
import { useSoundEffects } from './useSoundEffects';

function createFakePlayer() {
  const player: SoundPlayer = { play: vi.fn() };
  return { player, createPlayer: vi.fn(() => player) };
}

describe('useSoundEffects', () => {
  it('plays the effect when sound is on', () => {
    const fake = createFakePlayer();
    const { result } = renderHook(() => useSoundEffects(true, fake.createPlayer));

    result.current('correct');
    result.current('wrong');

    expect(fake.player.play).toHaveBeenNthCalledWith(1, 'correct');
    expect(fake.player.play).toHaveBeenNthCalledWith(2, 'wrong');
  });

  it('plays nothing when sound is off', () => {
    const fake = createFakePlayer();
    const { result } = renderHook(() => useSoundEffects(false, fake.createPlayer));

    result.current('correct');

    expect(fake.player.play).not.toHaveBeenCalled();
  });

  it('follows the setting when it changes and keeps one player across renders', () => {
    const fake = createFakePlayer();
    const { result, rerender } = renderHook(
      ({ isEnabled }) => useSoundEffects(isEnabled, fake.createPlayer),
      { initialProps: { isEnabled: false } },
    );

    result.current('wrong');
    rerender({ isEnabled: true });
    result.current('wrong');

    expect(fake.player.play).toHaveBeenCalledTimes(1);
    expect(fake.createPlayer).toHaveBeenCalledTimes(1);
  });
});
