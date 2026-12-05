import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DateRange } from './DateRange';

function renderDateRange(start: string, end: string | null) {
  const { container } = render(
    <p>
      <DateRange start={start} end={end} presentLabel="Present" />
    </p>,
  );
  return {
    text: container.textContent,
    times: Array.from(container.querySelectorAll('time')).map((time) => ({
      text: time.textContent,
      dateTime: time.getAttribute('datetime'),
    })),
  };
}

describe('DateRange', () => {
  it('puts both month dates in <time> elements with their dateTime', () => {
    expect(renderDateRange('2021-09', '2023-12')).toEqual({
      text: '09/2021 — 12/2023',
      times: [
        { text: '09/2021', dateTime: '2021-09' },
        { text: '12/2023', dateTime: '2023-12' },
      ],
    });
  });

  it('puts years in <time> elements with the year as dateTime', () => {
    expect(renderDateRange('2018', '2022')).toEqual({
      text: '2018 — 2022',
      times: [
        { text: '2018', dateTime: '2018' },
        { text: '2022', dateTime: '2022' },
      ],
    });
  });

  it('shows the present label as plain text for an ongoing period', () => {
    expect(renderDateRange('2022-01', null)).toEqual({
      text: '01/2022 — Present',
      times: [{ text: '01/2022', dateTime: '2022-01' }],
    });
  });

  it('shows a placeholder as plain text, not as a <time>', () => {
    expect(renderDateRange('[YYYY-MM]', null)).toEqual({
      text: '[YYYY-MM] — Present',
      times: [],
    });
  });
});
