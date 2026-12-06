import { BriefcaseBusiness, FolderGit2, UsersRound, type LucideIcon } from 'lucide-react';
import type { ContactInfo } from '../../content/profileTypes';

export type ContactLink = {
  /** Field of ContactInfo that holds the profile URL; an empty value hides the link. */
  field: Exclude<keyof ContactInfo, 'email'>;
  /** Brand name, never translated (like the <nhatquan.dev /> logo). */
  name: string;
  icon: LucideIcon;
};

/**
 * Social profile links of the contact section, in display order. No Zalo (it is tied to a phone number, which
 * stays off the public site). Generic lucide icons: lucide ships no brand logos, and the site does not use
 * other companies' logos as decoration (see .claude/rules/frontend.md).
 */
export const CONTACT_LINKS: readonly ContactLink[] = [
  { field: 'linkedInUrl', name: 'LinkedIn', icon: BriefcaseBusiness },
  { field: 'githubUrl', name: 'GitHub', icon: FolderGit2 },
  { field: 'facebookUrl', name: 'Facebook', icon: UsersRound },
];
