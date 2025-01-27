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

export function listDashboardStreaksQueryKey(
  owner: string,
  lastStreakDate: string
) {
  return ['ListDashboardStreaks', owner, { lastStreakDate }] as const;
}

export type ListDashboardStreaksQueryKey = ReturnType<
  typeof listDashboardStreaksQueryKey
>;
