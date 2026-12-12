import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTE_PATH } from '../content/navigation';
import { renderRoute } from '../test/renderRoute';

function getTab(name: string): HTMLElement {
  return within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
    name,
  });
}

describe('routes', () => {
  it('shows the home page at /', () => {
    renderRoute(ROUTE_PATH.home);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn English, a little every day' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Flashcards with spaced repetition');
  });

  it('shows the flashcards page at /cards', async () => {
    renderRoute(ROUTE_PATH.cards);

    expect(screen.getByRole('heading', { level: 1, name: 'Flashcards' })).toBeInTheDocument();
    expect(screen.queryByText('This page is coming soon.')).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Show answer' })).toBeInTheDocument();
  });

  it.each([
    [ROUTE_PATH.grammar, 'Grammar'],
    [ROUTE_PATH.practice, 'Practice'],
    [ROUTE_PATH.progress, 'Progress'],
  ])('shows a temporary page at %s until its feature is built', (path, title) => {
    renderRoute(path);

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText('This page is coming soon.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('opens the page of a tab and moves the current tab with it', async () => {
    const user = userEvent.setup();
    renderRoute(ROUTE_PATH.home);

    await user.click(getTab('Grammar'));

    expect(screen.getByRole('heading', { level: 1, name: 'Grammar' })).toBeInTheDocument();
    expect(getTab('Grammar')).toHaveAttribute('aria-current', 'page');
    expect(getTab('Home')).not.toHaveAttribute('aria-current');
  });

  it('goes back home from a temporary page', async () => {
    const user = userEvent.setup();
    renderRoute(ROUTE_PATH.practice);

    await user.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn English, a little every day' }),
    ).toBeInTheDocument();
  });

  it('shows a not-found page with the header for an unknown address', async () => {
    const user = userEvent.setup();
    renderRoute('/no-such-page');

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn English, a little every day' }),
    ).toBeInTheDocument();
  });

  it.each([...Object.values(ROUTE_PATH), '/no-such-page'])('has exactly one h1 at %s', (path) => {
    renderRoute(path);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the page in Vietnamese after the language changes', async () => {
    const user = userEvent.setup();
    renderRoute(ROUTE_PATH.grammar);

    await user.click(screen.getByRole('button', { name: 'VI (Tiếng Việt)' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Ngữ pháp' })).toBeInTheDocument();
    expect(screen.getByText('Trang này sắp ra mắt.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang chủ' })).toBeInTheDocument();
  });
});
