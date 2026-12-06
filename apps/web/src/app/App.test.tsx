import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the header, main and footer landmarks', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('has exactly one h1 while the profile loads and after it arrives', async () => {
    render(<App />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // The loaded hero shows the bio; the skeleton does not.
    expect(await screen.findByText(/I build websites and apps/)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the tech strip and the 4 skill cards once the profile arrives', async () => {
    render(<App />);

    // The region and its h2 exist while loading too; the h3 cards only appear once the profile arrives.
    const skills = screen.getByRole('region', { name: 'Tools I use every day' });
    expect(await within(skills).findAllByRole('heading', { level: 3 })).toHaveLength(4);
    expect(screen.getByRole('list', { name: 'Tech stack' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the experience timeline once the profile arrives', async () => {
    render(<App />);

    // The region and its h2 exist while loading too; the job cards only appear once the profile arrives.
    const experience = screen.getByRole('region', { name: 'My career path' });
    expect(
      await within(experience).findByRole('heading', { level: 3, name: 'Software Engineer' }),
    ).toBeInTheDocument();
    expect(within(experience).getAllByRole('heading', { level: 3 })).toHaveLength(4);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('keeps the list role on every list drawn without bullets', async () => {
    render(<App />);
    // Wait for the last loaded section, so every list of the page is there.
    const certifications = screen.getByRole('region', { name: 'Always learning' });
    expect(await within(certifications).findAllByRole('heading', { level: 3 })).not.toHaveLength(0);

    // Tailwind's preflight removes the bullets (list-style: none), and Safari + VoiceOver then stop announcing
    // the element as a list, so lists without bullets need role="list" (see .claude/rules/frontend.md).
    // Lists that keep bullets (list-disc / list-decimal) and lists hidden from screen readers are fine.
    // Reads className only (jsdom has no Tailwind CSS): a list whose bullets change per breakpoint
    // (list-disc md:list-none) must carry role="list" by hand.
    const checkedLists = Array.from(document.querySelectorAll('ul, ol')).filter(
      (list) =>
        !/\blist-(disc|decimal)\b/.test(list.className) &&
        list.closest('[aria-hidden="true"]') === null,
    );
    // Guards the test itself: header, hero, tech strip, skills, timeline, education, languages, projects,
    // certifications, contact links.
    expect(checkedLists.length).toBeGreaterThanOrEqual(10);

    const listsWithoutRole = checkedLists
      .filter((list) => list.getAttribute('role') !== 'list')
      .map((list) => list.outerHTML.slice(0, 80));
    expect(listsWithoutRole).toEqual([]);
  });

  it('links the header logo to the hero', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'nhatquan.dev' })).toHaveAttribute('href', '#top');
    expect(document.getElementById('top')).toBeInstanceOf(HTMLElement);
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
