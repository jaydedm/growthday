import dayjs, { Dayjs } from 'dayjs';

/**
 * Get a formatted date string for the checklist calendar.
 *
 * @param start the start date
 * @returns a formatted date string, e.g, 'Mar 2024', 'Feb - Mar 2024', 'Dec 2024 - Jan 2025'
 */
export function checklistFormattedDate(start: Dayjs) {
  let formattedDate = '';
  const week = Array.from({ length: 7 }, (_, i) =>
    dayjs(start.toString()).add(i, 'days')
  );

  const hasSplitMonth = week[6].isAfter(start, 'month');
  const hasSplitYear = week[6].isAfter(start, 'year');

  if (!hasSplitMonth && !hasSplitYear) {
    return dayjs(start.toString()).format('MMM YYYY');
  }

  if (hasSplitYear) {
    return `${dayjs(start.toString()).format('MMM YYYY')} - ${dayjs(week[6].toString()).format('MMM YYYY')}`;
  }

  return `${dayjs(start.toString()).format('MMM')} - ${dayjs(week[6].toString()).format('MMM')} ${dayjs(start.toString()).format('YYYY')}`;
}
