import { ArrowUpRight, BadgeCheck, Hourglass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CARD_HOVER_CLASS } from '../../components/ui/cardClasses';
import { ContentDateText } from '../../components/ui/ContentDateText';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { Reveal } from '../../components/ui/Reveal';
import type { CertificationItem } from '../../content/profileTypes';
import { cn } from '../../lib/cn';
import {
  CERTIFICATION_CARD_CLASS,
  CERTIFICATION_CODE_CLASS,
  CERTIFICATION_FOOTER_CLASS,
  CERTIFICATION_ICON_BOX_CLASS,
  CERTIFICATION_NAME_CLASS,
  CERTIFICATION_PENDING_ACCENT,
  CERTIFICATION_PENDING_CARD_CLASS,
  CERTIFICATION_STATUS_CLASS,
  CERTIFICATION_TOP_ROW_CLASS,
  type CertificationAccent,
} from './certificationClasses';

type CertificationCardProps = {
  certification: CertificationItem;
  /** Colours of an earned certification; one still in preparation ignores it and is grey. */
  accent: CertificationAccent;
  /** Position in the grid (0 first), for the one-by-one scroll reveal. */
  order: number;
};

/**
 * One certification: icon and exam code, name, then the date it was earned or an "in progress" label, and a
 * verification link when there is one. A certification in preparation also gets a dashed border and an
 * hourglass icon, so the difference does not rely on colour alone.
 */
export function CertificationCard({ certification, accent, order }: CertificationCardProps) {
  const { t } = useTranslation();
  const isEarned = certification.earnedDate !== null;
  const colors = isEarned ? accent : CERTIFICATION_PENDING_ACCENT;

  return (
    <Reveal
      as="li"
      order={order}
      className={cn(
        CERTIFICATION_CARD_CLASS,
        CARD_HOVER_CLASS,
        !isEarned && CERTIFICATION_PENDING_CARD_CLASS,
      )}
    >
      <div className={CERTIFICATION_TOP_ROW_CLASS}>
        <span className={cn(CERTIFICATION_ICON_BOX_CLASS, colors.iconBox)}>
          {isEarned ? (
            <BadgeCheck aria-hidden="true" className="size-scaled-6" />
          ) : (
            <Hourglass aria-hidden="true" className="size-scaled-6" />
          )}
        </span>
        {/* Exam code: never translated. */}
        <p className={cn(CERTIFICATION_CODE_CLASS, colors.code)}>{certification.code}</p>
      </div>

      <h3 className={CERTIFICATION_NAME_CLASS}>{certification.name}</h3>

      <div className={CERTIFICATION_FOOTER_CLASS}>
        {certification.earnedDate !== null ? (
          <p className={CERTIFICATION_STATUS_CLASS}>
            {t('certifications.earned')} · <ContentDateText value={certification.earnedDate} />
          </p>
        ) : (
          <p
            className={cn(
              CERTIFICATION_STATUS_CLASS,
              'rounded-full border border-dashed border-foreground/30 px-3 py-1',
            )}
          >
            {t('certifications.inProgress')}
          </p>
        )}
        {certification.credentialUrl !== null && (
          <a
            href={certification.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-accent-teal underline-offset-4 hover:underline',
              FOCUS_RING_CLASS,
            )}
          >
            {t('certifications.verify', { code: certification.code })}
            <ArrowUpRight aria-hidden="true" className="size-4" />
            {/* The space text node keeps the accessible name readable: "Verify CCAR-P (opens in a new tab)". */}{' '}
            <span className="sr-only">{t('nav.opensInNewTab')}</span>
          </a>
        )}
      </div>
    </Reveal>
  );
}
