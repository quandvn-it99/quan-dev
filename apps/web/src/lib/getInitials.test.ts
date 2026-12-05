import { describe, expect, it } from 'vitest';
import { getInitials } from './getInitials';

describe('getInitials', () => {
  it.each([
    ['Nhật Quân', 'NQ'],
    ['Đào Văn Nhật Quân', 'ĐVNQ'],
    ['  nhật   quân ', 'NQ'],
    ['Quân', 'Q'],
    ['', ''],
  ])('turns "%s" into "%s"', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });

  it.each(['Đào Văn Nhật Quân', 'Ấn Ơn Ửng', 'ánh ước'])(
    'gives the same result for "%s" in NFD and NFC form',
    (name) => {
      const nfd = name.normalize('NFD');
      const nfc = name.normalize('NFC');

      expect(nfd, 'the NFD input really differs').not.toBe(nfc);
      expect(getInitials(nfd)).toBe(getInitials(nfc));
    },
  );

  it('keeps the accent of an accented first letter written in NFD', () => {
    // Without normalizing, "Ấ" in NFD would start with a plain "A".
    expect(getInitials('Ấn Ơn Ửng'.normalize('NFD'))).toBe('ẤƠỬ');
  });
});
