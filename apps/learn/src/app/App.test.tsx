import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

// App uses the real browser router (jsdom URL "/"), so it is rendered once here; navigation is tested with a
// memory router in router.test.tsx and components/layout/Header.test.tsx.
describe('App', () => {
  it('renders the header, the tabs and the home page', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn English, a little every day' }),
    ).toBeInTheDocument();
  });
});
