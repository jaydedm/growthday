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

export function getLeaderboardQueryKey(month: string) {
  return ['GetLeaderboard', { month }] as const;
}

export type GetLeaderboardQueryKey = ReturnType<typeof getLeaderboardQueryKey>;

export function listLeaderboardStreaksQueryKey(month: string) {
  return ['ListLeaderboardStreaks', { month }] as const;
}

export type ListLeaderboardStreaksQueryKey = ReturnType<
  typeof listLeaderboardStreaksQueryKey
>;

export function listLeaderboardCoinsQueryKey(month: string) {
  return ['ListLeaderboardCoins', { month }] as const;
}

export type ListLeaderboardCoinsQueryKey = ReturnType<
  typeof listLeaderboardCoinsQueryKey
>;
