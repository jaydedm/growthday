import dayjs from 'dayjs';
import range from 'lodash-es/range';

/**
 * Creates an array of dates representing the current week from the provided date.
 *
 * @param date - Provided date.
 * @param timezone - Timezone to calculate date range.
 * @returns An array of dates of the week, formatted as `YYYY-MM-DD`.
 */
export function createWeekDates(date: dayjs.ConfigType, timezone: string) {
  // Start date is the beginning of the week for the provided date
  const startDate = dayjs.tz(date, timezone).locale('en').startOf('week');

  // Generate an array of 7 dates starting from `startDate`
  return range(7).map((index) =>
    startDate.add(index, 'day').format('YYYY-MM-DD')
  );
}
