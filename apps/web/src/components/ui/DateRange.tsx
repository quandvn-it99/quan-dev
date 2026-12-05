import { formatContentDate } from '../../lib/formatContentDate';

type DateRangeProps = {
  /** Content date: "YYYY-MM", "YYYY" or a "[...]" placeholder. */
  start: string;
  /** Same formats; null means ongoing and shows presentLabel. */
  end: string | null;
  /** Translated word for an ongoing period: pass t('period.present'). */
  presentLabel: string;
};

/**
 * "01/2022 — Present" with each date in a <time dateTime> element, so machines and assistive tech can read
 * them as dates. Placeholders and the "Present" word are plain text (they are not dates).
 */
export function DateRange({ start, end, presentLabel }: DateRangeProps) {
  return (
    <>
      <ContentDateText value={start} />
      {' — '}
      {end === null ? presentLabel : <ContentDateText value={end} />}
    </>
  );
}

type ContentDateTextProps = {
  value: string;
};

function ContentDateText({ value }: ContentDateTextProps) {
  const { text, dateTime } = formatContentDate(value);
  return dateTime === null ? text : <time dateTime={dateTime}>{text}</time>;
}
