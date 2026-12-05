import { formatContentDate } from '../../lib/formatContentDate';

type ContentDateTextProps = {
  /** Content date: "YYYY-MM", "YYYY" or a "[...]" placeholder. */
  value: string;
};

/**
 * One content date, e.g. "11/2026", in a <time dateTime> element so machines and assistive tech can read it
 * as a date. A placeholder is plain text (it is not a date). Date ranges use DateRange, built on this.
 */
export function ContentDateText({ value }: ContentDateTextProps) {
  const { text, dateTime } = formatContentDate(value);
  return dateTime === null ? text : <time dateTime={dateTime}>{text}</time>;
}
