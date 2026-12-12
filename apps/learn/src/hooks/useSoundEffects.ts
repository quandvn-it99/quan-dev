import { useCallback, useState } from 'react';
import { createSoundPlayer, type SoundEffect, type SoundPlayer } from '../lib/soundEffects';

/**
 * Returns `playSound(effect)` for the "correct" / "wrong" beeps. `isEnabled` is the learner's sound setting: off means
 * playSound does nothing (no AudioContext is even created). The setting and its switch come with the settings page and
 * storage (task 9); the quiz (task 8) is the first caller.
 * Sound is not motion, so reduced motion does not mute it: only this setting does.
 */
export function useSoundEffects(
  isEnabled: boolean,
  createPlayer: () => SoundPlayer = createSoundPlayer,
): (effect: SoundEffect) => void {
  // One player per component, made once (it keeps its AudioContext between plays).
  const [player] = useState(createPlayer);

  return useCallback(
    (effect: SoundEffect) => {
      if (isEnabled) {
        player.play(effect);
      }
    },
    [isEnabled, player],
  );
}
