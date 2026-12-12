import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ROUTE_PATH } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { GHOST_BUTTON_CLASS } from '../ui/buttonClasses';

/** Way out of a page that has nothing to do yet (placeholder, not found), so no page is a dead end. */
export function BackHomeLink() {
  const { t } = useTranslation();

  return (
    <Link to={ROUTE_PATH.home} className={cn(GHOST_BUTTON_CLASS, 'mt-8')}>
      {t('common.backHome')}
    </Link>
  );
}
