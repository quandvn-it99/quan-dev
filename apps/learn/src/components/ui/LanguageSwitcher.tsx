import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n';
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages';
import { cn } from '../../lib/cn';
import { FOCUS_RING_CLASS } from './focusClasses';

// Language codes and names are never translated (see .claude/rules/frontend.md).
const LANGUAGE_OPTIONS = [
  { language: 'en', code: 'EN' },
  { language: 'vi', code: 'VI' },
] as const satisfies readonly { language: Language; code: string }[];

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
      className="border-surface-border flex gap-0.5 rounded-full border bg-foreground/4 p-1"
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
            // reaches the button (WCAG 2.5.3 Label in Name).
            aria-label={`${option.code} (${LANGUAGE_NAMES[option.language]})`}
            aria-pressed={isSelected}
            onClick={() => {
              handleLanguageChange(option.language);
            }}
            className={cn(
              'flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 font-mono text-[13px] font-semibold transition-colors',
              FOCUS_RING_CLASS,
              isSelected
                ? 'from-accent-pink-strong to-accent-violet-strong bg-linear-135 text-white'
                : 'text-muted hover:text-foreground',
            )}
          >
            {option.code}
          </button>
        );
      })}
    </div>
  );
}
