import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Schema } from '../../data/resource';

// DashboardStreak object fetched from appsync
export type DashboardStreakSelectedSet = SelectionSet<
  Schema['DashboardStreak']['type'],
  ['id', 'count', 'lastActiveDate', 'owner', 'startDate']
>;

// Leaderboard object fetched from appsync
export type LeaderboardSelectedSet = SelectionSet<
  Schema['Leaderboard']['type'],
  [
    'owner',
    'month',
    'totalStreaksCount',
    'highestStreakCount',
    'totalCoinsCount',
    'ranking',
    'userProfileId',
    'dashboardStreaks.dashboardStreak.id',
    'dashboardStreaks.dashboardStreak.startDate',
    'dashboardStreaks.dashboardStreak.lastActiveDate',
    'dashboardStreaks.dashboardStreak.count',
    'dashboardStreaks.dashboardStreak.owner'
  ]
>;

export type UserProfileSelectedSet = SelectionSet<
  Schema['UserProfile']['type'],
  ['owner', 'totalCoinsCount']
>;
