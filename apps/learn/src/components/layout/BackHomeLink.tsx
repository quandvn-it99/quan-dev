import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ROUTE_PATH } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { FOCUS_RING_CLASS } from '../ui/focusClasses';

/** Way out of a page that has nothing to do yet (placeholder, not found), so no page is a dead end. */
export function BackHomeLink() {
  const { t } = useTranslation();

  return (
    <Link
      to={ROUTE_PATH.home}
      className={cn(
        'mt-8 inline-flex min-h-11 items-center rounded-full border border-foreground/12 px-5 text-body-sm font-semibold text-foreground transition-colors hover:bg-foreground/6',
        FOCUS_RING_CLASS,
      )}
    >
      {t('common.backHome')}
    </Link>
  );
}
