import { ArrowUpRight, Mail } from 'lucide-react';
import { createElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '../../components/layout/Section';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { Reveal } from '../../components/ui/Reveal';
import { SECTION_ID } from '../../content/navigation';
import type { ContactInfo } from '../../content/profileTypes';
import { useProfile } from '../../hooks/useProfile';
import { cn } from '../../lib/cn';
import {
  CONTACT_BODY_CLASS,
  CONTACT_EMAIL_ROW_CLASS,
  CONTACT_LINK_LIST_CLASS,
  CONTACT_PANEL_CLASS,
  CONTACT_PRIMARY_BUTTON_CLASS,
  CONTACT_SECONDARY_BUTTON_CLASS,
} from './contactClasses';
import { CONTACT_LINKS } from './contactLinks';
import { ContactSkeleton } from './ContactSkeleton';
import { CopyEmailButton } from './CopyEmailButton';

/**
 * Contact section, the last one on the page: a gradient card with the invitation, the email (mailto link and
 * copy button) and the social profile links. No phone number (see docs/DECISIONS.md). Loading and error are
 * announced by the hero for the whole page, so this section shows them without a live region.
 */
export function ContactSection() {
  const { t } = useTranslation();
  const profileState = useProfile();

  return (
    <Section
      sectionId={SECTION_ID.contact}
      title={
        <>
          {t('contact.title')}{' '}
          <span className="text-gradient-accent">{t('contact.titleHighlight')}</span>
        </>
      }
      subtitle={t('contact.subtitle')}
      panelClassName={CONTACT_PANEL_CLASS}
    >
      {profileState.status === 'loading' && <ContactSkeleton />}
      {profileState.status === 'error' && (
        <p className="text-lg text-muted">{t('section.loadError')}</p>
      )}
      {profileState.status === 'success' && (
        <ContactDetails contact={profileState.profile.contact} />
      )}
    </Section>
  );
}

type ContactDetailsProps = {
  contact: ContactInfo;
};

function ContactDetails({ contact }: ContactDetailsProps) {
  const { t } = useTranslation();
  // An empty URL (not provided by the API) hides its link; no empty <ul> when none is left.
  const links = CONTACT_LINKS.filter((link) => contact[link.field] !== '');

  return (
    // One step after the heading (order 1), which reveals with Section.
    <Reveal order={1} className={CONTACT_BODY_CLASS}>
      {contact.email !== '' && (
        <div className={CONTACT_EMAIL_ROW_CLASS}>
          {/* The visible email is the link's name, so it can also be selected and copied by hand. */}
          <a
            href={`mailto:${contact.email}`}
            className={cn(CONTACT_PRIMARY_BUTTON_CLASS, FOCUS_RING_CLASS)}
          >
            <Mail aria-hidden="true" className="size-5 shrink-0" />
            <span className="break-all">{contact.email}</span>
          </a>
          <CopyEmailButton email={contact.email} />
        </div>
      )}
      {links.length > 0 && (
        <ul role="list" className={CONTACT_LINK_LIST_CLASS}>
          {links.map((link) => (
            <li key={link.field}>
              <a
                href={contact[link.field]}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(CONTACT_SECONDARY_BUTTON_CLASS, FOCUS_RING_CLASS)}
              >
                {/* createElement instead of <Icon />: see SkillsSection (React Compiler lint). */}
                {createElement(link.icon, { 'aria-hidden': true, className: 'size-5 shrink-0' })}
                {link.name}
                <ArrowUpRight aria-hidden="true" className="size-4" />
                {/* The space text node keeps the accessible name readable: "GitHub (opens in a new tab)". */}{' '}
                <span className="sr-only">{t('nav.opensInNewTab')}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Reveal>
  );
}
