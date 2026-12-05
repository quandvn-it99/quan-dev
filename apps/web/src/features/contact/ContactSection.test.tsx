import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getProfile } from '../../content/profileApi';
import type { ContactInfo, ProfileResponse } from '../../content/profileTypes';
import { ProfileContext, type ProfileState } from '../../hooks/useProfile';
import { changeLanguage } from '../../i18n';
import { setupFakeTimers } from '../../test/fakeTimers';
import { ContactSection } from './ContactSection';

const TITLE_EN = 'Need a website or an app? Let’s talk.';

// Renders the section with a fixed profile state, without ProfileProvider (its loading logic has its own tests).
function renderContact(state: ProfileState) {
  return render(
    <ProfileContext value={state}>
      <ContactSection />
    </ProfileContext>,
  );
}

function withContact(profile: ProfileResponse, changes: Partial<ContactInfo>): ProfileResponse {
  return { ...profile, contact: { ...profile.contact, ...changes } };
}

/** Guards the tests themselves: today's content has an email and the 3 profile links, all https. */
function expectContactAssumptions(contact: ContactInfo) {
  expect(contact.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  for (const url of [contact.linkedInUrl, contact.githubUrl, contact.facebookUrl]) {
    expect(url).toMatch(/^https:\/\//);
  }
}

/**
 * Takes the Clipboard API away, as on a page served over plain http. jsdom has none of its own; user-event's
 * stub (from an earlier userEvent.setup() in this file) is an own property of navigator.
 */
function removeClipboard() {
  Reflect.deleteProperty(navigator, 'clipboard');
}

/**
 * Lets the clipboard promise settle after a click, so the copy result renders and its effect starts the
 * 3-second timer. Under fake timers the clock does not move here: delays are counted from the copy.
 */
async function settleCopy() {
  await act(async () => {
    await Promise.resolve();
  });
}

/** Moves the fake clock inside act(), so the state updates of the timers that fire are rendered. */
function advanceClock(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('ContactSection', () => {
  it.each([
    [
      'en',
      TITLE_EN,
      '05 — Contact',
      /^Have a project in mind/,
      'Copy email',
      '(opens in a new tab)',
    ],
    [
      'vi',
      'Cần một website hay app? Cùng nói chuyện.',
      '05 — Liên hệ',
      /^Bạn có dự án cần làm/,
      'Sao chép email',
      '(mở trong thẻ mới)',
    ],
  ] as const)(
    'shows the invitation, the email and the profile links in %s',
    async (language, title, eyebrow, invitation, copyLabel, opensInNewTab) => {
      await changeLanguage(language);
      // user-event provides a Clipboard API (jsdom has none), so the copy button is shown.
      userEvent.setup();
      const profile = await getProfile(language);
      expectContactAssumptions(profile.contact);

      renderContact({ status: 'success', profile });

      const region = screen.getByRole('region', { name: title });
      expect(region).toHaveAttribute('id', 'contact');
      expect(within(region).getByText(eyebrow)).toBeInTheDocument();
      expect(within(region).getByText(invitation)).toBeInTheDocument();

      // The email is the link's visible name and opens the mail app, in the same tab.
      const emailLink = within(region).getByRole('link', { name: profile.contact.email });
      expect(emailLink).toHaveAttribute('href', `mailto:${profile.contact.email}`);
      expect(emailLink).not.toHaveAttribute('target');
      expect(within(region).getByRole('button', { name: copyLabel })).toBeVisible();

      const list = within(region).getByRole('list');
      expect(list).toHaveAttribute('role', 'list');
      expect(within(list).getAllByRole('listitem')).toHaveLength(3);
      for (const [name, url] of [
        ['LinkedIn', profile.contact.linkedInUrl],
        ['GitHub', profile.contact.githubUrl],
        ['Facebook', profile.contact.facebookUrl],
      ] as const) {
        const link = within(list).getByRole('link', { name: `${name} ${opensInNewTab}` });
        expect(link).toHaveAttribute('href', url);
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      }
      // Email + 3 profiles, nothing else (no phone number).
      expect(within(region).getAllByRole('link')).toHaveLength(4);
      expect(region.querySelector('a[href^="tel:"]')).toBeNull();
    },
  );

  it.each([
    ['en', 'Copy email', 'Email copied'],
    ['vi', 'Sao chép email', 'Đã sao chép email'],
  ] as const)(
    'copies the email and announces it in %s',
    async (language, copyLabel, copiedText) => {
      await changeLanguage(language);
      const user = userEvent.setup();
      const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
      const profile = await getProfile(language);
      expectContactAssumptions(profile.contact);

      renderContact({ status: 'success', profile });

      // The status line is in the DOM, empty, before anything happens: only its text changes.
      const status = screen.getByRole('status');
      expect(status).toBeEmptyDOMElement();

      await user.click(screen.getByRole('button', { name: copyLabel }));

      expect(writeText).toHaveBeenCalledExactlyOnceWith(profile.contact.email);
      expect(await within(status).findByText(copiedText)).toBeVisible();
      expect(screen.getByRole('status')).toBe(status);
      // The button keeps its name; only its icon changes.
      expect(screen.getByRole('button', { name: copyLabel })).toBeInTheDocument();
    },
  );

  it('empties the status line and shows the copy icon again after 3 seconds', async () => {
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);
    const user = setupFakeTimers();
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    renderContact({ status: 'success', profile });
    const button = screen.getByRole('button', { name: 'Copy email' });
    const status = screen.getByRole('status');

    await user.click(button);
    await settleCopy();

    expect(status).toHaveTextContent('Email copied');
    expect(button.querySelector('.lucide-check')).not.toBeNull();
    expect(button.querySelector('.lucide-copy')).toBeNull();

    advanceClock(2999);
    expect(status).toHaveTextContent('Email copied');
    expect(button.querySelector('.lucide-check')).not.toBeNull();

    advanceClock(1);
    // Emptied, not removed: the next copy is announced again.
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toBeEmptyDOMElement();
    expect(button.querySelector('.lucide-copy')).not.toBeNull();
    expect(button.querySelector('.lucide-check')).toBeNull();
  });

  it('counts the 3 seconds again from a second copy', async () => {
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);
    const user = setupFakeTimers();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    renderContact({ status: 'success', profile });
    const button = screen.getByRole('button', { name: 'Copy email' });
    const status = screen.getByRole('status');

    await user.click(button);
    await settleCopy();
    advanceClock(2000);
    await user.click(button);
    await settleCopy();
    expect(writeText).toHaveBeenCalledTimes(2);

    // 2999 ms after the second copy (4999 ms after the first): still shown.
    advanceClock(2999);
    expect(status).toHaveTextContent('Email copied');
    expect(button.querySelector('.lucide-check')).not.toBeNull();

    advanceClock(1);
    expect(status).toBeEmptyDOMElement();
    expect(button.querySelector('.lucide-copy')).not.toBeNull();
  });

  it('tells the visitor when the browser refuses to copy', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new DOMException('Write permission denied.', 'NotAllowedError'),
    );
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);

    renderContact({ status: 'success', profile });
    const button = screen.getByRole('button', { name: 'Copy email' });
    await user.click(button);

    expect(
      await within(screen.getByRole('status')).findByText(
        'Couldn’t copy. Please select the email above.',
      ),
    ).toBeVisible();
    expect(screen.queryByText(/permission denied/i)).not.toBeInTheDocument();
    expect(button.querySelector('.lucide-check')).toBeNull();
  });

  it('hides the copy button when the browser has no Clipboard API', async () => {
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);
    removeClipboard();
    // Guards the test itself: nothing else provides navigator.clipboard.
    expect('clipboard' in navigator).toBe(false);

    renderContact({ status: 'success', profile });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    // The email can still be selected by hand.
    expect(screen.getByRole('link', { name: profile.contact.email })).toBeVisible();
  });

  it('hides a profile link without URL, and renders no empty list', async () => {
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);

    const { rerender } = renderContact({
      status: 'success',
      profile: withContact(profile, { githubUrl: '' }),
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();

    rerender(
      <ProfileContext
        value={{
          status: 'success',
          profile: withContact(profile, { linkedInUrl: '', githubUrl: '', facebookUrl: '' }),
        }}
      >
        <ContactSection />
      </ProfileContext>,
    );
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: TITLE_EN })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: profile.contact.email })).toBeInTheDocument();
  });

  it('hides the email and its copy button when there is no email', async () => {
    userEvent.setup();
    const profile = await getProfile('en');
    expectContactAssumptions(profile.contact);

    renderContact({ status: 'success', profile: withContact(profile, { email: '' }) });

    expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('shows the heading and placeholder buttons hidden from screen readers while loading', () => {
    renderContact({ status: 'loading' });

    expect(screen.getByRole('heading', { level: 2, name: TITLE_EN })).toBeInTheDocument();
    expect(screen.getByText('05 — Contact')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows a translated error message, never the technical one', () => {
    renderContact({ status: 'error', error: new Error('Could not load the en profile.') });

    expect(
      screen.getByText('This section could not be loaded. Please reload the page.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the en profile/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: TITLE_EN })).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('never renders an h1 (the hero owns the only one)', async () => {
    const profile = await getProfile('en');

    renderContact({ status: 'success', profile });

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});
