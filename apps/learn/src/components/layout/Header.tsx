import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS, ROUTE_PATH } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { FOCUS_RING_CLASS } from '../ui/focusClasses';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

// Brand name of the app, never translated (like the <nhatquan.dev /> logo of apps/web).
const BRAND_NAME = 'EnglishUp';

/**
 * Floating glass header of the prototype: logo, the tabs with a gradient pill sliding under the current one, and the
 * language switcher. Phones: logo and languages on the first row, tabs on a second row that scrolls sideways.
 */
export function Header() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const tabListRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  // Puts the pill under the current tab: after every page change, language change (labels change width) and resize.
  // Written straight to the element's style (no React state): it is decoration and needs the layout measured first.
  useLayoutEffect(() => {
    const tabList = tabListRef.current;
    const pill = pillRef.current;
    if (!tabList || !pill) {
      return;
    }

    function placePill(tabListElement: HTMLUListElement, pillElement: HTMLSpanElement) {
      const currentTab = tabListElement.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!currentTab) {
        // Not-found page: no tab is current, so there is nothing to point at.
        pillElement.style.opacity = '0';
        return;
      }
      pillElement.style.opacity = '1';
      pillElement.style.width = `${String(currentTab.offsetWidth)}px`;
      pillElement.style.transform = `translateX(${String(currentTab.offsetLeft)}px)`;
    }

    placePill(tabList, pill);
    // Slide only from the second placement on: on page load the pill appears in place instead of flying in.
    const frame = requestAnimationFrame(() => {
      pill.dataset.placed = 'true';
    });

    // jsdom (tests) has no ResizeObserver; browsers all do.
    if (typeof ResizeObserver === 'undefined') {
      return () => {
        cancelAnimationFrame(frame);
      };
    }
    const resizeObserver = new ResizeObserver(() => {
      placePill(tabList, pill);
    });
    resizeObserver.observe(tabList);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [pathname, i18n.resolvedLanguage]);

  return (
    <header className="sticky top-0 z-20 page-container pt-2.5">
      <div className="rounded-header border-surface-border shadow-glow flex flex-wrap items-center gap-2 border bg-surface p-2 md:backdrop-blur-[14px]">
        <Link
          to={ROUTE_PATH.home}
          lang="en"
          className={cn(
            'flex min-h-11 items-center gap-1.5 rounded-full px-2 text-lg font-black',
            FOCUS_RING_CLASS,
          )}
        >
          <span aria-hidden="true" className="text-accent-pink">
            ✦
          </span>
          <span className="text-gradient-logo motion-safe:animate-shine">{BRAND_NAME}</span>
        </Link>

        <div className="ml-auto lg:order-last lg:ml-0">
          <LanguageSwitcher />
        </div>

        <nav
          aria-label={t('nav.label')}
          className="order-last w-full lg:order-none lg:flex lg:w-auto lg:flex-1 lg:justify-center"
        >
          {/* Five tabs do not fit at 375px: the row scrolls sideways instead of wrapping (the pill scrolls with
              it). The list padding keeps the focus ring inside the scroll box, which would otherwise clip it. */}
          <div className="relative overflow-x-auto">
            {/* Decoration under the current tab, outside the list (a <ul> holds only <li>); the tab itself says
                "current page" (aria-current). Positioned like the tabs: the list starts at the box's left edge.
                No shadow: the scroll box clips it into a faint square behind the tab. */}
            <span
              ref={pillRef}
              aria-hidden="true"
              className="from-accent-pink-strong to-accent-violet-strong pointer-events-none absolute top-1 bottom-1 left-0 w-0 rounded-full bg-linear-135 opacity-0 motion-safe:data-placed:transition-[transform,width] motion-safe:data-placed:duration-500 motion-safe:data-placed:ease-[cubic-bezier(0.3,1.4,0.5,1)]"
            />
            {/* `relative`: the tabs measure their offsetLeft from the list, and the list paints over the pill. */}
            <ul role="list" ref={tabListRef} className="relative flex w-max gap-0.5 p-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  {/* NavLink adds aria-current="page" to the tab of the current page. `end`: the home tab ("/") is
                    only active on "/" itself, not on every page below it. */}
                  <NavLink
                    to={item.path}
                    end={item.path === ROUTE_PATH.home}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-11 items-center rounded-full px-3.5 text-body-sm font-semibold whitespace-nowrap transition-colors',
                        FOCUS_RING_CLASS,
                        isActive ? 'text-white' : 'text-muted hover:text-foreground',
                      )
                    }
                  >
                    {t(item.labelKey)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
