import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getGrammarUnits, getStructurePatterns } from '../../content/contentApi';
import { ROUTE_PATH } from '../../content/navigation';
import { renderRoute } from '../../test/renderRoute';
import { TEST_PATTERNS, TEST_UNITS } from './grammarTestData';

// The content comes from a mock: the tests do not depend on the real grammar.json and structures.json.
vi.mock('../../content/contentApi', () => ({
  getGrammarUnits: vi.fn(),
  getStructurePatterns: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getGrammarUnits).mockResolvedValue(TEST_UNITS);
  vi.mocked(getStructurePatterns).mockResolvedValue(TEST_PATTERNS);
});

/** Opens the grammar page and waits for the level tabs, which only exist after the content has loaded. */
async function openGrammar(path: string = ROUTE_PATH.grammar): Promise<void> {
  renderRoute(path);
  await screen.findByRole('tablist', { name: 'Level' });
}

function getLevelTab(name: string): HTMLElement {
  return screen.getByRole('tab', { name });
}

/** The visible panel (`hidden` panels are left out of the accessibility tree, so there is exactly one). */
function getVisiblePanel(): HTMLElement {
  return screen.getByRole('tabpanel');
}

function getUnitTitles(): string[] {
  return within(getVisiblePanel())
    .queryAllByRole('link')
    .map((link) => link.querySelector('[lang="en"]')?.textContent ?? '');
}

function getPatternList(): HTMLElement | null {
  const section = screen.getByRole('region', { name: 'Verb patterns' });
  return within(section).queryByRole('list');
}

function getVisiblePatterns(): string[] {
  const list = getPatternList();
  return list === null
    ? []
    : within(list)
        .getAllByRole('listitem')
        .map((item) => item.querySelector('p[lang="en"]')?.textContent ?? '');
}

