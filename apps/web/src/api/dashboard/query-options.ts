export function getDashboardCardQueryKey(date: string) {
  return ['GetDashboardCard', { date }] as const;
}

export type GetDashboardCardQueryKey = ReturnType<
  typeof getDashboardCardQueryKey
>;

export function getDashboardProgressQueryKey(date: string) {
  return ['GetDashboardProgress', { date }] as const;
}

export type GetDashboardProgressQueryKey = ReturnType<
  typeof getDashboardProgressQueryKey
>;

export function getDashboardStreakQueryKey(lastActiveDate: string) {
  return ['GetDashboardStreak', { lastActiveDate }] as const;
}

export type GetDashboardStreakQueryKey = ReturnType<
  typeof getDashboardStreakQueryKey
>;
