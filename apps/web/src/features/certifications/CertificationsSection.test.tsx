import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getProfile } from '../../content/profileApi';
import type { CertificationItem, ProfileResponse } from '../../content/profileTypes';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { fullText } from '../../test/textMatchers';
import { CertificationsSection } from './CertificationsSection';

// Renders the section with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderCertifications(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <CertificationsSection />
    </ProfileContext>,
  );
}

/** The card (<li>) around a certification's h3. */
function getCertificationCard(name: string): HTMLElement {
  const card = screen.getByRole('heading', { level: 3, name }).closest('li');
  if (card === null) {
    throw new Error(`No card around the "${name}" heading.`);
  }
  return card;
}

function withFirstCertification(
  profile: ProfileResponse,
  changes: Partial<CertificationItem>,
): ProfileResponse {
  const [firstCertification, ...otherCertifications] = profile.certifications;
  if (firstCertification === undefined) {
    throw new Error('The profile has no certification.');
  }
  return {
    ...profile,
    certifications: [{ ...firstCertification, ...changes }, ...otherCertifications],
  };
}

describe('CertificationsSection', () => {
  it.each([
    ['en', 'Always learning', '04 — Certifications', 'Earned · 11/2026', 'In progress'],
    ['vi', 'Không ngừng học hỏi', '04 — Chứng chỉ', 'Đạt được · 11/2026', 'Đang chuẩn bị'],
  ] as const)(
    'shows one card per certification in %s',
    async (language, title, eyebrow, earnedText, inProgressText) => {
      await changeLanguage(language);
      const profile = await getProfile(language);
      // Guards the test itself: 3 earned in 11/2026, then 1 in preparation, and no verification link yet.
      expect(
        profile.certifications.map(({ id, earnedDate, credentialUrl }) => [
          id,
          earnedDate,
          credentialUrl,
        ]),
      ).toEqual([
        ['ccar-p', '2026-11', null],
        ['ccar-f', '2026-11', null],
        ['ccdv-f', '2026-11', null],
        ['ccao-f', null, null],
      ]);

      renderCertifications({ status: 'success', profile });

      const region = screen.getByRole('region', { name: title });
      expect(region).toHaveAttribute('id', 'certifications');
      expect(within(region).getByText(eyebrow)).toBeInTheDocument();

      // One card per certification, in content order.
      expect(within(region).getAllByRole('listitem')).toHaveLength(4);
      expect(
        within(region)
          .getAllByRole('heading', { level: 3 })
          .map((heading) => heading.textContent),
      ).toEqual(profile.certifications.map((certification) => certification.name));

      for (const certification of profile.certifications) {
        const card = getCertificationCard(certification.name);
        expect(card.parentElement?.tagName).toBe('UL');
        // The exam code is the same in every language.
        expect(within(card).getByText(certification.code)).toBeVisible();
        expect(within(card).queryByRole('link')).not.toBeInTheDocument();

        if (certification.earnedDate !== null) {
          expect(within(card).getByText(fullText(earnedText))).toBeVisible();
          const time = card.querySelector('time');
          expect(time).toHaveAttribute('datetime', certification.earnedDate);
          expect(within(card).queryByText(inProgressText)).not.toBeInTheDocument();
        } else {
          expect(within(card).getByText(inProgressText)).toBeVisible();
          expect(card.querySelector('time')).toBeNull();
        }
      }
    },
  );

  it('links to the verification page in a new tab when there is one', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: the link is given to the first certification, found below by its name.
    expect(profile.certifications[0]?.id).toBe('ccar-p');

    renderCertifications({
      status: 'success',
      profile: withFirstCertification(profile, {
        credentialUrl: 'https://example.com/credentials/ccar-p',
      }),
    });

    const link = within(getCertificationCard('Architect – Professional')).getByRole('link', {
      name: 'Verify CCAR-P (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://example.com/credentials/ccar-p');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // Only the certification with a link gets one.
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('renders no empty list when there is no certification', async () => {
    const profile = await getProfile('en');

    renderCertifications({ status: 'success', profile: { ...profile, certifications: [] } });

    expect(screen.getByRole('heading', { level: 2, name: 'Always learning' })).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
  });

  it('shows the heading and placeholder cards hidden from screen readers while loading', () => {
    renderCertifications({ status: 'loading' });

    expect(screen.getByRole('heading', { level: 2, name: 'Always learning' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('shows a translated error message, never the technical one', () => {
    renderCertifications({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(
      screen.getByText('This section could not be loaded. Please reload the page.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Always learning' })).toBeInTheDocument();
  });

  it('never renders an h1 (the hero owns the only one)', async () => {
    const profile = await getProfile('en');

    renderCertifications({ status: 'success', profile });

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
