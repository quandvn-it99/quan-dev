import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n';
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages';
import { cn } from '../../lib/cn';
import { FlagIcon, type FlagCountry } from './FlagIcon';
import { FOCUS_RING_CLASS } from './focusClasses';

// Language codes and names are never translated (see .claude/rules/frontend.md).
const LANGUAGE_OPTIONS = [
  { language: 'en', country: 'us', code: 'EN' },
  { language: 'vi', country: 'vn', code: 'VI' },
] as const satisfies readonly { language: Language; country: FlagCountry; code: string }[];

export function LanguageSwitcher() {
  // useTranslation re-renders this component whenever the language changes.
  const { t, i18n } = useTranslation();

  function handleLanguageChange(language: Language) {
    if (language === i18n.resolvedLanguage) {
      return;
    }
    void changeLanguage(language);
  }

  return (
    <div
      role="group"
      aria-label={t('languageSwitcher.label')}
      className="flex gap-0.5 rounded-full border border-foreground/12 bg-foreground/4 p-1"
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const isSelected = option.language === i18n.resolvedLanguage;

        return (
          <button
            key={option.language}
            type="button"
            // The button's name is in its own language, so screen readers must pronounce it that way.
            lang={option.language}
            // The name starts with the visible code ("EN (English)"), so a voice-control user who says "click EN"
            // reaches the button (WCAG 2.5.3 Label in Name, axe label-content-name-mismatch).
            aria-label={`${option.code} (${LANGUAGE_NAMES[option.language]})`}
            aria-pressed={isSelected}
            onClick={() => {
              handleLanguageChange(option.language);
            }}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono text-[13px] font-semibold transition-colors',
              FOCUS_RING_CLASS,
              isSelected ? 'bg-accent-teal text-background' : 'text-muted hover:text-foreground',
            )}
          >
            <FlagIcon country={option.country} />
            {option.code}
          </button>
        );
      })}
    </div>
  );
}
