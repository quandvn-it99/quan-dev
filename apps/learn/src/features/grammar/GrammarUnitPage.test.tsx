import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getGrammarUnits, getStructurePatterns } from '../../content/contentApi';
import { renderRoute } from '../../test/renderRoute';
import { A1_UNIT_1, A2_EMPTY_UNIT, TEST_PATTERNS, TEST_UNITS } from './grammarTestData';
import { getGrammarUnitPath } from './grammarPaths';

vi.mock('../../content/contentApi', () => ({
  getGrammarUnits: vi.fn(),
  getStructurePatterns: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getGrammarUnits).mockResolvedValue(TEST_UNITS);
  vi.mocked(getStructurePatterns).mockResolvedValue(TEST_PATTERNS);
});

describe('GrammarUnitPage', () => {
  it('shows the rules of the unit with their examples', async () => {
    expect(A1_UNIT_1.points).toHaveLength(2);
    renderRoute(getGrammarUnitPath(A1_UNIT_1));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'To be: am, is, are' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A1 · Unit 1')).toBeInTheDocument();
    expect(screen.getByText('Động từ to be để giới thiệu bản thân.')).toBeInTheDocument();

    const rules = within(screen.getByRole('main'))
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(rules).toEqual(['Rule 1', 'Rule 2']);
    expect(screen.getByText('I đi với am; he, she, it đi với is.')).toBeInTheDocument();
    expect(screen.getByText('I am a developer.')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('Tôi là lập trình viên.')).toHaveAttribute('lang', 'vi');
    expect(screen.getByText('Are you ready?')).toBeInTheDocument();
  });

  it('says the content is coming when a unit has no rules yet', async () => {
    expect(A2_EMPTY_UNIT.points).toEqual([]);
    renderRoute(getGrammarUnitPath(A2_EMPTY_UNIT));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Past simple' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Content coming soon' }),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByRole('list')).not.toBeInTheDocument();
  });

  it.each([
    ['an unknown unit', '/grammar/a1/no-such-unit'],
    ['a unit under another level', '/grammar/b1/a1-unit-1'],
    ['an unknown level', '/grammar/zz/a1-unit-1'],
  ])('says the unit is not found for %s', async (_case, path) => {
    renderRoute(path);

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Unit not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Grammar' })).toBeInTheDocument();
    expect(screen.queryByText('To be: am, is, are')).not.toBeInTheDocument();
  });

  it('shows an alert when the content cannot be loaded', async () => {
    vi.mocked(getGrammarUnits).mockRejectedValue(new Error('offline'));
    renderRoute(getGrammarUnitPath(A1_UNIT_1));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the grammar');
  });

  it('goes back to the units of the same level', async () => {
    const user = userEvent.setup();
    renderRoute(getGrammarUnitPath(A2_EMPTY_UNIT));
    await screen.findByRole('heading', { level: 1, name: 'Past simple' });

    await user.click(screen.getByRole('link', { name: 'Back to the units' }));

    await screen.findByRole('tablist', { name: 'Level' });
    expect(screen.getByRole('tab', { name: 'A2 Elementary' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('shows the page chrome in Vietnamese, the lesson content stays as written', async () => {
    const user = userEvent.setup();
    renderRoute(getGrammarUnitPath(A1_UNIT_1));
    await screen.findByRole('heading', { level: 1, name: 'To be: am, is, are' });

    await user.click(screen.getByRole('button', { name: 'VI (Tiếng Việt)' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Quy tắc 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về danh sách unit' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'To be: am, is, are' }),
    ).toBeInTheDocument();
  });
});
