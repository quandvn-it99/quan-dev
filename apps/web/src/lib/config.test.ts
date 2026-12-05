import { describe, expect, it } from 'vitest';
import { LEARN_URL } from './config';

describe('LEARN_URL', () => {
  it('comes from VITE_LEARN_URL (set for tests in vite.config.ts)', () => {
    expect(LEARN_URL).toBe('https://learn.example.test/');
  });
});
