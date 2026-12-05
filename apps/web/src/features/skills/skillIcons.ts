import { Braces, CodeXml, Layers, Sparkles, Wrench, type LucideIcon } from 'lucide-react';

/**
 * Icon per skill group id (SkillGroup.id in the profile content, same in every language).
 * A Map (like Dictionary<string, T> in C#), not an object: an id such as "toString" must not find a member
 * inherited from Object.prototype.
 */
const SKILL_ICONS: ReadonlyMap<string, LucideIcon> = new Map([
  ['backend', Braces],
  ['frontend', CodeXml],
  ['ai', Sparkles],
  ['other', Wrench],
]);

/** Used when the content has a group id the UI does not know yet, so a new group never breaks the page. */
export const DEFAULT_SKILL_ICON: LucideIcon = Layers;

export function getSkillIcon(skillId: string): LucideIcon {
  return SKILL_ICONS.get(skillId) ?? DEFAULT_SKILL_ICON;
}
