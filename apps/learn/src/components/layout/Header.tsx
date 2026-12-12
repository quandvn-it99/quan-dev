import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS, ROUTE_PATH } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { FOCUS_RING_CLASS } from '../ui/focusClasses';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="border-b border-foreground/6">
      <div className="page-container flex items-center justify-between gap-4 py-3.5">
        <Link
          to={ROUTE_PATH.home}
          className={cn(
            'flex min-h-11 items-center rounded-md text-lg font-semibold text-foreground',
            FOCUS_RING_CLASS,
          )}
        >
          {t('app.title')}
        </Link>
        <LanguageSwitcher />
      </div>

      <nav aria-label={t('nav.label')} className="page-container">
        {/* Five tabs do not fit at 375px: the row scrolls sideways instead of wrapping. The padding keeps the
            focus ring inside the scroll box, which would otherwise clip it. */}
        <ul role="list" className="flex gap-1 overflow-x-auto p-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              {/* NavLink adds aria-current="page" to the tab of the current page. `end`: the home tab ("/") is
                  only active on "/" itself, not on every page below it. */}
              <NavLink
                to={item.path}
                end={item.path === ROUTE_PATH.home}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center rounded-full px-3.5 text-body-sm whitespace-nowrap transition-colors',
                    FOCUS_RING_CLASS,
                    isActive
                      ? 'bg-foreground/10 font-semibold text-foreground'
                      : 'text-muted hover:bg-foreground/4 hover:text-foreground',
                  )
                }
              >
                {t(item.labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
