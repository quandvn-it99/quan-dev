import { createElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { SECTION_ID } from '../../content/navigation';
import type { SkillGroup } from '../../content/profileTypes';
import { useProfile } from '../../hooks/useProfile';
import { cn } from '../../lib/cn';
import { getSkillIcon } from './skillIcons';
import {
  SKILL_CARD_CLASS,
  SKILL_DESCRIPTION_CLASS,
  SKILL_GRID_CLASS,
  SKILL_ICON_BOX_CLASS,
  SKILL_TITLE_CLASS,
} from './skillClasses';
import { SkillsSkeleton } from './SkillsSkeleton';

// Lifts on hover only when motion is allowed; the border and glow change in every case.
const SKILL_CARD_HOVER_CLASS =
  'transition-[border-color,box-shadow] hover:border-accent-teal/60 hover:shadow-xl hover:shadow-accent-teal/20 motion-safe:transition-[translate,border-color,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-2';

/**
 * Skills section: one card per skill group of the profile. Loading and error are announced by the hero for
 * the whole page (status region and alert), so this section shows them without a live region.
 */
export function SkillsSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <Section sectionId={SECTION_ID.skills} title={t('skills.title')}>
      {profileState.status === 'loading' && <SkillsSkeleton />}
      {profileState.status === 'error' && (
        <p className="text-lg text-muted">{t('section.loadError')}</p>
      )}
      {profileState.status === 'success' && <SkillList skills={profileState.profile.skills} />}
    </Section>
  );
}

type SkillListProps = {
  skills: SkillGroup[];
};

function SkillList({ skills }: SkillListProps) {
  return (
    <ul className={SKILL_GRID_CLASS}>
      {skills.map((skill) => (
        <li key={skill.id} className={cn(SKILL_CARD_CLASS, SKILL_CARD_HOVER_CLASS)}>
          <SkillIcon skillId={skill.id} />
          <h3 className={SKILL_TITLE_CLASS}>{skill.title}</h3>
          <p className={SKILL_DESCRIPTION_CLASS}>{skill.description}</p>
        </li>
      ))}
    </ul>
  );
}

type SkillIconProps = {
  skillId: string;
};

function SkillIcon({ skillId }: SkillIconProps) {
  return (
    <span className={cn(SKILL_ICON_BOX_CLASS, 'bg-accent-teal/12 text-accent-teal')}>
      {/* createElement instead of <Icon />: the icon is an existing lucide component looked up by id, but a
          component in a local variable looks to the React Compiler lint like one created during render. */}
      {createElement(getSkillIcon(skillId), { 'aria-hidden': true, className: 'size-6' })}
    </span>
  );
}
