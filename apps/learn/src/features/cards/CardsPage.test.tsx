import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getVocabulary } from '../../content/contentApi';
import type { VocabularyWord } from '../../content/contentTypes';
import { ROUTE_PATH } from '../../content/navigation';
import { i18n } from '../../i18n';
import { rateSrsCard, type SrsRating } from '../../lib/srs';
import { setPrefersReducedMotion } from '../../test/reducedMotion';
import { renderRoute } from '../../test/renderRoute';

// The content comes from a mock: the test does not depend on the real vocabulary.json.
vi.mock('../../content/contentApi', () => ({ getVocabulary: vi.fn() }));
// The real rateSrsCard still runs; the wrapper only records how the page calls it.
vi.mock('../../lib/srs', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../lib/srs')>();
  return { ...original, rateSrsCard: vi.fn(original.rateSrsCard) };
});

const FAMILY: VocabularyWord = {
  id: 'vocab-family',
  word: 'family',
  partOfSpeech: 'noun',
  level: 'a1',
  meaningVi: 'gia đình',
  example: { en: 'My family lives in Da Nang.', vi: 'Gia đình tôi sống ở Đà Nẵng.' },
};
const FRIEND: VocabularyWord = {
  id: 'vocab-friend',
  word: 'friend',
  partOfSpeech: 'noun',
  level: 'a1',
  meaningVi: 'bạn bè',
  example: { en: 'She is my best friend.', vi: 'Cô ấy là bạn thân nhất của tôi.' },
};

beforeEach(() => {
  vi.mocked(getVocabulary).mockResolvedValue([FAMILY, FRIEND]);
});

/** Opens /cards and waits for the first card, which only exists after the words have loaded. */
async function openCards(): Promise<void> {
  renderRoute(ROUTE_PATH.cards);
  await screen.findByRole('button', { name: 'Show answer' });
}

/** Puts keyboard focus on the study area (what a click on the card does); shortcuts only work from there. */
function focusStudyArea(): HTMLElement {
  const area = screen.getByRole('group', { name: 'Study area' });
  act(() => {
    area.focus();
  });
  return area;
}

