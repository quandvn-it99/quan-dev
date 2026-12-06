import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_STORAGE_KEY } from '../../i18n/languages';
import { LanguageSwitcher } from './LanguageSwitcher';

const ENGLISH_BUTTON_NAME = 'EN (English)';
const VIETNAMESE_BUTTON_NAME = 'VI (Tiếng Việt)';

describe('LanguageSwitcher', () => {
  it('shows English as selected by default', () => {
    render(<LanguageSwitcher />);

    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: ENGLISH_BUTTON_NAME })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: VIETNAMESE_BUTTON_NAME })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('switches to Vietnamese, updates <html lang> and remembers the choice', async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher />);

    await user.click(screen.getByRole('button', { name: VIETNAMESE_BUTTON_NAME }));

    expect(screen.getByRole('button', { name: VIETNAMESE_BUTTON_NAME })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: ENGLISH_BUTTON_NAME })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('group', { name: 'Ngôn ngữ' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('vi');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('vi');
  });

  it('does not save anything when the selected language is clicked again', async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher />);

    await user.click(screen.getByRole('button', { name: ENGLISH_BUTTON_NAME }));

    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
  });

  it('shows the language codes as visible text, and each name starts with its code', () => {
    render(<LanguageSwitcher />);

    // WCAG 2.5.3 Label in Name: what is read starts with what is seen.
    expect(screen.getByRole('button', { name: /^EN / })).toHaveTextContent('EN');
    expect(screen.getByRole('button', { name: /^VI / })).toHaveTextContent('VI');
  });

  it('marks each button with its own language for screen readers', () => {
    render(<LanguageSwitcher />);

    expect(screen.getByRole('button', { name: ENGLISH_BUTTON_NAME })).toHaveAttribute('lang', 'en');
    expect(screen.getByRole('button', { name: VIETNAMESE_BUTTON_NAME })).toHaveAttribute(
      'lang',
      'vi',
    );
  });
});
