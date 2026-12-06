import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Header } from './Header';

// jsdom does not load Tailwind, so the desktop nav (hidden below lg) is always in the DOM.
// Mobile-menu tests therefore look inside the #mobile-menu panel only.
function getDesktopNav() {
  // While the mobile menu is closed, the desktop nav is the only navigation landmark.
  return screen.getByRole('navigation', { name: 'Main navigation' });
}

function getMenuButton() {
  return screen.getByRole('button', { name: 'Menu' });
}

function getMobileMenu() {
  // The panel is the element the menu button controls.
  const panelId = getMenuButton().getAttribute('aria-controls');
  const panel = panelId === null ? null : document.getElementById(panelId);
  if (panel === null) {
    throw new Error('Mobile menu is not open');
  }
  return panel;
}

describe('Header', () => {
  it('shows the menu links in English by default', () => {
    render(<Header />);
    const nav = within(getDesktopNav());

    expect(nav.getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
    expect(nav.getByRole('link', { name: 'Experience' })).toHaveAttribute('href', '#experience');
    expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
    expect(nav.getByRole('link', { name: 'Certifications' })).toHaveAttribute(
      'href',
      '#certifications',
    );
    expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
    expect(nav.getByRole('link', { name: /Practice English/ })).toBeInTheDocument();
  });

  it('switches the menu to Vietnamese when VI is chosen', async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(screen.getByRole('button', { name: 'VI (Tiếng Việt)' }));

    const nav = within(screen.getByRole('navigation', { name: 'Điều hướng chính' }));
    expect(nav.getByRole('link', { name: 'Kỹ năng' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Kinh nghiệm' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Dự án' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Chứng chỉ' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Liên hệ' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: /Luyện tiếng Anh/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
  });

  it('opens Practice English at the configured URL in a new, isolated tab', () => {
    render(<Header />);

    const link = within(getDesktopNav()).getByRole('link', {
      name: 'Practice English (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://learn.example.test/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')?.split(' ')).toEqual(
      expect.arrayContaining(['noopener', 'noreferrer']),
    );
  });

  it('opens and closes the mobile menu with the menu button', async () => {
    const user = userEvent.setup();
    render(<Header />);

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);

    await user.click(getMenuButton());

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'true');
    const menu = within(getMobileMenu());
    expect(menu.getByRole('link', { name: 'Skills' })).toBeInTheDocument();
    expect(menu.getByRole('link', { name: /Practice English/ })).toBeInTheDocument();
    expect(menu.getByRole('group', { name: 'Language' })).toBeInTheDocument();

    await user.click(getMenuButton());

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
  });

  it('closes the mobile menu when a link is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(getMenuButton());
    await user.click(within(getMobileMenu()).getByRole('link', { name: 'Projects' }));

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
  });

  it('closes the mobile menu when the logo is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(getMenuButton());
    await user.click(screen.getByRole('link', { name: 'nhatquan.dev' }));

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
  });

  it('closes the mobile menu on Escape and returns focus to the menu button', async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(getMenuButton());
    within(getMobileMenu()).getByRole('link', { name: 'Skills' }).focus();
    await user.keyboard('{Escape}');

    expect(getMenuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(getMenuButton()).toHaveFocus();
  });
});
