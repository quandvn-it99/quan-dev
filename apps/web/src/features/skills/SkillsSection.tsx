import { createElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { Reveal } from '../../components/ui/Reveal';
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
      {/* No empty <ul> when there is no skill group: the section then shows only its heading. */}
      {profileState.status === 'success' && profileState.profile.skills.length > 0 && (
        <SkillList skills={profileState.profile.skills} />
      )}
    </Section>
  );
}

type SkillListProps = {
  skills: SkillGroup[];
};

function SkillList({ skills }: SkillListProps) {
  return (
    <ul role="list" className={SKILL_GRID_CLASS}>
      {skills.map((skill, index) => (
        <Reveal
          as="li"
          key={skill.id}
          order={index}
          className={cn(SKILL_CARD_CLASS, CARD_HOVER_CLASS)}
        >
          <SkillIcon skillId={skill.id} />
          <h3 className={SKILL_TITLE_CLASS}>{skill.title}</h3>
          <p className={SKILL_DESCRIPTION_CLASS}>{skill.description}</p>
        </Reveal>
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
      {createElement(getSkillIcon(skillId), { 'aria-hidden': true, className: 'size-scaled-6' })}
    </span>
  );
}
