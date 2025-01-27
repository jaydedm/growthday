import { DashboardStreak } from '@/api/dashboard/types';
import { Nullable } from '@/types';
import dayjs from 'dayjs';

export function isInBetween(
  dateToCheck: dayjs.ConfigType,
  startDate: dayjs.ConfigType,
  endDate: dayjs.ConfigType
) {
  return dayjs(dateToCheck).isBetween(
    startDate,
    endDate,
    'day',
    '[]' // Inclusive of both dates
  );
}

// Gets the count of current active streak by finding a streak where
// the given date falls between its start date and the day after its last active date.
// Returns 0 if no active streak is found.
export function getCurrentStreakCount(
  dashboardStreaks: Nullable<DashboardStreak[]>,
  date: dayjs.ConfigType
) {
  return (
    dashboardStreaks?.find((streak) =>
      isInBetween(
        date,
        streak.startDate,
        dayjs(streak.lastActiveDate).add(1, 'day')
      )
    )?.count ?? 0
  );
}
