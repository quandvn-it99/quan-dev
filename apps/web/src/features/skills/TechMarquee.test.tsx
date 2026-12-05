import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { getProfile } from '../../content/profileApi';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { TechMarquee } from './TechMarquee';

/** Text of a strip item without its decorative ✦ separator. */
function getTechName(item: HTMLElement): string {
  return item.textContent.replace('✦', '').trim();
}

function renderMarquee(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <TechMarquee />
    </ProfileContext>,
  );
}

describe('TechMarquee', () => {
  it.each([
    ['en', 'Tech stack'],
    ['vi', 'Công nghệ sử dụng'],
  ] as const)('exposes the tech stack once, as a named list, in %s', async (language, label) => {
    await changeLanguage(language);
    const profile = await getProfile(language);

    renderMarquee({ status: 'success', profile });

    // getByRole skips aria-hidden content (and throws if it finds more than one): only the copy meant for
    // screen readers is found.
    const list = screen.getByRole('list');
    expect(list).toHaveAccessibleName(label);

    const items = within(list).getAllByRole('listitem');
    expect(items.map(getTechName)).toEqual(profile.techStack);
  });

  it('hides the looping copies from screen readers', async () => {
    const profile = await getProfile('en');
    renderMarquee({ status: 'success', profile });

    // Each tech is read exactly once.
    const accessibleItems = screen.getAllByRole('listitem');
    for (const tech of profile.techStack) {
      expect(accessibleItems.filter((item) => getTechName(item) === tech)).toHaveLength(1);
    }

    // The copies are in the DOM for the loop, each inside an aria-hidden list.
    const copies = screen
      .getAllByRole('listitem', { hidden: true })
      .filter((item) => !accessibleItems.includes(item));
    expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) {
      expect(copy.closest('ul')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('pauses and resumes with a toggle button that keeps its name', async () => {
    const user = userEvent.setup();
    renderMarquee({ status: 'success', profile: await getProfile('en') });

    const button = screen.getByRole('button', { name: 'Pause the tech strip' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await user.click(button);
    expect(screen.getByRole('button', { name: 'Pause the tech strip' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows no list and no button while loading', () => {
    renderMarquee({ status: 'loading' });

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders nothing when the profile has no tech', async () => {
    const profile = await getProfile('en');

    const { container } = renderMarquee({
      status: 'success',
      profile: { ...profile, techStack: [] },
    });

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when the profile could not be loaded', () => {
    const { container } = renderMarquee({ status: 'error', error: new Error('boom') });

    expect(container).toBeEmptyDOMElement();
  });
});
