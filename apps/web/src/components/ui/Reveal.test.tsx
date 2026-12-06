import { act, render, screen, waitFor } from '@testing-library/react';
// eslint-disable-next-line no-restricted-imports -- this file checks that RevealMotion rejects motion.* (strict)
import { motion, MotionGlobalConfig } from 'motion/react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { setupFakeTimers } from '../../test/fakeTimers';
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
    // The second test in this file to scroll an element into view: Motion keeps one IntersectionObserver for the
    // whole file, so this also checks the stub still knows the observer created by the test above.
    const observer = stubIntersectionObserver();
    render(
      <ul role="list">
        <Reveal as="li" order={2}>
          Moving item
        </Reveal>
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveAttribute('data-reveal');

    // After the test above the animated chunk is already loaded, so Motion's element may render at once; looked up
    // again each try in case the placeholder is still being swapped (this file run alone in another order).
    await waitFor(() => {
      observer.scrollIntoView(screen.getByRole('listitem'));
    });

    // Still one list item, Motion's (data-reveal kept), shown once on screen.
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Moving item');
    expect(item).toHaveAttribute('data-reveal');
    await waitFor(() => {
      expect(item.style.opacity).toBe('1');
    });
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

  it('stops waiting for a chunk that never arrives and shows the content after the timeout', async () => {
    setupFakeTimers();
    allowMotion();
    stubIntersectionObserver();
    vi.resetModules();
    // A request that hangs: the module never finishes loading.
    vi.doMock('./RevealMotion', () => new Promise<never>(() => undefined));
    onTestFinished(() => {
      vi.doUnmock('./RevealMotion');
    });
    const { Reveal: FreshReveal, REVEAL_CHUNK_TIMEOUT_MS } = await import('./Reveal');

    render(<FreshReveal className="card">Hello</FreshReveal>);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(REVEAL_CHUNK_TIMEOUT_MS - 1);
    });
    const placeholder = screen.getByText('Hello');
    expect(placeholder).toHaveAttribute('data-reveal');
    expect(isHiddenStart(placeholder)).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    await waitFor(() => {
      expect(screen.getByText('Hello')).not.toHaveAttribute('data-reveal');
    });
    const element = screen.getByText('Hello');
    expect(element).toHaveClass('card');
    expect(element).not.toHaveAttribute('style');
    expect(element).toBeVisible();
  });
});
