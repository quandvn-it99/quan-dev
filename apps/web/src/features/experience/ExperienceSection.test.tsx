import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getProfile } from '../../content/profileApi';
import type { ExperienceItem, ProfileResponse } from '../../content/profileTypes';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { fullText } from '../../test/textMatchers';
import { ExperienceSection } from './ExperienceSection';

// Renders the section with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderExperience(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <ExperienceSection />
    </ProfileContext>,
  );
}

/** The card (<li>) around a job's h3. */
function getJobCard(role: string): HTMLElement {
  const card = screen.getByRole('heading', { level: 3, name: role }).closest('li');
  if (card === null) {
    throw new Error(`No card around the "${role}" heading.`);
  }
  return card;
}

/** The card around an education / languages h3 label. */
function getBackgroundCard(label: string): HTMLElement {
  const card = screen.getByRole('heading', { level: 3, name: label }).parentElement;
  if (card === null) {
    throw new Error(`No card around the "${label}" heading.`);
  }
  return card;
}

function withJob(profile: ProfileResponse, changes: Partial<ExperienceItem>): ProfileResponse {
  const [firstJob, ...otherJobs] = profile.experience;
  if (firstJob === undefined) {
    throw new Error('The profile has no job.');
  }
  return { ...profile, experience: [{ ...firstJob, ...changes }, ...otherJobs] };
}

