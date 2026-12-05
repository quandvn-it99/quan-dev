import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the header, main and footer landmarks', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('has a target section for every menu link', () => {
    render(<App />);

    // While the mobile menu is closed, each section link appears once (in the desktop nav).
    for (const name of ['Skills', 'Experience', 'Projects', 'Certifications', 'Contact']) {
      const href = screen.getByRole('link', { name }).getAttribute('href');
      expect(href, `${name} link href`).toMatch(/^#.+/);

      const targetId = String(href).slice(1);
      expect(document.getElementById(targetId), `section #${targetId}`).toBeInstanceOf(HTMLElement);
    }
  });
});
