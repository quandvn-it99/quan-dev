import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NAV_ITEMS, SECTION_ID } from '../../content/navigation';
import { cn } from '../../lib/cn';
import { LEARN_URL } from '../../lib/config';
import { FOCUS_RING_CLASS } from '../ui/focusClasses';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

const MOBILE_MENU_ID = 'mobile-menu';

export function Header() {
  const { t } = useTranslation();
  // State: React re-renders Header whenever setIsMenuOpen is called with a new value.
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Ref: a handle to the real <button> element, so Escape can move keyboard focus back to it.
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Listen for Escape only while the menu is open; the cleanup function removes the listener
  // when the menu closes or Header unmounts (like unsubscribing an event handler in C#).
  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  function handleMenuToggle() {
    // Functional update: always flips the latest value, even if several updates are queued.
    setIsMenuOpen((isOpen) => !isOpen);
  }

  function handleNavigate() {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-foreground/6 bg-background/60 backdrop-blur-md">
      {/* Height: 72px + 1px border on phones (44px menu button + py-3.5), 74px + 1px border from lg (54px language
          switcher + py-2.5). */}
      <div className="page-container flex items-center justify-between gap-4 py-3.5 lg:py-2.5">
        {/* Brand mark, not translated (see .claude/rules/frontend.md). Accessible name: "nhatquan.dev". */}
        <a
          href={`#${SECTION_ID.top}`}
          onClick={handleNavigate}
          className={cn(
            // text-sm only from 1024 to 1279px: with the full menu in Vietnamese the 17px logo leaves the links ~7px
            // short and they wrap onto 2 lines (measured at 1024px).
            'flex min-h-11 shrink-0 items-center rounded-md font-mono text-[17px] font-medium text-foreground lg:text-sm xl:text-[17px]',
            FOCUS_RING_CLASS,
          )}
        >
          {/* One inline wrapper: direct flex children would be split into "nhatquan .dev" by screen readers. */}
          <span>
            <span aria-hidden="true">&lt;</span>
            nhatquan<span className="text-accent-teal">.dev</span>
            <span aria-hidden="true">&nbsp;/&gt;</span>
          </span>
        </a>

        <div className="hidden items-center gap-3 lg:flex">
          <nav aria-label={t('nav.label')}>
            <NavLinks layout="row" />
          </nav>
          <LanguageSwitcher />
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          aria-label={t('nav.menu')}
          aria-expanded={isMenuOpen}
          aria-controls={isMenuOpen ? MOBILE_MENU_ID : undefined}
          onClick={handleMenuToggle}
          className={cn(
            'flex size-11 cursor-pointer items-center justify-center rounded-full border border-foreground/12 bg-foreground/4 text-foreground transition-colors hover:bg-foreground/8 lg:hidden',
            FOCUS_RING_CLASS,
          )}
        >
          {isMenuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {/* Rendered only while open. It overlays the page (absolute), so closing it never shifts the scroll target. */}
      {isMenuOpen && (
        <div
          id={MOBILE_MENU_ID}
          className="absolute inset-x-0 top-full border-b border-foreground/6 bg-background shadow-2xl shadow-background lg:hidden"
        >
          <div className="page-container flex flex-col gap-4 py-4">
            <nav aria-label={t('nav.label')}>
              <NavLinks layout="column" onNavigate={handleNavigate} />
            </nav>
            <div className="self-start">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

type NavLinksProps = {
  layout: 'row' | 'column';
  onNavigate?: () => void;
};

function NavLinks({ layout, onNavigate }: NavLinksProps) {
  const { t } = useTranslation();
  const isColumn = layout === 'column';

  return (
    <ul
      role="list"
      className={cn('flex', isColumn ? 'flex-col items-start gap-1' : 'items-center gap-1')}
    >
      {NAV_ITEMS.map((item) => (
        <li key={item.sectionId} className={cn(isColumn && 'self-stretch')}>
          <a
            href={`#${item.sectionId}`}
            onClick={onNavigate}
            className={cn(
              'flex min-h-11 items-center rounded-full text-[15px] text-muted transition-colors hover:text-foreground',
              FOCUS_RING_CLASS,
              isColumn ? 'rounded-lg px-3 text-base hover:bg-foreground/4' : 'px-2.5 xl:px-3',
            )}
          >
            {t(item.labelKey)}
          </a>
        </li>
      ))}
      {/* No URL (VITE_LEARN_URL empty until Phase 2): no link at all, rather than one to a domain that does not exist. */}
      {LEARN_URL !== null && (
        <li className={cn(isColumn ? 'mt-2' : 'ml-1')}>
          <a
            href={LEARN_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNavigate}
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-accent-amber/35 bg-accent-amber/8 px-3.5 text-[15px] text-accent-amber transition-colors hover:bg-accent-amber/15',
              FOCUS_RING_CLASS,
            )}
          >
            {t('nav.practiceEnglish')}
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
            {/* The space text node keeps the accessible name readable: "Practice English (opens in a new tab)". */}{' '}
            <span className="sr-only">{t('nav.opensInNewTab')}</span>
          </a>
        </li>
      )}
      <li className={cn(isColumn ? 'mt-2' : 'ml-1')}>
        <a
          href={`#${SECTION_ID.contact}`}
          onClick={onNavigate}
          className={cn(
            'inline-flex min-h-11 items-center rounded-full bg-accent-teal px-5 text-[15px] font-semibold text-background motion-safe:transition-transform motion-safe:hover:-translate-y-0.5',
            FOCUS_RING_CLASS,
          )}
        >
          {t('nav.contact')}
        </a>
      </li>
    </ul>
  );
}
