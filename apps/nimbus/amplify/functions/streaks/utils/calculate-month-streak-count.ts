import dayjs from 'dayjs';

/**
 * Calculates the streak count for the current month based on the streak start and last active date.
 *
 * This function considers four cases:
 * 1. When startDate, last active date, and currentMonth are in the same month.
 * 2. When startDate and currentMonth are in the same month, but last active date is in the next month.
 * 3. When last active date and currentMonth are in the same month, but startDate is in the previous month.
 * 4. When startDate is in the previous month and last active date is in the next month (only considers current month).
 *
 * @param currentMonth - Current month for which the streak is calculated
 * @param startDate - Start date of streak
 * @param lastActiveDate - Last active date of streak
 * @returns The streak count for the current month
 *
 * @example
 * // Given current month '2024-10-01', start date '2024-10-02' and end date '2024-10-09',
 * // the function will return 8 (days from 2nd to 9th).
 * calculateMonthStreakCount('2024-10-01', '2024-10-02', '2024-10-09'); // returns 8
 *
 * @example
 * // Given current month '2024-10-01', start date '2024-10-25' and end date '2024-11-05',
 * // the function will return 7 (days from 25th to 31st of October).
 * calculateMonthStreakCount('2024-10-01', '2024-10-25', '2024-11-05'); // returns 7
 *
 * @example
 * // Given current month '2024-10-01', start date '2024-09-25' and end date '2024-10-09',
 * // the function will return 9 (days from 1st to 9th of October).
 * calculateMonthStreakCount('2024-10-01', '2024-09-25', '2024-10-09'); // returns 9
 *
 * @example
 * // Given current month '2024-10-01', start date '2024-09-25' and end date '2024-11-05',
 * // the function will return 31 (only considering the current month of October).
 * calculateMonthStreakCount('2024-10-01', '2024-09-25', '2024-11-05'); // returns 31
 *
 */
export function calculateMonthStreakCount(
  currentMonth: dayjs.ConfigType,
  startDate: dayjs.ConfigType,
  lastActiveDate: dayjs.ConfigType
) {
  const startOfCurrentMonth = dayjs.utc(currentMonth).startOf('month');
  const endOfCurrentMonth = dayjs.utc(currentMonth).endOf('month');
  const startDateDayjs = dayjs.utc(startDate);
  const lastActiveDateDayjs = dayjs.utc(lastActiveDate);

  const streakStart = startDateDayjs.isBefore(startOfCurrentMonth)
    ? startOfCurrentMonth
    : startDateDayjs;

  const streakEnd = lastActiveDateDayjs.isAfter(endOfCurrentMonth)
    ? endOfCurrentMonth
    : lastActiveDateDayjs;

  return Math.max(0, streakEnd.diff(streakStart, 'day') + 1);
}
