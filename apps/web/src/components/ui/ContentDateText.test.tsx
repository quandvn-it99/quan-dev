import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContentDateText } from './ContentDateText';

function renderContentDate(value: string) {
  const { container } = render(
    <p>
      <ContentDateText value={value} />
    </p>,
  );
  const time = container.querySelector('time');
  return {
    text: container.textContent,
    dateTime: time === null ? null : time.getAttribute('datetime'),
  };
}

describe('ContentDateText', () => {
  it('puts a month date in a <time> element with its dateTime', () => {
    expect(renderContentDate('2026-11')).toEqual({ text: '11/2026', dateTime: '2026-11' });
  });

  it('puts a year in a <time> element with the year as dateTime', () => {
    expect(renderContentDate('2018')).toEqual({ text: '2018', dateTime: '2018' });
  });

  it('shows a placeholder as plain text, not as a <time>', () => {
    expect(renderContentDate('[YYYY-MM]')).toEqual({ text: '[YYYY-MM]', dateTime: null });
  });
});
