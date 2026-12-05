import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getProfile } from '../../content/profileApi';
import type { ProfileResponse, ProjectItem } from '../../content/profileTypes';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { ProjectsSection } from './ProjectsSection';

// Renders the section with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderProjects(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <ProjectsSection />
    </ProfileContext>,
  );
}

/** The card (<li>) around a project's h3. */
function getProjectCard(name: string): HTMLElement {
  const card = screen.getByRole('heading', { level: 3, name }).closest('li');
  if (card === null) {
    throw new Error(`No card around the "${name}" heading.`);
  }
  return card;
}

function withFirstProject(
  profile: ProfileResponse,
  changes: Partial<ProjectItem>,
): ProfileResponse {
  const [firstProject, ...otherProjects] = profile.projects;
  if (firstProject === undefined) {
    throw new Error('The profile has no project.');
  }
  return { ...profile, projects: [{ ...firstProject, ...changes }, ...otherProjects] };
}

describe('ProjectsSection', () => {
  it.each([
    ['en', 'What I’m building', '03 — Projects'],
    ['vi', 'Những thứ tôi đang xây', '03 — Dự án'],
  ] as const)('shows one card per project in %s', async (language, title, eyebrow) => {
    await changeLanguage(language);
    const profile = await getProfile(language);
    // Guards the test itself: the checks below expect no project to have a link or a screenshot yet.
    expect(profile.projects.map((project) => [project.id, project.url, project.imageUrl])).toEqual([
      ['om-mani', null, null],
      ['htien-media', null, null],
      ['grocery-pos', null, null],
    ]);

    renderProjects({ status: 'success', profile });

    const region = screen.getByRole('region', { name: title });
    expect(region).toHaveAttribute('id', 'projects');
    expect(within(region).getByText(eyebrow)).toBeInTheDocument();

    // In content order; the big name on the banner is decoration, so each name is a heading only once.
    expect(
      within(region)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(profile.projects.map((project) => project.name));

    for (const project of profile.projects) {
      const card = getProjectCard(project.name);
      expect(card.parentElement?.tagName).toBe('UL');
      expect(within(card).getByText(project.category)).toBeVisible();
      expect(within(card).getByText(project.description)).toBeVisible();
      expect(within(card).getByText(project.techStack.join(' · '))).toBeVisible();
      expect(within(card).queryByRole('img')).not.toBeInTheDocument();
      expect(within(card).queryByRole('link')).not.toBeInTheDocument();
    }
  });

  it('shows the screenshot instead of the banner when a project has one', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: the screenshot is given to the first project, found below by its name.
    expect(profile.projects[0]?.id).toBe('om-mani');

    renderProjects({
      status: 'success',
      profile: withFirstProject(profile, { imageUrl: '/images/projects/om-mani.webp' }),
    });

    const image = within(getProjectCard('Om Mani')).getByRole('img', {
      name: 'Screenshot of Om Mani',
    });
    expect(image).toHaveAttribute('src', '/images/projects/om-mani.webp');
    expect(image).toHaveAttribute('width', '1280');
    expect(image).toHaveAttribute('height', '720');
    expect(image).toHaveAttribute('loading', 'lazy');
    // The banner with the big name is gone: only the <h3> still shows "Om Mani".
    expect(screen.getAllByText('Om Mani')).toHaveLength(1);
  });

  it('links to the live project in a new tab when it has a url', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: the url is given to the first project, found below by its name.
    expect(profile.projects[0]?.id).toBe('om-mani');

    renderProjects({
      status: 'success',
      profile: withFirstProject(profile, { url: 'https://example.com/om-mani' }),
    });

    const link = within(getProjectCard('Om Mani')).getByRole('link', {
      name: 'Visit Om Mani (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://example.com/om-mani');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders no empty tech line for a project without tech', async () => {
    const profile = await getProfile('en');
    // Guards the test itself: every project lists some tech; the first one (found below by its name) loses it,
    // the others keep it.
    expect(profile.projects.map((project) => [project.id, project.techStack.length > 0])).toEqual([
      ['om-mani', true],
      ['htien-media', true],
      ['grocery-pos', true],
    ]);
    const [, ...otherProjects] = profile.projects;

    renderProjects({ status: 'success', profile: withFirstProject(profile, { techStack: [] }) });

    const emptyParagraphs = Array.from(getProjectCard('Om Mani').querySelectorAll('p')).filter(
      (paragraph) => paragraph.textContent.trim() === '',
    );
    expect(emptyParagraphs).toHaveLength(0);
    for (const project of otherProjects) {
      expect(
        within(getProjectCard(project.name)).getByText(project.techStack.join(' · ')),
      ).toBeVisible();
    }
  });

  it('renders no empty list when there is no project', async () => {
    const profile = await getProfile('en');

    renderProjects({ status: 'success', profile: { ...profile, projects: [] } });

    expect(
      screen.getByRole('heading', { level: 2, name: 'What I’m building' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
  });

  it('shows the heading and placeholder cards hidden from screen readers while loading', () => {
    renderProjects({ status: 'loading' });

    expect(
      screen.getByRole('heading', { level: 2, name: 'What I’m building' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('shows a translated error message, never the technical one', () => {
    renderProjects({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(
      screen.getByText('This section could not be loaded. Please reload the page.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'What I’m building' }),
    ).toBeInTheDocument();
  });

  it('never renders an h1 (the hero owns the only one)', async () => {
    const profile = await getProfile('en');

    renderProjects({ status: 'success', profile });

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