describe('ExperienceSection', () => {
  it.each([
    ['en', 'My career path', '02 — Experience', 'Present', 'Education', 'Languages'],
    ['vi', 'Hành trình làm nghề', '02 — Kinh nghiệm', 'Hiện tại', 'Học vấn', 'Ngôn ngữ'],
  ] as const)(
    'shows the jobs as a timeline, then education and languages in %s',
    async (language, title, eyebrow, present, educationLabel, languagesLabel) => {
      await changeLanguage(language);
      const profile = await getProfile(language);
      // Guards the test itself: the date checks below expect today's 2 jobs, both ongoing (endDate null).
      expect(profile.experience.map((job) => [job.id, job.endDate])).toEqual([
        ['fpt-software', null],
        ['freelance', null],
      ]);

      renderExperience({ status: 'success', profile });

      const region = screen.getByRole('region', { name: title });
      expect(region).toHaveAttribute('id', 'experience');
      expect(within(region).getByText(eyebrow)).toBeInTheDocument();

      // Jobs first, in content order, then the two background cards.
      expect(
        within(region)
          .getAllByRole('heading', { level: 3 })
          .map((heading) => heading.textContent),
      ).toEqual([...profile.experience.map((job) => job.role), educationLabel, languagesLabel]);

      for (const job of profile.experience) {
        const card = getJobCard(job.role);
        expect(card.parentElement?.tagName).toBe('OL');
        expect(
          within(card).getByText(`${job.organization} · ${String(job.location)}`),
        ).toBeVisible();

        const startText = `${job.startDate.slice(5)}/${job.startDate.slice(0, 4)}`;
        expect(within(card).getByText(fullText(`${startText} — ${present}`))).toBeInTheDocument();
        expect(within(card).getByText(startText)).toHaveAttribute('datetime', job.startDate);

        const highlights = within(card)
          .getAllByRole('listitem')
          .map((item) => item.textContent);
        expect(highlights).toEqual(job.highlights);
      }
    },
  );

  it('shows only the organization when a job has no location', async () => {
    const profile = await getProfile('en');

    renderExperience({ status: 'success', profile: withJob(profile, { location: null }) });

    const card = getJobCard('Software Engineer');
    expect(within(card).getByText('FPT Software Central Region')).toBeInTheDocument();
    expect(within(card).queryByText(/·/)).not.toBeInTheDocument();
  });

  it('shows both dates of a finished job, each in a <time>', async () => {
    const profile = await getProfile('en');

    renderExperience({
      status: 'success',
      profile: withJob(profile, { startDate: '2021-09', endDate: '2023-12' }),
    });

    const card = getJobCard('Software Engineer');
    expect(within(card).getByText(fullText('09/2021 — 12/2023'))).toBeInTheDocument();
    expect(within(card).getByText('09/2021')).toHaveAttribute('datetime', '2021-09');
    expect(within(card).getByText('12/2023')).toHaveAttribute('datetime', '2023-12');
  });

  it('shows the school with its major and years, each year in a <time>', async () => {
    const profile = await getProfile('en');

    renderExperience({ status: 'success', profile });

    const card = getBackgroundCard('Education');
    expect(within(card).getByText('Duy Tan University (DTU)')).toBeInTheDocument();
    expect(
      within(card).getByText(fullText('Software Engineering · 2018 — 2022')),
    ).toBeInTheDocument();
    expect(within(card).getByText('2018')).toHaveAttribute('datetime', '2018');
    expect(within(card).getByText('2022')).toHaveAttribute('datetime', '2022');
  });

  it('shows "Present" for a school still in progress', async () => {
    const profile = await getProfile('en');
    const education = profile.education.map((school) => ({ ...school, endYear: null }));

    renderExperience({ status: 'success', profile: { ...profile, education } });

    expect(
      within(getBackgroundCard('Education')).getByText(
        fullText('Software Engineering · 2018 — Present'),
      ),
    ).toBeInTheDocument();
  });

  it('lists every spoken language with its level', async () => {
    const profile = await getProfile('en');

    renderExperience({ status: 'success', profile });

    const items = within(getBackgroundCard('Languages'))
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(items).toEqual(
      profile.languages.map((language) => `${language.name} · ${language.level}`),
    );
  });

  it('renders no empty timeline when there is no job', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: education and languages stay, so their 2 lists are the only ones left.
    expect([profile.education.length, profile.languages.length]).not.toContain(0);

    renderExperience({ status: 'success', profile: { ...profile, experience: [] } });

    expect(document.querySelector('ol')).toBeNull();
    expect(screen.getAllByRole('list')).toHaveLength(2);
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(['Education', 'Languages']);
  });

  it('renders no empty highlight list for a job without highlights', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: withJob changes the first job; both jobs are found below by their role.
    expect(profile.experience.map((job) => job.role)).toEqual([
      'Software Engineer',
      'Freelance Developer',
    ]);

    renderExperience({ status: 'success', profile: withJob(profile, { highlights: [] }) });

    expect(within(getJobCard('Software Engineer')).queryByRole('list')).not.toBeInTheDocument();
    // The other job keeps its highlights.
    expect(within(getJobCard('Freelance Developer')).getByRole('list')).toBeInTheDocument();
  });

  it.each([
    ['education', 'Education', 'Languages'],
    ['languages', 'Languages', 'Education'],
  ] as const)(
    'hides the %s card when its list is empty',
    async (field, hiddenLabel, shownLabel) => {
      const profile = await getProfile('en');
      // Guards the test itself: the other card keeps its list (so it is still shown), and there are jobs.
      expect([profile.education.length, profile.languages.length]).not.toContain(0);
      expect(profile.experience).not.toHaveLength(0);

      renderExperience({ status: 'success', profile: { ...profile, [field]: [] } });

      expect(
        screen.queryByRole('heading', { level: 3, name: hiddenLabel }),
      ).not.toBeInTheDocument();
      expect(within(getBackgroundCard(shownLabel)).getByRole('list')).toBeInTheDocument();
      // No list left over from the hidden card: the timeline, one highlight list per job that has highlights,
      // and the list of the card still shown.
      const jobsWithHighlights = profile.experience.filter((job) => job.highlights.length > 0);
      expect(screen.getAllByRole('list')).toHaveLength(1 + jobsWithHighlights.length + 1);
    },
  );

  it('renders only the heading when every list is empty', async () => {
    const profile = await getProfile('en');

    renderExperience({
      status: 'success',
      profile: { ...profile, experience: [], education: [], languages: [] },
    });

    expect(screen.getByRole('heading', { level: 2, name: 'My career path' })).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
  });

  it('shows the heading and placeholder cards hidden from screen readers while loading', () => {
    renderExperience({ status: 'loading' });

    expect(screen.getByRole('heading', { level: 2, name: 'My career path' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('shows a translated error message, never the technical one', () => {
    renderExperience({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(
      screen.getByText('This section could not be loaded. Please reload the page.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'My career path' })).toBeInTheDocument();
  });

  it('never renders an h1 (the hero owns the only one)', async () => {
    const profile = await getProfile('en');

    renderExperience({ status: 'success', profile });

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