/** Sends a keydown like the browser does; returns whether a handler called preventDefault on it. */
function pressKey(target: HTMLElement, init: KeyboardEventInit): boolean {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  act(() => {
    target.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

/** `aria-hidden` is how the face that is turned away is hidden (getByText still finds text inside it). */
function isHiddenFromScreenReaders(text: string): boolean {
  return screen.getByText(text).closest('[aria-hidden="true"]') !== null;
}

function getRatingButton(name: string): HTMLElement {
  return screen.getByRole('button', { name });
}

describe('CardsPage', () => {
  it('shows the first word face up, with the rating buttons turned off', async () => {
    await openCards();

    expect(screen.getByRole('heading', { level: 1, name: 'Flashcards' })).toBeInTheDocument();
    expect(isHiddenFromScreenReaders('family')).toBe(false);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
    expect(screen.getByText('Learned 0 of 2 words')).toBeInTheDocument();
    for (const name of ['Again', 'Hard', 'Good', 'Easy']) {
      expect(getRatingButton(name)).toBeDisabled();
    }
  });

  it('turns the card over and back with the button', async () => {
    const user = userEvent.setup();
    await openCards();

    await user.click(screen.getByRole('button', { name: 'Show answer' }));

    expect(isHiddenFromScreenReaders('family')).toBe(true);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(false);
    expect(isHiddenFromScreenReaders('My family lives in Da Nang.')).toBe(false);
    expect(getRatingButton('Good')).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Show word' }));

    expect(isHiddenFromScreenReaders('family')).toBe(false);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
  });

  it('turns the card over with Space and Enter', async () => {
    const user = userEvent.setup();
    await openCards();
    focusStudyArea();

    await user.keyboard(' ');
    expect(isHiddenFromScreenReaders('gia đình')).toBe(false);

    await user.keyboard('{Enter}');
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
  });

  it.each([
    [' ', 'Space'],
    ['{Enter}', 'Enter'],
  ])(
    'turns the card over only once when %j is pressed on the focused flip button (%s)',
    async (key) => {
      const user = userEvent.setup();
      await openCards();
      const flipButton = screen.getByRole('button', { name: 'Show answer' });
      act(() => {
        flipButton.focus();
      });

      await user.keyboard(key);

      // Twice would mean the button clicked itself and the page-wide key handler flipped it again.
      expect(isHiddenFromScreenReaders('gia đình')).toBe(false);
      expect(screen.getByRole('button', { name: 'Show word' })).toHaveFocus();
    },
  );

  it('leaves Space on the focused flip button to the button itself: it flips on release, not on key down', async () => {
    const user = userEvent.setup();
    await openCards();
    const flipButton = screen.getByRole('button', { name: 'Show answer' });
    act(() => {
      flipButton.focus();
    });

    await user.keyboard('[Space>]');
    // A button clicks on key up: if the page-wide handler also acted, the card would already be turned.
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);

    await user.keyboard('[/Space]');
    expect(isHiddenFromScreenReaders('gia đình')).toBe(false);
  });

  it('ignores Space while focus is outside the study area, and leaves it to the browser (scrolling)', async () => {
    await openCards();
    const headerLink = screen.getByRole('link', { name: 'Flashcards' });
    act(() => {
      headerLink.focus();
    });

    const isPrevented = pressKey(headerLink, { key: ' ' });

    expect(isPrevented).toBe(false);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
  });

  it('ignores Space and Enter pressed on the page body', async () => {
    await openCards();

    const isSpacePrevented = pressKey(document.body, { key: ' ' });
    const isEnterPrevented = pressKey(document.body, { key: 'Enter' });

    expect(isSpacePrevented).toBe(false);
    expect(isEnterPrevented).toBe(false);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
  });

  it('takes Space inside the study area: turns the card and prevents the page from scrolling', async () => {
    await openCards();
    const area = focusStudyArea();

    const isPrevented = pressKey(area, { key: ' ' });

    expect(isPrevented).toBe(true);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(false);
  });

  it('ignores a key that is held down (auto-repeat)', async () => {
    await openCards();
    const area = focusStudyArea();

    const isPrevented = pressKey(area, { key: ' ', repeat: true });

    expect(isPrevented).toBe(false);
    expect(isHiddenFromScreenReaders('gia đình')).toBe(true);
  });

  it.each([
    ['Again', 'again'],
    ['Hard', 'hard'],
    ['Good', 'good'],
    ['Easy', 'easy'],
  ] satisfies [string, SrsRating][])(
    'rates the card with the %s button through rateSrsCard and shows the next word',
    async (name, rating) => {
      const user = userEvent.setup();
      await openCards();
      await user.click(screen.getByRole('button', { name: 'Show answer' }));

      await user.click(getRatingButton(name));

      expect(rateSrsCard).toHaveBeenCalledTimes(1);
      expect(rateSrsCard).toHaveBeenCalledWith(
        expect.objectContaining({ cardId: 'vocab-family', phase: 'learning', stepIndex: 0 }),
        rating,
        expect.any(Number),
      );
      expect(screen.getByText('friend')).toBeInTheDocument();
      expect(screen.queryByText('family')).not.toBeInTheDocument();
      // The new card is face down again, so rating is off until it is turned over.
      expect(getRatingButton('Good')).toBeDisabled();
    },
  );

  it.each([
    ['1', 'again'],
    ['2', 'hard'],
    ['3', 'good'],
    ['4', 'easy'],
  ] satisfies [string, SrsRating][])(
    'rates the card with the %s key as %s',
    async (key, rating) => {
      const user = userEvent.setup();
      await openCards();
      focusStudyArea();
      await user.keyboard(' ');

      await user.keyboard(key);

      expect(rateSrsCard).toHaveBeenCalledTimes(1);
      expect(rateSrsCard).toHaveBeenCalledWith(
        expect.objectContaining({ cardId: 'vocab-family' }),
        rating,
        expect.any(Number),
      );
      expect(screen.getByText('friend')).toBeInTheDocument();
    },
  );

  it('does not rate a card that is still face down', async () => {
    const user = userEvent.setup();
    await openCards();

    const area = focusStudyArea();

    await user.keyboard('3');

    expect(rateSrsCard).not.toHaveBeenCalled();
    expect(screen.getByText('family')).toBeInTheDocument();
    // The digit is ignored completely: focus stays where it was.
    expect(area).toHaveFocus();
  });

  it('moves on with animation when reduced motion is off', async () => {
    setPrefersReducedMotion(false);
    const user = userEvent.setup();
    await openCards();
    await user.click(screen.getByRole('button', { name: 'Show answer' }));

    await user.click(getRatingButton('Good'));

    expect(await screen.findByText('friend')).toBeInTheDocument();
    expect(screen.queryByText('family')).not.toBeInTheDocument();
  });

  describe('no card is due but one is still learning', () => {
    beforeEach(() => {
      vi.mocked(getVocabulary).mockResolvedValue([FAMILY]);
    });

    it('says how long to wait and offers to study the card now', async () => {
      const user = userEvent.setup();
      await openCards();
      await user.click(screen.getByRole('button', { name: 'Show answer' }));

      await user.click(getRatingButton('Again'));

      expect(
        screen.getByRole('heading', { level: 2, name: 'Take a short break' }),
      ).toBeInTheDocument();
      expect(
        screen.getByText('No card is due right now. You can study now or come back later.'),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'Take a short break' })).toHaveFocus();

      await user.click(screen.getByRole('button', { name: 'Study it now' }));

      expect(screen.getByText('family')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Show answer' })).toBeInTheDocument();
    });

    it('shows the waiting message in Vietnamese', async () => {
      await i18n.changeLanguage('vi');
      const user = userEvent.setup();
      renderRoute(ROUTE_PATH.cards);
      await user.click(await screen.findByRole('button', { name: 'Xem đáp án' }));

      await user.click(getRatingButton('Quên'));

      expect(screen.getByRole('heading', { level: 2, name: 'Nghỉ một chút' })).toBeInTheDocument();
      expect(
        screen.getByText('Hiện chưa có thẻ nào đến hạn. Bạn có thể học ngay hoặc quay lại sau.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Học ngay' })).toBeInTheDocument();
    });
  });

  describe('session complete', () => {
    beforeEach(() => {
      vi.mocked(getVocabulary).mockResolvedValue([FAMILY]);
    });

    it('shows the summary when every word has been learned, and starts again on request', async () => {
      const user = userEvent.setup();
      await openCards();
      await user.click(screen.getByRole('button', { name: 'Show answer' }));

      await user.click(getRatingButton('Easy'));

      expect(
        screen.getByRole('heading', { level: 2, name: 'Session complete' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'Session complete' })).toHaveFocus();
      expect(screen.getByText('Words learned: 1 · Answers given: 1')).toBeInTheDocument();
      expect(screen.getByText('Learned 1 of 1 words')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Study again' }));

      expect(screen.getByText('family')).toBeInTheDocument();
      expect(screen.getByText('Learned 0 of 1 words')).toBeInTheDocument();
    });

    it('shows the complete screen in Vietnamese', async () => {
      await i18n.changeLanguage('vi');
      const user = userEvent.setup();
      renderRoute(ROUTE_PATH.cards);
      await user.click(await screen.findByRole('button', { name: 'Xem đáp án' }));

      await user.click(getRatingButton('Dễ'));

      expect(
        screen.getByRole('heading', { level: 2, name: 'Hoàn thành phiên học' }),
      ).toBeInTheDocument();
      expect(screen.getByText('Từ đã học: 1 · Số lần đánh giá: 1')).toBeInTheDocument();
    });
  });

  it('shows the empty screen when there are no words', async () => {
    vi.mocked(getVocabulary).mockResolvedValue([]);
    renderRoute(ROUTE_PATH.cards);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'No cards yet' }),
    ).toBeInTheDocument();
    expect(screen.getByText('There are no words to study at the moment.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument();
  });

  it('shows an error when the words cannot be loaded', async () => {
    vi.mocked(getVocabulary).mockRejectedValue(new Error('network'));
    renderRoute(ROUTE_PATH.cards);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Could not load the words' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the words');
  });

  it('studies only the first 10 words of a longer list', async () => {
    const words = Array.from({ length: 12 }, (_, index) => ({
      ...FAMILY,
      id: `vocab-${String(index)}`,
      word: `word${String(index)}`,
    }));
    vi.mocked(getVocabulary).mockResolvedValue(words);

    await openCards();

    expect(screen.getByText('Learned 0 of 10 words')).toBeInTheDocument();
  });
});
