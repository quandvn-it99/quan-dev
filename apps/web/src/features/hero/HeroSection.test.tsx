import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getProfile } from '../../content/profileApi';
import type { HeroContent, ProfileResponse } from '../../content/profileTypes';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import type { Language } from '../../i18n/languages';
import { HeroSection } from './HeroSection';

// Renders the hero with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderHero(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <HeroSection />
    </ProfileContext>,
  );
}

// Real content (through getProfile: components and their tests never import the JSON), with hero overrides.
async function loadProfile(
  language: Language,
  heroOverrides: Partial<HeroContent> = {},
): Promise<ProfileResponse> {
  const profile = await getProfile(language);
  return { ...profile, hero: { ...profile.hero, ...heroOverrides } };
}

describe('HeroSection', () => {
  it.each([
    ['en', 'Hi, I’m', 'Open to new projects', 'View projects', 'Contact me'],
    ['vi', 'Xin chào, tôi là', 'Sẵn sàng nhận dự án mới', 'Xem dự án', 'Liên hệ'],
  ] as const)(
    'shows the profile content in %s',
    async (language, greeting, badge, projectsButton, contactButton) => {
      await changeLanguage(language);
      const profile = await loadProfile(language);
      const { hero, contact } = profile;

      renderHero({ status: 'success', profile });

      expect(
        screen.getByRole('heading', { level: 1, name: `${greeting} ${hero.displayName}` }),
      ).toBeInTheDocument();
      expect(screen.getByText(badge)).toBeInTheDocument();
      expect(screen.getByText(hero.headline)).toBeInTheDocument();
      expect(screen.getByText(hero.bio)).toBeInTheDocument();
      expect(screen.getByText(hero.location)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: contact.email })).toHaveAttribute(
        'href',
        `mailto:${contact.email}`,
      );
      expect(screen.getByRole('link', { name: projectsButton })).toHaveAttribute(
        'href',
        '#projects',
      );
      expect(screen.getByRole('link', { name: contactButton })).toHaveAttribute('href', '#contact');
    },
  );

  it.each([
    ['en', '4 years 11 months of experience'],
    ['vi', '4 năm 11 tháng kinh nghiệm'],
  ] as const)('computes the experience length in %s', async (language, expected) => {
    // Only Date is faked, so the dynamic import inside getProfile still resolves normally.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 5));
    try {
      await changeLanguage(language);
      renderHero({ status: 'success', profile: await loadProfile(language) });

      // Earliest start date in the content is 2022-01 (FPT Software).
      expect(screen.getByText(expected)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides the open-to-work badge when not open to work', async () => {
    renderHero({ status: 'success', profile: await loadProfile('en', { isOpenToWork: false }) });

    expect(screen.queryByText('Open to new projects')).not.toBeInTheDocument();
  });

  it('shows the photo with a name-based alt text, loaded eagerly with high priority', async () => {
    const profile = await loadProfile('en', { avatarUrl: '/images/avatar.webp' });
    renderHero({ status: 'success', profile });

    const photo = screen.getByRole('img', { name: `Portrait of ${profile.hero.fullName}` });
    expect(photo).toHaveAttribute('src', '/images/avatar.webp');
    expect(photo).toHaveAttribute('width', '800');
    expect(photo).toHaveAttribute('height', '800');
    expect(photo).toHaveAttribute('fetchpriority', 'high');
    expect(photo).not.toHaveAttribute('loading', 'lazy');
  });

  it('shows the initials when there is no photo', async () => {
    const profile = await loadProfile('en', { avatarUrl: null });
    renderHero({ status: 'success', profile });

    const avatar = screen.getByRole('img', { name: profile.hero.fullName });
    expect(avatar).toHaveTextContent('NQ');
    expect(avatar.tagName).not.toBe('IMG');
  });

  it('hides the Download CV button when there is no CV file', async () => {
    renderHero({ status: 'success', profile: await loadProfile('en', { cvUrl: null }) });

    expect(screen.queryByRole('link', { name: /Download CV/ })).not.toBeInTheDocument();
  });

  it('offers the CV file for download when there is one', async () => {
    renderHero({ status: 'success', profile: await loadProfile('en', { cvUrl: '/cv.pdf' }) });

    const link = screen.getByRole('link', { name: /Download CV/ });
    expect(link).toHaveAttribute('href', '/cv.pdf');
    expect(link).toHaveAttribute('download');
  });

  it('shows a skeleton with the heading while loading', () => {
    renderHero({ status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent('Loading profile…');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('keeps the same status region and empties it once the profile arrives', async () => {
    const profile = await loadProfile('en');
    const { rerender } = renderHero({ status: 'loading' });
    const status = screen.getByRole('status');

    rerender(
      <ProfileContext value={{ status: 'success', profile }}>
        <HeroSection />
      </ProfileContext>,
    );

    // Same element (screen readers watch it for changes), now without the loading text.
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toBeEmptyDOMElement();
  });

  it('shows the floating tech tags from the content', async () => {
    renderHero({
      status: 'success',
      profile: await loadProfile('en', { floatingTags: ['Go / gRPC', 'Vue + TS'] }),
    });

    // The tags are aria-hidden (decorative), so they are found by text, not by role.
    expect(screen.getByText('Go / gRPC')).toBeInTheDocument();
    expect(screen.getByText('Vue + TS')).toBeInTheDocument();
  });

  it('counts only earned certifications in the Claude Certified tag', async () => {
    const profile = await loadProfile('en');
    const earnedCount = profile.certifications.filter(
      (certification) => certification.earnedDate !== null,
    ).length;
    // Guards the test itself: the content must mix earned and in-progress certifications.
    expect(earnedCount).toBeGreaterThan(0);
    expect(earnedCount).toBeLessThan(profile.certifications.length);

    renderHero({ status: 'success', profile });

    expect(screen.getByText(`Claude Certified ×${String(earnedCount)}`)).toBeInTheDocument();
  });

  it('hides the Claude Certified tag when no certification is earned yet', async () => {
    const profile = await loadProfile('en');
    const notEarnedYet = profile.certifications.map((certification) => ({
      ...certification,
      earnedDate: null,
    }));

    renderHero({ status: 'success', profile: { ...profile, certifications: notEarnedYet } });

    expect(screen.queryByText(/Claude Certified/)).toBeNull();
  });

  it('shows a translated error message, never the technical one', () => {
    renderHero({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Sorry, the profile could not be loaded. Please reload the page.',
    );
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
  });

  it('has exactly one h1 once loaded', async () => {
    renderHero({ status: 'success', profile: await loadProfile('en') });

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});