describe('GrammarPage', () => {
  it('shows a loading message until the content arrives', async () => {
    renderRoute(ROUTE_PATH.grammar);

    expect(screen.getByRole('heading', { level: 1, name: 'Grammar' })).toBeInTheDocument();
    expect(screen.getByText('Loading grammar…')).toHaveAttribute('role', 'status');

    await screen.findByRole('tablist', { name: 'Level' });
    expect(screen.queryByText('Loading grammar…')).not.toBeInTheDocument();
  });

  it('selects A1 by default and lists its units in learning order', async () => {
    await openGrammar();

    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(getLevelTab('A1 Beginner')).toHaveAttribute('aria-selected', 'true');
    expect(getLevelTab('B1 Intermediate')).toHaveAttribute('aria-selected', 'false');
    expect(getVisiblePanel()).toHaveAccessibleName('A1 Beginner');
    expect(getUnitTitles()).toEqual(['To be: am, is, are', 'Present simple']);
  });

  it('links each tab to its panel', async () => {
    await openGrammar();

    const tab = getLevelTab('A1 Beginner');
    const panelId = tab.getAttribute('aria-controls');

    expect(panelId).not.toBeNull();
    expect(getVisiblePanel()).toHaveAttribute('id', panelId);
    expect(getVisiblePanel()).toHaveAttribute('aria-labelledby', tab.id);
  });

  it('switches level when another tab is clicked', async () => {
    const user = userEvent.setup();
    await openGrammar();

    await user.click(getLevelTab('B1 Intermediate'));

    expect(getLevelTab('B1 Intermediate')).toHaveAttribute('aria-selected', 'true');
    expect(getLevelTab('A1 Beginner')).toHaveAttribute('aria-selected', 'false');
    expect(getVisiblePanel()).toHaveAccessibleName('B1 Intermediate');
    expect(getUnitTitles()).toEqual(['Present perfect']);
  });

  it('keeps only the selected tab in the Tab order', async () => {
    const user = userEvent.setup();
    await openGrammar();

    await user.click(getLevelTab('A2 Elementary'));

    expect(getLevelTab('A2 Elementary')).toHaveAttribute('tabindex', '0');
    for (const name of ['A1 Beginner', 'B1 Intermediate', 'B2 Upper intermediate', 'C1 Advanced']) {
      expect(getLevelTab(name)).toHaveAttribute('tabindex', '-1');
    }
  });

  it('moves between tabs with the arrow keys, Home and End, wrapping around at the ends', async () => {
    const user = userEvent.setup();
    await openGrammar();
    act(() => {
      getLevelTab('A1 Beginner').focus();
    });

    await user.keyboard('{ArrowRight}');
    expect(getLevelTab('A2 Elementary')).toHaveAttribute('aria-selected', 'true');
    expect(getLevelTab('A2 Elementary')).toHaveFocus();

    await user.keyboard('{End}');
    expect(getLevelTab('C1 Advanced')).toHaveFocus();
    expect(getLevelTab('C1 Advanced')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}');
    expect(getLevelTab('A1 Beginner')).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(getLevelTab('C1 Advanced')).toHaveFocus();

    await user.keyboard('{Home}');
    expect(getLevelTab('A1 Beginner')).toHaveFocus();
    expect(getLevelTab('A1 Beginner')).toHaveAttribute('aria-selected', 'true');
  });

  it('leaves arrow keys with Alt to the browser', async () => {
    const user = userEvent.setup();
    await openGrammar();
    act(() => {
      getLevelTab('A1 Beginner').focus();
    });

    await user.keyboard('{Alt>}{ArrowRight}{/Alt}');

    expect(getLevelTab('A1 Beginner')).toHaveAttribute('aria-selected', 'true');
  });

  it('says so when a level has no unit yet', async () => {
    const user = userEvent.setup();
    await openGrammar();

    await user.click(getLevelTab('C1 Advanced'));

    expect(getVisiblePanel()).toHaveTextContent('There are no units for this level yet.');
    expect(within(getVisiblePanel()).queryByRole('list')).not.toBeInTheDocument();
  });

  it('makes the panel focusable only when it has no unit link to Tab to', async () => {
    const user = userEvent.setup();
    await openGrammar();

    expect(getVisiblePanel()).not.toHaveAttribute('tabindex');

    await user.click(getLevelTab('C1 Advanced'));

    expect(getVisiblePanel()).toHaveAttribute('tabindex', '0');
  });

  it.each(['b1', 'B1'])('opens the level named in the address (?level=%s)', async (level) => {
    await openGrammar(`${ROUTE_PATH.grammar}?level=${level}`);
    expect(getLevelTab('B1 Intermediate')).toHaveAttribute('aria-selected', 'true');
  });

  it('falls back to A1 for an unknown level in the address', async () => {
    await openGrammar(`${ROUTE_PATH.grammar}?level=zz`);
    expect(getLevelTab('A1 Beginner')).toHaveAttribute('aria-selected', 'true');
  });

  it('opens a unit and comes back to the tab of its level', async () => {
    const user = userEvent.setup();
    await openGrammar();
    await user.click(getLevelTab('B1 Intermediate'));

    await user.click(within(getVisiblePanel()).getByRole('link', { name: /Present perfect/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Present perfect' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Have/has + V3.')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to the units' }));

    await screen.findByRole('tablist', { name: 'Level' });
    expect(getLevelTab('B1 Intermediate')).toHaveAttribute('aria-selected', 'true');
  });

  it('shows an alert when the content cannot be loaded', async () => {
    vi.mocked(getGrammarUnits).mockRejectedValue(new Error('offline'));
    renderRoute(ROUTE_PATH.grammar);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the grammar');
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Verb patterns' })).not.toBeInTheDocument();
  });

  it('shows the tabs in Vietnamese after the language changes', async () => {
    const user = userEvent.setup();
    await openGrammar();

    await user.click(screen.getByRole('button', { name: 'VI (Tiếng Việt)' }));

    expect(screen.getByRole('tablist', { name: 'Trình độ' })).toBeInTheDocument();
    expect(getLevelTab('A1 Mới bắt đầu')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('region', { name: 'Cấu trúc đi kèm' })).toBeInTheDocument();
  });

  describe('verb patterns', () => {
    it('lists every pattern with the number found', async () => {
      await openGrammar();

      expect(getVisiblePatterns()).toEqual(['enjoy + V-ing', 'want + to V', 'good at + V-ing']);
      expect(screen.getByText('Patterns found: 3')).toHaveAttribute('role', 'status');
    });

    it('finds patterns by keyword', async () => {
      const user = userEvent.setup();
      await openGrammar();

      await user.type(screen.getByRole('searchbox', { name: 'Search patterns' }), 'want');

      expect(getVisiblePatterns()).toEqual(['want + to V']);
      expect(screen.getByText('Patterns found: 1')).toBeInTheDocument();
    });

    it('filters patterns by type, with the selected type pressed', async () => {
      const user = userEvent.setup();
      await openGrammar();
      const filters = screen.getByRole('group', { name: 'Pattern type' });

      expect(within(filters).getByRole('button', { name: 'All' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      await user.click(within(filters).getByRole('button', { name: 'Preposition' }));

      expect(getVisiblePatterns()).toEqual(['good at + V-ing']);
      expect(within(filters).getByRole('button', { name: 'Preposition' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(within(filters).getByRole('button', { name: 'All' })).toHaveAttribute(
        'aria-pressed',
        'false',
      );

      await user.click(within(filters).getByRole('button', { name: 'All' }));

      expect(getVisiblePatterns()).toHaveLength(3);
    });

    it('combines the keyword and the type', async () => {
      const user = userEvent.setup();
      await openGrammar();

      await user.type(screen.getByRole('searchbox', { name: 'Search patterns' }), 'v-ing');
      expect(getVisiblePatterns()).toEqual(['enjoy + V-ing', 'good at + V-ing']);

      await user.click(screen.getByRole('button', { name: 'V-ing' }));
      expect(getVisiblePatterns()).toEqual(['enjoy + V-ing']);
    });

    it('says so when no pattern matches, and shows them again when the search is cleared', async () => {
      const user = userEvent.setup();
      await openGrammar();
      const search = screen.getByRole('searchbox', { name: 'Search patterns' });

      await user.type(search, 'xyz');

      expect(getPatternList()).toBeNull();
      expect(
        screen.getByText('No pattern matches your search. Try another word or type.'),
      ).toHaveAttribute('role', 'status');

      await user.clear(search);

      expect(getVisiblePatterns()).toHaveLength(3);
    });

    it('says so when the keyword exists but not in the selected type', async () => {
      const user = userEvent.setup();
      await openGrammar();

      await user.click(screen.getByRole('button', { name: 'to V' }));
      await user.type(screen.getByRole('searchbox', { name: 'Search patterns' }), 'enjoy');

      expect(getPatternList()).toBeNull();
      expect(
        screen.getByText('No pattern matches your search. Try another word or type.'),
      ).toBeInTheDocument();
    });
  });
});
