import { useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { GHOST_BUTTON_CLASS, PRIMARY_BUTTON_CLASS } from '../../components/ui/buttonClasses';
import { CEFR_LEVELS, type CefrLevel } from '../../content/contentTypes';
import { cn } from '../../lib/cn';

type LevelTabsProps = {
  selectedLevel: CefrLevel;
  onLevelChange: (level: CefrLevel) => void;
  /** Builds the ids that link each tab to its panel (`aria-controls` / `aria-labelledby`). */
  getTabId: (level: CefrLevel) => string;
  getPanelId: (level: CefrLevel) => string;
};

/** Index of the tab a key moves to (wrapping around at both ends), or `null` for a key the tabs do not use. */
function getTargetIndex(key: string, currentIndex: number): number | null {
  const lastIndex = CEFR_LEVELS.length - 1;

  switch (key) {
    case 'ArrowRight':
      return currentIndex === lastIndex ? 0 : currentIndex + 1;
    case 'ArrowLeft':
      return currentIndex === 0 ? lastIndex : currentIndex - 1;
    case 'Home':
      return 0;
    case 'End':
      return lastIndex;
    default:
      return null;
  }
}

/**
 * Level tabs A1–C1, following the WAI-ARIA tabs pattern: only the selected tab is in the Tab order (roving tabindex),
 * arrow keys move between tabs and select them at once, Home/End jump to the first/last tab.
 */
export function LevelTabs({ selectedLevel, onLevelChange, getTabId, getPanelId }: LevelTabsProps) {
  const { t } = useTranslation();
  const tabRefs = useRef(new Map<CefrLevel, HTMLButtonElement>());

  function selectAndFocus(level: CefrLevel) {
    onLevelChange(level);
    tabRefs.current.get(level)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Browser shortcuts (Alt+Left = back, Ctrl+Home…) keep working.
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const targetIndex = getTargetIndex(event.key, CEFR_LEVELS.indexOf(selectedLevel));
    const targetLevel = targetIndex === null ? undefined : CEFR_LEVELS[targetIndex];

    if (targetLevel !== undefined) {
      event.preventDefault();
      selectAndFocus(targetLevel);
    }
  }

  return (
    <div
      role="tablist"
      aria-label={t('grammar.levelTabs')}
      className="flex flex-wrap gap-2"
      onKeyDown={handleKeyDown}
    >
      {CEFR_LEVELS.map((level) => {
        const isSelected = level === selectedLevel;

        return (
          <button
            key={level}
            ref={(element) => {
              if (element === null) {
                tabRefs.current.delete(level);
              } else {
                tabRefs.current.set(level, element);
              }
            }}
            type="button"
            role="tab"
            id={getTabId(level)}
            aria-selected={isSelected}
            aria-controls={getPanelId(level)}
            tabIndex={isSelected ? 0 : -1}
            className={cn(isSelected ? PRIMARY_BUTTON_CLASS : GHOST_BUTTON_CLASS, 'gap-2')}
            onClick={() => {
              onLevelChange(level);
            }}
          >
            <span>{t(`grammar.levels.${level}.code`)}</span>{' '}
            <span className={cn('font-normal', !isSelected && 'text-muted')}>
              {t(`grammar.levels.${level}.name`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
