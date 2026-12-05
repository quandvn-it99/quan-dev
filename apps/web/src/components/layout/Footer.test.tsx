import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeLanguage } from '../../i18n';
import { Footer } from './Footer';

describe('Footer', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the current year and the owner name', () => {
    // Freeze the clock so the test proves the year is computed, not hard-coded.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2031-03-15T12:00:00Z'));

    render(<Footer />);

    expect(screen.getByText('© 2031 Đào Văn Nhật Quân')).toBeInTheDocument();
  });

  it('shows the built-with line in English', () => {
    render(<Footer />);

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Built with React, TypeScript & Tailwind CSS',
    );
  });

  it('shows the built-with line in Vietnamese', async () => {
    await changeLanguage('vi');

    render(<Footer />);

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Xây dựng bằng React, TypeScript và Tailwind CSS',
    );
  });
});
