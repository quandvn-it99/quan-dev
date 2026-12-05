import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageBackground } from './PageBackground';

describe('PageBackground', () => {
  it('is hidden from screen readers and lets clicks through to the content', () => {
    const { container } = render(<PageBackground />);
    const background = container.firstElementChild;

    expect(background).toHaveAttribute('aria-hidden', 'true');
    // jsdom does not apply Tailwind CSS, so the class is the closest observable sign of pointer-events: none.
    expect(background).toHaveClass('pointer-events-none');
  });
});
