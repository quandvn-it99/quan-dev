import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { i18n } from '../i18n';
import { App } from './App';

describe('App', () => {
  it('shows the app title in English by default', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Learn English' })).toBeInTheDocument();
  });

  it('shows the app title in Vietnamese after the language changes', async () => {
    await i18n.changeLanguage('vi');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Luyện tiếng Anh' })).toBeInTheDocument();
  });
});
