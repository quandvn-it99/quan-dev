import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ROUTE_PATH } from '../../content/navigation';
import { setupFakeTimers } from '../../test/fakeTimers';
import { setPrefersReducedMotion } from '../../test/reducedMotion';
import { renderRoute } from '../../test/renderRoute';
import { DAILY_TIP_KEYS, getDailyTipKey } from './homeFeatures';

const DAY_MS = 24 * 60 * 60 * 1000;
const ALL_PHRASES =
  'Flashcards with spaced repetition. Grammar by level and unit. Quizzes with instant explanations.';

describe('HomePage', () => {
  it('reads the title as one sentence although its first part is styled apart', () => {
    renderRoute(ROUTE_PATH.home);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn English, a little every day' }),
    ).toBeInTheDocument();
  });

  it('links one card to every tab except home, titled like the tab', () => {
    renderRoute(ROUTE_PATH.home);

    const cards = within(screen.getByRole('main'))
      .getAllByRole('link')
      .map((link) => [
        within(link).getByRole('heading', { level: 2 }).textContent,
        link.getAttribute('href'),
      ]);

    expect(cards).toEqual([
      ['Flashcards', '/cards'],
      ['Grammar', '/grammar'],
      ['Practice', '/practice'],
      ['Progress', '/progress'],
    ]);
  });

  it('shows a tip of the day, its emoji hidden from screen readers', () => {
    renderRoute(ROUTE_PATH.home);

    expect(screen.getByRole('heading', { level: 2, name: 'Tip of the day' })).toBeInTheDocument();
  });

  it('opens the page of a card', async () => {
    const user = userEvent.setup();
    renderRoute(ROUTE_PATH.home);

    await user.click(screen.getByRole('link', { name: /Grammar by level/ }));

    expect(screen.getByRole('heading', { level: 1, name: 'Grammar' })).toBeInTheDocument();
  });

  it('gives screen readers every typing phrase at once, as text', () => {
    renderRoute(ROUTE_PATH.home);

    expect(screen.getByText(ALL_PHRASES)).toBeInTheDocument();
  });

  it('has no pause button with reduced motion (nothing moves)', () => {
    renderRoute(ROUTE_PATH.home);

    expect(screen.queryByRole('button', { name: 'Pause typing' })).not.toBeInTheDocument();
  });

  it('stops the typing line with the pause button and starts it again', async () => {
    setPrefersReducedMotion(false);
    const user = setupFakeTimers();
    renderRoute(ROUTE_PATH.home);
    const pauseButton = screen.getByRole('button', { name: 'Pause typing' });
    // The moving letters sit right after the screen-reader text (they are aria-hidden).
    const typedText = () => screen.getByText(ALL_PHRASES).nextElementSibling?.textContent ?? '';

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(typedText().length).toBeGreaterThan(0);

    await user.click(pauseButton);
    expect(pauseButton).toHaveAttribute('aria-pressed', 'true');
    const textWhenPaused = typedText();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(typedText()).toBe(textWhenPaused);

    await user.click(pauseButton);
    expect(pauseButton).toHaveAttribute('aria-pressed', 'false');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(typedText()).not.toBe(textWhenPaused);
  });
});

describe('getDailyTipKey', () => {
  it('keeps one tip for the whole day and moves to the next one the day after', () => {
    const dayStart = 20_000 * DAY_MS;
    const index = DAILY_TIP_KEYS.indexOf(getDailyTipKey(dayStart));

    expect(getDailyTipKey(dayStart + DAY_MS - 1)).toBe(DAILY_TIP_KEYS[index]);
    expect(getDailyTipKey(dayStart + DAY_MS)).toBe(
      DAILY_TIP_KEYS[(index + 1) % DAILY_TIP_KEYS.length],
    );
  });
});
