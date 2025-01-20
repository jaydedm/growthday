export function getDashboardCardQueryKey(date: string) {
  return ['GetDashboardCard', { date }] as const;
}

export type GetDashboardCardQueryKey = ReturnType<
  typeof getDashboardCardQueryKey
>;

export function getDashboardProgressQueryKey(owner: string, date: string) {
  return ['GetDashboardProgress', owner, { date }] as const;
}

export type GetDashboardProgressQueryKey = ReturnType<
  typeof getDashboardProgressQueryKey
>;

export function getDashboardStreakQueryKey(
  owner: string,
  lastActiveDate: string
) {
  return ['GetDashboardStreak', owner, { lastActiveDate }] as const;
}

export type GetDashboardStreakQueryKey = ReturnType<
  typeof getDashboardStreakQueryKey
>;
