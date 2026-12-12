import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, ROUTE_PATH } from '../../content/navigation';
import { renderRoute } from '../../test/renderRoute';

function getMainNavigation(name = 'Main navigation'): HTMLElement {
  return screen.getByRole('navigation', { name });
}

describe('Header', () => {
  it('shows one tab per page, in order', () => {
    renderRoute(ROUTE_PATH.home);

    const tabNames = within(getMainNavigation())
      .getAllByRole('link')
      .map((link) => link.textContent);

    expect(tabNames).toEqual(['Home', 'Flashcards', 'Grammar', 'Practice', 'Progress']);
    expect(tabNames).toHaveLength(NAV_ITEMS.length);
  });

  it('wraps the tabs in a list that keeps its role without bullets', () => {
    renderRoute(ROUTE_PATH.home);

    expect(within(getMainNavigation()).getByRole('list')).toHaveAttribute('role', 'list');
  });

  it('links each tab to its page', () => {
    renderRoute(ROUTE_PATH.home);
    const navigation = getMainNavigation();

    expect(within(navigation).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(navigation).getByRole('link', { name: 'Grammar' })).toHaveAttribute(
      'href',
      '/grammar',
    );
  });

  it.each([
    [ROUTE_PATH.home, 'Home'],
    [ROUTE_PATH.cards, 'Flashcards'],
    [ROUTE_PATH.progress, 'Progress'],
  ])('marks only the tab of %s as the current page', (path, currentTabName) => {
    renderRoute(path);

    const currentTabs = within(getMainNavigation())
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');

    expect(currentTabs.map((link) => link.textContent)).toEqual([currentTabName]);
  });

  it('links the app name back to the home page', () => {
    renderRoute(ROUTE_PATH.grammar);

    const banner = screen.getByRole('banner');

    expect(within(banner).getByRole('link', { name: 'Learn English' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('translates the app name and the tabs when the language changes', async () => {
    const user = userEvent.setup();
    renderRoute(ROUTE_PATH.home);

    await user.click(screen.getByRole('button', { name: 'VI (Tiếng Việt)' }));

    const tabNames = within(getMainNavigation('Điều hướng chính'))
      .getAllByRole('link')
      .map((link) => link.textContent);

    expect(tabNames).toEqual(['Trang chủ', 'Thẻ từ', 'Ngữ pháp', 'Luyện tập', 'Tiến độ']);
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Luyện tiếng Anh' }),
    ).toBeInTheDocument();
  });
});
