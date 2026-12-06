import { render, screen, waitFor } from '@testing-library/react';
// eslint-disable-next-line no-restricted-imports -- this file checks that RevealMotion rejects motion.* (strict)
import { motion, MotionGlobalConfig } from 'motion/react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { stubIntersectionObserver } from '../../test/intersectionObserver';
import { setPrefersReducedMotion } from '../../test/reducedMotion';
import { Reveal } from './Reveal';
import { RevealMotion } from './RevealMotion';

/** Visitor without reduced motion; animations finish at once so the test checks start and end states only. */
function allowMotion() {
  setPrefersReducedMotion(false);
  MotionGlobalConfig.skipAnimations = true;
  onTestFinished(() => {
    MotionGlobalConfig.skipAnimations = false;
  });
}

/** Motion writes 0.001 rather than 0 (still invisible), so toBeVisible() cannot tell; read the inline style. */
function isHiddenStart(element: HTMLElement) {
  return Number(element.style.opacity) < 0.01 && element.style.transform === 'translateY(24px)';
}

describe('Reveal', () => {
  it('shows the content at once, with no Motion style, when the visitor prefers reduced motion', () => {
    render(<Reveal className="card">Hello</Reveal>);

    const element = screen.getByText('Hello');
    expect(element).toBeVisible();
    expect(element).toHaveClass('card');
    expect(element).not.toHaveAttribute('style');
    expect(element).not.toHaveAttribute('data-reveal');
  });

  it('keeps the content hidden until it scrolls into view, then shows it', async () => {
    allowMotion();
    const observer = stubIntersectionObserver();
    render(<Reveal className="card">Hello</Reveal>);

    // While the animated chunk loads, the content is already in the page, in the hidden start style.
    const placeholder = screen.getByText('Hello');
    expect(placeholder).toHaveClass('card');
    expect(placeholder).toHaveAttribute('data-reveal');
    expect(isHiddenStart(placeholder)).toBe(true);

    // Then Motion's element replaces it (a new node, so it is looked up again), still hidden, and Motion watches it.
    await waitFor(() => {
      const element = screen.getByText('Hello');
      expect(element).not.toBe(placeholder);
      observer.scrollIntoView(element);
    });

    const element = screen.getByText('Hello');
    expect(element).toHaveClass('card');
    expect(element).toHaveAttribute('data-reveal');
    await waitFor(() => {
      expect(element.style.opacity).toBe('1');
    });
    expect(element.style.transform).toBe('none');
  });

  it('renders a list item inside an existing list, in both modes', async () => {
    const { unmount } = render(
      <ul role="list">
        <Reveal as="li">Still item</Reveal>
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('Still item');
    unmount();

    allowMotion();
    stubIntersectionObserver();
    render(
      <ul role="list">
        <Reveal as="li" order={2}>
          Moving item
        </Reveal>
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveAttribute('data-reveal');
    // Still one list item once Motion's element has replaced the placeholder.
    await waitFor(() => {
      expect(screen.getByRole('listitem')).not.toHaveAttribute(
        'style',
        expect.stringContaining('opacity: 0;'),
      );
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('listitem')).toHaveTextContent('Moving item');
  });
});

describe('RevealMotion', () => {
  it('rejects a motion.* component inside, which would bring every Motion feature back (LazyMotion strict)', () => {
    allowMotion();
    stubIntersectionObserver();
    // React logs the render error before it is thrown; the throw is what this test checks.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      render(
        <RevealMotion>
          <motion.div />
        </RevealMotion>,
      ),
    ).toThrow(/LazyMotion/);
  });
});

describe('Reveal when the animated chunk cannot load', () => {
  it('shows the content as a plain element, with no hidden style left and no error', async () => {
    allowMotion();
    stubIntersectionObserver();
    // A fresh copy of Reveal, whose React.lazy has not loaded RevealMotion yet, with the chunk failing.
    vi.resetModules();
    vi.doMock('./RevealMotion', () => {
      throw new Error('Failed to fetch dynamically imported module');
    });
    onTestFinished(() => {
      vi.doUnmock('./RevealMotion');
    });
    const { Reveal: FreshReveal } = await import('./Reveal');

    render(<FreshReveal className="card">Hello</FreshReveal>);

    // A rejected promise nobody handled would fail the whole Vitest run ("Unhandled Rejection").
    await waitFor(() => {
      expect(screen.getByText('Hello')).not.toHaveAttribute('data-reveal');
    });
    const element = screen.getByText('Hello');
    expect(element).toHaveClass('card');
    expect(element).not.toHaveAttribute('style');
    expect(element).toBeVisible();
  });
});
