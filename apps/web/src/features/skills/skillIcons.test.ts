import { Braces, CodeXml, Sparkles, Wrench } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SKILL_ICON, getSkillIcon } from './skillIcons';

describe('getSkillIcon', () => {
  it.each([
    ['backend', Braces],
    ['frontend', CodeXml],
    ['ai', Sparkles],
    ['other', Wrench],
  ] as const)('picks the icon for %s', (skillId, icon) => {
    expect(getSkillIcon(skillId)).toBe(icon);
  });

  it.each(['quantum', '', 'toString', 'constructor'])(
    'falls back to the default icon for the unknown id "%s"',
    (skillId) => {
      expect(getSkillIcon(skillId)).toBe(DEFAULT_SKILL_ICON);
    },
  );
});
