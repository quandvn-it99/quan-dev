import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getProfile } from '../../content/profileApi';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { SkillsSection } from './SkillsSection';

// Renders the section with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderSkills(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <SkillsSection />
    </ProfileContext>,
  );
}

describe('SkillsSection', () => {
  it.each([
    ['en', 'Tools I use every day', '01 — Skills'],
    ['vi', 'Công cụ tôi dùng hằng ngày', '01 — Kỹ năng'],
  ] as const)('shows one card per skill group in %s', async (language, title, eyebrow) => {
    await changeLanguage(language);
    const profile = await getProfile(language);
    // Guards the test itself: today's content has the 4 groups the design shows.
    expect(profile.skills.map((skill) => skill.id)).toEqual(['backend', 'frontend', 'ai', 'other']);

    renderSkills({ status: 'success', profile });

    const region = screen.getByRole('region', { name: title });
    expect(region).toHaveAttribute('id', 'skills');
    expect(within(region).getByText(eyebrow)).toBeInTheDocument();

    const cards = within(region).getAllByRole('listitem');
    expect(cards).toHaveLength(4);
    // One card per group, in content order, each with its own title and description.
    expect(
      cards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent),
    ).toEqual(profile.skills.map((skill) => skill.title));
    for (const skill of profile.skills) {
      const heading = within(region).getByRole('heading', { level: 3, name: skill.title });
      expect(heading.closest('li')).toContainElement(within(region).getByText(skill.description));
    }
  });

  it('still shows a card for a skill group id the UI does not know', async () => {
    const profile = await getProfile('en');
    const skills = [
      ...profile.skills,
      { id: 'quantum', title: 'Quantum', description: 'Qubits and coffee' },
    ];

    renderSkills({ status: 'success', profile: { ...profile, skills } });

    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('heading', { level: 3, name: 'Quantum' })).toBeInTheDocument();
    expect(screen.getByText('Qubits and coffee')).toBeInTheDocument();
  });

  it('renders no empty list when there is no skill group', async () => {
    const profile = await getProfile('en');

    renderSkills({ status: 'success', profile: { ...profile, skills: [] } });

    expect(
      screen.getByRole('heading', { level: 2, name: 'Tools I use every day' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
  });

  it('shows the heading and placeholder cards hidden from screen readers while loading', () => {
    renderSkills({ status: 'loading' });

    expect(
      screen.getByRole('heading', { level: 2, name: 'Tools I use every day' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('shows a translated error message, never the technical one', () => {
    renderSkills({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(
      screen.getByText('This section could not be loaded. Please reload the page.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Tools I use every day' }),
    ).toBeInTheDocument();
  });

  it('adds no h1 to the page', async () => {
    renderSkills({ status: 'success', profile: await getProfile('en') });

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
